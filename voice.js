/* 玩家把聲：一次過錄，聽到停頓就自動切開；冇錄就用預設男／女聲 */
const VOICE = (() => {
  const WORDS = [...'萬筒索'].flatMap(s => [...'一二三四五六七八九'].map(n => n + s)).concat([...'東南西北中'], '發財', '白板', '上', '碰', '槓', '叮', '補花', '食糊', '自摸');
  const RATE = 16000, SLOT = { me: '我把聲', f: '預設女聲', m: '預設男聲' };
  const kw = k => WORDS[k]; // 0-33 同牌嘅次序一樣
  const get = k => { try { return JSON.parse(localStorage.getItem('tw16.v.' + k)) || {}; } catch { return {}; } };
  const set = (k, v) => { try { localStorage.setItem('tw16.v.' + k, JSON.stringify(v)); return true; } catch { return false; } };
  const clips = { me: get('me'), f: get('f'), m: get('m') }, bufs = {};
  let ac, src, cols = null;
  // 一定要同音樂用同一個通道：嗰個係玩家掂畫面嗰刻開咗鎖嘅。自己另開，連線玩家喺 iPhone 會冇聲
  const ctx = () => { ac = ac || MUSIC.ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); return ac; };
  /* μ-law：每秒 16 KB，每部機都播到 */
  const enc = f => { let s = ''; for (let i = 0; i < f.length; i++) { const x = Math.max(-1, Math.min(1, f[i])), y = Math.log1p(255 * Math.abs(x)) / Math.log(256); s += String.fromCharCode(128 + Math.round((x < 0 ? -y : y) * 127)); } return btoa(s); };
  const dec = b => { const s = atob(b), f = new Float32Array(s.length); for (let i = 0; i < f.length; i++) { const y = (s.charCodeAt(i) - 128) / 127; f[i] = Math.sign(y) * (Math.pow(256, Math.abs(y)) - 1) / 255; } return f; };
  const down = (parts, rate) => { const n = parts.reduce((a, p) => a + p.length, 0), all = new Float32Array(n); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; } const r = rate / RATE, out = new Float32Array(Math.floor(n / r)); for (let i = 0; i < out.length; i++) { const a = Math.floor(i * r), b = Math.max(a + 1, Math.floor((i + 1) * r)); let t = 0; for (let j = a; j < b; j++) t += all[j]; out[i] = t / (b - a); } return out; };
  const polish = f => { let pk = 0; for (const x of f) pk = Math.max(pk, Math.abs(x)); const g = pk ? Math.min(12, .85 / pk) : 1, e = 160; return f.map((x, i) => x * g * Math.min(1, i / e, (f.length - 1 - i) / e)); };
  const stopAll = () => { try { src?.stop(); } catch {} src = null; try { speechSynthesis.cancel(); } catch {} };
  // 未開鎖就唔排隊，費事一開鎖全部一齊嗌
  function clip(slot, w) {
    const b = clips[slot]?.[w]; if (!b) return false;
    try { const key = slot + w; if (bufs[key]?.b !== b) { const f = dec(b); let a; try { a = ctx().createBuffer(1, f.length, RATE); a.getChannelData(0).set(f); } catch { a = ctx().createBuffer(1, f.length * 3, RATE * 3); const d = a.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = f[i / 3 | 0]; } bufs[key] = { b, a }; } if (ctx().state !== 'running') return true; stopAll(); src = ctx().createBufferSource(); src.buffer = bufs[key].a; src.connect(ac.destination); src.start(); return true; } catch { return false; }
  }
  const yue = () => { try { return speechSynthesis.getVoices().filter(v => /^(zh[-_]HK|yue)/i.test(v.lang)); } catch { return []; } };
  function robot(sex, w) {
    const L = yue(); if (!L.length) return false;
    const male = L.find(v => /aasing|wanlung|danny|\bmale|男/i.test(v.name)), fem = L.find(v => v !== male) || L[0], v = sex === 'f' ? fem : male || fem;
    const u = new SpeechSynthesisUtterance(w); u.voice = v; u.lang = v.lang; u.rate = 1.15; u.pitch = sex === 'f' ? 1.1 : v === male ? 1 : .5; stopAll(); speechSynthesis.speak(u); return true;
  }
  /* who = {me, sex}：自己把聲 → 預設錄音 → 電腦聲 */
  const say = (who, w) => { const s = who.sex === 'f' ? 'f' : 'm'; return (who.me && clip('me', w)) || (who.slot && clip(who.slot, w)) || clip(s, w) || clip('d', w) || robot(s, w); };

  /* 雲端：自己把聲淨係自己見到；預設男女聲只有遊戲主人改到，人人聽到 */
  const PER = 7;
  async function sync(db, uid, owner) {
    cols = { me: db.collection(`data/users/${uid}/voice/me`), ...Object.fromEntries(['f', 'm'].map(s => [s, db.collection(`voices/${s}/p`)])) }; api.owner = owner;
    await Promise.all(Object.keys(cols).map(async s => { try { const q = await cols[s].get(); if (!q.docs.length) return; const o = {}; for (const d of q.docs) for (const [w, b] of Object.entries(d.data().c || {})) if (WORDS.includes(w) && typeof b === 'string') o[w] = b; if (q.metadata?.fromCache && Object.keys(clips[s]).length) return; clips[s] = o; set(s, o); } catch {} }));
  }
  const save = async s => { const ok = set(s, clips[s]); if (!cols || (s !== 'me' && !api.owner)) return ok ? 'local' : 'fail'; for (let i = 0; i * PER < WORDS.length; i++) { const c = {}; for (const w of WORDS.slice(i * PER, i * PER + PER)) if (clips[s][w]) c[w] = clips[s][w]; await cols[s].doc('p' + i).set({ c }); } return 'cloud'; };

  /* 錄音：逐個字等你讀，靜低 0.35 秒就切，跟住下一個 */
  let rec = null;
  async function record(list, slot, on) {
    MUSIC.rest(true); const c = ctx(); let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); } catch (e) { MUSIC.rest(false); throw e; }
    const inp = c.createMediaStreamSource(st), N = 1024, node = c.createScriptProcessor(N, 1, 1), dt = N / c.sampleRate;
    let i = 0, pre = [], cur = null, quiet = 0, voiced = 0, t = 0, noise = [], thr = .015; const got = [];
    stopAll();
    return new Promise(done => {
      const fin = () => { if (!rec) return; rec = null; node.onaudioprocess = null; try { inp.disconnect(); node.disconnect(); } catch {} st.getTracks().forEach(x => x.stop()); MUSIC.rest(false); done(got); };
      rec = { stop: fin, back() { cur = null; pre = []; if (i) { i--; got.pop(); } on({ word: list[i], i }); } };
      st.getTracks().forEach(x => { x.onended = fin; });
      node.onaudioprocess = e => {
        const d = new Float32Array(e.inputBuffer.getChannelData(0)); let s = 0; for (const x of d) s += x * x; const v = Math.sqrt(s / d.length); t += dt; on({ level: v });
        if (t < .8) { if (t > .2) noise.push(v); return; }
        if (noise) { noise.sort((a, b) => a - b); thr = Math.min(.05, Math.max(.01, (noise[noise.length >> 1] || 0) * 3)); noise = null; on({ word: list[i], i }); return; }
        if (!cur) { pre.push(d); if (pre.length > Math.ceil(.12 / dt)) pre.shift(); if (v > thr) { cur = pre; pre = []; quiet = 0; voiced = dt; } return; }
        cur.push(d); if (v > thr * .7) { quiet = 0; voiced += dt; } else quiet += dt;
        const len = cur.length * dt; if (quiet < .35 && len < 1.8) return;
        if (voiced < .09) { cur = null; pre = [d]; return; } // 掂到咪、咳一聲
        const keep = Math.max(1, cur.length - Math.max(0, Math.floor((quiet - .1) / dt)));
        clips[slot][list[i]] = enc(polish(down(cur.slice(0, keep), c.sampleRate)).slice(0, RATE * 1.6)); got.push(list[i]); cur = null; pre = []; i++;
        if (i >= list.length) fin(); else on({ word: list[i], i });
      };
      inp.connect(node); node.connect(c.destination);
    });
  }
  const api = { WORDS, SLOT, clips, kw, say, clip, record, save, sync, owner: false, robotOK: () => yue().length > 0, get rec() { return rec; }, async wipe(s) { clips[s] = {}; return save(s); } };
  return api;
})();
