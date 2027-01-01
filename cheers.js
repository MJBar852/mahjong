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

  /* 超過 30 番：近鏡碰樽，遠處海面同時放四個煙花，第一、二下碰樽啱啱好同爆開夾正。位置全部用時間直接計，慢機都唔會拖長。
     at 起飛秒數、x y 爆開位置（佔畫面幾多）、r 大細、n 粒數、c 顏色由外到內、k 款式 */
  const RISE = .95, LIFE = 2.5, MS30 = 7500, SEA = .8, GOLD = '#ffd766', SILVER = '#eef4ff', MID = '#2f7bff', LIGHT = '#8fd0ff';
  const SHOW = [{ at: HIT1 - RISE, x: .15, y: .3, r: .38, n: 210, c: [GOLD, '#fff3c4', GOLD], k: 'ball' }, { at: HIT2 - RISE, x: .85, y: .28, r: .4, n: 220, c: [MID, LIGHT, SILVER], k: 'ball' }, { at: 2.8, x: .2, y: .26, r: .36, n: 180, c: [LIGHT, GOLD, SILVER], k: 'ring' }, { at: 4, x: .53, y: .27, r: .52, n: 230, c: [SILVER, LIGHT, GOLD], k: 'willow' }];
  // 遠處海港夜景，樓高同窗燈固定，唔使載圖
  const city = () => { let p = '', l = '', x = 0, i = 0; while (x < 1000) { const w = 16 + (i * 37) % 23, h = 24 + (i * 53) % 46 + (i % 9 === 4 ? 46 : 0), y = 130 - h; p += `M${x} 130V${y}${i % 9 === 4 ? `l${w / 2} -18l${w / 2} 18` : i % 4 === 1 ? `l${w} -8v8` : `h${w}`}V130z`; for (let a = x + 4; a < x + w - 3; a += 5) for (let b = y + 6; b < 126; b += 7) if ((a * 7 + b * 13 + i * 5) % 5 < 2) l += `M${a} ${b}h2v2.4h-2z`; x += w + (i % 3 ? 0 : 3); i++; } return `<svg class="city" viewBox="0 0 1000 130" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="${p}" fill="#050a22"/><path d="${l}" fill="#ffe09a" opacity=".55"/></svg>`; };
  function fireworks(cv, still) {
    const g = cv.getContext('2d'), W = cv.clientWidth, H = cv.clientHeight, D = Math.min(devicePixelRatio || 1, 2), Z = Math.min(W, H), ground = H * SEA; if (!g || !W) return () => {};
    cv.width = W * D; cv.height = H * D; g.scale(D, D); g.lineCap = 'round';
    const B = SHOW.map(s => ({ ...s, X: s.x * W, Y: s.y * H, R: s.r * Z, P: Array.from({ length: s.n }, (_, i) => {
      const L = i % s.c.length, a = i * 2.39996 + Math.random() * .12, u = s.k === 'ring' && !L ? 1 : Math.sqrt(1 - ((i + .5) / s.n * 2 - 1) ** 2) * .55 + .45 * Math.random() ** .4, v = (s.k === 'ring' && !L ? 1 : [1, .72, .42][L] * u), q = s.k === 'ring' && !L ? .42 : 1;
      const x = Math.cos(a) * v, y = Math.sin(a) * v * q; return { L, x: q < 1 ? x * .94 + y * .34 : x, y: q < 1 ? y * .94 - x * .34 : y, f: i % 3, e: .8 + Math.random() * .2 }; }) }));
    const glow = (x, y, r, c, a) => { if (a <= 0) return; const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, c); d.addColorStop(1, c + '00'); g.globalAlpha = a; g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); };
    const draw = T => {
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
      for (const b of B) {
        const t = still ? RISE + .75 : T - b.at; if (t < 0 || t > RISE + LIFE) continue;
        if (t < RISE || still) { // 由地面標上去：地面一下火花，跟住拖住條尾
          const pos = s => { const q = 1 - (1 - Math.max(0, Math.min(1, s / RISE))) ** 2; return [b.X + (1 - q) * (W / 2 - b.X) * .22 + Math.sin(s * 22) * Z * .003, ground + (b.Y - ground) * q]; };
          const m = still ? RISE : t; glow(...pos(0), Z * .16, GOLD, still ? .4 : Math.max(0, 1 - t / .45));
          if (!still && t < .4) { g.strokeStyle = GOLD; g.lineWidth = Z * .004; g.globalAlpha = 1 - t / .4; g.beginPath(); const [x0] = pos(0); for (let i = 0; i < 12; i++) { const a = Math.PI * (1.08 + i * .076), r = Z * .15 * (t / .4) * (.6 + i * 7 % 5 / 8); g.moveTo(x0 + Math.cos(a) * r * .6, ground + Math.sin(a) * r * .6); g.lineTo(x0 + Math.cos(a) * r, ground + Math.sin(a) * r); } g.stroke(); }
          for (let i = 0; i < 9; i++) { const [x1, y1] = pos(m - i * .03), [x2, y2] = pos(m - (i + 1) * .03); g.strokeStyle = i < 2 ? '#fff' : GOLD; g.globalAlpha = (1 - i / 9) * (still ? .35 : .95); g.lineWidth = Z * .0095 * (1 - i / 11); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
          if (!still) { glow(...pos(t), Z * .05, SILVER, .9); continue; }
        }
        const s = t - RISE, K = b.k === 'willow' ? 2.1 : 2.3, G = b.k === 'willow' ? .28 : .09, far = a => (1 - Math.exp(-K * Math.max(0, a))) * b.R, drop = a => G * Z * Math.max(0, a) ** 2 * .5;
        glow(b.X, b.Y, b.R * 1.5, '#ffffff', .85 * Math.max(0, 1 - s / .22)); glow(b.X, b.Y, b.R * 1.9, b.c[0], .2 * Math.max(0, 1 - s / 1.5)); g.save(); g.beginPath(); g.rect(0, ground, W, H); g.clip(); g.translate(0, ground); g.scale(1, .45); glow(b.X, 0, b.R * 1.3, b.c[0], .6 * Math.max(0, 1 - s / 1.6)); g.restore(); // 一下閃光，映落海面
        const fade = s < LIFE * .45 ? 1 : Math.max(0, 1 - (s - LIFE * .45) / (LIFE * .55)) ** 1.3, tail = b.k === 'willow' ? .09 : .1, N = 6;
        b.c.forEach((c, L) => { for (let f = 0; f < 3; f++) {
          const tw = s > 1 ? .45 + .55 * Math.abs(Math.sin(s * 15 + f * 2.1 + L)) : 1, P = b.P.filter(p => p.L === L && p.f === f);
          for (let i = N - 1; i >= 0; i--) { const a1 = s - i * tail, a2 = a1 - tail; if (a1 <= 0) continue; g.beginPath(); for (const p of P) { const r1 = far(a1 * p.e), r2 = far(a2 * p.e); g.moveTo(b.X + p.x * r1, b.Y + p.y * r1 + drop(a1)); g.lineTo(b.X + p.x * r2, b.Y + p.y * r2 + drop(Math.max(0, a2))); } g.strokeStyle = c; g.globalAlpha = fade * tw * (1 - i / N) * .9; g.lineWidth = Z * .0052 * (1 - i / N * .6); g.stroke(); }
          g.beginPath(); for (const p of P) { const r = far(s * p.e), x = b.X + p.x * r, y = b.Y + p.y * r + drop(s); g.moveTo(x, y); g.lineTo(x + .01, y); } g.globalAlpha = fade * tw * .28; g.strokeStyle = c; g.lineWidth = Z * .022; g.stroke(); g.globalAlpha = fade * tw; g.strokeStyle = s < .5 ? '#fff' : c; g.lineWidth = Z * .0085; g.stroke();
        } });
      }
    };
    let id = 0; const t0 = performance.now(), loop = () => { draw((performance.now() - t0) / 1000); id = requestAnimationFrame(loop); }; still ? draw(0) : loop(); return () => cancelAnimationFrame(id);
  }

  function sound(ac, big) {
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
    if (big) for (const s of SHOW) { // 煙花：嘶一聲升空，砰一聲爆開，跟住劈劈啪啪
      const t = t0 + s.at, b = t + RISE, v = s.k === 'willow' ? 1 : .75; osc('sine', 500, t, RISE, 2100).connect(env(t, .25, .045, RISE - .25)).connect(out); noise(t, RISE - .3, 'bandpass', 2400, .7, .09, .25);
      osc('sine', 130, b, .7, 34).connect(env(b, .004, .8 * v, .65)).connect(out); noise(b, .55, 'lowpass', 420, .6, .9 * v, .004); noise(b, .12, 'highpass', 1800, .5, .2 * v, .002);
      for (let i = 0; i < 16; i++) noise(b + .45 + Math.random() * 1.3, .025, 'bandpass', 3000 + Math.random() * 3500, 1.5, .16 * v, .001);
    }
    return () => { try { out.gain.setTargetAtTime(0, ac.currentTime, .05); setTimeout(() => lim.disconnect(), 400); } catch {} };
  }

  /* 播一次；撳一下就跳過；must 就一定要播完。host 係放動畫嘅元素，ac 冇畀就靜音 */
  function play(host, ac, fast = 1, must = false, big = false, txt = null) {
    return new Promise(done => {
      const e = document.createElement('div'); e.className = 'cheers'; e.setAttribute('role', 'img'); e.setAttribute('aria-label', '食糊慶祝，兩支啤酒碰樽' + (big ? '，遠處放煙花' : ''));
      e.innerHTML = `${big ? `<canvas class="fw"></canvas>${city()}` : ''}<div class="btl" style="--s:-1">${bottle(0)}</div><div class="btl" style="--s:1">${bottle(1)}</div><b class="hit" style="--t:${HIT1}s"></b><b class="hit" style="--t:${HIT2}s"></b><div class="yay">Cheers！</div>${Array.from({ length: 80 }, () => { const r = Math.random; return `<i class="cf" style="left:${r() * 100}%;background:${COL[r() * 5 | 0]};--d:${(POP + .2 + r() * 1.5).toFixed(2)}s;--l:${(1.5 + r() * .9).toFixed(2)}s;--x:${(r() * 16 - 8).toFixed(1)};--r:${(r() * 1400 - 700) | 0}deg;--a:${(.6 + r()).toFixed(2)}"></i>`; }).join('')}${txt ? `<div class="wtop">${txt.top}</div><div class="wmid${txt.many ? ' many' : ''}">${txt.mid}${txt.sub ? `<small>${txt.sub}</small>` : ''}</div>` : ''}${must ? '' : '<small class="skip">撳一下跳過</small>'}`;
      host.append(e); MUSIC.duck(true); let off, over = false, halt; if (ac) try { off = sound(ac, big); } catch {}
      const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
      const end = skip => { if (over) return; over = true; clearTimeout(tm); halt?.(); if (skip) off?.(); e.remove(); MUSIC.duck(false); done(); }, tm = setTimeout(end, (big ? MS30 : MS) / fast);
      if (still) e.classList.add('still'); if (big) { e.classList.add('big'); try { halt = fireworks(e.querySelector('.fw'), still); } catch {} }
      e.addEventListener('click', ev => { ev.stopPropagation(); if (!must) end(true); });
    });
  }
  return { play, sound, MS, MS30 };
})();
