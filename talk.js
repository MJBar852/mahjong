/* 即時傾計（淨係聲）。每部機直接連去另外三部，聲唔會經過或者存落伺服器；Firebase 淨係用嚟交換連線資料。
   做法：開咪嗰個主動逐個連去其他人，一條線淨係單向送聲，所以兩個人同時開咪都唔會撞。
   t/<位> 係每人狀態 {s 今次開頁代號, l 有冇收聽, m 咪開緊}；s/<收件位>/<寄件位> 係連線信件，收件人睇完即刪 */
const TALK = (() => {
  const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }], IDLE = 120000, SID = Math.random().toString(36).slice(2, 10);
  const can = !!(window.RTCPeerConnection && navigator.mediaDevices?.getUserMedia);
  let d = null, T = {}, out = {}, inn = {}, mic = null, live = false, busy = false, ok = false, rd = false, tm = 0, idle = 0, an = null, lv = {}, hot = {}, blocked = false; const els = [];
  const J = JSON.stringify, pub = () => { if (d && d.up()) d.ref('t/' + d.i).set(J({ s: SID, l: d.hear() ? 1 : 0, m: live ? 1 : 0 })).then(() => { ok = true; }, () => { ok = false; }); };
  const send = (to, m) => d.ref(`s/${to}/${d.i}`).push(J({ ...m, from: SID, to: T[to]?.s })).catch(() => {});
  const shut = c => { if (!c) return; clearTimeout(c.tm); try { c.pc.onconnectionstatechange = c.pc.ontrack = null; c.pc.close(); } catch {} if (c.el) { c.el.srcObject = null; c.el.used = false; } };
  // 等齊晒網絡地址先一次過寄，唔使逐個寄；最多等兩秒
  const ready = pc => new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); const t = setTimeout(r, 2000); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }); });

  /* 手指撳畫面嗰刻預先開定三個喇叭，iPhone 之後先畀自動播對方把聲 */
  function unlock() {
    if (!d || !can) return;
    for (let i = 0; i < 3; i++) { let e = els[i]; if (!e) { e = els[i] = new Audio(); e.setAttribute('playsinline', ''); e.autoplay = true; } if (e.srcObject) { if (e.paused) e.play().then(() => { blocked = false; }, () => {}); } else if (!e.ok) { e.src = MUSIC.SILENT; e.play().then(() => { e.ok = true; }, () => {}); } }
  }
  for (const e of ['touchend', 'click']) addEventListener(e, unlock, { capture: true, passive: true });

  async function call(k) { // 我開咪，連去 k
    const c = out[k] = { s: T[k].s, id: Math.random().toString(36).slice(2), n: (out[k]?.n || 0) + 1, at: Date.now() }, pc = c.pc = new RTCPeerConnection({ iceServers: ICE });
    mic.getAudioTracks().forEach(t => pc.addTransceiver(t, { direction: 'sendonly', streams: [mic] }));
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'connected') { c.up = true; c.n = 0; } };
    try { await pc.setLocalDescription(await pc.createOffer()); await ready(pc); if (out[k] === c && d) send(k, { c: c.id, o: pc.localDescription.sdp }); } catch { c.bad = true; }
  }
  async function letter(f, m) {
    if (m.to !== SID || !T[f] && !m.o) return;
    if (m.a) { const c = out[f]; if (c?.id === m.c && c.pc.signalingState === 'have-local-offer') try { await c.pc.setRemoteDescription({ type: 'answer', sdp: m.a }); const s = c.pc.getSenders()[0], p = s.getParameters(); if (p.encodings?.[0]) { p.encodings[0].maxBitrate = 32000; s.setParameters(p).catch(() => {}); } } catch { c.bad = true; } return; }
    if (!m.o || !d.hear()) return;
    shut(inn[f]); const c = inn[f] = { s: m.from }, pc = c.pc = new RTCPeerConnection({ iceServers: ICE });
    pc.ontrack = e => { const el = c.el = els.find(x => !x.used) || new Audio(); if (!els.includes(el)) els.push(el); el.used = true; el.autoplay = true; el.loop = false; el.srcObject = e.streams[0] || new MediaStream([e.track]); el.play().then(() => { blocked = false; }, x => { if (x.name === 'NotAllowedError') blocked = true; }); c.rx = e.receiver; };
    try { await pc.setRemoteDescription({ type: 'offer', sdp: m.o }); await pc.setLocalDescription(await pc.createAnswer()); await ready(pc); if (inn[f] === c && d) d.ref(`s/${f}/${d.i}`).push(J({ c: m.c, a: pc.localDescription.sdp, from: SID, to: m.from })).catch(() => {}); } catch { shut(c); if (inn[f] === c) delete inn[f]; }
  }
  /* 每秒對一次數：邊個應該連、邊條線斷咗要重連 */
  function step() {
    if (!d) return; const P = d.people(), now = Date.now();
    for (const k of [0, 1, 2, 3]) {
      if (k === d.i) continue; const c = out[k], want = mic && P[k] && !P[k].ai && T[k]?.l && T[k].s;
      if (!want || (c && c.s !== T[k].s)) { shut(c); delete out[k]; }
      if (want) { const x = out[k], st = x?.pc.connectionState; if (x) { if (st === 'disconnected') x.dn = x.dn || now; else if (st === 'connected') x.dn = 0; }
        const dead = x && (x.bad || st === 'failed' || st === 'closed' || (x.dn && now - x.dn > 6000) || (!x.up && now - x.at > 15000));
        if (!x) call(k); else if (dead && now - x.at > Math.min(60000, 5000 * 2 ** x.n)) { shut(x); call(k); } }
      const r = inn[k]; if (r && (T[k]?.s !== r.s || !P[k] || !d.hear())) { shut(r); delete inn[k]; }
    }
    if (mic && !live && now - idle > IDLE) drop(); // 熄咗咪兩分鐘就完全放返個咪
  }
  function level() { // 邊個講緊嘢；有人講嘢就較細音樂
    if (!d) return; const now = Date.now(); let any = live;
    for (const k of [0, 1, 2, 3]) {
      let v = 0; if (k === d.i) { if (live && an) { const b = an.b; an.a.getByteTimeDomainData(b); for (const x of b) v = Math.max(v, Math.abs(x - 128) / 128); } } else if (T[k]?.m && inn[k]?.rx) v = inn[k].rx.getSynchronizationSources?.()[0]?.audioLevel || 0;
      if (v > .02) hot[k] = now; lv[k] = now - (hot[k] || 0) < 500; if (now - (hot[k] || 0) < 1500 && k !== d.i) any = true;
    }
    MUSIC.duck(any, 'talk'); d.ui();
  }
  function drop() { live = false; for (const k in out) { shut(out[k]); delete out[k]; } mic?.getTracks().forEach(t => { t.onended = null; t.stop(); }); mic = null; try { an?.n.disconnect(); } catch {} an = null; MUSIC.rest(false, 'talk'); }
  async function toggle() {
    if (!d || busy) return ''; if (live) { live = false; idle = Date.now(); mic?.getAudioTracks().forEach(t => { t.enabled = false; }); pub(); return '已熄咪'; }
    if (!can) return '呢個瀏覽器用唔到咪，請改用 Safari 或者 Chrome'; busy = true;
    try {
      const D = d; if (!mic) { MUSIC.rest(true, 'talk'); const m = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); if (d !== D) { m.getTracks().forEach(t => t.stop()); MUSIC.rest(false, 'talk'); return ''; } mic = m;
        mic.getTracks().forEach(t => { t.onended = () => { drop(); pub(); d?.say('個咪俾系統熄咗，想講嘢請再撳一次'); }; });
        try { const a = MUSIC.ctx.createAnalyser(), n = MUSIC.ctx.createMediaStreamSource(mic); a.fftSize = 512; n.connect(a); an = { a, n, b: new Uint8Array(512) }; } catch { an = null; } }
      mic.getAudioTracks().forEach(t => { t.enabled = true; }); live = true; pub(); step(); return '開咗咪，同房玩家會聽到你講嘢';
    } catch (e) { MUSIC.rest(false, 'talk'); return e.name === 'NotAllowedError' ? '未有權限用咪：請喺瀏覽器嘅網站設定度，容許用麥克風' : e.name === 'NotFoundError' ? '搵唔到麥克風' : '開唔到咪，可能有其他程式用緊（例如電話或者 WhatsApp 通話）'; } finally { busy = false; }
  }
  /* o = {i 我個位, ref(路徑), people(), hear() 有冇開收聽, up() 有冇網, ui(), say()} */
  function join(o) {
    leave(); d = o; if (!can) return; const t = o.ref('t'), s = o.ref('s/' + o.i), no = () => { if (d === o) rd = false; };
    const ft = x => { if (d !== o) return; rd = true; const v = x.val() || {}; T = {}; for (const k in v) try { T[k] = JSON.parse(v[k]); } catch {} if (d === o && T[o.i]?.s !== SID) pub(); step(); }, fs = x => { const f = +x.key, g = y => { y.ref.remove().catch(() => {}); let m; try { m = JSON.parse(y.val()); } catch { return; } if (d === o) letter(f, m); }; o.ref(`s/${o.i}/${f}`).on('child_added', g, no); o.L.push(() => o.ref(`s/${o.i}/${f}`).off('child_added', g)); };
    o.L = []; for (const f of [0, 1, 2, 3]) if (f !== o.i) fs({ key: f });
    t.on('value', ft, no); o.L.push(() => t.off('value', ft)); t.child(String(o.i)).onDisconnect().remove().catch(() => {}); pub();
    tm = [setInterval(step, 1000), setInterval(level, 200)]; unlock();
  }
  function leave() { if (!d) return; const o = d; if (tm) tm.forEach(clearInterval); tm = 0; drop(); for (const k in inn) { shut(inn[k]); delete inn[k]; } o.L?.forEach(f => f()); const r = o.ref('t/' + o.i); r.onDisconnect().cancel().catch(() => {}); r.remove().catch(() => {}); d = null; T = {}; hot = {}; lv = {}; ok = rd = blocked = false; MUSIC.duck(false, 'talk'); o.ui(); }
  return { join, leave, toggle, pub() { pub(); if (d) { t0(); } function t0() { d.ref('t/' + d.i).onDisconnect().remove().catch(() => {}); step(); } }, get ok() { return ok && rd && can && !!d; /* 房主寫得入唔代表規則已更新，要讀得返先算 */ }, get live() { return live; }, get busy() { return busy; }, get blocked() { return blocked; }, get dbg() { return { T, out, inn, mic, els }; },
    of: k => !d ? '' : k === d.i ? (live ? (lv[k] ? 'spk' : 'mic') : '') : !T[k]?.m ? '' : lv[k] ? 'spk' : inn[k]?.pc.connectionState === 'connected' ? 'mic' : 'wait' };
})();
