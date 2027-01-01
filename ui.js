{
const { kind, kname, WIND, FANS, cat, defFan, waits, counts, AI, Match } = MJ;
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const FAST = window.MJ_FAST || 1, sleep = ms => new Promise(r => setTimeout(r, ms / FAST));
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('tw16.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { v == null ? localStorage.removeItem('tw16.' + k) : localStorage.setItem('tw16.' + k, JSON.stringify(v)); } catch {} } };
const $m = n => (n < 0 ? '−$' : '$') + Math.abs(n);

/* ---------- 牌面 ---------- */
{
  const R = '#c9302c', G = '#15803d', B = '#1d4f91', K = '#1b2430';
  const tx = (c, y, s, f) => `<text x="30" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" font-family="'Noto Serif TC','Songti TC',serif" font-weight="900">${c}</text>`;
  const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * .62}" fill="none" stroke="#fffdf3" stroke-width="${r * .16}"/><circle cx="${x}" cy="${y}" r="${r * .24}" fill="#fffdf3"/>`;
  const bam = (x, y, c, h = 20, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-3.6" y="${-h / 2}" width="7.2" height="${h}" rx="3.4" fill="${c}"/><rect x="-4.6" y="-1.6" width="9.2" height="3.2" rx="1.6" fill="${c}"/><path d="M-.6 ${-h / 2 + 3}V-3M-.6 3V${h / 2 - 3}" stroke="#fffdf3" stroke-width="1.3" stroke-linecap="round"/></g>`;
  const P = [[[30, 40, 21, R]], [[30, 22, 12, G], [30, 58, 12, B]], [[15, 17, 9.5, B], [30, 40, 9.5, R], [45, 63, 9.5, G]], [[18, 22, 10, B], [42, 22, 10, G], [18, 58, 10, G], [42, 58, 10, B]], [[16, 18, 9, B], [44, 18, 9, G], [30, 40, 9, R], [16, 62, 9, G], [44, 62, 9, B]], [[18, 17, 9, G], [42, 17, 9, G], [18, 42, 9, R], [42, 42, 9, R], [18, 63, 9, R], [42, 63, 9, R]], [[13, 13, 7.5, G], [30, 21, 7.5, G], [47, 29, 7.5, G], [18, 47, 8, R], [42, 47, 8, R], [18, 66, 8, R], [42, 66, 8, R]], [13, 31, 49, 67].flatMap(y => [[18, y, 8, B], [42, y, 8, B]]), [[15, G], [40, R], [65, B]].flatMap(([y, c]) => [12, 30, 48].map(x => [x, y, 8, c]))];
  const S2 = [null, [[30, 23, G, 26], [30, 57, G, 26]], [[30, 22, R, 24], [18, 57, G, 24], [42, 57, G, 24]], [[18, 22, G, 25], [42, 22, B, 25], [18, 58, B, 25], [42, 58, G, 25]], [[15, 20, G, 23], [45, 20, B, 23], [30, 40, R, 23], [15, 60, B, 23], [45, 60, G, 23]], [12, 30, 48].flatMap(x => [[x, 22, G, 25], [x, 58, B, 25]]), [[30, 14, R], ...[12, 30, 48].flatMap(x => [[x, 40, G], [x, 65, B]])], [[11, 23, G, 25], [49, 23, G, 25], [23, 23, G, 23, 32], [37, 23, G, 23, -32], [11, 57, B, 25], [49, 57, B, 25], [23, 57, B, 23, -32], [37, 57, B, 23, 32]], [[12, R], [30, B], [48, G]].flatMap(([x, c]) => [15, 40, 65].map(y => [x, y, c]))];
  const bird = `<path d="M14 66C10 50 16 36 27 32 25 22 33 13 42 17l8 5-8 3c4 14-1 28-14 32z" fill="${G}"/><path d="M22 40c8 2 12 8 10 16-8 0-13-6-10-16z" fill="${R}"/><path d="M14 66l-4 8M19 63l0 11M25 60l5 13" stroke="${B}" stroke-width="3.5" stroke-linecap="round"/><circle cx="40" cy="21.5" r="2" fill="#fffdf3"/>`;
  // 一筒：啤酒樽蓋（21 齒皇冠蓋，藍底金邊）
  const ring = (n, a, b) => Array.from({ length: n * 2 }, (_, i) => { const t = i * Math.PI / n, r = i % 2 ? b : a; return `${(30 + r * Math.sin(t)).toFixed(1)} ${(40 - r * Math.cos(t)).toFixed(1)}`; }).join('L');
  const cap = `<path d="M${ring(21, 26.5, 22.8)}z" fill="#e6b766" stroke="#94693d" stroke-width="1.6" stroke-linejoin="round"/><circle cx="30" cy="40" r="20.5" fill="#fff3c4"/><circle cx="30" cy="40" r="18.8" fill="#201b56"/><circle cx="30" cy="40" r="14.6" fill="none" stroke="#fcde90" stroke-width="1.6"/><path d="M${ring(5, 10.5, 4.4)}z" fill="#fcde90"/><path d="M15.5 34a16 16 0 0 1 9-9.4" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.4" stroke-linecap="round"/>`;
  const f = k => k < 9 ? tx('一二三四五六七八九'[k], 36, 31, K) + tx('萬', 71, 33, R) : k === 9 ? cap : k < 18 ? P[k - 9].map(a => dot(...a)).join('') : k === 18 ? bird : k < 27 ? S2[k - 18].map(a => bam(...a)).join('')
    : k < 31 ? tx(WIND[k - 27], 56, 46, K) : k === 31 ? tx('中', 56, 46, R) : k === 32 ? tx('發', 56, 46, G) : k === 33 ? `<rect x="11" y="13" width="38" height="54" rx="4" fill="none" stroke="${B}" stroke-width="4"/><rect x="17" y="19" width="26" height="42" rx="2" fill="none" stroke="${B}" stroke-width="1.5"/>`
      : tx('春夏秋冬梅蘭竹菊'[k - 34], 66, 32, k < 38 ? R : B) + `<g transform="translate(42 19)">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-7" rx="4.6" ry="6" fill="${k < 38 ? '#ef7f8d' : '#7fa9e0'}" transform="rotate(${a})"/>`).join('')}<circle r="3.4" fill="#f4c542"/></g><text x="14" y="26" font-size="20" font-weight="800" text-anchor="middle" fill="${k < 38 ? R : B}">${(k - 34) % 4 + 1}</text>`;
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Array.from({ length: 42 }, (_, k) => `<symbol id="k${k}" viewBox="0 0 60 80">${f(k)}</symbol>`).join('')}</svg>`);
}
const T = (k, cls = '', at = '') => k == null ? `<span class="t bk ${cls}" ${at}></span>` : `<span class="t ${cls}" ${at} title="${kname(k)}"><svg aria-label="${kname(k)}"><use href="#k${k}"/></svg></span>`;

