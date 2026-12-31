/* 贏牌慶祝：兩支啤酒升起、45 度碰樽、開蓋、再碰、紙碎同歡呼聲。圖同聲都係即時畫、即時整 */
const CHEERS = (() => {
  const MS = 5400, HIT1 = 1.25, POP = 1.85, HIT2 = 2.75, COL = ['#ffd21f', '#ffffff', '#1f6fe0', '#ffe680', '#5aa9ff'];
  const bottle = i => `<svg viewBox="0 0 100 340" aria-hidden="true"><defs><linearGradient id="cg${i}"><stop offset="0" stop-color="#0c4a25"/><stop offset=".22" stop-color="#2f9a52"/><stop offset=".55" stop-color="#17733a"/><stop offset="1" stop-color="#083519"/></linearGradient><clipPath id="cc${i}"><path d="M6 168h88v124H6z"/></clipPath></defs>
<path d="M37 14h26v66c0 24 31 34 31 72v168q0 16-16 16H22q-16 0-16-16V152c0-38 31-48 31-72z" fill="url(#cg${i})"/><rect x="34" y="10" width="32" height="12" rx="4" fill="#1d7a40"/>
<path d="M36 40h28v38c0 8 3 14 7 19H29c4-5 7-11 7-19z" fill="#f4f7ff"/><path d="M36 46h28v7H36z" fill="#1c55b8"/><path d="M33 88h34l4 9H29z" fill="#e8b923"/>
<g clip-path="url(#cc${i})"><rect x="6" y="168" width="88" height="124" fill="#f7f9ff"/><path d="M6 168h88v13H6zM6 279h88v13H6z" fill="#1c55b8"/><path d="M6 181h88v4H6zM6 275h88v4H6z" fill="#e8b923"/><ellipse cx="50" cy="230" rx="38" ry="33" fill="#1c55b8"/><ellipse cx="50" cy="230" rx="34" ry="29" fill="none" stroke="#ffd75e" stroke-width="1.8"/><text x="50" y="240" text-anchor="middle" font-size="29" font-weight="900" font-family="'Noto Serif TC','Songti TC',serif" fill="#fff">藍妹</text></g>
<path d="M15 158c0-20 14-32 22-46" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/><path d="M14 172v116" stroke="#fff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/></svg>
<svg class="cap" viewBox="0 0 44 20" aria-hidden="true"><path d="M5 4q17-6 34 0l4 12-4 3-4-3-4 3-4-3-5 3-5-3-4 3-4-3-4 3-4-3z" fill="#ffd75e" stroke="#a97c10"/></svg>
<div class="foam">${Array.from({ length: 14 }, (_, k) => `<i style="--x:${((k * 37) % 100 - 50) / 10};--y:${4 + (k * 53) % 9};--z:${1 + (k * 29) % 18 / 10};--k:${k % 7}"></i>`).join('')}</div>`;

  function sound(ac) {
    const out = ac.createGain(), t0 = ac.currentTime + .03; out.gain.value = .75;
    const lim = ac.createDynamicsCompressor(); out.connect(lim).connect(ac.destination);
    const nb = ac.createBuffer(1, ac.sampleRate * 2.6, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const env = (t, a, v, d) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); return g; };
    const osc = (ty, f, t, d, to) => { const o = ac.createOscillator(); o.type = ty; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); o.start(t); o.stop(t + d + .1); return o; };
    const noise = (t, d, ty, f, q, v, a = .005) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = nb; b.type = ty; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(env(t, a, v, d)).connect(out); s.start(t); s.stop(t + a + d); };
    const clink = t => { for (const [f, v, d] of [[2093, .2, .7], [3310, .14, .5], [5240, .09, .35], [7030, .05, .2]]) osc('sine', f, t, d).connect(env(t, .002, v, d)).connect(out); };
    clink(t0 + HIT1); clink(t0 + HIT2);
    for (const d of [0, .09]) { const t = t0 + POP + d; osc('sine', 620, t, .12, 110).connect(env(t, .002, .5, .12)).connect(out); noise(t, .06, 'bandpass', 1800, .8, .4); }
    noise(t0 + POP + .1, 1.3, 'highpass', 5200, .5, .09, .04);
    // 「der der！」：兩下銅管和弦
    for (const [at, d, ch] of [[HIT2 + .08, .2, [392, 493.88, 587.33]], [HIT2 + .38, 1.15, [523.25, 659.26, 783.99, 1046.5]]]) for (const f of ch) {
      const t = t0 + at, b = ac.createBiquadFilter(); b.type = 'lowpass'; b.Q.value = 1; b.frequency.setValueAtTime(700, t); b.frequency.linearRampToValueAtTime(3200, t + .05); b.frequency.linearRampToValueAtTime(1300, t + d);
      const g = env(t, .02, .1, d); b.connect(g).connect(out); osc('sawtooth', f, t, d).connect(b); osc('sawtooth', f * 1.006, t, d).connect(b);
    }
    // 一班人歡呼：多把聲「yeah」，加少少拍手
    const c = t0 + HIT2 + .3, bus = ac.createGain(); bus.gain.value = 4; for (const [f, q, v] of [[640, 5, 1], [1250, 7, .7], [2600, 8, .35]]) { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.setValueAtTime(f * .75, c); b.frequency.linearRampToValueAtTime(f, c + .35); b.Q.value = q; const g = ac.createGain(); g.gain.value = v; bus.connect(b).connect(g).connect(out); }
    for (let i = 0; i < 11; i++) { const t = c + i * .023, f = 150 + i * 27, o = osc('sawtooth', f, t, 1.9, f * .8); o.frequency.cancelScheduledValues(t); o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.45, t + .35); o.frequency.linearRampToValueAtTime(f * 1.05, t + 1.9); o.connect(env(t, .15, .13, 1.7)).connect(bus); }
    noise(c, 1.8, 'bandpass', 1500, .6, .22, .25); for (let i = 0; i < 22; i++) noise(c + .2 + i * .085 + Math.random() * .04, .035, 'bandpass', 1300 + Math.random() * 900, 1.2, .4, .002);
    return () => { try { out.gain.setTargetAtTime(0, ac.currentTime, .05); setTimeout(() => lim.disconnect(), 400); } catch {} };
  }

  /* 播一次；撳一下就跳過；must 就一定要播完。host 係放動畫嘅元素，ac 冇畀就靜音 */
  function play(host, ac, fast = 1, must = false) {
    return new Promise(done => {
      const e = document.createElement('div'); e.className = 'cheers'; e.setAttribute('role', 'img'); e.setAttribute('aria-label', '食糊慶祝，兩支啤酒碰樽');
      e.innerHTML = `<div class="btl" style="--s:-1">${bottle(0)}</div><div class="btl" style="--s:1">${bottle(1)}</div><b class="hit" style="--t:${HIT1}s"></b><b class="hit" style="--t:${HIT2}s"></b><div class="yay">Cheers！</div>${Array.from({ length: 80 }, () => { const r = Math.random; return `<i class="cf" style="left:${r() * 100}%;background:${COL[r() * 5 | 0]};--d:${(POP + .2 + r() * 1.5).toFixed(2)}s;--l:${(1.5 + r() * .9).toFixed(2)}s;--x:${(r() * 16 - 8).toFixed(1)};--r:${(r() * 1400 - 700) | 0}deg;--a:${(.6 + r()).toFixed(2)}"></i>`; }).join('')}${must ? '' : '<small>撳一下跳過</small>'}`;
      host.append(e); MUSIC.duck(true); let off, over = false; if (ac) try { off = sound(ac); } catch {}
      const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
      const end = skip => { if (over) return; over = true; clearTimeout(tm); if (skip) off?.(); e.remove(); MUSIC.duck(false); done(); }, tm = setTimeout(end, MS / fast);
      if (still) e.classList.add('still');
      e.addEventListener('click', ev => { ev.stopPropagation(); if (!must) end(true); });
    });
  }
  return { play, sound, MS };
})();
