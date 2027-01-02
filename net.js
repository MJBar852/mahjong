/* 四人連線。房主部機行 MJ.Match（派牌、計時、計番），其他玩家各自只收到自己睇得嘅畫面。
   座位：房主永遠係 0，其他三位隨機；每部機自己將座位轉到「自己係 0」。 */
const NET = U => {
  const { $, esc, store, cfg, EV } = U, { AI, FANS, Match } = MJ, on4 = [0, 1, 2, 3];
  let au, db, me = null, up = false, off = 0, R = null, H = null, C = null, wake = null; // R 房間、H 房主端、C 玩家端
  const now = () => Date.now() + off, ref = p => db.ref(p), room = p => ref(`r/${R.code}${p ? '/' + p : ''}`), J = JSON.stringify;
  const IDLE = window.MJ_IDLE || 120000; // 在線但連續咁耐冇掂過畫面，就由電腦代打
  const LONG = window.MJ_LONG || 120000; // 房主離開幾耐之後，其他人可以完場
  // 完場數：以最近一鋪完結計，拉莊全部找清
  const total = M => M ? on4.map(p => M.cash[p] + on4.reduce((a, l) => a + M.debt[p][l] - M.debt[l][p], 0)) : [0, 0, 0, 0];
  const res = (t, names, cash) => ({ t, rows: on4.map(p => [names[p], cash[p]]).sort((a, b) => b[1] - a[1]) });
  const TM = (q, c) => ({ turn: c.sec, claim: 8, heaven: 10, exd: 30, exp: 15, ex2: 10 }[q.t]);
  const ERR = { 'auth/invalid-email': '電郵格式唔啱', 'auth/missing-email': '請先輸入電郵', 'auth/missing-password': '請輸入密碼', 'auth/weak-password': '密碼最少要 6 個字', 'auth/email-already-in-use': '呢個電郵已經開咗帳戶，請直接登入', 'auth/credential-already-in-use': '呢個電郵已經開咗帳戶，請直接登入', 'auth/invalid-credential': '電郵或者密碼唔啱', 'auth/wrong-password': '電郵或者密碼唔啱', 'auth/user-not-found': '電郵或者密碼唔啱', 'auth/too-many-requests': '試得太密，請等幾分鐘再試', 'auth/network-request-failed': '連唔到網絡，請再試' };
  const say = (t, id = '#omsg') => { $(id).textContent = t; }, why = e => ERR[e?.code] || (/permission/i.test(e?.message + e?.code) ? '冇權限，房間可能已經開始或者滿咗' : '連線出錯，請再試');
  const act = async (b, f) => { if (b.disabled) return; b.disabled = true; say(''); try { await f(); } catch (e) { say(why(e)); } finally { b.disabled = false; } };

  /* ---------- 帳戶 ---------- */
  const DB = { collection(p) { const m = p.match(/^data\/users\/([^/]+)(\/voice)?/), b = m ? `u/${m[1]}/${m[2] ? 'voice' : 'fans'}` : `voices/${p.split('/')[1]}`; return { async get() { const v = (await ref(b).get()).val() || {}; return { docs: Object.entries(v).map(([id, d]) => ({ id, data: () => d })) }; }, doc: id => ({ set: d => ref(`${b}/${id}`).set(d), delete: () => ref(`${b}/${id}`).remove() }) }; } };
  const REAL = () => me && !me.isAnonymous; let sv = 0, loaded = '';
  const KEEP = ['name', 'x', 'y', 'rounds', 'flowPass', 'multi', 'sec', 'preset', 'mute', 'sex', 'ex', 'music', 'v', 'hear'];
  const saveCfg = () => { if (!REAL() || loaded !== me.uid) return; clearTimeout(sv); sv = setTimeout(() => ref(`u/${me.uid}/cfg`).set(J(Object.fromEntries(KEEP.map(k => [k, cfg[k]])))).catch(() => {}), 800); };
  let known; const first = new Promise(r => { known = r; }); // 第一次知道有冇登入
  async function onUser(u) {
    me = u; acct(); if (!REAL() || loaded === u.uid) return;
    try {
      const s = (await ref(`u/${u.uid}/cfg`).get()).val(); if (s) { const c = U.old51(JSON.parse(s)); for (const k of KEEP) if (k in c && typeof c[k] === typeof cfg[k]) cfg[k] = c[k]; }
      const own = (await ref('owner').get().catch(() => null))?.val() === u.uid; await U.sync(DB, u.uid, own, '已登入，永久儲存'); loaded = u.uid; saveCfg();
    } catch { say('登入咗，但暫時攞唔到你嘅設定'); }
    U.lobby(); acct();
  }
  function acct() {
    $('#oname').value = cfg.name === '你' ? '' : cfg.name;
    $('#acct').innerHTML = REAL() ? `<div class="row"><b>已登入<small>${esc(me.email)}</small></b><button class="q" data-o="out">登出</button></div>`
      : `<div class="row"><b>帳戶<small>開房一定要登入。淨係入房可以唔登入，做訪客。</small></b><form id="lf"><input type="email" id="em" placeholder="電郵" aria-label="電郵" autocomplete="email"><input type="password" id="pw" placeholder="密碼（最少 6 個字）" aria-label="密碼" autocomplete="current-password"><div class="bar"><button type="submit" data-o="in">登入</button><button type="button" data-o="reg">開新帳戶</button><button type="button" class="q" data-o="lost">忘記密碼</button></div></form></div>`;
    $('#odup').hidden = $('#onf').hidden = true;
  }
  $('#acct').addEventListener('submit', e => { e.preventDefault(); });
  $('#acct').addEventListener('click', e => {
    const b = e.target.closest('[data-o]'); if (!b) return; const o = b.dataset.o, em = $('#em')?.value.trim(), pw = $('#pw')?.value;
    act(b, async () => {
      if (o === 'in') await au.signInWithEmailAndPassword(em, pw);
      if (o === 'reg') { me?.isAnonymous ? (await me.linkWithCredential(firebase.auth.EmailAuthProvider.credential(em, pw)), await onUser(au.currentUser)) : await au.createUserWithEmailAndPassword(em, pw); say('帳戶開好咗'); }
      if (o === 'lost') { if (!em) return say('請先輸入電郵'); try { await au.sendPasswordResetEmail(em); } catch (x) { if (x.code !== 'auth/user-not-found') throw x; } say('如果呢個電郵有開帳戶，好快會收到重設密碼嘅電郵（記得睇埋垃圾郵件）'); }
      if (o === 'out') { await au.signOut(); for (const k of ['cfg', 'presets', 'ids', 'v.me']) store.set(k, null); location.reload(); }
    });
  });

  /* ---------- 開房、入房 ---------- */
  const mine = () => ({ uid: me.uid, name: cfg.name, sex: cfg.sex, rd: 0, on: true });
  const ready = () => { const n = $('#oname').value.trim(); if (!n) { say('請先填個名'); $('#oname').focus(); return false; } cfg.name = n; U.keep(); if (!cfg.sex) { say('請先揀性別'); $('#osex').classList.add('bad'); return false; } return true; };
  const roomCfg = () => { const c = JSON.parse(J(cfg)); return Object.fromEntries(['x', 'y', 'rounds', 'flowPass', 'multi', 'sec', 'ex', 'preset', 'fan'].map(k => [k, c[k]])); };
  const newCode = () => { const d = [...'0123456789']; let s = ''; while (s.length < 6) s += d.splice(Math.random() * d.length | 0, 1); return s; };
  /* free 可以用、mine 自己舊房、taken 有人用緊。過咗 24 小時又冇真人喺度先當冇人用（資料庫規則只睇 24 小時） */
  async function codeState(code) {
    const [pub, ps] = (await Promise.all([ref(`r/${code}/pub`).get(), ref(`r/${code}/p`).get()])).map(s => s.val());
    if (!pub) return 'free'; if (pub.host === me.uid) return 'mine';
    return pub.at < now() - 86400000 && !on4.some(k => ps?.[k]?.on && !ps[k].ai) ? 'free' : 'taken';
  }
  const openRoom = async code => { await ref('r/' + code).set({ pub: { host: me.uid, at: firebase.database.ServerValue.TIMESTAMP, cfg: J(roomCfg()), rev: 1, st: 'lobby' }, p: { 0: mine() } }); $('#onew').value = ''; enter(code, 0); };
  const TAKEN = c => `房號 ${c} 有人用緊，請揀過個`;
  /* 未登入都見到「開新房」：填好電郵密碼就順手登入，未填就講明要登入 */
  async function login() {
    if (REAL()) return true; const em = $('#em').value.trim(), pw = $('#pw').value;
    if (!em || !pw) { say('開新房要先登入。請填電郵同密碼，第一次用就撳「開新帳戶」'); $(em ? '#pw' : '#em').focus(); return false; }
    await au.signInWithEmailAndPassword(em, pw); for (let i = 0; i < 80 && loaded !== au.currentUser?.uid; i++) await new Promise(r => setTimeout(r, 100)); return REAL();
  }
  async function create() {
    $('#odup').hidden = $('#onf').hidden = true; await first; if (!ready() || !await login()) return;
    const code = $('#onew').value.trim();
    if (code) {
      if (!/^\d{6}$/.test(code)) { $('#onew').focus(); return say('自選房號要係 6 個數字，或者留空由系統抽'); }
      const st = await codeState(code); if (st === 'taken') return say(TAKEN(code));
      if (st === 'mine') { $('#odup').dataset.c = code; $('#odup p').textContent = `你之前開咗 ${code} 呢間房，仲未閂。開新房會即刻散咗舊房，未打完嘅牌局會冇咗。`; $('#odup').hidden = false; return; }
      try { return await openRoom(code); } catch (e) { if (await codeState(code) === 'taken') return say(TAKEN(code)); throw e; }
    }
    for (let i = 0; ; i++) { const c = newCode(); try { if (await codeState(c) !== 'free') throw Error('taken'); return await openRoom(c); } catch (e) { if (i > 4) throw e; } }
  }
  async function replaceRoom(code) { if (!ready()) return; await ref('r/' + code).remove(); await openRoom(code); } // 先刪後開，舊房玩家先會收到散房
  async function join(code) {
    if (!/^\d{6}$/.test(code)) return say('房間號碼係 6 個數字'); if (!ready()) return;
    $('#onf').hidden = true; await first; // 未知有冇登入之前唔好當訪客，費事登出咗本身個帳戶
    if (!me) { await au.signInAnonymously(); me = au.currentUser; }
    const [pub, ps] = (await Promise.all([ref(`r/${code}/pub`).get(), ref(`r/${code}/p`).get()])).map(s => s.val());
    if (!pub) { store.set('room', null); $('#onf').textContent = `用 ${code} 開新房`; $('#onf').dataset.c = code; $('#onf').hidden = false; return say(`而家未有 ${code} 呢間房。入朋友間房就對下號碼；想自己用呢個號碼，撳「用 ${code} 開新房」`); }
    let i = on4.find(k => ps?.[k]?.uid === me.uid);
    if (i == null) {
      if (pub.st !== 'lobby') return say('呢間房已經開始咗');
      for (const k of [1, 2, 3]) { if (ps?.[k]) continue; const r = await ref(`r/${code}/p/${k}`).transaction(c => c ? undefined : mine(), undefined, false); if (r.committed) { i = k; break; } }
      if (i == null) return say('呢間房已經滿四個人');
    }
    enter(code, i, pub.st === 'play');
  }
  function enter(code, i, back) { // back = 間房有未打完嘅牌局
    R = { code, i, host: i === 0, pub: null, p: {}, away: {}, offs: [], back }; store.set('room', code); history.replaceState(null, '', '?r=' + code); say('');
    const L = (path, ty, f) => { const r = room(path); r.on(ty, f, () => { if (path !== 'v') gone('連唔到呢間房'); }); R.offs.push(() => r.off(ty, f)); };
    L('p', 'value', s => { const v = s.val() || {}; for (const k of on4) { const a = v[k]; R.away[k] = !a || a.on || a.ai ? 0 : R.away[k] || Date.now(); } R.p = v; if (!R.host && R.pub && v[i]?.uid !== me.uid) return gone(s.val() ? '房主將你移離咗呢間房' : '房主已經解散呢間房'); if (v[i] && !v[i].on && up && !document.hidden && !R.left) here(); banner(); draw(); H?.chk?.(); });
    L('pub', 'value', s => { const v = s.val(); if (!v) return gone(R.host ? '' : '房主已經解散呢間房'); const was = R.pub?.st; R.pub = v; R.cfg = JSON.parse(v.cfg); draw(); if (v.st === 'play' && !H && !C) { if (R.host) resume(); else if (!R.left) follow(); if (R.back) backTip(R); } if (v.st !== 'play') { if (R.left) { R.left = null; here(); } if (was === 'play' && C) stop(); } draw(); });
    if (up) here(); const mv = VOICE.clips.me; (Object.keys(mv).length ? room('v/' + i).set(J(mv)) : room('v/' + i).remove()).catch(() => {});
    L('v', 'child_added', gotV); L('v', 'child_changed', gotV); $('#rgo').disabled = true; $('#rcode').textContent = code; for (const x of ['#rps', '#rset', '#rres']) $(x).innerHTML = ''; $('#rmsg').textContent = back ? '幫你連接原有未完牌局…' : '入緊房…'; U.page('room'); draw();
    TALK.join({ i, ref: room, people: () => R?.p || {}, hear: () => cfg.hear !== false, up: () => up, ui: talkUI, say: t => U.toast(t, 2600) }); R.offs.push(TALK.leave);
  }
  /* 傾計：咪掣、邊個開緊咪、邊個講緊嘢 */
  function talkUI() {
    for (const b of document.querySelectorAll('.micb')) { const on = TALK.live; if (b.hidden === TALK.ok) b.hidden = !TALK.ok; const t = TALK.busy ? '開緊…' : on ? '熄咪' : '開咪'; if (b.textContent !== t) b.textContent = t; b.classList.toggle('live', on); b.setAttribute('aria-pressed', on); }
    const g = U.G; if (g?.net) for (const p of on4) { const e = $('#stage .p' + p), m = TALK.of(g.slots[p]); if (e.dataset.mic !== m) e.dataset.mic = m; }
    $('#rps').querySelectorAll('.row').forEach((e, k) => { const m = TALK.of(k); if (e.dataset.mic !== m) e.dataset.mic = m; });
    const h = $('#rtalk'); if (h.hidden === TALK.ok) h.hidden = !TALK.ok;
  }
  const mic = async () => { let t = await TALK.toggle(), ms = 2000; talkUI(); if (TALK.live && U.G && !store.get('tip', 0)) { store.set('tip', 1); t = '<small>溫馨提示</small>牌友傾談，私隱勿講，禮貌勿忘'; ms = 3500; } if (t) U.G ? U.toast(t, ms) : $('#rtn').textContent = t; };
  const gotV = s => { if (+s.key !== R.i) try { VOICE.clips['s' + s.key] = JSON.parse(s.val()); } catch {} };
  function here() { if (!R || R.left) return; const o = room(`p/${R.i}/on`); o.onDisconnect().set(false).catch(() => {}); o.set(!(R.host && document.hidden)).catch(() => {}); }
  function backTip(r) { const t = Date.now(), iv = setInterval(() => { if (R !== r || Date.now() - t > 30000) return clearInterval(iv); if (!$('#hand .t') && !$('#end')) return; clearInterval(iv); r.back = false; U.toast('已幫你連接原有未完牌局', 3000); }, 200); } // 見到牌枱先彈
  function gone(t) { if (!R) return; stop(); R.offs.forEach(f => f()); R = null; store.set('room', null); history.replaceState(null, '', location.pathname); document.body.classList.remove('inroom'); $('#start').textContent = '開始打牌'; U.page('onl'); acct(); say(t || ''); }
  async function leaveRoom() {
    const r = R; try { await room(`p/${r.i}/on`).onDisconnect().cancel(); if (r.host) await room().remove(); else { await room('v/' + r.i).remove(); await room('p/' + r.i).remove(); } } catch {} gone('');
  }
  document.addEventListener('visibilitychange', () => { if (R && up && R.p[R.i] && !R.left) { if (R.host) room('p/0/on').set(!document.hidden).catch(() => {}); if (!document.hidden) { here(); H?.push(); lock(); } } });
  const lock = async () => { try { if (U.G?.net && !document.hidden) wake = await navigator.wakeLock?.request('screen'); } catch {} };

  /* ---------- 房間頁 ---------- */
  const rdy = k => R.pub && R.p[k] && (k === 0 || R.p[k].ai || R.p[k].rd === R.pub.rev);
  function draw() {
    if (!R?.pub) return; const c = R.cfg, full = on4.every(k => R.p[k]), all = full && on4.every(k => rdy(k) && (R.p[k].on || R.p[k].ai));
    $('#rcode').textContent = R.code; const e = R.left || (R.pub.end && JSON.parse(R.pub.end));
    $('#rres').innerHTML = e ? `<h2>${esc(e.t)}</h2>${e.rows.map(([n, c], i) => `<p><span>第 ${i + 1} 名　${esc(n)}</span><b class="${c < 0 ? 'neg' : 'pos'}">${c < 0 ? '−' : ''}$${Math.abs(c)}</b></p>`).join('')}` : '';
    $('#rps').innerHTML = on4.map(k => { const a = R.p[k]; return `<div class="row"><b>${a ? esc(a.name) + (k === R.i ? '（你）' : '') : '等人入房…'}</b>${a ? `<div class="bar"><span class="bd ${k === 0 ? 'z' : rdy(k) ? 'd' : ''}">${a.ai ? '電腦凳腳' : !a.on ? '離線' : k === 0 ? '房主' : rdy(k) ? '準備好' : '未準備'}</span>${R.host && k ? `<button class="q" data-r="kick" data-k="${k}">移走</button>` : ''}</div>` : R.host ? `<button data-r="ai" data-k="${k}">用電腦凳腳</button>` : ''}</div>`; }).join('');
    const ch = FANS.filter(f => c.fan[f[0]] !== f[1]);
    $('#rset').innerHTML = [['一底／一番', `$${c.x}／$${c.y}`], ['換牌玩法', { off: '唔換牌', dice: '彩骰換牌', all: '鋪鋪換牌' }[c.ex]], ['打幾多圈', c.rounds + ' 圈'], ['流局', c.flowPass ? '過莊' : '唔過莊'], ['一炮多響', c.multi ? '容許' : '不容許'], ['出牌時間', c.sec + ' 秒'], ['番數表', esc(c.preset || '原廠預設')]].map(([a, b]) => `<div class="row"><b>${a}</b><span>${b}</span></div>`).join('') + (ch.length ? `<div class="row"><b>改過嘅番數<small>${ch.map(f => `${f[0]} <span style="color:var(--gold)">${c.fan[f[0]]}</span>（原廠 ${f[1]}）`).join('、')}</small></b></div>` : '');
    $('#redit').hidden = !R.host; const g = $('#rgo'), r = rdy(R.i);
    g.textContent = R.host ? '開始' : r ? '取消準備' : '準備好'; g.disabled = R.host ? !all : false; g.className = !R.host && r ? 'q' : 'r'; if (R.left) { g.textContent = '返回牌局'; g.className = 'r'; $('#rmsg').textContent = '房主返嚟之後，如果其他真人都已經完場，比賽就正式結束'; return; }
    $('#rmsg').textContent = R.host ? (all ? '四人齊，可以開始' : !full ? `仲差 ${on4.filter(k => !R.p[k]).length} 個人，將號碼或者連結傳畀朋友，或者用電腦凳腳` : '等緊大家準備好') : r ? '等房主開始' : '睇清楚設定，再撳「準備好」';
  }
  $('#room').addEventListener('click', async e => {
    if (e.target.closest('[data-r=snd]')) { if (cfg.mute) { cfg.mute = false; U.keep(); } MUSIC.open(); setTimeout(() => VOICE.say({ me: true, sex: cfg.sex }, '碰'), 250); $('#rsnd').hidden = false; return; }
    if (e.target.closest('[data-r=mic]')) return mic();
    const b = e.target.closest('[data-r]'); if (!b || !R || (!R.pub && b.dataset.r !== 'leave')) return; const a = b.dataset.r;
    if (a === 'share') { const url = location.origin + location.pathname + '?r=' + R.code; try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ title: '換牌台灣牌', text: `入房打牌，房間號碼 ${R.code}`, url }); else { await navigator.clipboard.writeText(url); $('#rmsg').textContent = '已複製連結'; } } catch (x) { if (x.name !== 'AbortError') $('#rmsg').textContent = url; } }
    if (a === 'kick') room('p/' + b.dataset.k).remove();
    if (a === 'ai') { const k = +b.dataset.k, n = ['阿明', '家姐', '陳師傅'].find(x => !on4.some(i => R.p[i]?.name === x)) || '電腦'; room('p/' + k).transaction(c => c ? undefined : { uid: 'ai', name: n, sex: n === '家姐' ? 'f' : 'm', on: true, ai: true }, undefined, false).catch(() => {}); }
    if (a === 'edit') { toEdit('改好，返回房間'); }
    if (a === 'leave') { if (b.dataset.arm) { delete b.dataset.arm; b.textContent = '離開'; return leaveRoom(); } b.dataset.arm = 1; b.textContent = R.host ? '再撳一次解散間房' : '再撳一次離開'; setTimeout(() => { delete b.dataset.arm; b.textContent = '離開'; }, 4000); }
    if (a === 'go') { if (R.left) { R.left = null; here(); room('a/' + R.i).push(J({ t: 'back' })).catch(() => {}); return follow(); } if (!R.host) return room(`p/${R.i}/rd`).set(rdy(R.i) ? 0 : R.pub.rev); b.disabled = true; const s = [1, 2, 3].sort(() => U.rnd() - .5); await room().update({ 'pub/st': 'play', 'pub/seats': J([0, ...s]), 'pub/end': null, h: null, m: null, a: null, log: null }).catch(x => { $('#rmsg').textContent = why(x); }); }
  });
  let edit = false; const toEdit = t => { edit = true; document.body.classList.add('inroom'); $('#start').textContent = t; U.page('lobby'); U.lobby(); };
  /* 開局設定頁撳返回：有改過先出新版本，所有準備好自動取消 */
  function backRoom() { if (!edit) return false; edit = false; if (!R) { document.body.classList.remove('inroom'); $('#start').textContent = '開始打牌'; U.page('onl'); acct(); return true; } document.body.classList.remove('inroom'); $('#start').textContent = '開始打牌'; const n = J(roomCfg()); if (R.host && R.pub && n !== R.pub.cfg) room('pub').update({ cfg: n, rev: R.pub.rev + 1 }); if (cfg.name !== R.p[0]?.name || cfg.sex !== R.p[0]?.sex) room('p/0').update({ name: cfg.name, sex: cfg.sex || 'x' }); U.page('room'); draw(); return true; }

  /* ---------- 畫面共用 ---------- */
  function table(seat, m) { // seat = 自己嘅絕對座位
    const seats = JSON.parse(R.pub.seats), sl = on4.map(i => seats[(i + seat) % 4]), g = { cfg: { ...R.cfg, debug: false, peek: false }, names: sl.map(k => R.p[k]?.name || '玩家'), slots: sl, sexes: sl.map(k => R.p[k]?.sex), sel: [], alive: true, give: [], m, net: { act: click, propose, paused: () => !up } };
    U.G = g; U.open(); lock(); banner(); return g;
  }
  function stop() { const g = U.G; if (H) { H.dead = true; clearInterval(H.iv); H.offs.forEach(f => f()); H = null; } if (C) { C.offs.forEach(f => f()); C = null; } if (g?.net) { clearInterval(g.iv); g.alive = false; g.m.dead = true; U.G = null; U.shut(); U.page('room'); draw(); } try { wake?.release(); } catch {} wake = null; banner(); }
  /* 在線但冇反應：由第一次要你決定（出牌、叫牌、確認）而你冇掂過畫面開始計，滿兩分鐘就交畀電腦；一掂畫面即刻攞返 */
  let since = 0, asleep = false, sentAt = 0, was = null;
  const idles = () => { const a = H ? H.idle : C?.cur?.idle, s = H ? 0 : C?.seat; return on4.map(i => !!a?.[(i + s) % 4]); }; // 0 = 自己
  const idleTxt = g => { const d = idles(), L = [1, 2, 3].filter(i => d[i] && R.p[g.slots[i]]?.on).map(i => g.names[i]); return [asleep && d[0] ? '你太耐冇反應，電腦代打緊，掂一下畫面就自己接手' : '', L.length ? `${L.join('、')} 冇反應，由電腦代打` : '']; };
  const tell = () => { if (idles()[0] !== asleep && Date.now() - sentAt > 3000) { sentAt = Date.now(); cmd({ t: 'idle', v: asleep ? 1 : 0 }); } };
  function idleTick() {
    const g = U.G, n = Date.now(); if (!g?.net || !(H || C)) { since = 0; asleep = false; was = null; return; }
    if (!up || document.hidden || (!R.host && !R.p[0]?.on)) { since = 0; return; } // 等緊房主或者自己斷線唔計
    const E = curE(), s = seatNo(), V = E?.vote; if (!since && (g.q || (E && (V ? V.by !== s && !V.yes[s] : E.k === 'end' && !E.ok[s] && $('#end'))))) since = n;
    if (since && n - since >= IDLE) asleep = true; tell();
    const d = idles(); if (was) { const a = [1, 2, 3].filter(i => d[i] !== was[i]), t = a.map(i => d[i] ? `${esc(g.names[i])} 兩分鐘冇反應<br>進入電腦代打模式` : `${esc(g.names[i])} 返嚟喇，自己接手`); if (t.length) U.toast(t.join('<br>'), 3000); } was = d; banner();
  }
  const touched = () => { since = 0; if (asleep) { asleep = false; sentAt = 0; tell(); banner(); } };
  for (const e of ['pointerdown', 'touchstart', 'keydown']) addEventListener(e, touched, { capture: true, passive: true });
  function banner() {
    const e = $('#nb'), hostOff = R && !R.host && R.p[0] && !R.p[0].on, g = U.G; let t = ''; const ago = R?.away[0] ? Math.floor((Date.now() - R.away[0]) / 1000) : 0, cut = !!g?.net && up && hostOff && ago * 1000 >= LONG;
    if (g?.net) { const lost = g.slots.map((k, i) => [k, i]).filter(([k, i]) => i && k && R.p[k] && !R.p[k].on && !R.p[k].ai).map(([, i]) => g.names[i]); t = !up ? '你斷咗線，重新連接緊…' : hostOff ? `房主離開咗 ${Math.floor(ago / 60)}:${String(ago % 60).padStart(2, '0')}，等佢返嚟繼續` : [lost.length ? `${lost.join('、')} 斷咗線，由電腦代打` : '', ...idleTxt(g)].filter(Boolean).join('；'); }
    const b = e.querySelector('button'); if (!cut) e.textContent = t; else if (b) e.firstChild.textContent = t; else { e.textContent = t; e.insertAdjacentHTML('beforeend', '<button class="r" data-a="cut">唔等，完場計數</button>'); }
    e.hidden = !t;
  }
  const waitTxt = E => { const L = on4.filter(p => !E.ok[p] && !E.ab?.[p]).map(p => E.nm[p]); return L.length ? `已確認，等緊 ${L.join('、')}` : '準備下一鋪'; };
  /* 結算頁：確認狀態、投票框 */
  function endStat(E, seat) {
    const g = U.G, b = $('#end [data-a=end]'), over = E.k === 'over'; if (!g) return;
    if (b && !over && E.ok[seat]) { b.disabled = true; b.textContent = waitTxt(E); document.querySelectorAll('#end [data-a=giveup],#end [data-a=adj]').forEach(x => { x.disabled = true; }); }
    let n = $('#en'); if (E.note && $('#end') && n?.textContent !== E.note) { n?.remove(); $('#end>div').insertAdjacentHTML('afterbegin', '<p id="en" class="only"></p>'); $('#en').textContent = E.note; }
    const V = E.vote, o = $('#vote'); if (!V) return o?.remove(); if (o && o.dataset.v === V.id + J(V.yes)) return; o?.remove();
    const mineV = V.by === seat || V.yes[seat], left = on4.filter(p => p !== V.by && !V.yes[p] && !E.ab?.[p]).map(p => E.nm[p]);
    U.ov(`<h2>${esc(V.title)}</h2>${V.lines.map(x => `<p class="ln">${esc(x)}</p>`).join('')}<p class="only">${mineV ? `等緊 ${esc(left.join('、'))} 決定` : V.k === 'more' ? '結餘同規則照舊，在場嘅人都同意先會繼續。' : '其他在場嘅人都同意先會改，只影響今鋪。'}</p>`, mineV ? (V.by === seat ? '<button class="q" data-a="vno">收回</button>' : '') : '<button class="q" data-a="vno">唔同意</button><button class="r" data-a="vyes">同意</button>', 'vote'); $('#vote').dataset.v = V.id + J(V.yes);
  }
  const cmd = o => H ? H.cmd(0, o) : room('a/' + R.i).push(J(o)).catch(() => {}), curE = () => H ? H.E : C?.cur?.E, seatNo = () => H ? 0 : C.seat, abs = p => (p + seatNo()) % 4;
  function propose(w, f) { const E = curE(); if (E) cmd({ t: 'adj', id: E.id, w: abs(w), f }); }
  function click(a, b) { // ui.js 將掣交過嚟；true = 已處理
    const E = curE();
    if (a === 'end' && E) { if (E.k === 'over') { if (H) cmd({ t: 'fin', id: E.id }); else left(); return true; } b.disabled = true; cmd({ t: 'ok', id: E.id, give: U.G.give.map(abs) }); return true; }
    if (a === 'more') { cmd({ t: 'more', id: E.id, n: +b.dataset.n }); return true; }
    if (a === 'vyes' || a === 'vno') { b.disabled = true; cmd({ t: 'v', id: E.id, v: E.vote?.id, y: a === 'vyes' }); return true; }
    if (a === 'quit') { if (!b.dataset.arm) { b.dataset.arm = 1; b.textContent = '再撳一次離開'; return true; } left(); return true; }
    if (a === 'kill') { if (!b.dataset.arm) { b.dataset.arm = 1; b.textContent = '再撳一次，全枱結束'; return true; } if (H) finish('提早完結'); return true; }
    if (a === 'cut') {
      if (!b.dataset.arm) { b.dataset.arm = 1; b.textContent = '再撳一次完場'; return true; }
      if (C?.cur) { const seat = C.seat, n = on4.map(p => U.G.names[(p - seat + 4) % 4]); R.left = res('提早完結（房主未返嚟）', n, C.cur.fin || [0, 0, 0, 0]); room('a/' + R.i).push(J({ t: 'cut' })).catch(() => {}); const o = room(`p/${R.i}/on`); o.onDisconnect().cancel(); o.set(false).catch(() => {}); stop(); }
      return true;
    }
    return false;
  }
  function left() { // 離開畫面但留住個位，用返同一條連結可以返嚟
    const r = R; room(`p/${r.i}/on`).set(false).catch(() => {}); room(`p/${r.i}/on`).onDisconnect().cancel(); stop(); r.offs.forEach(f => f()); R = null; history.replaceState(null, '', location.pathname); U.page('onl'); acct(); $('#ocode').value = r.code; say('牌局仲開緊，撳「入房」就可以返去');
  }

  /* ---------- 房主端 ---------- */
  async function resume() { if (R.busy) return; R.busy = true; const s = (await room('h').get().catch(() => null))?.val(); if (R && !H) { R.busy = false; host(s ? JSON.parse(s) : null); } }
  const encQ = (q, S) => { const x = { ...q }; if (q.t === 'exp') { x.free = q.free.map(o => S.pool.indexOf(o)); x.forced = q.forced.map(o => S.pool.indexOf(o)); } return x; };
  const encA = (q, a, S) => a.os ? { oi: a.os.map(o => S.pool.indexOf(o)), ...(a.sys && { sys: a.sys }) } : a;
  function dflt(m, p, q) { const S = m.S, h = S.hand[p]; return q.t === 'turn' ? { a: 'discard', u: S.drawn[p] ?? h[h.length - 1] } : q.t === 'exd' ? { us: AI.loose(h, q.n), sys: q.n } : q.t === 'exp' ? { sys: q.n - q.forced.length, os: [...q.forced, ...q.free.filter(o => !q.forced.includes(o))].slice(0, q.n) } : { a: q.t === 'ex2' ? 'no' : 'pass' }; }
  const uniq = (a, n) => Array.isArray(a) && a.length === n && new Set(a).size === n;
  function valid(m, p, q, a) { // 唔信對面部機：唔合規矩嘅答案一律當冇
    if (!a || typeof a !== 'object') return false; const S = m.S; if (a.sys != null && !(Number.isInteger(a.sys) && a.sys >= 0 && a.sys <= q.n)) return false;
    if (q.t === 'exd') return uniq(a.us, q.n) && a.us.every(u => S.hand[p].includes(u));
    if (q.t === 'exp') { if (!uniq(a.oi, q.n)) return false; const o = a.oi.map(i => S.pool[i]); return o.every(x => x && q.free.includes(x)) && q.forced.every(x => o.includes(x)); }
    if (q.t === 'turn') return a.a === 'win' ? !!q.win : a.a === 'kong' ? q.kongs.some(g => g.k === a.k) : a.a === 'discard' && S.hand[p].includes(a.u);
    if (q.t === 'ex2') return a.a === 'yes' || a.a === 'no'; if (q.t === 'heaven') return a.a === 'win' || a.a === 'pass';
    return a.a === 'pass' || (a.a === 'ron' && !!q.ron) || (a.a === 'pong' && !!q.pong) || (a.a === 'kong' && !!q.kong) || (a.a === 'chi' && q.chis.includes(a.k));
  }
  function host(sv) {
    const seats = JSON.parse(R.pub.seats), Q = {}, evs = []; let id = Date.now(), M0 = sv?.M, rec = sv?.rec || { r: [], a: {}, adj: [] }, ri = 0, ai = 0, live = !sv, first = !!sv, pq = 0, m;
    const rand = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
    const isAI = p => !!R.p[seats[p]]?.ai, gone4 = p => h.idle[p] || p > 0 && (isAI(p) || (!!R.away[seats[p]] && Date.now() - R.away[seats[p]] > 2500));
    const persist = () => room('h').set(J({ M: M0, rec })).catch(() => {});
    const view = r => { const S = m.S; if (!S) return null; const op = !!h.E; return { wall: S.wall.length, hand: S.hand.map((x, p) => op || p === r ? x : x.length), melds: S.melds, fl: S.fl, disc: S.disc, drawn: S.drawn.map((u, p) => p === r ? u : null), ting: S.ting, turn: S.turn, last: S.last, water: S.water && { ...S.water, q: S.water.q.filter(q => q === r) }, fresh: S.fresh.filter(u => S.hand[r].includes(u)), phase: S.phase, flew: S.flew, ex: S.ex, pool: S.pool && S.pool.map(o => ({ from: o.from, by: o.by, ...(o.sys && { sys: true }) })) }; };
    const push = () => { if (h.dead || !live) return; const { log, ...M } = m.M, u = {}; if (h.E) h.E.ab = on4.map(gone4); for (const p of [1, 2, 3]) { if (isAI(p)) continue; const q = Q[p]; u['m/' + seats[p]] = J({ fin: h.fin(), idle: h.idle, S: view(p), M, ev: evs, E: h.E && { ...h.E, give: undefined }, q: q && { ...encQ(q.q, m.S), id: q.id, dl: now() + q.left } }); } room().update(u).catch(() => {}); };
    const logUp = () => { const o = m.M.log.at(-1); if (o) room('log/' + o.no).set(J(o)).catch(() => {}); };
    const h = H = { idle: [false, false, false, false], E: null, cut: new Set(), names: null, fin: () => total(h.E ? m.M : M0), offs: [], push, m: null, dead: false };
    const wake4 = () => { if (live) return; live = true; evs.push([++id, 'sync', {}]); push(); if (m?.S && !h.dead) U.draw(); }; // 房主返枱即刻畫返張枱，唔使等下一手
    const ev = async (n, d) => {
      if (n === 'end' || n === 'over') wake4(); if (!live || n === 'think') return;
      if (n === 'end') return endPhase(d); if (n === 'over') return overPhase();
      evs.push([++id, n, d || {}]); if (evs.length > 8) evs.shift(); push(); return EV[n]?.(d || {});
    };
    const remote = (p, q) => new Promise(res => { let t = Date.now(); const t0 = t, x = Q[p] = { q, id: ++id, left: TM(q, g.cfg) * 1000 }; const fin = a => { clearInterval(x.iv); delete Q[p]; res(a); };
      x.got = a => { if (valid(m, p, q, a)) fin(a); };
      x.iv = setInterval(() => { const n = Date.now(), dt = n - t; t = n; if (h.dead) return clearInterval(x.iv); if (!up || dt > 5000) return; x.left -= dt; if (gone4(p) && n - t0 > ({ claim: 200, turn: 500, exd: 400 + p * 400 }[q.t] || 600) / U.FAST) fin(think(p, q)); else if (x.left < -2500) fin(encA(q, dflt(m, p, q), m.S)); }, 100); if (!isAI(p)) push(); });
    const think = (p, q) => { const r = m.rnd; m.rnd = rand; const a = encA(q, m.ai(p, q), m.S); m.rnd = r; if (!isAI(p) && (q.t === 'exd' || q.t === 'exp')) a.sys = q.t === 'exd' ? q.n : q.n - q.forced.length; return a; };
    const mineA = async q => { if (h.idle[0]) { await new Promise(r => setTimeout(r, 700 / U.FAST)); if (h.idle[0] && !h.dead) return think(0, q); } return encA(q, await U.ask(q), m.S); }; // 房主自己冇反應
    const io = {
      human: () => true, ev: async (n, d) => { if (h.dead) return new Promise(() => {}); const r = await ev(n, d); return h.dead ? new Promise(() => {}) : r; },
      async ask(p, q) { const k = ai++; let a = rec.a[k]; if (!a) { wake4(); a = p ? await remote(p, q) : await mineA(q); if (h.dead) return new Promise(() => {}); rec.a[k] = a; persist(); } return a.oi ? { os: a.oi.map(i => m.S.pool[i]), sys: a.sys } : a; },
      save(M) { if (h.dead) return; if (!M) return; if (first) { first = false; if (M.over) wake4(); return; } wake4(); M0 = JSON.parse(J(M)); rec = { r: [], a: {}, adj: [] }; ri = ai = 0; persist(); },
    };
    m = h.m = new Match({ ...R.cfg, debug: false, peek: false }, io, sv?.M && JSON.parse(J(sv.M)), n => { if (ri < rec.r.length) return rec.r[ri++]; const v = rand(n); rec.r.push(v); ri++; if (!pq) { pq = 1; queueMicrotask(() => { pq = 0; if (!h.dead && !first) persist(); }); } return v; });
    const g = table(0, m); h.names = g.names;
    h.offs.push((() => { const fs = [1, 2, 3].map(p => { const r = room('a/' + seats[p]), f = s => { s.ref.remove().catch(() => {}); let o; try { o = JSON.parse(s.val()); } catch { return; } if (o && typeof o === 'object') h.cmd(p, o); }; r.on('child_added', f); return () => r.off('child_added', f); }); return () => fs.forEach(f => f()); })());
    h.iv = setInterval(() => h.chk?.(), 500);

    const E0 = (k, x) => ({ id: ++id, k, ok: [false, false, false, false], give: [[], [], [], []], vote: null, note: '', nm: g.names, rv: 0, ...x });
    const upd = () => { const E = h.E; if (!E) return; if (E.shown) { if (E.k === 'end' && E.drawn !== E.rv) { E.drawn = E.rv; $('#adj')?.remove(); $('#end')?.remove(); U.endView(E.out); U.draw(); } endStat(E, 0); } push(); };
    const voteEnd = no => { const E = h.E, V = E.vote; E.vote = null; if (no != null) E.note = no === V.by ? '' : `${g.names[no]} 唔同意，${V.k === 'more' ? '唔繼續住' : '照返原本計法'}`; else if (V.k === 'more') return h.done(V.n); else { apply(V.w, V.f); E.note = `已改 ${g.names[V.w]} 今鋪番數，請再確認`; } upd(); };
    const apply = (w, f) => { const E = h.E; rec.adj.push([w, f]); persist(); g.give = []; E.out = m.readjust(w, f); E.rv++; E.ok = [false, false, false, false]; E.give = [[], [], [], []]; logUp(); };
    h.chk = () => { const E = h.E; if (!E) return; const V = E.vote; if (V) { if (on4.every(p => p === V.by || V.yes[p] || gone4(p))) voteEnd(null); return; } if (E.k === 'end' && E.shown && !on4.every(gone4) && on4.every(p => E.ok[p] || gone4(p))) h.done(E.give.flatMap((L, l) => L.map(w => [w, l]))); };
    h.cmd = (p, o) => {
      if (o.t === 'idle') { if (h.idle[p] !== !!o.v) { h.idle[p] = !!o.v; push(); h.chk(); } return; }
      if (p > 0 && (o.t === 'cut' || o.t === 'back')) { h.cut[o.t === 'cut' ? 'add' : 'delete'](p); if (h.cut.size && [1, 2, 3].every(x => isAI(x) || h.cut.has(x))) finish('提早完結'); return; }
      if (o.t === 'ans') { if (Q[p]?.id === o.id) Q[p].got(o.a); return; }
      const E = h.E; if (!E || o.id !== E.id) return;
      if (o.t === 'ok' && E.k === 'end' && !E.vote && !E.ok[p]) { E.ok[p] = true; E.give[p] = E.out.over ? [] : [...new Set(o.give || [])].filter(w => E.out.quits[p].includes(w)); E.note = ''; upd(); h.chk(); }
      if (o.t === 'adj' && E.k === 'end' && !E.vote && E.out.wins.some(x => x.w === o.w)) {
        const names = new Set([...FANS.map(f => f[0]), '其他調整']), f = o.f && typeof o.f === 'object' ? Object.fromEntries(Object.entries(o.f).filter(([n, v]) => names.has(n) && Number.isFinite(+v))) : null, was = m.adj[o.w] || null, sum = x => { const w = x.wins.find(y => y.w === o.w); return { t: w.total, l: w.list.map(a => ({ n: a.n, f: a.off ? 0 : a.f })), p: w.pays.map(a => ({ l: a.l, amt: a.amt })) }; };
        const A = sum(E.out), B = sum(m.readjust(o.w, f)); E.out = m.readjust(o.w, was); const at = (L, n) => L.find(a => a.n === n)?.f || 0, ns = [...new Set([...A.l, ...B.l].map(a => a.n))].filter(n => at(A.l, n) !== at(B.l, n)); if (!ns.length) return;
        E.vote = { id: ++id, k: 'adj', by: p, w: o.w, f, yes: [false, false, false, false], title: `${g.names[p]} 想改 ${g.names[o.w]} 今鋪番數`, lines: [...ns.map(n => `${n}：${at(A.l, n)} → ${at(B.l, n)} 番`), `合計：${A.t} → ${B.t} 番`, ...A.p.map((x, i) => `${g.names[x.l]} 賠：$${x.amt} → $${B.p[i].amt}`)] }; E.note = ''; upd(); h.chk();
      }
      if (o.t === 'v' && E.vote && o.v === E.vote.id) { if (p === E.vote.by) { if (!o.y) voteEnd(p); } else if (!o.y) voteEnd(p); else { E.vote.yes[p] = true; upd(); h.chk(); } }
      if (p === 0 && E.k === 'over' && !E.vote) { if (o.t === 'fin') h.done(0); if (o.t === 'more' && (o.n === 1 || o.n === 4)) { E.vote = { id: ++id, k: 'more', by: 0, n: o.n, yes: [false, false, false, false], title: `房主想繼續打 ${o.n} 圈`, lines: [] }; E.note = ''; upd(); h.chk(); } }
    };
    const phase = async (E, show) => { h.E = E; const wait = new Promise(r => { h.done = r; }); push(); await show(); if (h.dead) return; E.shown = true; upd(); const r = await wait; h.E = null; for (const s of ['#end', '#vote', '#adj']) $(s)?.remove(); return r; };
    async function endPhase(o) {
      for (const [w, f] of rec.adj) o = m.readjust(w, f); logUp();
      const s = await phase(E0('end', { out: o }), () => U.endShow(o)) || [];
      if (s.length) { const t = s.map(([w, l]) => `${g.names[l]} 向 ${g.names[w]} 投降，找清 $${m.M.debt[w][l]}`).join('；'); setTimeout(logUp, 50); await ev('note', { text: esc(t) }); }
      return { surrender: s };
    }
    const overPhase = () => phase(E0('over', {}), async () => U.overView(true));
    (async () => { if (!sv) await ev('seat', {}); if (h.dead) return; await m.run(); if (!h.dead) finish(`打完 ${m.total} 圈`); })();
  }
  function finish(t) { if (!H) return; const u = { 'pub/end': J(res(t, H.names, t === '提早完結' ? H.fin() : H.m.M.cash)), 'pub/st': 'lobby', 'pub/rev': R.pub.rev + 1, h: null, m: null, a: null }; stop(); room().update(u).catch(() => {}); }

  /* ---------- 其他玩家端 ---------- */
  function follow() {
    const seat = JSON.parse(R.pub.seats).indexOf(R.i), r = p => p == null ? p : (p - seat + 4) % 4, ra = a => on4.map(i => a[(i + seat) % 4]), m = Object.create(Match.prototype);
    const rO = o => ({ ...o, dealer: r(o.dealer), from: r(o.from), hands: o.hands && ra(o.hands), wins: o.wins.map(w => ({ ...w, w: r(w.w), pays: w.pays.map(p => ({ ...p, l: r(p.l) })) })), pulls: o.pulls.map(p => ({ ...p, w: r(p.w), l: r(p.l) })), moves: o.moves.map(p => ({ ...p, w: r(p.w), l: r(p.l) })), canQuit: o.quits ? o.quits[seat].map(r) : [] });
    const rS = S => S && ({ ...S, wall: Array(S.wall).fill(0), ...Object.fromEntries(['melds', 'fl', 'disc', 'drawn', 'ting'].map(k => [k, ra(S[k])])), hand: ra(S.hand).map(x => typeof x === 'number' ? Array(x).fill(null) : x), turn: r(S.turn), last: S.last && { ...S.last, p: r(S.last.p) }, water: S.water && { ...S.water, q: (S.water.q || []).map(r) }, ex: S.ex && { ...S.ex, done: ra(S.ex.done), sys: ra(S.ex.sys || [0, 0, 0, 0]), pick: r(S.ex.pick) }, pool: S.pool && S.pool.map(o => ({ from: r(o.from), by: r(o.by), sys: o.sys })) });
    const rM = M => ({ ...M, dealer: r(M.dealer), cash: ra(M.cash), debt: ra(M.debt).map(ra), pull: ra(M.pull).map(ra) }), rE = d => ({ ...d, ...(d.p != null && { p: r(d.p) }), ...(d.open && { open: { ...d.open, seat: r(d.open.seat) } }) });
    const g = table(seat, m), que = [], logs = {}; m.cfg = g.cfg; let seen = 0, busy = false, done = 0, eid = 0, rv = -1;
    const c = C = { seat, offs: [], cur: null };
    const apply = () => { const x = c.cur; m.S = rS(x.S); m.M = { ...rM(x.M), log: Object.keys(logs).map(Number).sort((a, b) => a - b).map(k => logs[k]) }; m.out = x.E?.out && rO(x.E.out); if (g.q?.t === 'exp' && m.S?.pool) { g.q.free = g.q.fi.map(i => m.S.pool[i]); g.q.forced = g.q.fo.map(i => m.S.pool[i]); } };
    const ok = () => C === c && U.G === g;
    async function pump() {
      if (busy) return; busy = true;
      while (que.length && ok()) { const [, n, d] = que.shift(); apply(); if (n === 'deal' || n === 'sync') { eid = 0; g.reveal = false; drop(); } if (que.length > 2 && n !== 'deal') continue; await EV[n]?.(rE(d)); }
      if (!ok()) return; apply(); const x = c.cur, E = x.E;
      if (E && E.id !== eid) { eid = E.id; rv = -1; drop(); if (E.k === 'end') await U.endShow(m.out); else U.overView(false); if (!ok()) return; busy = false; return pump(); }
      busy = false; if (que.length) return pump();
      if (!E && $('#end')) for (const s of ['#end', '#vote', '#adj']) $(s)?.remove();
      if (E) { if (E.k === 'end' && rv !== E.rv) { rv = E.rv; g.give = []; $('#adj')?.remove(); $('#end')?.remove(); U.endView(m.out); } endStat(E, seat); }
      const q = x.q; if (g.q && g.q.id !== q?.id) drop(); U.draw();
      if (q && q.id !== done && g.q?.id !== q.id) {
        const y = { ...q, from: r(q.from), left: Math.max(1000, q.dl - now()) }; if (q.t === 'exp') { y.fi = q.free; y.fo = q.forced; y.free = q.free.map(i => m.S.pool[i]); y.forced = q.forced.map(i => m.S.pool[i]); }
        U.ask(y).then(a => { if (!a || !ok()) return; done = q.id; cmd({ t: 'ans', id: q.id, a: encA(q, a, m.S) }); });
      }
    }
    const drop = () => { if (!g.q) return; clearInterval(g.iv); const f = g.res; g.q = g.res = null; g.sel = []; g.ting = false; f?.(null); };
    const L = (p, t, f) => { const x = room(p); x.on(t, f, () => {}); c.offs.push(() => x.off(t, f)); };
    const lg = s => { try { logs[s.key] = rO(JSON.parse(s.val())); if (m.M) m.M.log = Object.keys(logs).map(Number).sort((a, b) => a - b).map(k => logs[k]); } catch {} };
    L('log', 'child_added', lg); L('log', 'child_changed', lg);
    L('m/' + R.i, 'value', s => { if (!s.val()) return; const x = JSON.parse(s.val()), n = x.ev.at(-1)?.[0] || 0; if (!seen && x.ev.length > 1) seen = n; const lost = n < seen; c.cur = x; if (!lost) for (const e of x.ev) if (e[0] > seen) que.push(e); seen = n; pump(); });
  }

  /* ---------- 開機 ---------- */
  function init() {
    setInterval(() => { if (C && R?.away[0]) banner(); idleTick(); }, 1000);
    firebase.initializeApp(FB); au = firebase.auth(); db = firebase.database(); if (FB.emu) { au.useEmulator('http://127.0.0.1:9099', { disableWarnings: true }); db.useEmulator('127.0.0.1', 9000); }
    au.languageCode = 'zh-HK'; ref('.info/serverTimeOffset').on('value', s => { off = s.val() || 0; }); ref('.info/connected').on('value', s => { up = !!s.val(); if (up && R) { here(); H?.push(); TALK.pub(); } banner(); });
    $('#oname').oninput = e => { cfg.name = e.target.value.trim() || '你'; U.keep(); };
    $('#omake').onclick = e => act(e.target, create); $('#ocode').oninput = () => { $('#onf').hidden = true; }; $('#onf').onclick = e => { $('#onew').value = e.target.dataset.c; act(e.target, create); }; $('#onew').oninput = () => { $('#odup').hidden = true; };
    $('#oold').onclick = e => act(e.target, () => join($('#odup').dataset.c)); $('#orep').onclick = e => act(e.target, () => replaceRoom($('#odup').dataset.c)); $('#ojoin').onclick = e => act(e.target, () => join($('#ocode').value.trim())); $('#oset').onclick = () => toEdit('改好，返回'); $('#oback').onclick = () => U.page('cover');
    const code = new URLSearchParams(location.search).get('r') || store.get('room', ''); if (/^\d{6}$/.test(code || '')) $('#ocode').value = code;
    let once = false; au.onAuthStateChanged(async u => { const w = onUser(u); known(); await w; if (once) return; once = true; if (!/^\d{6}$/.test(code || '')) return; U.page('onl'); if (u && cfg.sex && cfg.name !== '你' && store.get('room') === code) act($('#ojoin'), () => join(code)); else say(`房間號碼 ${code}：填好個名同性別，再撳「入房」`); });
    acct();
  }
  init();
  return { backRoom, saveCfg, mic, hear() { cfg.hear = cfg.hear === false; U.keep(); TALK.pub(); }, open() { acct(); U.page('onl'); }, get R() { return R; }, get H() { return H; }, get C() { return C; } };
};