/* ---------- 開房 ---------- */
const base = { name: '你', x: 5, y: 1, rounds: 1, flowPass: false, multi: true, sec: 15, preset: '', fan: defFan(), mute: false, sex: '', ex: 'dice', music: true, hear: true, v: 2 };
const old51 = c => { if (!c.v && c.x === 10 && c.y === 2) { c.x = 5; c.y = 1; } c.v = 2; return c; }; // 舊預設 10／2 轉做 5／1，淨係轉一次
let cfg = { ...base, ...old51(store.get('cfg', { x: 5, y: 1 })) }; cfg.fan = { ...defFan(), ...cfg.fan };
let presets = store.get('presets', {}), ids = store.get('ids', {}); // 番數表：名 → 番數；名 → 雲端文件
if (cfg.preset && !presets[cfg.preset]) cfg.preset = '';
if (!cfg.preset && cfg.fan.缺一門 === 6) cfg.fan.缺一門 = 5; // 舊原廠值
if (!cfg.preset && FANS.some(f => cfg.fan[f[0]] !== f[1])) { presets['我嘅番數'] = cfg.fan; cfg.preset = '我嘅番數'; store.set('presets', presets); }
let net = null; const keep = () => { store.set('cfg', cfg); net?.saveCfg(); }, D = defFan();
const num = (v, max) => Math.max(0, Math.min(max, Math.round(+v) || 0));
const pick = n => { cfg.preset = presets[n] ? n : ''; cfg.fan = { ...D, ...(presets[cfg.preset] || {}) }; keep(); };
/* 雲端儲存：跟 Claude 帳戶，每人只睇到自己嗰份 */
let col = null; const cloud = t => { $('#cloud').textContent = t; };
const put1 = async n => { ids[n] = ids[n] || 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); await col.doc(ids[n]).set({ name: n, fan: JSON.stringify(presets[n]) }); store.set('ids', ids); };
async function sync() {
  try {
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); const id = user && await user.id(); if (!db || !id) return;
    await sync2(db, id, !!await user.isOwner?.(), '已登入 Claude 帳戶，永久儲存');
  } catch { cloud(col ? '雲端暫時連唔到，已儲存喺呢部機' : '儲存喺呢部機'); }
}
async function sync2(db, id, owner, text) {
    const c = db.collection('data/users/' + id), snap = await c.get(), cached = snap.metadata?.fromCache; col = c;
    const seen = new Set(snap.docs.map(d => d.id));
    if (!cached) for (const n in ids) if (!seen.has(ids[n])) { delete ids[n]; delete presets[n]; } // 其他機已刪除
    for (const d of snap.docs) { const v = d.data(); let f; try { f = JSON.parse(v.fan); } catch { continue; } for (const n in ids) if (ids[n] === d.id && n !== v.name) { delete ids[n]; delete presets[n]; } if (typeof v.name !== 'string' || !v.name) continue; presets[v.name] = Object.fromEntries(FANS.map(([k, z]) => [k, k in f ? num(f[k], 999) : z])); ids[v.name] = d.id; }
    if (!cached) for (const n in presets) if (!ids[n]) await put1(n);
    store.set('presets', presets); store.set('ids', ids); pick(cfg.preset); VOICE.sync(db, id, owner).then(() => { lobby(); if (!$('#voicev').hidden && !VOICE.rec) vdraw(); }); cloud(text); lobby();
}
$('#fan').innerHTML = $('#cfan').innerHTML = [9, 7, 25, 32].map((k, i) => T(k, '', `style="--d:${i - 1.5};--i:${i}"`)).join(''); // 一筒、八萬、八索、發財：一同發發發
$('#chips').innerHTML = [[5, 1], [10, 2], [20, 5], [50, 10]].map(([a, b]) => `<button class="q" data-c="${a},${b}">${a}／${b}</button>`).join('');
function lobby() {
  $('#name').value = cfg.name; $('#x').value = cfg.x; $('#y').value = cfg.y; eg();
  document.querySelectorAll('.seg').forEach(s => s.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === JSON.stringify(cfg[s.dataset.k]))));
  $('#preset').innerHTML = `<option value="">原廠預設</option>` + Object.keys(presets).map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join(''); $('#preset').value = cfg.preset;
  { const n = Object.keys(VOICE.clips.me).length; $('#vst').textContent = n ? `已錄 ${n}／${VOICE.WORDS.length} 個字，打牌用你把聲` : '未錄，會用遊戲預設錄音'; $('#vopen').textContent = n ? '試聽／重錄' : '錄自己把聲'; }
  $('#exs').textContent = { off: '擲骰只係開牌，補完花直接開打', dice: '擲中 14 種彩骰組合先換，每鋪約 25% 機會', all: '每鋪都換，紅骰決定張數' }[cfg.ex];
  $('#resume').hidden = !store.get('match');
}
/* 番數設定頁：改草稿，撳儲存先生效 */
let dr = null, dirty = false, arm = '';
const GR = [['花', n => cat(n) === '花'], ['字', n => cat(n) === '字'], ...[...new Set(FANS.map(f => f[1]))].map(d => [`牌型：原廠 ${d} 番`, (n, z) => cat(n) === '牌型' && z === d])];
function fans() {
  const q = $('#fq').value.trim(), c = FANS.filter(f => dr[f[0]] !== f[1]).length;
  $('#fst').textContent = `而家改緊「${cfg.preset || '原廠預設'}」，同原廠有 ${c} 項唔同。填 0 即係唔計。莊番固定係 1、3、5、7 咁加。`;
  $('#ftab').innerHTML = GR.map(([t, ok]) => { const L = FANS.filter(([n, d, , x]) => ok(n, d) && (!q || (n + x).includes(q))); return L.length ? `<h3>${t}</h3>` + L.map(([n, d, , x]) => `<div class="fr ${dr[n] !== d ? 'ch' : ''}" data-n="${n}"><div>${n}<small>${x}${dr[n] !== d ? `（原廠 ${d}）` : ''}</small></div><input type="number" min="0" max="999" inputmode="numeric" value="${dr[n]}" aria-label="${n}番數"><button class="q" aria-label="還原${n}" ${dr[n] === d ? 'disabled' : ''}>↺</button></div>`).join('') : ''; }).join('') || '<p>搵唔到呢個番種</p>';
  $('#pdel').hidden = !cfg.preset;
}
const eg = () => { $('#eg').textContent = `例如 10 番 = $${cfg.x} + 10 × $${cfg.y} = $${cfg.x + 10 * cfg.y}`; };
const msg = t => { $('#pmsg').textContent = t; };
$('#name').oninput = e => { cfg.name = e.target.value.trim() || '你'; keep(); };
for (const k of ['x', 'y']) { $('#' + k).oninput = e => { cfg[k] = num(e.target.value, 99999); eg(); keep(); }; $('#' + k).onblur = e => { e.target.value = cfg[k]; }; }
$('#chips').onclick = e => { const c = e.target.dataset.c; if (c) { [cfg.x, cfg.y] = c.split(',').map(Number); keep(); lobby(); } };
document.querySelectorAll('.seg').forEach(s => s.onclick = e => { const v = e.target.dataset.v; if (v != null) { cfg[s.dataset.k] = JSON.parse(v); s.classList.remove('bad'); keep(); lobby(); } });
$('#preset').onchange = e => { pick(e.target.value); lobby(); };
$('#edit').onclick = () => { dr = { ...cfg.fan }; dirty = false; arm = ''; $('#fq').value = ''; $('#pname').value = cfg.preset || '我嘅番數'; msg(''); fans(); $('#lobby').hidden = true; $('#fanv').hidden = false; scrollTo(0, 0); };
$('#fq').oninput = fans;
$('#ftab').addEventListener('input', e => { if (e.target.value !== '') { dr[e.target.closest('.fr').dataset.n] = num(e.target.value, 999); dirty = true; arm = ''; msg('有更改未儲存'); } });
$('#ftab').addEventListener('change', e => { const n = e.target.closest('.fr').dataset.n; dr[n] = num(e.target.value, 999); fans(); });
$('#ftab').addEventListener('click', e => { if (e.target.tagName === 'BUTTON') { const n = e.target.closest('.fr').dataset.n; dr[n] = D[n]; dirty = true; fans(); msg('有更改未儲存'); } });
$('#pall').onclick = () => { dr = defFan(); dirty = true; fans(); msg('已還原原廠設定，撳儲存先會生效'); };
const leave = () => { $('#fanv').hidden = true; $('#lobby').hidden = false; lobby(); };
$('#pback').onclick = () => { if (dirty && arm !== 'back') { arm = 'back'; return msg('有更改未儲存，再撳一次返回就會放棄'); } leave(); };
$('#psave').onclick = async () => {
  const n = $('#pname').value.trim(); if (!n || n === '原廠預設') return msg('請輸入番數表名稱');
  if (presets[n] && n !== cfg.preset && arm !== n) { arm = n; return msg(`已經有「${n}」，再撳一次儲存就會取代`); }
  presets[n] = { ...dr }; pick(n); store.set('presets', presets); dirty = false; arm = ''; fans(); if (!col) return msg(`已儲存「${n}」喺呢部機`);
  msg('儲存緊…'); try { await put1(n); msg(`已永久儲存「${n}」到你嘅帳戶`); } catch { msg(`已儲存喺呢部機，但雲端未儲存到，遲啲再撳一次儲存`); }
};
$('#pdel').onclick = async () => {
  const n = cfg.preset; if (arm !== 'del') { arm = 'del'; return msg(`再撳一次刪除「${n}」`); }
  const id = ids[n]; if (col && id) try { await col.doc(id).delete(); } catch { arm = ''; return msg('雲端刪除唔到，請再試'); }
  delete presets[n]; delete ids[n]; store.set('presets', presets); store.set('ids', ids); pick(''); leave();
};

/* ---------- 聲音 ---------- */
let ac; const TONE = { tile: [[900, .03], [420, .04]], draw: [[600, .02]], call: [[520, .09], [780, .12]], alert: [[880, .08], [1175, .14]], dice: [[300, .03], [500, .03], [260, .03]], win: [[523, .12], [659, .12], [784, .12], [1047, .3]], tick: [[1000, .03]], ting: [[1568, .5]] };
const audio = () => { if (cfg.mute) return null; try { ac = ac || MUSIC.ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); return ac; } catch { return null; } };
function snd(n) {
  if (cfg.mute) return;
  try { ac = ac || MUSIC.ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); if (ac.state !== 'running') return; let t = ac.currentTime; for (const [f, d] of TONE[n]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = n === 'tile' || n === 'dice' ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + d + .06); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .08); t += d; } } catch {}
  if (n === 'alert') try { navigator.vibrate?.(60); } catch {}
}

