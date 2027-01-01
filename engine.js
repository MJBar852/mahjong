/* 港式十六張台灣牌：規則引擎（純邏輯，唔掂畫面） */
const MJ = (() => {
// 牌：uid 0-143；kind 0-8 萬 9-17 筒 18-26 索 27-30 東南西北 31-33 中發白 34-41 花
const kind = u => u < 136 ? u >> 2 : u - 102;
const NUM = '一二三四五六七八九';
const kname = k => k < 27 ? NUM[k % 9] + '萬筒索'[k / 9 | 0] : '東南西北中發白春夏秋冬梅蘭竹菊'[k - 27];
const WIND = '東南西北';
const DICE = { 順子: ['123', '234', '345', '456', '156', '126'], 圍骰: ['111', '222', '333', '444', '555', '666'], 跳骰: ['135', '246'] };
const dicePattern = d => { const s = [...d].sort().join(''); for (const t in DICE) if (DICE[t].includes(s)) return t; return null; };

// 番種：[名, 預設番, 系列(同系列只取最高), 說明]
const FANS = [
 ['嵌嵌糊',100,'暗刻','又叫簡簡糊：5 組全暗刻／暗槓，單吊或自摸，已包對對胡，槓當暗刻'],['全番子',100,'么','全副番子，已含對對胡'],['大四喜',100,'風','東南西北 4 組刻子，啱門風、圈風另加'],['清么',100,'么','全副 1、9，已含對對胡'],
 ['十三么',80,'','13 種么九番子＋1 眼＋1 組'],['清一色',80,'色','全副同一花色'],['天胡',80,'','莊家未出牌已成糊'],['地胡',80,'','閒家第一張自摸，或食莊家第一張'],['八隻花',80,'','集齊 8 隻花即刻贏'],
 ['小四喜',60,'風','3 組風刻＋風眼，啱門風、圈風另加'],['大三元',60,'元','中發白 3 組刻子，已包中發白番數'],['四兄弟',60,'連刻','同花色 4 組連續刻子'],['花么',60,'么','全副么九加番子，已含對對胡'],
 ['十六不搭',40,'','16 種互不搭＋1 眼'],['四般高',40,'般高','4 組相同順子'],['嚦咕嚦咕',35,'','7 對＋1 刻子'],
 ['混一色',30,'色','單一花色加番子'],['對對胡',30,'','5 組全刻子／槓'],['五隻內',30,'牌海','四家牌海合共 5 隻或以下，連出沖嗰隻'],['三兄弟',30,'色刻','三色同數刻子'],['同花三連刻',30,'連刻','例如 333 444 555 筒'],['雞胡',30,'','唔計莊番，全副總共得 1 番，就補到呢個番數'],['四歸四',30,'四歸','4 張同牌拆入 4 組'],['全帶么',30,'么','每組連眼都有 1／9，無字'],['三般高',30,'般高','3 組相同順子'],
 ['四暗刻',20,'暗刻','4 組暗刻，所有槓都當暗刻'],['大三風',20,'風','3 組風刻，無風眼，啱門風、圈風另加'],['小三元',20,'元','2 組箭刻＋箭眼，已包中發白番數'],['七隻內',20,'牌海','四家牌海合共 7 隻或以下，連出沖嗰隻'],
 ['混全帶么',15,'么','每組連眼帶么九或字'],['暗龍',15,'龍','同花 123 456 789，全部自己摸，已包老少'],
 ['明龍',10,'龍','同花 123 456 789，已包老少'],['暗雜龍',10,'雜龍','三色 123 456 789，無上出'],['海底撈月',10,'','牌牆最後一張自摸或出沖'],['大平胡',10,'平','無字花嘅平胡，已包無字花'],['小三風',10,'風','2 組風刻＋風眼，啱門風、圈風另加'],['雙般高',10,'般高','2 組般高'],['叮後自摸',10,'叮','門前清叮牌後自摸'],['全求人',10,'','5 組全上／碰／明槓，單吊食出沖'],['四歸三',10,'四歸','4 張同牌拆入 3 組'],['三暗刻',10,'暗刻','3 組暗刻，所有槓都當暗刻'],['三相逢',10,'','三色同數順子'],['五門齊',10,'','萬筒索風箭齊'],['連續槓花自摸',10,'槓花','連續 2 次槓／補花後自摸'],['小三兄弟',10,'連刻','兩刻一眼連數，或三色同數'],['十隻內',10,'牌海','四家牌海合共 10 隻或以下，連出沖嗰隻'],
 ['缺一門',5,'色','只有兩種花色，無字'],['斷么',6,'么','全部 2 至 8'],['叮後食糊',6,'叮','門前清叮牌後食出沖'],['明雜龍',6,'雜龍','三色 123 456 789，有上出'],
 ['門清一摸五',5,'門','門清自摸'],['暗般高',5,'般高','2 組相同暗順'],['般高',3,'般高','2 組相同順子'],['門清',3,'門','無上、無碰，所有槓都當門清'],['平胡',3,'平','5 組全部順子，用咩牌做眼都得'],['二暗刻',3,'暗刻','2 組暗刻，所有槓都當暗刻'],['無字花',3,'','無番子亦無花，已包嗰兩番'],['搶槓',3,'','食人哋加槓嗰張'],
 ['四歸一',2,'四歸','3 張刻子＋1 張順子'],['獨獨',2,'聽','只聽一種牌'],['暗槓',2,'','每組'],['中發白',2,'','每組刻子／槓'],['老少',2,'','同花 123＋789 或 111＋999'],['正花',2,'','每張啱門風嘅花'],
 ['番子刻',1,'','東南西北每組刻子／碰／槓'],['門風',1,'','風刻啱自己風位，再加'],['圈風',1,'','風刻啱圈風，再加'],
 ['無花',1,'','一隻花都冇'],['無番子',1,'','全副冇番子（東南西北中發白）'],['自摸',1,'門','非門清自摸'],['假獨',1,'聽','多過一種牌聽，但形似獨聽'],['將眼',1,'','2、5、8 作眼'],['槓上／花上胡',1,'槓花','槓或補花後自摸'],['明槓',1,'','每組'],['對碰',1,'聽','雙碰食糊'],['爛花',1,'','每張唔啱門風嘅花'],
 ['一炮雙響',5,'','每位贏家多收'],['一炮三響',10,'','每位贏家多收'],
];
const SER = Object.fromEntries(FANS.map(f => [f[0], f[2]]));
const CAT = { 無花: '花', 正花: '花', 爛花: '花', 無番子: '字', 番子刻: '字', 門風: '字', 圈風: '字', 中發白: '字' };
const cat = n => CAT[n] || '牌型';
const swapN = red => Math.max(3, red); // 紅骰 1、2 都換 3 張
const defFan = () => Object.fromEntries(FANS.map(f => [f[0], f[1]]));
// 大牌已包含嘅細牌
const INC = { 叮後食糊: ['門清'], 叮後自摸: ['門清一摸五', '門清', '自摸'], 無字花: ['無花', '無番子'], 小三元: ['中發白'], 大三風: ['番子刻'], 小三風: ['番子刻'], 大三元: ['中發白'], 大四喜: ['番子刻'], 小四喜: ['番子刻'], 嵌嵌糊: ['對對胡'], 全番子: ['對對胡'], 清么: ['對對胡'], 花么: ['對對胡'], 大平胡: ['無字花', '無番子', '無花'], 天胡: ['門清一摸五', '門清', '自摸', '獨獨', '假獨', '對碰'], 地胡: ['門清一摸五', '門清', '自摸'] };

/* ---------- 向聽數 ---------- */
const memo = new Map(), NEG = -99;
function tab(c, hon) { // [有眼*6+面子數] => 最多搭子
  const key = (hon ? 'h' : '') + c.join('');
  let r = memo.get(key); if (r) return r;
  let i = 0; while (i < c.length && !c[i]) i++;
  r = Array(12).fill(NEG);
  if (i === c.length) r[0] = 0;
  else {
    const use = (ix, dm, dt, dp) => {
      const d = c.slice(); for (const x of ix) d[x]--;
      const s = tab(d, hon);
      for (let p = 0; p + dp < 2; p++) for (let m = 0; m + dm < 6; m++) { const v = s[p * 6 + m]; if (v > NEG) { const j = (p + dp) * 6 + m + dm; if (v + dt > r[j]) r[j] = v + dt; } }
    };
    use([i], 0, 0, 0);
    if (c[i] > 1) { use([i, i], 0, 0, 1); use([i, i], 0, 1, 0); }
    if (c[i] > 2) use([i, i, i], 1, 0, 0);
    if (!hon) {
      if (i < 7 && c[i + 1] && c[i + 2]) use([i, i + 1, i + 2], 1, 0, 0);
      if (i < 8 && c[i + 1]) use([i, i + 1], 0, 1, 0);
      if (i < 7 && c[i + 2]) use([i, i + 2], 0, 1, 0);
    }
  }
  if (memo.size > 200000) memo.clear();
  memo.set(key, r); return r;
}
function shanten(c, need) {
  let a = tab(c.slice(0, 9));
  for (const b of [tab(c.slice(9, 18)), tab(c.slice(18, 27)), tab(c.slice(27, 34), true)]) {
    const n = Array(12).fill(NEG);
    for (let i = 0; i < 12; i++) if (a[i] > NEG) for (let j = 0; j < 12; j++) if (b[j] > NEG) {
      const p = (i > 5) + (j > 5), m = i % 6 + j % 6; if (p > 1 || m > 5) continue;
      const x = p * 6 + m; if (a[i] + b[j] > n[x]) n[x] = a[i] + b[j];
    }
    a = n;
  }
  let best = 99;
  for (let i = 0; i < 12; i++) if (a[i] > NEG) { const m = i % 6; if (m > need) continue; best = Math.min(best, 2 * need - 2 * m - Math.min(a[i], need - m) - (i > 5)); }
  return best;
}
const counts = us => { const c = Array(34).fill(0); for (const u of us) c[kind(u)]++; return c; };
const orphan = k => k > 26 || k % 9 === 0 || k % 9 === 8;

/* ---------- 食糊判定 ---------- */
function special(c) { // 只限 17 張全暗
  const ks = []; c.forEach((n, k) => n && ks.push(k));
  if (c.filter(n => n === 3).length === 1 && c.every(n => n !== 1)) return '嚦咕嚦咕';
  if (ks.length === 16) {
    let ok = true;
    for (let i = 1; i < ks.length; i++) if (ks[i] < 27 && (ks[i] / 9 | 0) === (ks[i - 1] / 9 | 0) && ks[i] - ks[i - 1] < 3) ok = false;
    if (ok) return '十六不搭';
  }
  const o = c.slice(); let good = true;
  for (let k = 0; k < 34; k++) if (orphan(k)) { if (!o[k]) good = false; o[k]--; }
  if (good) for (let k = 0; k < 34; k++) if (orphan(k) && o[k] > 0) { o[k]--; if (splitSets(o).length) return '十三么'; o[k]++; }
  return null;
}
function splitSets(c) { // 全部拆成面子嘅方法
  const i = c.findIndex(n => n > 0); if (i < 0) return [[]];
  const out = [];
  if (c[i] > 2) { c[i] -= 3; for (const s of splitSets(c)) out.push([{ t: 'p', k: i }, ...s]); c[i] += 3; }
  if (i < 27 && i % 9 < 7 && c[i + 1] > 0 && c[i + 2] > 0) { c[i]--; c[i + 1]--; c[i + 2]--; for (const s of splitSets(c)) out.push([{ t: 'c', k: i }, ...s]); c[i]++; c[i + 1]++; c[i + 2]++; }
  return out;
}
const isWin = (c, need) => shanten(c, need) === -1 || (need === 5 && !!special(c));
function waits(c, need) { const r = []; for (let k = 0; k < 34; k++) if (c[k] < 4) { c[k]++; if (isWin(c, need)) r.push(k); c[k]--; } return r; }

/* ---------- 計番 ----------
 x = {c, melds, fl, w, self, rob, ting, last, rep, heaven, earth, pool, seat, round, fan} */
function score(x) {
  if (x.w == null) { let b = null; for (let k = 0; k < 34; k++) if (x.c[k]) { const s = score({ ...x, w: k }); if (!b || s.total > b.total) b = s; } return b; }
  const F = x.fan, need = 5 - x.melds.length;
  const shut = t => t === 'a' || t === 'k';                 // 所有槓都當門前清同暗刻
  const open = x.melds.filter(m => !shut(m.t)).length, shown = x.melds.filter(m => m.t !== 'a').length;
  const c16 = x.c.slice(); c16[x.w]--;
  const nw = waits(c16, need).length;
  const all = x.c.slice(); for (const m of x.melds) if (m.t === 'c') { all[m.k]++; all[m.k + 1]++; all[m.k + 2]++; } else all[m.k] += m.t === 'p' ? 3 : 4;
  const suits = [0, 1, 2].filter(s => all.slice(s * 9, s * 9 + 9).some(n => n));
  const wind = all.slice(27, 31).some(n => n), drg = all.slice(31).some(n => n), hon = wind || drg;
  const evalOne = (gs, eye, wi, sp) => { // gs 面子；wi 食糊嗰張喺邊組（-1=眼）
    const raw = [], add = (n, q = 1) => { if (F[n] > 0 && q > 0) raw.push({ n, f: F[n] * q, q }); };
    if (sp) add(sp);
    // 狀態
    if (x.heaven) add('天胡'); if (x.earth) add('地胡');
    if (!open) add(x.self ? '門清一摸五' : '門清'); else if (x.self) add('自摸');
    if (x.ting) add(x.self ? '叮後自摸' : '叮後食糊');
    if (x.last) add('海底撈月'); if (x.rob) add('搶槓');
    if (x.self) { if (x.rep > 1) add('連續槓花自摸'); else if (x.rep === 1) add('槓上／花上胡'); }
    if (x.pool > 0 && x.pool <= 10) add(x.pool <= 5 ? '五隻內' : x.pool <= 7 ? '七隻內' : '十隻內');
    const zf = x.fl.filter(k => (k - 34) % 4 === x.seat).length;
    // 花色
    if (sp !== '十六不搭' && sp !== '十三么') {
      if (suits.length === 1) add(hon ? '混一色' : '清一色');
      if (suits.length === 2 && !hon) add('缺一門');
      if (all.every((n, k) => !n || !orphan(k))) add('斷么');
      if (!hon) { add('無番子'); if (!x.fl.length) add('無字花'); }
    }
    if (!sp) {
      if (suits.length === 3 && wind && drg) add('五門齊');
      const ps = gs.filter(g => g.t !== 'c'), cs = gs.filter(g => g.t === 'c');
      const ron = g => !x.self && gs[wi] === g;                // 靠人哋出沖完成嗰組
      const dark = g => !g.open && !ron(g);
      const pk = ps.map(g => g.k), ck = cs.map(g => g.k), has = k => pk.includes(k);
      if (ps.length === 5) add('對對胡');
      if (all.every((n, k) => !n || orphan(k))) add(!suits.length ? '全番子' : hon ? '花么' : '清么');
      else if (gs.every(g => g.t === 'c' ? g.k % 9 === 0 || g.k % 9 === 6 : orphan(g.k)) && orphan(eye)) add(hon ? '混全帶么' : '全帶么');
      const dk = ps.filter(dark).length;
      if (dk === 5 || (ps.length === 5 && ps.every(g => !g.open) && wi === -1)) add('嵌嵌糊');
      else add({ 4: '四暗刻', 3: '三暗刻', 2: '二暗刻' }[dk]);
      const w = pk.filter(k => k > 26 && k < 31).length, we = eye > 26 && eye < 31;
      if (w === 4) add('大四喜'); else if (w === 3) add(we ? '小四喜' : '大三風'); else if (w === 2 && we) add('小三風');
      const d = pk.filter(k => k > 30).length;
      if (d === 3) add('大三元'); else if (d === 2 && eye > 30) add('小三元');
      let run = 0, small = false, tri = false;
      for (let s = 0; s < 3; s++) for (let n = 0; n < 9; n++) {
        const at = i => n + i < 9 && has(s * 9 + n + i); let l = 0; while (at(l)) l++; run = Math.max(run, l);
      }
      if (eye < 27) {
        const n = eye % 9, b = eye - n, p = i => n + i >= 0 && n + i < 9 && has(b + n + i);
        small = (p(1) && p(2)) || (p(-1) && p(-2)) || (p(-1) && p(1)) || [0, 9, 18].every(s => s + n === eye || has(s + n));
      }
      for (let n = 0; n < 9; n++) if (has(n) && has(n + 9) && has(n + 18)) tri = true;
      if (run > 3) add('四兄弟'); else if (run === 3) add('同花三連刻');
      if (tri) add('三兄弟'); if (small) add('小三兄弟');
      // 順子
      const by = {}; ck.forEach((k, i) => (by[k] = by[k] || []).push(cs[i]));
      const mult = Object.values(by).map(a => a.length).sort((a, b) => b - a);
      if (mult[0] >= 4) add('四般高'); else if (mult[0] === 3) add('三般高'); else if (mult[0] === 2 && mult[1] === 2) add('雙般高');
      else if (mult[0] === 2) add(Object.values(by).some(a => a.length > 1 && a.every(dark)) ? '暗般高' : '般高');
      const Lg = (a, b, e) => { const g = [a, b, e].map(k => by[k]); return g.every(Boolean) ? g : null; };
      const drs = [0, 9, 18].map(s => Lg(s, s + 3, s + 6)).filter(Boolean);
      if (drs.length) add(drs.some(g => g.every(a => a.some(dark))) ? '暗龍' : '明龍');
      const mix = [[0, 12, 24], [0, 21, 15], [9, 3, 24], [9, 21, 6], [18, 3, 15], [18, 12, 6]].map(a => Lg(...a)).filter(Boolean);
      if (mix.length) add(mix.some(g => g.every(a => a.some(y => !y.open))) ? '暗雜龍' : '明雜龍');
      for (let n = 0; n < 7; n++) if (by[n] && by[n + 9] && by[n + 18]) { add('三相逢'); break; }
      // 同花龍一定有 123 同 789，已包嗰組老少；另外仲有一組（第二門花色、第二套順子或者 111＋999）先再計
      const dr = drs.length && raw.some(r => /^[明暗]龍$/.test(r.n)), ls = [0, 9, 18].map(s => (by[s] && by[s + 6] ? Math.min(by[s].length, by[s + 6].length) - (dr && by[s + 3] ? 1 : 0) : 0) + (has(s) && has(s + 8) ? 1 : 0));
      if (ls.some(n => n > 0)) add('老少'); else if (dr) { const n0 = raw.length; add('老少'); if (raw.length > n0) raw.at(-1).off = '已包喺' + raw.find(r => /^[明暗]龍$/.test(r.n)).n; }
      if (cs.length === 5) { if (!hon && !x.fl.length) add('大平胡'); add('平胡'); }
      // 四歸
      let q = 0;
      for (let k = 0; k < 27; k++) if (all[k] === 4 && !ps.some(g => g.k === k && g.t !== 'p')) {
        const n = gs.filter(g => g.t === 'c' ? k >= g.k && k < g.k + 3 : g.k === k).length + (eye === k); q = Math.max(q, n);
      }
      add({ 4: '四歸四', 3: '四歸三', 2: '四歸一' }[q]);
      // 番子刻、槓、眼
      for (const k of pk) if (k > 26 && k < 31) { add('番子刻'); if (k - 27 === x.seat) add('門風'); if (k - 27 === x.round) add('圈風'); }
      add('中發白', d); add('明槓', gs.filter(g => g.t === 'k').length); add('暗槓', gs.filter(g => g.t === 'a').length);
      if (eye < 27 && [1, 4, 7].includes(eye % 9)) add('將眼');
      if (shown === 5 && open && !x.self) add('全求人');
      const g = gs[wi];
      if (nw === 1) add('獨獨');
      else if (wi === -1 || (g.t === 'c' && (x.w === g.k + 1 || (x.w === g.k + 2 && g.k % 9 === 0) || (x.w === g.k && g.k % 9 === 6)))) add('假獨');
      else if (g.t === 'p') add('對碰');
    } else if (nw === 1) add('獨獨');
    if (!x.fl.length) add('無花'); add('正花', zf); add('爛花', x.fl.length - zf);
    // 合併同名、同系列取最高、大包細
    const L = []; for (const r of raw) { const e = L.find(y => y.n === r.n); if (e) { e.f += r.f; e.q += r.q; } else L.push(r); }
    for (const r of L) if (SER[r.n] && L.some(y => y !== r && !y.off && SER[y.n] === SER[r.n] && (y.f > r.f || (y.f === r.f && L.indexOf(y) < L.indexOf(r))))) r.off = '同系列取最高';
    for (const r of L) if (!r.off) for (const n of INC[r.n] || []) { const e = L.find(y => y.n === n); if (e && !e.off) e.off = '已包喺' + r.n; }
    const on = L.filter(r => !r.off); const total = on.reduce((s, r) => s + r.f, 0);
    L.sort((a, b) => !!a.off - !!b.off || b.f - a.f);
    return { list: L, total, sp: !!sp };
  };
  let best = null; const take = r => { if (!best || r.total > best.total) best = r; };
  if (need === 5) { const sp = special(x.c); if (sp) take(evalOne([], -1, -1, sp)); }
  const base = x.melds.map(m => ({ t: m.t, k: m.k, open: !shut(m.t) }));
  for (let e = 0; e < 34; e++) if (x.c[e] > 1) {
    const c = x.c.slice(); c[e] -= 2;
    for (const s of splitSets(c)) {
      const gs = [...s, ...base];
      if (e === x.w) take(evalOne(gs, e, -1));
      s.forEach((g, i) => { if (g.t === 'c' ? x.w >= g.k && x.w < g.k + 3 : x.w === g.k) take(evalOne(gs, e, i)); });
    }
  }
  // 雞胡：揀最高番拆法之後，總數（未計莊番）都只得 1 番或以下，先補到 30
  if (best && !best.sp && best.total <= 1 && F.雞胡 > best.total) { best.list.unshift({ n: '雞胡', f: F.雞胡 - best.total, q: 1 }); best.total = F.雞胡; best.chicken = true; }
  return best;
}

/* ---------- 簡單 AI ---------- */
const AI = {
  best(hand, need, seen) { // 揀打邊張：向聽最低、有效牌最多
    const c = counts(hand); let b = null;
    for (const u of hand) {
      const k = kind(u); if (b && b.done.has(k)) continue;
      c[k]--; const s = shanten(c, need); let e = 0;
      if (!b || s <= b.s) for (let j = 0; j < 34; j++) { const left = 4 - c[j] - (seen[j] || 0); if (left > 0) { c[j]++; if (shanten(c, need) < s) e += left; c[j]--; } }
      c[k]++;
      const iso = k > 26 ? 3 - c[k] : [1, 2].reduce((t, d) => t - (k % 9 >= d ? c[k - d] : 0) - (k % 9 + d < 9 ? c[k + d] : 0), 0) - c[k] + (orphan(k) ? 1 : 0);
      const v = -s * 1000 + e * 10 + iso, done = b ? b.done : new Set(); done.add(k);
      if (!b || v > b.v) b = { u, s, e, v, done };
    }
    return b;
  },
  loose(hand, n) { // 換牌：棄孤張
    hand = hand.slice(); const out = [];
    while (out.length < n) {
      const c = counts(hand); let b = null;
      for (const u of hand) {
        const k = kind(u); let v = (c[k] - 1) * 10;
        if (k < 27) { const i = k % 9; for (const [d, p] of [[1, 6], [2, 3]]) { if (i >= d && c[k - d]) v += p; if (i + d < 9 && c[k + d]) v += p; } v += Math.min(i, 8 - i) / 4; }
        if (!b || v < b.v) b = { u, v };
      }
      out.push(b.u); hand.splice(hand.indexOf(b.u), 1);
    }
    return out;
  },
};

/* ---------- 牌局 ---------- */
class Match {
  constructor(cfg, io, saved, rnd) {
    this.cfg = cfg; this.io = io;
    this.rnd = rnd || (n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; });
    const z = () => [0, 0, 0, 0], zz = () => [z(), z(), z(), z()];
    this.M = saved || { dealer: this.rnd(4), rot: 0, n: 0, hand: 1, cash: z(), debt: zz(), pull: zz(), log: [], over: false };
  }
  seat(p) { return (p - this.M.dealer + 4) % 4; }
  get round() { return (this.M.rot / 4 | 0) % 4; } // 圈風：打多過四圈就由東圈再數
  get total() { return this.cfg.rounds + (this.M.extra || 0); }
  need(p) { return 5 - this.S.melds[p].length; }
  sort(p) { this.S.hand[p].sort((a, b) => a - b); }
  seen(p) { const s = Array(34).fill(0), S = this.S; S.disc.flat().forEach(u => s[kind(u)]++); S.melds.forEach(ms => ms.forEach(m => m.u.forEach(u => s[kind(u)]++))); return s; }
  async ask(p, q) { return this.io.human(p) ? this.io.ask(p, q) : (await this.io.ev('think', { p, q }), this.ai(p, q)); }

  async run() {
    for (;;) {
      await this.laps(); if (this.dead) return;
      this.io.save(this.M); // 完場都儲存住，未揀繼續定結束之前離開都唔會唔見
      const more = await this.io.ev('over'); if (this.dead) return;
      if (more !== 1 && more !== 4) break;
      this.M.extra = (this.M.extra || 0) + more; this.M.over = false; // 結餘、規則、紀錄全部照舊
    }
    this.io.save(null);
  }

  async laps() {
    while (!this.M.over && !this.dead) {
      this.io.save(this.M);
      const res = await this.playHand(); if (this.dead) return;
      this.finish(res);
      const ans = await this.io.ev('end', this.out) || {}, out = this.out;
      for (const w of ans.surrender || []) this.payOff(w[0] ?? w, w[1] ?? 0, 1, out.moves, '投降') /* 數字 = 你向 w 投降；[w, l] = l 向 w 投降 */;
    }
  }

  async playHand() {
    const { M, cfg } = this, D = M.dealer;
    const wall = [...Array(144).keys()]; for (let i = 143; i > 0; i--) { const j = this.rnd(i + 1); [wall[i], wall[j]] = [wall[j], wall[i]]; }
    const e = () => [[], [], [], []];
    const S = this.S = { wall, hand: e(), melds: e(), fl: e(), disc: e(), drawn: [null, null, null, null], ting: [false, false, false, false], pass: [0, 1, 2, 3].map(() => new Set()), draws: [0, 0, 0, 0], rep: 0, turn: D, last: null, fresh: [], phase: 'deal', nd: 0, bonus: 0 };
    await this.io.ev('deal');
    // 一、莊家擲骰。同一手骰決定開牌位、獎罰同換唔換牌。ex：off 唔換、dice 彩骰換牌、all 鋪鋪換牌
    const ex = cfg.ex || 'dice';
    let dice = [1, 1, 1].map(() => this.rnd(6) + 1);
    if (cfg.debug && ex === 'dice') { const f = Object.values(DICE).flat(), s = [...f[this.rnd(f.length)]].map(Number); for (let i = 2; i > 0; i--) { const j = this.rnd(i + 1); [s[i], s[j]] = [s[j], s[i]]; } dice = s; }
    const pat = ex === 'off' ? null : dicePattern(dice), key = [...dice].sort().join('');
    const bonus = ex === 'off' ? 0 : pat === '圍骰' ? 1 : key === '123' ? -1 : 0, go = ex === 'all' || !!pat, n = swapN(dice[2]);
    if (bonus) for (let p = 0; p < 4; p++) M.cash[p] += p === D ? 3 * bonus * cfg.x : -bonus * cfg.x;
    S.bonus = bonus;
    // 二、開牌位：由莊家數起逆時針數夠點數嗰家，喺佢右手邊數入同樣墩數，之後順時針攞
    const sum = dice[0] + dice[1] + dice[2], seat = (D + sum - 1) % 4, stack = (((D - seat + 4) % 4) * 18 + sum) % 72;
    wall.push(...wall.splice(0, stack * 2));
    await this.io.ev('dice', { dice, pat, bonus, go, n, off: ex === 'off', open: { seat, sum, stack } });
    // 三、由莊家開始輪流攞，每次 4 隻，攞 4 轉，莊家再補 1 隻
    for (let t = 0; t < 4; t++) { for (let i = 0; i < 4; i++) S.hand[(D + i) % 4].push(...wall.splice(0, 4)); await this.io.ev('take', { t }); }
    S.hand[D].push(wall.shift()); for (let p = 0; p < 4; p++) this.sort(p);
    await this.io.ev('take', { t: 4 });
    // 四、由莊家開始補花
    let drep = 0;
    for (let i = 0; i < 4; i++) {
      const p = (D + i) % 4; let u, any = false;
      while ((u = S.hand[p].find(v => v > 135)) != null) {
        S.hand[p].splice(S.hand[p].indexOf(u), 1); S.fl[p].push(u); S.hand[p].push(wall.pop()); any = true; if (p === D) drep++;
      }
      this.sort(p);
      if (S.fl[p].length === 8) return { type: 'flower', winners: [p] };
      if (any) await this.io.ev('flower', { p });
    }
    const heaven = () => isWin(counts(S.hand[D]), 5);
    if (heaven()) { S.rep = drep; const a = await this.ask(D, { t: 'heaven', win: true }); if (a.a === 'win') return this.selfWin(D, true); S.rep = 0; }
    // 五、擲中先換牌
    if (go) {
      await this.io.ev('swap', { dice, pat, n });
      await this.exchange(n, 1);
      const a = await this.ask(D, { t: 'ex2' });
      if (a.a === 'yes') { const d = this.rnd(6) + 1; await this.io.ev('dice', { dice: [d], pat: null, second: true, n: swapN(d) }); await this.exchange(swapN(d), 2); }
      else await this.io.ev('note', { text: '莊家決定唔換第二次' });
    }
    S.phase = 'play'; S.pool = null; await this.io.ev('play');
    return this.loop();
  }

  async exchange(n, no) {
    const S = this.S, D = this.M.dealer; S.phase = 'ex'; S.fresh = []; S.pool = null; S.ex = { n, no, done: [false, false, false, false], sys: [0, 0, 0, 0] }; // sys：系統代選咗幾多張
    await this.io.ev('exstart');
    const give = await Promise.all([0, 1, 2, 3].map(async p => { const a = await this.ask(p, { t: 'exd', n }); S.ex.done[p] = true; S.ex.sys[p] = a.sys | 0; this.io.ev('exdone'); return a.us; }));
    S.pool = [];
    give.forEach((us, p) => us.forEach(u => { S.hand[p].splice(S.hand[p].indexOf(u), 1); S.pool.push({ u, from: p, by: null }); }));
    for (let i = S.pool.length - 1; i > 0; i--) { const j = this.rnd(i + 1); [S.pool[i], S.pool[j]] = [S.pool[j], S.pool[i]]; }
    const got = [];
    for (let i = 0; i < 4; i++) {
      const p = (D + i) % 4; S.turn = p; S.ex.pick = p;
      const free = S.pool.filter(o => o.by == null && o.from !== p);
      const forced = i === 2 ? free.filter(o => o.from === (D + 3) % 4) : [];
      forced.forEach(o => { o.sys = true; }); await this.io.ev('expick', { p });
      const a = await this.ask(p, { t: 'exp', n, free, forced });
      const own = a.os.length - (a.sys | 0); a.os.forEach((o, j) => { o.by = p; if (j >= own) o.sys = true; }); // 代選嗰啲排最尾
      got[p] = a.os.map(o => o.u);
      await this.io.ev('expicked', { p });
    }
    got.forEach((us, p) => { S.hand[p].push(...us); this.sort(p); });
    S.fresh = got.flat(); S.ex.pick = null; S.pool = null; S.phase = 'exend';
    await this.io.ev('exend');
  }

  draw(p, tail) { // 摸牌連補花；回傳 'eight' | 'empty' | 'ok'
    const S = this.S;
    if (!S.wall.length) return 'empty';
    let u = tail ? S.wall.pop() : S.wall.shift(); S.pass[p].clear(); S.fresh = []; S.flew = 0;
    while (u > 135) {
      S.fl[p].push(u); S.rep++; S.flew++;
      if (S.fl[p].length === 8) return 'eight';
      if (!S.wall.length) return 'empty';
      u = S.wall.pop();
    }
    S.hand[p].push(u); S.drawn[p] = u; return 'ok';
  }
  selfWin(p, heaven) { return { type: 'self', winners: [p], uid: this.S.drawn[p], heaven, earth: p !== this.M.dealer && this.S.draws[p] === 1 && !this.S.melds[p].length }; }
  tingOpts(p) { // 打邊張可以叫糊
    const S = this.S, c = counts(S.hand[p]), need = this.need(p), out = [], done = new Set();
    for (const u of S.hand[p]) { const k = kind(u); if (done.has(k)) continue; done.add(k); c[k]--; if (shanten(c, need) <= 0 || need === 5) { const w = waits(c, need); if (w.length) out.push({ k, w }); } c[k]++; }
    return out;
  }
  closed(p) { return this.S.melds[p].every(m => m.t === 'a' || m.t === 'k'); } // 門前清（明槓、加槓、暗槓都算）
  kongs(p) {
    const S = this.S, c = counts(S.hand[p]), r = []; if (!S.wall.length || S.ting[p]) return r;
    c.forEach((n, k) => { if (n === 4) r.push({ k, t: 'a' }); });
    S.melds[p].forEach(m => { if (m.t === 'p' && c[m.k]) r.push({ k: m.k, t: 'k' }); });
    return r;
  }
  take(p, k, n) { const h = this.S.hand[p], r = []; for (let i = h.length - 1; i >= 0 && r.length < n; i--) if (kind(h[i]) === k) r.push(...h.splice(i, 1)); return r; }

  async loop() {
    const S = this.S, D = this.M.dealer; let p = D, mode = 'first';
    for (;;) {
      if (this.dead) return new Promise(() => {});
      S.turn = p;
      if (mode === 'draw') {
        S.rep = 0; const r = this.draw(p); S.draws[p]++;
        if (r !== 'ok') return r === 'eight' ? { type: 'flower', winners: [p] } : { type: 'flow', winners: [] };
        await this.io.ev('draw', { p });
      }
      let u, ting = false;
      for (;;) {
        const win = mode !== 'call' && isWin(counts(S.hand[p]), this.need(p));
        const ks = mode === 'call' ? [] : this.kongs(p);
        if (S.ting[p] && !win) { await this.io.ev('auto', { p }); u = S.drawn[p]; break; }
        const a = await this.ask(p, { t: 'turn', win, kongs: ks, ting: S.ting[p] ? null : this.tingOpts(p), canTing: !S.ting[p] && this.closed(p) });
        if (a.a === 'win' && win) return this.selfWin(p, mode === 'first');
        const kg = a.a === 'kong' && ks.find(x => x.k === a.k);
        if (kg) {
          if (kg.t === 'a') S.melds[p].push({ t: 'a', k: kg.k, u: this.take(p, kg.k, 4) });
          else {
            const m = S.melds[p].find(y => y.t === 'p' && y.k === kg.k), [x] = this.take(p, kg.k, 1);
            S.robbed = x; const rob = await this.robbers(p, x);
            if (rob.length) { return { type: 'ron', winners: rob, from: p, uid: x, rob: true }; }
            S.robbed = null; m.t = 'k'; m.add = true; m.u.push(x);
          }
          this.sort(p); S.drawn[p] = null; await this.io.ev('call', { p, say: kg.t === 'a' ? '暗槓' : '加槓' });
          S.rep++; const r = this.draw(p, true);
          if (r !== 'ok') return r === 'eight' ? { type: 'flower', winners: [p] } : { type: 'flow', winners: [] };
          mode = mode === 'first' ? 'kong' : 'draw'; await this.io.ev('draw', { p }); continue;
        }
        u = S.ting[p] ? S.drawn[p] : a.u; ting = !!a.ting && this.closed(p); if (!S.hand[p].includes(u)) u = S.drawn[p] ?? S.hand[p].at(-1);
        break;
      }
      const h = S.hand[p]; h.splice(h.indexOf(u), 1); this.sort(p); S.drawn[p] = null; S.fresh = [];
      if (ting && waits(counts(h), this.need(p)).length) S.ting[p] = true; else ting = false;
      S.disc[p].push(u); S.last = { u, p }; S.nd++; this.wet(p, u, 'd');
      await this.io.ev('discard', { p, u, ting });
      const c = await this.claims(p, u);
      if (c.win) return { type: 'ron', winners: c.win, from: p, uid: u, earth: p === D && S.nd === 1 };
      if (!c.a) { p = (p + 1) % 4; mode = 'draw'; continue; }
      const q = c.q, k = kind(u); S.disc[p].pop(); S.last = null; S.drawn[q] = null; S.turn = q;
      if (c.a === 'chi') { const b = c.k, us = [b, b + 1, b + 2].filter(x => x !== k).flatMap(x => this.take(q, x, 1)); S.melds[q].push({ t: 'c', k: b, u: [...us, u].sort((x, y) => x - y), got: u, from: p }); }
      else S.melds[q].push({ t: c.a === 'pong' ? 'p' : 'k', k, u: [...this.take(q, k, c.a === 'pong' ? 2 : 3), u], got: u, from: p });
      await this.io.ev('call', { p: q, say: { chi: '上', pong: '碰', kong: '槓' }[c.a] });
      p = q; mode = 'call';
      if (c.a === 'kong') { S.rep = 1; const r = this.draw(q, true); if (r !== 'ok') return r === 'eight' ? { type: 'flower', winners: [q] } : { type: 'flow', winners: [] }; mode = 'kong'; await this.io.ev('draw', { p: q }); }
    }
  }
  wet(p, u, t) { const S = this.S, k = kind(u); S.water = { u, t, q: [0, 1, 2, 3].filter(q => { if (q === p || !S.pass[q].has(k)) return false; const c = counts(S.hand[q]); c[k]++; return isWin(c, this.need(q)); }) }; } // 本身食得，但過緊水嘅人
  canRon(q, k) { const c = counts(this.S.hand[q]); c[k]++; return !this.S.pass[q].has(k) && isWin(c, this.need(q)); }
  async robbers(p, u) {
    this.wet(p, u, 'k');
    const k = kind(u), qs = [1, 2, 3].map(i => (p + i) % 4).filter(q => this.canRon(q, k));
    const as = await Promise.all(qs.map(q => this.ask(q, { t: 'claim', ron: true, u, from: p, rob: true, chis: [] })));
    const w = qs.filter((q, i) => as[i].a === 'ron'); qs.forEach(q => { if (!w.includes(q)) this.S.pass[q].add(k); });
    return this.cfg.multi ? w : w.slice(0, 1);
  }
  async claims(p, u) {
    const S = this.S, k = kind(u), qs = [1, 2, 3].map(i => (p + i) % 4), O = {}, A = {}, live = S.wall.length > 0;
    for (const q of qs) {
      const c = counts(S.hand[q]), can = live && !S.ting[q], chis = [];
      if (can && q === (p + 1) % 4 && k < 27) for (const b of [k - 2, k - 1, k]) if (b >= 0 && (b / 9 | 0) === (k / 9 | 0) && b % 9 < 7 && [b, b + 1, b + 2].every(x => x === k || c[x])) chis.push(b);
      O[q] = { t: 'claim', u, from: p, ron: this.canRon(q, k), pong: can && c[k] > 1, kong: can && c[k] > 2, chis };
    }
    const get = async q => A[q] = A[q] || await this.ask(q, O[q]);
    const rs = qs.filter(q => O[q].ron); await Promise.all(rs.map(get));
    let w = rs.filter(q => A[q].a === 'ron'); rs.forEach(q => { if (A[q].a !== 'ron') S.pass[q].add(k); });
    if (w.length) return { win: this.cfg.multi ? w : w.slice(0, 1) };
    const pq = qs.find(q => O[q].pong);
    if (pq != null) { const a = await get(pq); if (a.a === 'pong' || (a.a === 'kong' && O[pq].kong)) return { a: a.a, q: pq }; }
    const n = qs[0]; if (O[n].chis.length) { const a = await get(n); if (a.a === 'chi' && O[n].chis.includes(a.k)) return { a: 'chi', q: n, k: a.k }; }
    return {};
  }

  ai(p, q) {
    const S = this.S, h = S.hand[p];
    if (q.win) return { a: 'win' };
    if (q.t === 'exd') return { us: AI.loose(h, q.n) };
    if (q.t === 'exp') { const os = q.forced.slice(), f = q.free.filter(o => !os.includes(o)); while (os.length < q.n) os.push(...f.splice(this.rnd(f.length), 1)); return { os }; }
    if (q.t === 'ex2') return { a: shanten(counts(h), 5) > 4 ? 'yes' : 'no' };
    const need = this.need(p), seen = this.seen(p);
    if (q.t === 'turn') {
      const s0 = AI.best(h, need, seen);
      for (const g of q.kongs) { const c = counts(h); c[g.k] = 0; if (shanten(c, g.t === 'a' ? need - 1 : need) <= s0.s) return { a: 'kong', k: g.k }; }
      return { a: 'discard', u: s0.u, ting: q.canTing && q.ting.some(o => o.k === kind(s0.u) && o.w.some(x => 4 - seen[x] - h.filter(v => kind(v) === x).length > 0)) };
    }
    if (q.t === 'claim') {
      if (q.ron) return { a: 'ron' };
      const c = counts(h), k = kind(q.u), s0 = shanten(c, need), left = ks => { const r = h.slice(); for (const x of ks) r.splice(r.findIndex(v => kind(v) === x), 1); return r; };
      if (q.kong) { c[k] -= 3; const s = shanten(c, need - 1); c[k] += 3; if (s <= s0) return { a: 'kong' }; }
      if (q.pong) { const b = AI.best(left([k, k]), need - 1, seen), val = k > 30 || k - 27 === this.seat(p) || k - 27 === this.round; if (b.s < s0 || (val && b.s === s0)) return { a: 'pong' }; }
      for (const b of q.chis) if (AI.best(left([b, b + 1, b + 2].filter(x => x !== k)), need - 1, seen).s < s0) return { a: 'chi', k: b };
    }
    return { a: 'pass' };
  }

  payOff(w, l, rate, moves, why) { // 找清 l 欠 w 嘅數
    const M = this.M, old = M.debt[w][l]; if (!old) return;
    const amt = Math.round(old * rate); M.cash[w] += amt; M.cash[l] -= amt; M.debt[w][l] = 0; M.pull[w][l] = 0;
    moves.push({ w, l, old, amt, half: rate < 1, why });
  }
  finish(res) { this.res = res; this.adj = {}; this.snap = JSON.stringify(this.M); return this.out = this.settle(res); }
  /* 人手調整：f = {番種: 番數}，只改嗰位贏家今鋪嘅番；莊番、多響、拉莊由頭照規則再計。f = null 還原 */
  readjust(w, f) {
    if (f) this.adj[w] = f; else delete this.adj[w];
    Object.assign(this.M, JSON.parse(this.snap)); return this.out = this.settle(this.res);
  }
  tune(sc, f) {
    if (!f) return sc;
    const list = sc.list.map(x => { const was = x.off ? 0 : x.f, v = x.n in f ? Math.max(0, Math.min(999, Math.round(+f[x.n]) || 0)) : was; return v === was ? x : { n: x.n, q: 1, f: v, was }; });
    for (const n in f) if (!list.some(x => x.n === n)) { const v = Math.max(n === '其他調整' ? -999 : 0, Math.min(999, Math.round(+f[n]) || 0)); if (v) list.push({ n, q: 1, f: v, was: 0 }); }
    return { ...sc, list, total: Math.max(0, list.reduce((a, x) => a + (x.off ? 0 : x.f), 0)), manual: list.some(x => x.was != null) };
  }
  settle(res) {
    const { M, cfg, S } = this, D = M.dealer, W = res.winners, out = { ...res, dealer: D, n: M.n, pool: S.disc.flat().length + (res.rob ? 1 : 0), round: this.round, lap: M.rot / 4 | 0, handNo: M.hand, bonus: S.bonus || 0, wins: [], pulls: [], moves: [] };
    const pay = [0, 1, 2, 3].map(() => [0, 0, 0, 0]);
    for (const w of W) {
      let sc;
      if (res.type === 'flower') sc = { list: [{ n: '八隻花', f: cfg.fan.八隻花, q: 1 }], total: cfg.fan.八隻花 };
      else {
        const c = counts(S.hand[w]); if (res.type === 'ron') c[kind(res.uid)]++;
        sc = score({ c, melds: S.melds[w], fl: S.fl[w].map(kind), w: res.uid == null ? null : kind(res.uid), self: res.type === 'self', rob: res.rob, ting: S.ting[w], last: !S.wall.length, rep: S.rep, heaven: res.heaven, earth: res.earth && !S.melds[w].length, pool: out.pool, seat: this.seat(w), round: this.round, fan: cfg.fan });
      }
      sc = this.tune(sc, this.adj?.[w]);
      const mf = W.length === 2 ? cfg.fan.一炮雙響 : W.length === 3 ? cfg.fan.一炮三響 : 0;
      const losers = res.type === 'ron' ? [res.from] : [0, 1, 2, 3].filter(p => p !== w);
      const pays = losers.map(l => { const df = (w === D || l === D) ? 2 * M.n + 1 : 0, fan = sc.total + df + mf, amt = cfg.x + fan * cfg.y; pay[w][l] = amt; return { l, df, mf, fan, amt }; });
      out.wins.push({ w, ...sc, pays, hand: S.hand[w].slice(), melds: S.melds[w], fl: S.fl[w].slice() });
    }
    if (W.length) {
      for (let a = 0; a < 4; a++) if (!W.includes(a)) for (let l = 0; l < 4; l++) this.payOff(a, l, pay[l][a] ? .5 : 1, out.moves, pay[l][a] ? '食返拉莊者，減半' : '拉莊被中斷，找清');
      for (const w of W) for (let l = 0; l < 4; l++) {
        const old = M.debt[w][l];
        if (pay[w][l]) { const up = Math.round(old * 1.5); if (old) M.pull[w][l]++; M.debt[w][l] = up + pay[w][l]; out.pulls.push({ w, l, old, up, add: pay[w][l], now: M.debt[w][l], times: M.pull[w][l] }); }
        else if (old) out.pulls.push({ w, l, old, keep: true, now: old });
      }
    }
    const stay = W.length ? W.includes(D) : !cfg.flowPass;
    if (stay) M.n++; else { M.dealer = (D + 1) % 4; M.n = 0; M.rot++; }
    out.stay = stay; M.hand++;
    if (M.rot >= this.total * 4) { M.over = true; for (let w = 0; w < 4; w++) for (let l = 0; l < 4; l++) this.payOff(w, l, 1, out.moves, '完場清數'); }
    out.over = M.over; out.quits = [0, 1, 2, 3].map(l => [0, 1, 2, 3].filter(w => w !== l && M.debt[w][l] && M.pull[w][l] >= 3)); out.canQuit = out.quits[0]; // 被拉三次或以上可以投降
    out.hands = S.hand.map(h => h.slice());
    M.log.push({ no: out.handNo, type: res.type, from: res.from, uid: res.uid, dealer: D, n: out.n, round: out.round, lap: out.lap, pool: out.pool, bonus: out.bonus, wins: out.wins.map(({ w, list, total, pays, manual, hand, melds, fl }) => ({ w, list, total, pays, manual, hand, melds: melds.map(m => ({ u: m.u.slice() })), fl })), pulls: out.pulls, moves: out.moves });
    return out;
  }
}
return { kind, kname, WIND, DICE, dicePattern, FANS, cat, swapN, defFan, shanten, counts, waits, isWin, special, score, AI, Match };
})();
if (typeof module !== 'undefined') module.exports = MJ;
