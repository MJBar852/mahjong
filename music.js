/* 背景音樂：大廳、打牌、叮牌三段原創曲。
   唔靠逐個事件開關，而係每 0.3 秒睇一次「而家應該播邊段」，所以斷線、重新載入、轉頁都唔會播錯或者疊住播 */
const MUSIC = (() => {
  const src = {}, buf = {}, VOL = { lobby: .5, play: .17, tense: .42 };
  let ac, bus, cur = null, want = () => null, ducks = new Set(), opened = false;
  // 音樂檔頭尾各多 0.25 秒同一段循環，所以由邊度起計都接得順
  const add = (n, len, b64) => { src[n] = { len, b64 }; pre(); };
  // 未撳畫面都可以預先解碼，一撳就即刻有聲；逐首嚟，費事慢機窒
  function pre() { if (!ac) return; const L = ['lobby', 'play', 'tense']; if (L.some(n => buf[n] && !buf[n].b && !buf[n].bad)) return; const n = L.find(n => src[n] && !buf[n]); if (n) decode(n); }
  function decode(n) {
    if (buf[n] || !src[n]) return; const { len, b64 } = src[n]; buf[n] = { len };
    try {
      const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
      const ok = b => { buf[n].b = b; src[n].b64 = ''; tick(); pre(); }, bad = () => { buf[n].bad = true; pre(); };
      const p = ac.decodeAudioData(a.buffer, ok, bad); p?.catch?.(() => {});
    } catch { buf[n].bad = true; }
  }
  function off(fade = .5) { if (!cur) return; const c = cur, t = ac.currentTime; cur = null; try { c.g.gain.cancelScheduledValues(t); c.g.gain.setTargetAtTime(0, t, fade / 4); c.s.stop(t + fade + .2); c.s.onended = () => c.g.disconnect(); } catch {} }
  function tick() {
    if (!opened) return;
    try {
      let n = want(); if (document.hidden) n = null;
      if (!n) { off(.25); return; }
      if (ac.state !== 'running') { ac.resume()?.catch?.(() => {}); return; }
      const v = ducks.size ? .22 : 1; if (bus.v !== v) { bus.v = v; bus.gain.setTargetAtTime(v, ac.currentTime, .15); }
      if (cur?.n === n) return;
      decode(n); if (!buf[n]?.b) return; // 未準備好就繼續播緊嗰首，唔好靜咗
      off(n === 'tense' ? .3 : .8);
      const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime; s.buffer = buf[n].b; s.loop = true; s.loopStart = .1; s.loopEnd = .1 + buf[n].len;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(VOL[n], t + (n === 'tense' ? .15 : .25)); s.connect(g).connect(bus); s.start(t, .25); cur = { n, s, g };
    } catch {}
  }
  /* iPhone：側邊靜音掣會熄晒網頁聲，除非當自己係「播緊媒體」。新機用 audioSession，舊機靠一段無聲循環 */
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); let hush; const rests = new Set();
  const sess = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch {} };
  function media() {
    if (rests.size) return; sess('playback'); if (!IOS) return;
    try { if (!hush) { hush = new Audio(SILENT); hush.loop = true; hush.setAttribute('playsinline', ''); } if (hush.paused && !document.hidden) hush.play().catch(() => {}); } catch {}
  }
  const SILENT = (() => { const n = 8000, h = [0x46464952, 36 + n, 0x45564157, 0x20746d66, 16, 0x10001, 8000, 8000, 0x80001, 0x61746164, n], v = new DataView(new ArrayBuffer(44)); h.forEach((x, i) => v.setUint32(i * 4, x, true)); return 'data:audio/wav;base64,' + btoa(String.fromCharCode(...new Uint8Array(v.buffer)) + '\x80'.repeat(n)); })();
  const rest = (v, who = 'rec') => { rests[v ? 'add' : 'delete'](who); if (rests.size) { try { hush?.pause(); } catch {} sess(rests.has('talk') ? 'play-and-record' : 'auto'); } else if (!v) media(); }; // 錄音嗰陣要讓返個咪出嚟
  // 瀏覽器規定要玩家掂過畫面先可以出聲
  function open() {
    media(); try { make(); opened = true; if (ac.state !== 'running') ac.resume()?.then?.(tick, () => {}); } catch { return; }
    tick();
  }
  function make() { if (ac) return; ac = new (window.AudioContext || window.webkitAudioContext)(); bus = ac.createGain(); bus.v = 1; bus.connect(ac.destination); ac.onstatechange = () => { if (ac.state === 'running') opened = true; tick(); }; if (ac.state === 'running') opened = true; }
  try { make(); } catch {}
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, open, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { try { hush?.pause(); } catch {} } else if (hush) media(); tick(); }); setInterval(tick, 300);
  return { add, tick, open, rest, rule(f) { want = f; }, SILENT, duck(v, who = 'yay') { if (ducks.has(who) === !!v) return; ducks[v ? 'add' : 'delete'](who); tick(); }, get on() { return cur ? cur.n : null; }, get locked() { return !opened || ac?.state !== 'running'; }, get ctx() { return ac; }, buf };
})();