/* ---------- 錄音頁 ---------- */
let vs = 'me', vsel = '';
const vmsg = t => { $('#vmsg').textContent = t; };
function vdraw() {
  const C = VOICE.clips[vs], n = Object.keys(C).length, on = !!VOICE.rec, all = VOICE.WORDS.length;
  $('#vh').textContent = `撳一次就由頭錄到尾，見到乜字就讀乜字，讀完停一停會自動跳下一個，約兩分鐘。${vs === 'me' ? '四人連線時，同房玩家會聽到你把聲。' : '呢把聲係畀所有冇錄音嘅玩家共用。'}`;
  $('#vslot').hidden = !VOICE.owner; $('#vslot').innerHTML = Object.entries(VOICE.SLOT).map(([k, t]) => `<button data-s="${k}" aria-pressed="${k === vs}" ${on ? 'disabled' : ''}>${t}</button>`).join('');
  $('#vlist').innerHTML = VOICE.WORDS.map(w => `<button data-w="${w}" class="${C[w] ? 'ok' : ''} ${w === vsel ? 'sel' : ''}" ${on ? 'disabled' : ''}>${w}</button>`).join('');
  if (!on) { $('#vw').textContent = n ? (n === all ? '錄齊喇' : `錄咗 ${n} 個`) : '準備好未？'; $('#vn').textContent = n ? '撳下面嘅字試聽，唔啱可以單獨重錄' : '搵個靜啲嘅地方，手機放喺面前'; $('#vl').style.width = 0; }
  $('#vgo').textContent = on ? '停止' : n && n < all ? '錄埋未錄嘅字' : n ? '全部重錄' : '一次過錄曬'; $('#vback').hidden = !on; $('#vone').hidden = on || !vsel; $('#vone').textContent = `重錄「${vsel}」`; $('#vdel').hidden = on || !n; $('#vexit').hidden = on;
}
async function vrec(list) {
  $('#vnow').scrollIntoView({ block: 'start' }); vmsg('一開始請靜一秒…'); store.set('rec', Date.now()); $('#vw').textContent = '…'; $('#vn').textContent = '';
  try {
    const run = VOICE.record(list, vs, e => { if (e.level != null) $('#vl').style.width = Math.min(100, e.level * 500) + '%'; if (e.word) { $('#vw').textContent = e.word; $('#vn').textContent = `第 ${e.i + 1}／${list.length} 個`; vmsg('錄緊音，讀出上面嘅字'); if (!$('#vlist')) return; const p = list[e.i - 1]; if (p) $(`#vlist [data-w="${p}"]`)?.classList.add('ok'); } });
    const wait = setInterval(() => { if (VOICE.rec) { clearInterval(wait); vdraw(); $('#vw').textContent = '靜一靜'; } }, 50); let got; try { got = await run; } finally { clearInterval(wait); }
    store.set('rec', null); vsel = ''; vdraw(); if (!got.length) return vmsg('未錄到聲'); vmsg('儲存緊…');
    try { const r = await VOICE.save(vs); vmsg(r === 'cloud' ? `已永久儲存 ${got.length} 個字` : r === 'local' ? `已儲存 ${got.length} 個字喺呢部機` : '呢部機儲存空間唔夠，未儲存到'); } catch { vmsg('已儲存喺呢部機，但雲端未儲存到，請遲啲再錄一次'); }
  } catch (e) { vdraw(); vmsg(e?.name === 'NotFoundError' ? '搵唔到咪高峰' : '用唔到咪高峰。Claude app 入面錄唔到音，請用 Safari 或 Chrome 開呢條連結，再容許用咪。'); }
}
const vopen = () => { vs = 'me'; vsel = ''; vmsg(''); vdraw(); $('#lobby').hidden = true; $('#voicev').hidden = false; scrollTo(0, 0); };
$('#vopen').onclick = vopen; const reopen = store.get('rec', 0); store.set('rec', null);
$('#vslot').onclick = e => { const k = e.target.dataset.s; if (k) { vs = k; vsel = ''; vmsg(''); vdraw(); } };
$('#vlist').onclick = e => { const w = e.target.dataset.w; if (w) { vsel = w; vdraw(); if (!VOICE.clip(vs, w)) vmsg('呢個字未錄'); else vmsg(''); } };
$('#vgo').onclick = () => { if (VOICE.rec) return VOICE.rec.stop(); const C = VOICE.clips[vs], miss = VOICE.WORDS.filter(w => !C[w]); vrec(miss.length ? miss : VOICE.WORDS); };
$('#vone').onclick = () => vrec([vsel]); $('#vback').onclick = () => VOICE.rec?.back();
let varm = 0; $('#vdel').onclick = async () => { if (Date.now() - varm > 5000) { varm = Date.now(); return vmsg('再撳一次就會刪除成把聲'); } varm = 0; try { await VOICE.wipe(vs); vmsg('已刪除'); } catch { vmsg('雲端刪除唔到，請再試'); } vsel = ''; vdraw(); };
$('#vexit').onclick = () => { $('#voicev').hidden = true; $('#lobby').hidden = false; lobby(); };
const AISEX = { 家姐: 'f' };
const voice = (p, w) => { if (cfg.mute || !G) return; try { VOICE.say(!p ? { me: true, sex: cfg.sex } : G.net ? { slot: 's' + G.slots[p], sex: G.sexes[p] } : { sex: AISEX[G.names[p]] || 'm' }, w); } catch {} };

/* ---------- 畫面大細 ---------- */
const stage = $('#stage'), layer = $('#layer');
function fit() {
  const W = innerWidth, H = innerHeight, rot = H > W && matchMedia('(pointer:coarse)').matches;
  let w = rot ? H : W, h = rot ? W : H; const h2 = Math.min(h, w * .78), u = Math.min(w / 100, h2 / 49);
  Object.assign(stage.style, { width: w + 'px', height: h2 + 'px', left: rot ? (W + h2) / 2 + 'px' : 0, top: rot ? 0 : (h - h2) / 2 + 'px', transform: rot ? 'rotate(90deg)' : '' });
  stage.tall = h2 > 62 * u; stage.style.setProperty('--u', u + 'px'); stage.querySelectorAll('.pn').forEach(e => { e._h = null; }); $('#hand').style.setProperty('--w', Math.min((w - 6 * u) / 17.6, 6.1 * u) + 'px');
}
addEventListener('resize', () => { fit(); draw(); }); fit();

/* ---------- 牌局畫面 ---------- */
// 內容冇變就唔重畫，費事撳到一半粒掣俾人換走
const put = (e, h) => { if (e._h === h && e.firstChild) return false; e._h = h; e.innerHTML = h; return true; };
let G = null; // {m, names, q, res, sel, ting, tm, reveal, alive}
const nm = p => esc(G.names[p]), POS = ['', '下家', '對家', '上家'];
const sayer = p => p ? `${POS[p]} ${nm(p)}` : '你';
function panel(p) {
  const { m } = G, S = m.S, M = m.M; if (!S) return '';
  const me = p === 0, ph = S.phase, owe = M.debt[p].reduce((a, b) => a + b, 0) - [0, 1, 2, 3].reduce((a, w) => a + M.debt[w][p], 0);
  const name = { c: '上', p: '碰', k: '槓', a: '暗槓' };
  const ml = S.melds[p].map(x => `<span><em>${name[x.t]}</em>${x.u.map((u, i) => T(x.t === 'a' && !me && !G.reveal && i < 3 ? null : kind(u), u === x.got ? 'got' : '')).join('')}</span>`).join('');
  const fl = S.fl[p].length ? `<span class="fl"><em>花</em>${S.fl[p].map(u => T(kind(u))).join('')}</span>` : '';
  const up = !me && (G.reveal) ? `<div class="up">${S.hand[p].map(u => T(kind(u))).join('')}</div>` : '';
  const st = ph === 'ex' && S.ex ? (S.pool ? (S.ex.pick === p ? '<span class="bd d">揀緊牌</span>' : '') : `<span class="bd${S.ex.done[p] ? '' : ' d'}">${S.ex.done[p] ? S.ex.sys?.[p] ? '系統代選棄牌' : '已棄牌' : '揀緊棄牌'}</span>`) : '';
  return `<div class="hd"><span class="bd">${WIND[m.seat(p)]}</span>${p === M.dealer ? `<span class="bd z">莊${M.n ? '連' + M.n : ''}</span>` : ''}${p === ((M.dealer - M.rot) % 4 + 4) % 4 ? '<span class="bd st" title="第一鋪做莊嘅位，莊轉返到呢度就入下一圈">起風</span>' : ''}<b>${nm(p)}</b>${S.ting[p] ? '<span class="bd d">叮</span>' : ''}${st}<i>${me ? '' : S.hand[p].length + ' 張　'}<span class="${M.cash[p] + owe < 0 ? 'neg' : 'pos'}">${$m(M.cash[p] + owe)}</span></i></div>${ml || fl ? `<div class="ml">${ml}${fl}</div>` : ''}<div class="rv">${S.disc[p].map((u, i) => T(kind(u), S.last && S.last.u === u ? 'last' : '')).join('')}</div>${up}`;
}
function draw() {
  if (!G) return; const { m } = G, S = m.S, M = m.M; if (!S) return;
  for (let p = 0; p < 4; p++) { const e = stage.querySelector('.p' + p); if (put(e, panel(p))) for (let k = stage.tall ? 1.35 : 1; e.style.setProperty('--k', k), k > .55 && e.scrollHeight > e.clientHeight + 1;) k -= .08; e.classList.toggle('on', S.turn === p && (S.phase === 'play' || S.ex?.pick === p)); }
  put($('#inf'), `<span><strong>${WIND[m.round]}圈</strong>　第 ${M.hand} 鋪</span><span>牌牆 <strong>${S.wall.length}</strong> 張</span><span>牌海 <strong>${S.disc.flat().length}</strong></span>`);
  hand(); act(); pool();
}
function hand() {
  const S = G.m.S, q = G.q, h = S.hand[0].slice(), d = S.drawn[0]; if (d != null && h.includes(d)) { h.splice(h.indexOf(d), 1); h.push(d); }
  const hot = q && q.t === 'claim' ? h.filter(u => (q.pong && kind(u) === kind(q.u))) : [];
  put($('#hand'), h.map(u => { const k = kind(u), c = [], nw = u === d ? '新摸' : S.fresh.includes(u) ? '新換' : ''; if (nw) c.push('new'); if (u === d && h.length > 1) c.push('gap'); if (G.sel.includes(u)) c.push('sel'); if (hot.includes(u)) c.push('hit'); if (G.ting && q && !q.ting.some(o => o.k === k)) c.push('no'); return T(k, c.join(' '), `data-u="${u}" data-n="${nw}" role="button"`); }).join(''));
}
function waitText(k) { // 打咗 k 之後聽咩
  const o = G.q.ting?.find(x => x.k === k); if (!o) return '';
  const S = G.m.S, seen = G.m.seen(0), c = counts(S.hand[0]);
  return '　聽 ' + o.w.slice(0, 7).map(x => `${kname(x)}(${Math.max(0, 4 - seen[x] - c[x])})`).join(' ') + (o.w.length > 7 ? ` 等 ${o.w.length} 種` : '');
}
function act() {
  const q = G.q, S = G.m.S; let t = '', b = ''; const B = (a, txt, c = '', x = '') => `<button class="${c}" data-a="${a}" ${x}>${txt}</button>`;
  if (!q) {
    t = S.phase === 'ex' ? (S.pool ? (S.ex.pick ? `輪到${sayer(S.ex.pick)}揀暗牌` : '') : '已確認，等緊其他玩家') : S.phase === 'play' && S.turn ? `輪到${sayer(S.turn)}` : S.ting[0] ? '你已經叮牌，自動摸打' : S.phase === 'deal' && S.hand[0].length ? (S.hand.flat().length < 65 ? '攞緊牌' : '補花') : '';
  } else if (q.t === 'turn') {
    const s = G.sel[0], k = s == null ? null : kind(s);
    if (q.win) b += B('win', '自摸食糊', 'r');
    if (!G.ting) q.kongs.forEach(g => { b += B('kong', `${g.t === 'a' ? '暗槓' : '加槓'}${T(g.k)}`, 'g', `data-k="${g.k}"`); });
    if (G.ting) { t = k == null ? '揀一張打出嚟叮牌（亮起嗰啲先可以）' : `打 ${kname(k)}${waitText(k)}`; if (k != null) b += B('tdisc', '打出並叮牌', 'r'); b += B('tno', '取消', 'q'); }
    else {
      if (q.canTing && q.ting.length && !G.noTing) { t = '門前清可以叫糊！要唔要叮？'; b += B('ting', '叮', 'r') + B('noting', '唔叮', 'q'); }
      else t = q.win ? '你食得糊！' : '輪到你出牌，撳兩下打出';
      if (k != null) { t = `打 ${kname(k)}${waitText(k)}`; b += B('disc', '打出', 'g'); }
    }
  } else if (q.t === 'heaven') { t = '起手已經成糊！'; b = B('win', '天胡', 'r') + B('pass', '過', 'q'); }
  else if (q.t === 'claim') {
    const k = kind(q.u); t = `${sayer(q.from)}${q.rob ? '加槓' : '打出'}${kname(k)}`;
    if (q.ron) b += B('ron', q.rob ? '搶槓食糊' : '食糊', 'r');
    if (q.kong) b += B('kong', '槓', 'g'); if (q.pong) b += B('pong', '碰', 'g');
    q.chis.forEach(c => { b += B('chi', '上' + [c, c + 1, c + 2].map(x => T(x, x === k ? 'got' : '')).join(''), '', `data-k="${c}"`); });
    b += B('pass', '過', 'q');
  } else if (q.t === 'exd') { t = `揀 ${q.n} 張唔要嘅牌　已選 ${G.sel.length}／${q.n}`; b = B('exd', '確認棄牌', 'r', G.sel.length === q.n ? '' : 'disabled'); }
  else if (q.t === 'exp') { t = `喺暗牌池揀 ${q.n} 張　已選 ${G.sel.length}／${q.n}`; b = B('exp', '確認換牌', 'r', G.sel.length === q.n ? '' : 'disabled'); }
  else if (q.t === 'ex2') { t = '你做莊：要唔要換多一次牌？'; b = B('yes', '再換一次', 'g') + B('no', '開始打牌', ''); }
  put($('#act'), (q ? `<div class="tm"></div>` : '') + `<p>${t}</p>${b}`); tick();
}
function tick() { const e = $('#act .tm'); if (!e || !G.tm) return; const s = Math.max(0, Math.ceil(G.tm.left)); e.textContent = s; e.style.setProperty('--p', G.tm.left / G.tm.total * 100); e.classList.toggle('hot', s <= 5); }
function pool() {
  let e = $('#pool'); const S = G.m.S;
  if (!S.pool) { e?.remove(); return; }
  if (!e) { layer.insertAdjacentHTML('beforeend', '<div class="mid" id="pool"></div>'); e = $('#pool'); }
  const q = G.q?.t === 'exp' ? G.q : null, p = S.ex.pick;
  // 分四家擺，等大家知道每隻暗牌係邊個棄；同一家入面嘅次序係洗過嘅
  const back = (o, i) => {
    const own = o.from === 0, by = o.by != null, f = q && q.forced.includes(o), sel = q && G.sel.includes(i);
    return `<span class="t bk ${by ? 'gone' : own ? 'own' : ''} ${sel ? 'sel' : ''}" data-i="${i}"><s>${by ? nm(o.by).slice(0, 3) + (o.sys ? '<br>系統<br>代選' : '<br>攞咗') : own ? '你棄<br>嘅牌' : f || o.sys ? '系統<br>代選' : ''}</s></span>`;
  };
  put(e, `<h2>${S.ex.no === 2 ? '第二次換牌：' : ''}${q ? `輪到你揀 ${S.ex.n} 張` : `等${sayer(p)}揀牌`}</h2><div class="pool">${[0, 1, 2, 3].map(i => (G.m.M.dealer + i) % 4).map(f => `<section class="${f === p ? 'now' : ''}"><h3><span class="bd">${WIND[G.m.seat(f)]}</span><b>${nm(f)}</b>${f ? '棄嘅' : '棄嘅，唔可以揀返'}</h3><div>${S.pool.map((o, i) => o.from === f ? back(o, i) : '').join('')}</div></section>`).join('')}</div><div>灰色「你棄嘅牌」唔可以揀返${q ? q.forced.length ? `；有 ${q.forced.length} 張由系統代選，唔可以改，因為尾家唔可以攞返自己棄嘅牌${q.forced.length < S.ex.n ? `。你自己揀其餘 ${S.ex.n - q.forced.length} 張` : '，請直接撳「確認換牌」'}` : '' : S.pool.some(o => o.sys) ? '；「系統代選」即係按規則或者時間到，由系統揀' : ''}</div>`);
}
function bubble(p, s) { layer.insertAdjacentHTML('beforeend', `<div class="bub b${p}">${s}</div>`); const e = layer.lastChild; setTimeout(() => e.remove(), 1000); }
async function toast(h, ms) { layer.insertAdjacentHTML('beforeend', `<div class="toast">${h}</div>`); const e = layer.lastChild; await sleep(ms); e.remove(); }

/* 計時同回答 */
function ask(q) {
  return new Promise(res => {
    const g = G, S = g.m.S; Object.assign(g, { q, sel: q.t === 'exp' ? q.forced.map(o => S.pool.indexOf(o)) : [], ting: false, noTing: false, res });
    const total = { turn: g.cfg.sec, claim: 8, heaven: 10, exd: 30, exp: 15, ex2: 10 }[q.t]; g.tm = { left: q.left ? q.left / 1000 : total, total }; let prev = total, t0 = Date.now();
    if (q.t !== 'turn' || q.win || (q.canTing && q.ting.length)) snd('alert');
    clearInterval(g.iv); g.iv = setInterval(() => {
      const n = Date.now(), dt = (n - t0) / 1000; t0 = n; if (g.net ? g.net.paused() : document.hidden || $('.ov')) return; g.tm.left -= g.net ? dt : .1; // 連線時開選單都照計時
      const s = Math.ceil(g.tm.left); if (s < prev && s <= 5 && s > 0) snd('tick'); prev = s; tick();
      if (g.tm.left <= 0) answer(late(q, auto(q)));
    }, 100);
    draw();
  });
}
function auto(q) {
  const S = G.m.S;
  if (q.t === 'turn') { const h = S.hand[0]; if (G.ting && G.sel.length) return { a: 'discard', u: G.sel[0], ting: true }; return { a: 'discard', u: S.drawn[0] ?? h[h.length - 1] }; }
  if (q.t === 'exd') return { us: G.sel.concat(AI.loose(S.hand[0].filter(u => !G.sel.includes(u)), q.n - G.sel.length)) };
  if (q.t === 'exp') { const s = G.sel.map(i => S.pool[i]); for (const o of q.free) if (s.length < q.n && !s.includes(o)) s.push(o); return { os: s }; }
  return { a: q.t === 'ex2' ? 'no' : 'pass' };
}
/* 時間到：寫明系統代選咗邊幾張 */
function late(q, a) {
  const n = q.t === 'exd' || q.t === 'exp' ? q.n - G.sel.length : 0; if (n > 0) a.sys = n;
  if (q.t === 'exd' || q.t === 'exp') toast(n > 0 ? `時間到，系統代選${q.t === 'exd' ? `棄牌<small>${a.us.slice(-n).map(u => kname(kind(u))).join('、')}</small>` : `咗 ${n} 張暗牌`}` : `時間到，系統代你確認<small>用返你自己揀嘅 ${q.n} 張</small>`, 2200);
  return a;
}
function answer(a) { const r = G.res; if (!r) return; clearInterval(G.iv); G.q = G.res = null; G.sel = []; G.ting = false; draw(); r(a); }

stage.addEventListener('click', e => {
  if (!G) return; const b = e.target.closest('[data-a]'), t = e.target.closest('#hand .t'), o = e.target.closest('#pool .t'), q = G.q;
  if (b) {
    const a = b.dataset.a, k = +b.dataset.k; if (G.net?.act(a, b)) return;
    if (a === 'menu') return menu();
    if (a === 'close') return b.closest('.ov').remove();
    if (a === 'log') return logView();
    if (a === 'sea') return seaView();
    if (a === 'fans') return fanView();
    if (a === 'mute') { cfg.mute = !cfg.mute; keep(); b.textContent = cfg.mute ? '開聲' : '靜音'; mus(); $('[data-a=mus]')?.replaceChildren(musT()); return; }
    if (a === 'mus') { $('#lmus').onclick(); b.textContent = musT(); $('[data-a=mute]')?.replaceChildren(cfg.mute ? '開聲' : '靜音'); return; }
    if (a === 'mic') return net.mic();
    if (a === 'hear') { net.hear(); b.textContent = cfg.hear ? '收聽傾計：開' : '收聽傾計：關'; return; }
    if (a === 'quit') return quit();
    if (a === 'more') { G.more = +b.dataset.n; return G.end?.(); }
    if (a === 'end') return G.end?.();
    if (a === 'adj') return adOpen(+b.dataset.w);
    if (a === 'wish') return wish();
    if (a === 'aclose') { ad = null; return b.closest('.ov').remove(); }
    if (a === 'areset') return adDone(null);
    if (a === 'aok') { const f = {}; for (const n in ad.v) if (ad.v[n] !== ad.orig[n]) f[n] = ad.v[n]; return adDone(Object.keys(f).length ? f : null); }
    if (a === 'am' || a === 'ap') { const n = b.closest('.ar').dataset.n; document.activeElement?.blur?.(); ad.v[n] = Math.max(n === '其他調整' ? -999 : 0, Math.min(999, ad.v[n] + (a === 'ap' ? 1 : -1))); return adCalc(); }
    if (a === 'giveup') { b.disabled = true; b.textContent = '已投降，確認後找清'; G.give.push(+b.dataset.w); return; }
    if (a === 'skip') return G.skip?.();
    if (!q) return;
    if (a === 'ting' && q.canTing) { G.ting = true; G.sel = []; if (q.ting.length === 1) G.sel = [G.m.S.hand[0].find(u => kind(u) === q.ting[0].k)]; return draw(); }
    if (a === 'noting') { G.noTing = true; return draw(); }
    if (a === 'tno') { G.ting = false; G.sel = []; return draw(); }
    if (a === 'disc' || a === 'tdisc') return answer({ a: 'discard', u: G.sel[0], ting: a === 'tdisc' });
    if (a === 'exd') return G.sel.length === q.n && answer({ us: G.sel.slice() });
    if (a === 'exp') return G.sel.length === q.n && answer({ os: G.sel.map(i => G.m.S.pool[i]) });
    return answer({ a, k });
  }
  if (t && q) {
    const u = +t.dataset.u;
    if (q.t === 'exd') { G.sel = G.sel.includes(u) ? G.sel.filter(x => x !== u) : G.sel.length < q.n ? [...G.sel, u] : G.sel; return draw(); }
    if (q.t === 'turn') { if (t.classList.contains('no')) return; if (G.sel[0] === u) return answer({ a: 'discard', u, ting: G.ting }); G.sel = [u]; return draw(); }
  }
  if (o && q?.t === 'exp') {
    const i = +o.dataset.i, x = G.m.S.pool[i]; if (!q.free.includes(x) || q.forced.includes(x)) return;
    G.sel = G.sel.includes(i) ? G.sel.filter(y => y !== i) : G.sel.length < q.n ? [...G.sel, i] : G.sel; draw();
  }
});

/* 選單同紀錄 */
const ov = (body, foot, id = '') => { layer.insertAdjacentHTML('beforeend', `<div class="ov" ${id && `id="${id}"`}><div>${body}</div><footer>${foot}</footer></div>`); };
const close = '<button data-a="close">返回牌局</button>';
function menu() { const c = G.cfg; ov(`<h2>選單</h2><p>$${c.x} 一底，$${c.y} 一番；打 ${G.m.total} 圈；${{ off: '唔換牌', all: '鋪鋪換牌' }[c.ex] || '彩骰換牌'}；流局${c.flowPass ? '過莊' : '唔過莊'}；${c.multi ? '容許' : '不容許'}一炮多響；番數表：${esc(c.preset || '原廠預設')}</p><p>設定已鎖定，打完先可以改。${!G.net ? '睇選單時會暫停倒數。離開後可以由呢鋪開頭繼續。' : net.H ? '倒數唔會停。你部手機負責派牌，離開咗全枱會停住等你返嚟。撳「結束比賽」就即刻完場：未打完嗰鋪唔計，拉莊數全部找清。' : '倒數唔會停。離開咗會由電腦代打，用返同一條連結就可以返嚟。'}</p>`, `${G.net && TALK.ok ? `<button class="q" data-a="hear">收聽傾計：${cfg.hear ? '開' : '關'}</button>` : ''}<button data-a="log">每鋪計錢紀錄</button><button data-a="fans">番數表</button><button data-a="mus">${musT()}</button><button data-a="mute">${cfg.mute ? '開聲' : '靜音'}</button><button class="q" data-a="quit">離開牌局</button>${net?.H ? '<button class="q" data-a="kill">結束比賽，計數</button>' : ''}${close}`); }
/* 食糊嗰刻嘅牌海，逐隻編號畀人手數 */
function seaView() {
  const o = G.m.out, S = G.m.S, last = o.type === 'ron' ? o.uid : null, rob = o.rob; let n = 0;
  const rows = [0, 1, 2, 3].map(i => (o.dealer + i) % 4).map(p => { const L = S.disc[p].concat(rob && p === o.from ? [o.uid] : []); return `<h3>${nm(p)}${p === o.dealer ? '（莊家）' : ''}：${L.length} 隻</h3><div class="sea">${L.map(u => `<span>${T(kind(u), u === last ? 'last' : '')}<b>${++n}</b>${u === last ? `<em>${rob ? '搶槓' : '出沖'}</em>` : ''}</span>`).join('') || '冇牌'}</div>`; }).join(''), k = n < 1 ? '' : n < 6 ? '五隻內' : n < 8 ? '七隻內' : n < 11 ? '十隻內' : '';
  ov(`<h2>牌海合共 ${n} 隻${k ? `：${k}` : ''}</h2>${rows}<p class="only">1 至 5 隻計五隻內，6 至 7 隻計七隻內，8 至 10 隻計十隻內，11 隻或以上冇番。${last != null ? '出沖嗰隻都計。' : '自摸嗰隻唔計。'}俾人上、碰、槓走嘅牌唔喺牌海，所以唔計。</p>`, '<button data-a="close">返回計數</button>', 'sea');
}
function fanView() { ov(`<h2>今場番數表</h2><div class="cols">${[0, 1].map(s => `<table>${FANS.filter((_, i) => i % 2 === s).map(([n, d, , t]) => `<tr><td>${n}　<span style="color:var(--dim)">${t}</span></td><td>${G.cfg.fan[n]}${G.cfg.fan[n] !== d ? `（原 ${d}）` : ''}</td></tr>`).join('')}</table>`).join('')}</div>`, close); }
function logView() { const L = G.m.M.log; ov(`<h2>每鋪計錢紀錄</h2>${L.length ? L.slice().reverse().map(o => `<div class="card"><h3>第 ${o.no} 鋪：${title(o)}</h3>${o.wins.map(w => (w.hand ? hand17(o, w) : '') + calc({ ...o, wins: [w], pulls: [], moves: [], bonus: 0, nw: o.wins.length })).join('')}${calc({ ...o, wins: [] })}</div>`).join('') : '<p>未打完第一鋪，暫時冇紀錄。</p>'}`, close); }
function quit() { clearInterval(G.iv); G.alive = false; G.m.dead = true; G = null; layer.innerHTML = ''; stage.hidden = true; $('#lobby').hidden = false; lobby(); }

/* ---------- 計錢清單 ---------- */
const title = o => o.type === 'flow' ? '流局' : o.wins.map(w => nm(w.w)).join('、') + (o.type === 'self' ? ' 自摸' : o.type === 'flower' ? ' 八隻花' : ` 食 ${nm(o.from)}`);
function calc(o) {
  const c = G.cfg, R = o.round || 0, st = p => WIND[(p - o.dealer + 4) % 4] + '位', dn = `莊家${o.n ? '連' + o.n : ''}`; let h = '';
  for (const w of o.wins) {
    const mine = w.w === o.dealer, dp = w.pays.find(p => p.df), sub = k => w.list.filter(f => !f.off && cat(f.n) === k).reduce((a, f) => a + f.f, 0);
    const rows = (k, none) => `<tr class="ct"><th>${k}</th><th>${sub(k)} 番</th></tr>` + (w.list.filter(f => cat(f.n) === k).map(f => `<tr class="${f.off ? 'off' : ''}"><td><span>${f.n}${f.q > 1 ? ` ×${f.q}` : ''}</span>${f.was != null ? `<em class="was">人手改，原本 ${f.was}</em>` : f.off ? `（${f.off}）` : f.n === '無字花' ? '（已包無花、無番子）' : f.n === '雞胡' ? '（得 1 番或以下，額外補足）' : ''}</td><td>${f.off ? '唔計' : f.f}</td></tr>`).join('') || `<tr class="off"><td>${none}</td><td>0</td></tr>`);
    h += `<p class="who"><span>${nm(w.w)}</span><span class="bd ${mine ? 'z' : ''}">${mine ? dn : '閒家'}</span><span>坐${st(w.w)}</span><span>第 ${(o.lap ?? R) + 1} 圈（${WIND[R]}圈）</span>${o.pool != null ? (o.edit && G.m.S ? `<button class="q" data-a="sea">牌海 ${o.pool} 隻，撳入嚟數</button>` : `<span>牌海 ${o.pool} 隻${o.type === 'ron' ? '（連出沖嗰隻）' : ''}</span>`) : ''}${mine ? '' : `<span>${dn}係${nm(o.dealer)}</span>`}${w.manual ? '<span class="bd d">已人手調整</span>' : ''}${o.edit ? `<button class="q" data-a="adj" data-w="${w.w}">計番唔啱你心水？撳入嚟人手調整！</button>` : ''}</p><div class="cols"><table><tr class="ct"><th>莊</th><th>${dp ? dp.df : 0} 番</th></tr><tr class="${dp ? '' : 'off'}"><td>${dp ? `${dn}${mine ? '，每家都計' : `，只計${nm(o.dealer)}嗰份`}` : '今鋪輸贏冇莊家份'}</td><td>${dp ? dp.df : 0}</td></tr>${rows('花', '冇花')}${rows('字', '番子冇番計')}${rows('牌型', '冇特別牌型')}${w.pays[0]?.mf ? `<tr class="ct"><th>多響</th><th>${w.pays[0].mf} 番</th></tr><tr><td>一炮${(o.nw || o.wins.length) === 3 ? '三' : '兩'}響，每位贏家都加</td><td>${w.pays[0].mf}</td></tr>` : ''}</table><div>${w.pays.map(p => `<p class="ln">${nm(p.l)}（${st(p.l)}${p.l === o.dealer ? '，莊家' : ''}）：<br>莊 ${p.df} + 花 ${sub('花')} + 字 ${sub('字')} + 牌型 ${sub('牌型')}${p.mf ? ` + 多響 ${p.mf}` : ''} = ${p.fan} 番<br>$${c.x} + ${p.fan} × $${c.y} = <b>$${p.amt}</b></p>`).join('')}</div></div>`;
  }
  if (o.type === 'flow') h += `<p class="ln">冇人食糊，拉莊條數照舊留低。</p>`;
  if (o.bonus) h += `<p class="ln">擲骰獎罰：莊家 ${nm(o.dealer)} ${o.bonus > 0 ? '圍骰，收' : '1-2-3，付'}每家 <b>$${c.x}</b>（已即時找清）</p>`;
  if (o.pulls.length || o.moves.length) h += `<h3 style="margin-top:.8em">拉莊同找數</h3>` + o.pulls.map(p => `<p class="ln">${nm(p.l)} 欠 ${nm(p.w)}：${p.keep ? `今鋪唔係佢畀錢，照舊 <b>$${p.now}</b>` : p.old ? `舊數 $${p.old} × 1.5 = $${p.up}，加今鋪 $${p.add} = <b>$${p.now}</b>（第 ${p.times} 次被拉）` : `今鋪 <b>$${p.now}</b>（未找，等睇下拉唔拉到）`}</p>`).join('') + o.moves.map(v => `<p class="ln">${nm(v.l)} 找畀 ${nm(v.w)}：${v.half ? `$${v.old} × 0.5 = ` : ''}<b>$${v.amt}</b>（${v.why}）</p>`).join('');
  return h;
}
function balance() {
  const M = G.m.M, own = p => M.debt[p].reduce((a, b) => a + b, 0) - [0, 1, 2, 3].reduce((a, w) => a + M.debt[w][p], 0), s = n => `<span class="${n < 0 ? 'neg' : 'pos'}">${$m(n)}</span>`;
  return `<table><tr><th>玩家</th><th>已找清</th><th>未找拉莊數</th><th>合計</th></tr>${[0, 1, 2, 3].map(p => `<tr><td>${nm(p)}</td><td>${s(M.cash[p])}</td><td>${s(own(p))}</td><td><b>${s(M.cash[p] + own(p))}</b></td></tr>`).join('')}</table>`;
}
/* 人手調整今鋪番數：改草稿，見到新金額先確認 */
let ad = null;
const adSum = () => Object.values(ad.v).reduce((a, b) => a + b, 0), adBase = () => ad.w.list.reduce((a, f) => a + (f.off ? 0 : f.f), 0), adDiff = () => Object.keys(ad.v).filter(n => ad.v[n] !== ad.was[n]);
const adRow = n => `<div class="ar" data-n="${n}"><span>${n}<small></small></span><button class="q" data-a="am" aria-label="${n}減 1 番">−</button><input type="number" inputmode="numeric" min="${n === '其他調整' ? -999 : 0}" max="999" value="${ad.v[n]}" aria-label="${n}番數"><button class="q" data-a="ap" aria-label="${n}加 1 番">＋</button></div>`;
function adOpen(w) {
  const o = G.m.out, x = o.wins.find(y => y.w === w); ad = { w: x, o, v: {}, was: {}, orig: {} };
  for (const f of x.list) { ad.v[f.n] = ad.was[f.n] = f.off ? 0 : f.f; ad.orig[f.n] = f.was ?? ad.was[f.n]; }
  if (!('其他調整' in ad.v)) ad.v.其他調整 = ad.was.其他調整 = ad.orig.其他調整 = 0;
  ov(`<h2>調整 ${nm(w)} 今鋪番數</h2><p class="only"><b>只係改今鋪。</b>下一鋪會照返原本規則計，番數表唔會變。想以後都改，請喺開局前嘅「番數設定」度改。</p><div class="cols"><div><div id="al"></div><div class="bar"><select id="as" aria-label="加番種"></select></div><p class="lock">莊番${x.pays.some(p => p.mf) ? '、多響加番' : ''}同拉莊唔可以改，會跟規則自動重新計。</p></div><div id="ax" aria-live="polite"></div></div>${INTRO.wishCard}`, `<button class="q" data-a="aclose">取消</button>${x.manual ? '<button class="q" data-a="areset">還原系統計法</button>' : ''}<button class="r" data-a="aok"></button>`, 'adj');
  adList();
}
function adList() {
  const G2 = [['花', n => cat(n) === '花'], ['字', n => cat(n) === '字'], ['牌型', n => cat(n) === '牌型']], N = Object.keys(ad.v).filter(n => n !== '其他調整');
  $('#al').innerHTML = G2.map(([t, ok]) => { const L = N.filter(ok); return L.length ? `<h3>${t}</h3>${L.map(adRow).join('')}` : ''; }).join('') + `<h3>其他</h3>${adRow('其他調整')}`;
  $('#as').innerHTML = `<option value="">＋ 加漏咗嘅番種</option>` + FANS.filter(f => !(f[0] in ad.v) && !/^一炮/.test(f[0])).map(f => `<option value="${f[0]}">${f[0]}（${G.cfg.fan[f[0]]} 番）</option>`).join(''); adCalc();
}
function adCalc() {
  const c = G.cfg, t = adSum(), t0 = adBase(), d = adDiff(), bad = t < 0;
  $('#al').querySelectorAll('.ar').forEach(e => { const n = e.dataset.n, i = e.querySelector('input'); if (document.activeElement !== i) i.value = ad.v[n]; e.classList.toggle('ch', ad.v[n] !== ad.was[n]); e.querySelector('small').textContent = ad.v[n] !== ad.orig[n] ? `系統計 ${ad.orig[n]} 番` : ''; });
  $('#ax').innerHTML = `<h3>今鋪番數</h3><p class="big">${t0 === t ? `${t} 番` : `<s>${t0}</s> → <b>${t} 番</b>`}</p>` + ad.w.pays.map(p => { const n = p.fan - t0 + t, a = c.x + n * c.y; return `<p class="ln">${nm(p.l)} 賠：${t} + 莊 ${p.df}${p.mf ? ` + 多響 ${p.mf}` : ''} = ${n} 番<br>${a === p.amt ? '' : `<s>$${p.amt}</s> → `}<b>$${a}</b></p>`; }).join('') + (ad.v.雞胡 && d.some(n => n !== '雞胡') ? '<p class="warn">呢鋪有雞胡補足嘅番。改咗其他番之後如果唔再係雞胡，記得將雞胡改做 0。</p>' : '') + (bad ? '<p class="warn">總番數唔可以少過 0。</p>' : '');
  const b = $('#adj [data-a=aok]'); b.disabled = bad || !d.length; b.textContent = d.length ? `確認改做 ${t} 番` : '未有改動';
}
function adDone(f) { const w = ad.w.w; if (G.net) { ad = null; $('#adj')?.remove(); return G.net.propose(w, f); } G.give = []; const o = G.m.readjust(w, f); ad = null; $('#adj')?.remove(); const top = $('#end>div').scrollTop; $('#end').remove(); endView(o); $('#end>div').scrollTop = top; draw(); }
stage.addEventListener('input', e => { const r = e.target.closest?.('.ar'); if (r && ad) { const n = r.dataset.n; ad.v[n] = Math.max(n === '其他調整' ? -999 : 0, Math.min(999, Math.round(+e.target.value) || 0)); adCalc(); } });
stage.addEventListener('change', e => { if (!ad) return; if (e.target.id === 'as' && e.target.value) { const n = e.target.value; ad.v[n] = G.cfg.fan[n]; ad.was[n] = ad.orig[n] = 0; adList(); $(`#al [data-n="${n}"]`).scrollIntoView({ block: 'nearest' }); } else if (e.target.closest('.ar')) { e.target.value = ad.v[e.target.closest('.ar').dataset.n]; } });

/* 食糊鋪排：副露、手牌、食嗰隻、花 */
const hand17 = (o, w) => { const hd = w.hand.slice(); if (o.type === 'self' && o.uid != null) hd.splice(hd.indexOf(o.uid), 1); return `<div class="tl">${w.melds.map(m => `<span>${m.u.map(u => T(kind(u))).join('')}</span>`).join('')}<span>${hd.map(u => T(kind(u))).join('')}</span>${o.uid != null ? `<span>${T(kind(o.uid), 'last')}</span>` : ''}${w.fl.length ? `<span>${w.fl.map(u => T(kind(u))).join('')}</span>` : ''}</div>`; };
function endView(o) {
  const M = G.m.M, tiles = w => hand17(o, w);
  const many = o.wins.length > 1 && o.type === 'ron' ? `<div class="card"><h3>一炮${o.wins.length === 3 ? '三' : '兩'}響，${nm(o.from)}出沖</h3><table>${o.wins.map(w => `<tr><td>賠 ${nm(w.w)}：${w.pays[0].fan} 番</td><td><b>$${w.pays[0].amt}</b></td></tr>`).join('')}<tr class="sum"><td>今鋪合共</td><td>$${o.wins.reduce((a, w) => a + w.pays[0].amt, 0)}</td></tr></table></div>` : '';
  ov(`<h2>${G.demo ? '示範，' : ''}第 ${o.handNo} 鋪：${title(o)}</h2>${many}${o.wins.map(w => `<div class="card">${tiles(w)}${calc({ ...o, wins: [w], pulls: [], moves: [], bonus: 0, edit: true, nw: o.wins.length })}</div>`).join('')}<div class="card">${calc({ ...o, wins: [] }) || '<p class="ln">今鋪冇拉莊變動。</p>'}</div><div class="card"><h3>計到而家</h3>${balance()}</div><p>${o.over ? '最後一鋪打完，拉莊數已全部找清。' : `下一鋪：${nm(M.dealer)} 做莊${M.n ? `，連 ${M.n}（莊番 ${2 * M.n + 1}）` : ''}`}</p>`,
    o.canQuit.filter(() => !o.over).map(w => `<button class="q" data-a="giveup" data-w="${w}">向 ${nm(w)} 投降，找清 $${M.debt[w][0]}</button>`).join('') + `<button class="r" data-a="end">${G.demo ? '睇完，返回' : o.over ? '睇總結' : '確認，下一鋪'}</button>`, 'end');
}

/* ---------- 事件 ---------- */
const die = (n, red) => { const P = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]] }[n]; return `<div class="die ${red ? 'red' : ''}"><svg viewBox="0 0 60 60">${P.map(([x, y]) => `<circle cx="${15 + x * 15}" cy="${15 + y * 15}" r="${n === 1 ? 8 : 5.5}" fill="${red ? '#fff' : n === 1 || n === 4 ? '#c9302c' : '#1b2430'}"/>`).join('')}</svg></div>`; };
// 四面牌牆，每面 18 墩；金色係開牌位
const wallPic = (o, D) => `<svg class="wl" viewBox="0 0 200 200" role="img" aria-label="開牌位置">${[0, 3, 2, 1].map((p, a) => { const s = (D - p + 4) % 4 * 18, g = Array.from({ length: 18 }, (_, i) => { const n = s + i, hot = n === o.stack, cnt = Math.floor((o.stack - o.sum) / 18) * 18 === s && n < o.stack; return `<rect x="${160 - i * 7}" y="${hot ? 168 : 174}" width="6" height="${hot ? 22 : 16}" rx="1.5" fill="${hot ? '#ffd75e' : cnt ? 'var(--wall)' : '#f6f1df'}" ${cnt ? 'opacity=".55"' : ''}/>`; }).join(''); return `<g transform="rotate(${a * 90} 100 100)">${g}</g>`; }).join('')}<text x="100" y="98" text-anchor="middle" font-size="17" fill="#f6f1df">數 ${o.sum} 墩</text><text x="100" y="120" text-anchor="middle" font-size="15" fill="#ffd75e">金色開牌</text></svg>`;
async function dice(d) {
  const D0 = G.m.M.dealer, one = d.dice.length === 1, show = v => v.map((n, i) => die(n, one || i === 2)).join('');
  layer.insertAdjacentHTML('beforeend', `<div class="mid" id="dice" style="top:18%"><h2>${sayer(D0)}做莊，${one ? '再擲紅骰決定張數' : '擲骰開牌'}</h2><div class="dice roll">${show(d.dice)}</div><button data-a="skip" class="q">立即跳過</button></div>`);
  const e = $('#dice'), box = e.querySelector('.dice'); snd('dice');
  const iv = setInterval(() => { box.innerHTML = show(d.dice.map(() => 1 + Math.random() * 6 | 0)); snd('dice'); }, 160);
  await Promise.race([sleep(1300), new Promise(r => { G.skip = r; })]); clearInterval(iv); box.classList.remove('roll'); box.innerHTML = show(d.dice);
  const s = [...d.dice].sort().join('-'), min = d.n > d.dice.at(-1) ? '（最少 3 張）' : '';
  let t = one ? `第二次換牌，紅骰 ${d.dice[0]} 點，每人換 ${d.n} 張${min}` : `${d.dice.join(' + ')} = ${d.open.sum} 點，喺${sayer(d.open.seat)}面前開牌`;
  if (!one && !d.off) t += `<br>${d.go ? `${d.pat ? `擲中彩骰${d.pat} ${s}` : '鋪鋪換牌'}，補完花就換 ${d.n} 張${min}` : '冇擲中彩骰，今鋪唔使換牌'}`;
  if (d.bonus) t += `<br>${d.bonus > 0 ? '圍骰：莊家收每家' : '1-2-3：莊家付每家'} $${G.cfg.x}`;
  e.querySelector('button').outerHTML = `${one ? '' : wallPic(d.open, D0)}<h2 style="margin:0">${t}</h2>`; if (!one) e.classList.add('open'); draw(); await sleep(one ? 2000 : d.go ? 3000 : 2300); e.remove();
}
/* 碰樽畫面上面嘅大字：邊個食、自摸定食糊、幾多番、邊個出沖 */
function cheerText(o) {
  const W = o.wins, one = W.length === 1, f = W[0].pays.map(p => p.fan), full = one && f.every(x => x === f[0]) && f[0] !== W[0].total ? f[0] : 0;
  const how = o.type === 'flower' ? '八隻花' : o.type === 'self' ? (o.heaven ? '天胡' : '自摸') : o.rob ? '搶槓食糊' : '食糊';
  return { top: one ? `<u>${nm(W[0].w)}</u><b>${how}</b>` : `<b>一炮${W.length === 3 ? '三' : '兩'}響</b>`, mid: W.map(w => `<p>${one ? '' : `<u>${nm(w.w)}</u>`}<b>${w.total}</b><i>番</i></p>`).join(''), many: !one,
    sub: [o.type === 'ron' ? `<u>${nm(o.from)}</u>${o.rob ? '被搶槓' : '出沖'}` : '', full ? `連莊番共 ${full} 番` : ''].filter(Boolean).join('　') };
}
/* 過水：只係話畀自己知，唔可以畀其他人見到 */
const wet = t => { const w = G.m.S.water; if (w?.t === t && w.q.includes(0) && w.u !== G.wet) { G.wet = w.u; toast(`過水，今次唔食得 ${kname(kind(w.u))}<small>你之前放過咗呢張，自己再摸牌之後先可以食返</small>`, 2400); } };
const EV = {
  async deal() { G.reveal = false; G.wet = null; layer.innerHTML = ''; draw(); await sleep(250); },
  async take({ t }) { snd('tile'); draw(); await sleep(t < 4 ? 330 : 700); },
  async swap(d) { await toast(`${d.pat ? '彩骰' + d.pat : '鋪鋪換牌'}，開始換牌！<small>每人換 ${d.n} 張</small>`, 1200); },
  async flower({ p }) { bubble(p, '補花'); voice(p, '補花'); snd('draw'); draw(); await sleep(420); },
  async think({ p, q }) { await sleep({ turn: 480 + Math.random() * 420, claim: 260, exd: 500 + Math.random() * 1200, exp: 750, ex2: 700, heaven: 300 }[q.t] || 300); },
  dice, async note({ text }) { await toast(text, 1100); },
  async exstart() { draw(); }, async exdone() { draw(); },
  async expick() { draw(); }, async expicked({ p }) { snd('tile'); draw(); await sleep(450); },
  async exend() { draw(); const n = G.m.S.fresh.filter(u => G.m.S.hand[0].includes(u)); await toast(`你換到 ${n.map(u => kname(kind(u))).join('、')}<small>新牌已經標示黃框</small>`, 2300); },
  async play() { draw(); await toast(`開始打牌<small>${sayer(G.m.M.dealer)}先出牌</small>`, 900); },
  async draw({ p }) { if (G.m.S.flew) { bubble(p, '補花'); voice(p, '補花'); } snd('draw'); draw(); await sleep(p ? 160 : 60); },
  async auto() { draw(); await sleep(750); },
  async discard({ p, u, ting }) { snd(ting ? 'ting' : 'tile'); voice(p, ting ? '叮' : VOICE.kw(kind(u))); if (ting) bubble(p, '叮！'); draw(); wet('d'); await sleep(ting ? 850 : 330); },
  async call({ p, say }) { bubble(p, say); snd('call'); voice(p, say.slice(-1)); draw(); if (say === '加槓') wet('k'); await sleep(800); },
  async seat() {
    const D0 = G.m.M.dealer, o = [0, 1, 2, 3].map(i => (D0 + i) % 4);
    layer.innerHTML = `<div class="mid" id="seat" style="top:14%"><h2>隨機執位</h2><div class="seats">${o.map((p, i) => `<div style="animation-delay:${i * .45}s">${T(27 + i)}<b>${nm(p)}</b><br>${i ? POS[p] || '你' : '<span class="bd z">莊家</span>'}</div>`).join('')}</div></div>`; snd('dice'); await sleep(3400); if (G) layer.innerHTML = '';
  },
  async show(o) {
    G.reveal = true; draw(); if (o.type === 'flow') await toast('流局', 1300); else { o.wins.forEach(w => bubble(w.w, o.type === 'self' ? '自摸！' : o.type === 'flower' ? '八隻花！' : '食糊！')); snd('win'); o.wins.forEach((w, i) => setTimeout(() => voice(w.w, o.type === 'self' ? '自摸' : '食糊'), 250 + i * 750)); await sleep(1700 + (o.wins.length - 1) * 600); await CHEERS.play(layer, audio(), FAST, !!G?.net, o.wins.some(w => w.total > 30), cheerText(o)); }
  },
  async end(o) {
    await EV.show(o); if (!G) return; G.give = []; endView(o); await new Promise(r => { G.end = r; }); $('#end')?.remove(); return { surrender: G.give };
  },
  async over() { overView(true); await new Promise(x => { G.end = x; }); $('#end')?.remove(); return G.more; },
};
function overView(host) {
    const c = G.m.M.cash, r = [0, 1, 2, 3].sort((a, b) => c[b] - c[a]); G.more = 0;
    ov(`<h2>打完 ${G.m.total} 圈</h2><table>${r.map((p, i) => `<tr><td>第 ${i + 1} 名　${nm(p)}</td><td class="${c[p] < 0 ? 'neg' : 'pos'}"><b>${$m(c[p])}</b></td></tr>`).join('')}</table><p>${host ? '<b>想繼續？</b>會用而家嘅輸贏結餘打落去。注碼、番數表同所有規則都照舊，唔可以改。' : '等房主決定繼續定結束。'}</p>`, `${host ? '<button class="r" data-a="more" data-n="1">繼續打 1 圈</button><button class="r" data-a="more" data-n="4">繼續打 4 圈</button>' : ''}<button data-a="log">每鋪計錢紀錄</button><button class="q" data-a="end">${G.net ? (host ? '結束，返回房間' : '離開') : '結束，返回開房'}</button>`, 'end');
}
async function play(saved) {
  if (saved) saved.cfg.fan = { ...defFan(), ...saved.cfg.fan };
  const c = { ...(saved ? saved.cfg : JSON.parse(JSON.stringify(cfg))), debug: false, peek: false }, ai = ['阿明', '家姐', '陳師傅'].sort(() => Math.random() - .5), g = G = { cfg: c, names: saved ? saved.names : [c.name, ...ai], sel: [], alive: true, give: [] };
  const never = new Promise(() => {});
  const io = { human: p => p === 0, ask: (p, q) => g.alive ? ask(q) : never, save: M => store.set('match', M && { M, cfg: c, names: g.names }), async ev(n, d) { if (!g.alive) return never; const r = await EV[n]?.(d || {}); return g.alive ? r : never; } };
  g.m = new Match(c, io, saved?.M); layer.innerHTML = ''; stage.querySelectorAll('.pn,#inf,#act,#hand').forEach(e => { e.innerHTML = ''; }); $('#lobby').hidden = true; stage.hidden = false; fit();
  if (!saved) {
    await EV.seat(); if (!g.alive) return;
  }
  await g.m.run(); if (g.alive) quit();
}
/* 試睇一炮兩響、三響嘅結算版面：真計番、真調整，但唔會掂到儲存咗嘅牌局 */
async function demo(n) {
  const c = JSON.parse(JSON.stringify(cfg)), used = new Set(), e = () => [[], [], [], []];
  const t = k => { for (let i = 0; i < 4; i++) if (!used.has(k * 4 + i)) { used.add(k * 4 + i); return k * 4 + i; } }, L = a => a.map(t).sort((a, b) => a - b);
  const g = G = { cfg: c, names: [c.name, '阿明', '家姐', '陳師傅'], sel: [], alive: true, give: [], demo: true }, m = g.m = new Match(c, { human: p => !p, save() {}, ask() {}, async ev() {} }), M = m.M;
  Object.assign(M, { dealer: n === 3 ? 0 : 1, n: n === 3 ? 0 : 1, hand: 2 }); if (n === 3) M.debt[0][1] = 40; else M.debt[1][0] = 50;
  const uid = t(4), S = m.S = { wall: [], hand: [L([9, 10, 13, 13, 17, 17, 19, 21, 21, 22, 25, 32, 32, 33, 33, 3]), L([2, 3, 9, 10, 11, 14, 15, 16, 18, 19, 20, 22, 23, 24, 31, 31]), L([4, 4, 20, 20, 26, 26, 26, 8, 8, 8]), L([5, 6, 0, 1, 2, 7, 7, 7, 28, 28, 28, 29, 29, 29, 30, 30])], melds: e(), fl: [[], [136], [138, 141], []], disc: e(), drawn: [null, null, null, null], ting: [false, true, false, false], pass: e(), draws: [9, 9, 9, 9], rep: 0, turn: 0, last: null, fresh: [], phase: 'play', bonus: 0 };
  S.melds[2] = [27, 12].map(k => ({ t: 'p', k, u: L([k, k, k]) }));
  const rest = [...Array(136).keys()].filter(u => !used.has(u)); for (let i = 0; i < 30; i++) S.disc[i % 4].push(rest.splice(i * 7 % rest.length, 1)[0]); S.disc[0].push(uid); S.wall = rest;
  layer.innerHTML = ''; stage.querySelectorAll('.pn,#inf,#act,#hand').forEach(x => { x.innerHTML = ''; }); $('#lobby').hidden = true; stage.hidden = false; fit();
  m.finish({ type: 'ron', winners: n === 3 ? [1, 2, 3] : [1, 2], from: 0, uid }); draw(); endView(m.out); await new Promise(x => { g.end = x; }); quit();
}
window.__demo = demo; window.__cheer = cheerText; // 淨係自動測試用
const boom = m => { if ($('#err')) return; document.body.insertAdjacentHTML('beforeend', `<div id="err" style="position:fixed;inset:auto 16px 16px;z-index:99;background:#7a1a13;padding:14px;border-radius:12px">程式出錯，今鋪可以由頭再打。<br><small>${esc(m)}</small><br><button id="re" style="margin-top:8px">重新載入</button></div>`); $('#re').onclick = () => location.reload(); };
addEventListener('error', e => boom(e.message)); addEventListener('unhandledrejection', e => boom(e.reason?.message || e.reason));
$('#start').onclick = () => { if (net?.backRoom()) return; if (!cfg.sex) { $('#sex').classList.add('bad'); $('#sex').scrollIntoView({ block: 'center' }); $('#sex').previousElementSibling.querySelector('small').textContent = '請先揀性別，再開始打牌'; return; } play(); }; $('#resume').onclick = () => play(store.get('match'));
/* ---------- 封面、玩法、支持 ---------- */
const PG = ['cover', 'howv', 'exv', 'supv', 'lobby', 'onl', 'room']; let back = 'lobby';
const page = id => { back = PG.find(x => !$('#' + x).hidden) || 'lobby'; PG.forEach(x => { $('#' + x).hidden = x !== id; }); scrollTo(0, 0); };
document.querySelectorAll('[data-back]').forEach(b => { b.onclick = () => page(back); });
/* 音樂：靜音等於全部冇聲，所以喺大廳開返音樂會順便取消靜音 */
const musOn = () => cfg.music && !cfg.mute, musT = () => !musOn() ? '音樂：關' : MUSIC.locked ? '♪ 撳一下播音樂' : '音樂：開';
let lock = false; addEventListener('pointerdown', () => { lock = MUSIC.locked; }, true); // 未有聲嗰陣撳音樂掣，係開聲，唔係熄
const musL = () => { for (const i of ['#cmus', '#lmus']) if ($(i).textContent !== musT()) { $(i).textContent = musT(); $(i).setAttribute('aria-pressed', musOn()); } }, mus = () => { musL(); MUSIC.tick(); };
for (const i of ['#cmus', '#lmus']) $(i).onclick = () => { if (musOn() && lock) lock = false; else if (musOn()) cfg.music = false; else { cfg.music = true; cfg.mute = false; } keep(); mus(); };
/* 入咗房或者打緊牌，但瀏覽器仲鎖住聲：擺粒掣出嚟提，撳邊度都開到 */
const unm = document.createElement('button'); unm.id = 'unm'; unm.textContent = '撳一下開聲'; unm.hidden = true; document.body.append(unm);
const musU = () => { const show = (!cfg.mute && MUSIC.locked || TALK.blocked) && (!!G || !$('#room').hidden), h = G ? stage : document.body; if (show && unm.parentNode !== h) h.append(unm); if (unm.hidden === show) unm.hidden = !show; };
setInterval(() => { musL(); musU(); }, 300); // 登入之後設定可能會變
MUSIC.rule(() => {
  if (!musOn() || VOICE.rec || !$('#voicev').hidden) return null;
  if (!G || G.demo) return 'lobby';
  return !G.reveal && !$('#end') && G.m?.S?.ting?.some(Boolean) ? 'tense' : 'play';
});
$('#howt').innerHTML = INTRO.HOW;
$('#chow').onclick = $('#lhow').onclick = () => page('howv');
$('#exb').onclick = () => { $('#ext').innerHTML = INTRO.exText(MJ.DICE, die); page('exv'); };
$('#enter').onclick = () => page('lobby');
/* 願望井：蓋喺牌局或者支持頁上面，返回就照舊 */
const wish = () => { INTRO.wish($('#wisht'), store); $('#wishv').hidden = false; $('#wishv').scrollTop = 0; };
$('#wback').onclick = () => { document.activeElement?.blur?.(); $('#wishv').hidden = true; }; $('#wsend').onclick = () => INTRO.wishSend($('#wisht')); $('#swish').onclick = wish;
$('#csup').onclick = $('#lsup').onclick = () => { INTRO.support($('#supt'), $('#pay')); page('supv'); };
mus(); if (Date.now() - reopen < 90000) { vopen(); vmsg('用得咪喇，再撳一次開始錄'); } else if (!window.MJ_NOCOVER) { $('#lobby').hidden = true; $('#cover').hidden = false; }
lobby(); if (!window.FB) sync(); else {
  net = NET({ $, esc, old51, toast, store, cfg, EV, FAST, get G() { return G; }, set G(g) { G = g; }, ask, ov, draw, endView, overView, keep, lobby, page, sync: sync2, endShow: o => EV.show(o), rnd: Math.random,
    open() { layer.innerHTML = ''; stage.querySelectorAll('.pn,#inf,#act,#hand').forEach(e => { e.innerHTML = ''; e._h = null; }); [...PG, 'fanv', 'voicev'].forEach(x => { $('#' + x).hidden = true; }); stage.hidden = false; fit(); },
    shut() { layer.innerHTML = ''; stage.hidden = true; } });
  $('#online').hidden = false; $('#online').onclick = () => net.open(); $('#enter').className = ''; $('#enter').textContent = '自己對電腦'; window.__NET = net;
} window.__G = () => G; window.__draw = draw;
}
