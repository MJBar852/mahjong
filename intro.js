/* 封面音樂、玩法說明、換牌條件、支持開發 */
const INTRO = (() => {
  /* 收款連結。PayPal.me 或者 Ko-fi 之類；要帶金額就寫 {amt}，例如 https://paypal.me/xxx/{amt} */
  const DONATE = { link: '', amounts: [5, 10, 20, 50] };

  /* 原創五聲音階小調，用瀏覽器即時彈奏，唔使下載音樂檔 */
  let ac, out, tm = 0, bar = 0, next = 0;
  const N = { d: 293.66, e: 329.63, g: 392, a: 440, b: 493.88, D: 587.33, E: 659.26, G: 783.99 };
  const TUNE = ['g a b D', 'E . D b', 'a . b a', 'g . e d', 'e g a b', 'D . b a', 'g a e d', 'g . . .', 'D E G E', 'D . b a', 'b D a g', 'e . g .', 'a b D b', 'a . g e', 'd e g a', 'g . . .'], BASS = [98, 123.47, 110, 73.42, 82.41, 98, 73.42, 98];
  function pluck(f, t, v, len) {
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0005, t + len); g.connect(out);
    for (const [m, ty, a] of [[1, 'triangle', 1], [2.003, 'sine', .28]]) { const o = ac.createOscillator(), h = ac.createGain(); o.type = ty; o.frequency.setValueAtTime(f * m * 1.012, t); o.frequency.exponentialRampToValueAtTime(f * m, t + .05); h.gain.value = a; o.connect(h).connect(g); o.start(t); o.stop(t + len); }
  }
  function fill() {
    while (next < ac.currentTime + .6) { TUNE[bar % 16].split(' ').forEach((n, i) => { if (N[n]) pluck(N[n], next + i * .36, .2, 1.5); }); const b = BASS[(bar >> 1) % 8]; pluck(b, next, .22, 2); pluck(b * 1.5, next + .72, .1, 1.4); next += 1.44; bar++; }
  }
  function play() {
    if (tm) { if (ac.state !== 'running') ac.resume(); return; }
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
      out = ac.createGain(); out.gain.value = .5; const d = ac.createDelay(1), fb = ac.createGain(); d.delayTime.value = .27; fb.gain.value = .26; out.connect(ac.destination); out.connect(d); d.connect(fb); fb.connect(d); fb.connect(ac.destination);
      bar = 0; next = ac.currentTime + .1; fill(); tm = setInterval(fill, 250);
    } catch { tm = 0; }
  }
  function stop() { if (!tm) return; clearInterval(tm); tm = 0; const o = out; try { o.gain.setTargetAtTime(0, ac.currentTime, .12); setTimeout(() => o.disconnect(), 900); } catch {} }

  const HOW = `
<h2>目標</h2><p>四個人打，每人 16 隻牌。最快砌成 <b>5 組牌加 1 對眼</b>（共 17 隻）就食糊。一組可以係順子（例如三四五萬）或者刻子（三隻一樣）。</p>
<h2>一鋪牌點行</h2><ol><li>隨機執位同定莊家。</li><li>莊家擲骰，用點數決定喺邊度開牌。</li><li>由莊家開始輪流攞牌，每次 4 隻。每人 16 隻，莊家 17 隻。</li><li>攞齊牌先補花，由莊家開始。</li><li>如果頭先擲中彩骰，就開始換牌，詳細睇「換牌條件」。開局前可以揀唔換牌，或者鋪鋪換牌。</li><li>輪到你就摸一隻、打一隻。撳一下隻牌揀佢，再撳一下或者撳「打出」。</li><li>有人食糊，或者牌摸完，就完一鋪，跟住逐項計錢。</li></ol>
<h2>可以攞人哋打出嘅牌</h2><ul><li><b>上：</b>只可以上「上家」打出嘅牌，砌成順子。</li><li><b>碰：</b>你有兩隻一樣，邊個打出都碰得。</li><li><b>槓：</b>四隻一樣，之後補一隻牌。</li><li><b>食糊：</b>差一隻就糊，人哋打出嗰隻都食得；自己摸到就叫自摸，三家都要賠。</li></ul><p>可以做嘅時候，畫面會自動彈掣同倒數。唔要就撳「過」。</p>
<h2>叮牌</h2><p>冇上過、冇碰過，而且差一隻就食糊，系統會問你要唔要叮。叮咗會多番，但之後唔可以再換牌，系統會幫你自動摸打。</p>
<h2>計錢</h2><p>每家賠：<b>一底 + 番數 × 一番幾多錢</b>。番數次序係莊、花、字、牌型，每鋪都會列清楚。</p><ul><li><b>莊家：</b>贏多啲亦輸多啲，第一鋪 1 番，之後連莊 3、5、7 番咁加。</li><li><b>拉莊：</b>你連續贏同一個人，舊數會乘 1.5 再加今鋪。佢食返你，舊數減半。</li><li><b>雞胡：</b>成副牌得 1 番，會補到 30 番。</li><li><b>計錯番：</b>結算畫面可以人手調整，只影響嗰一鋪。</li></ul>
<h2>小提示</h2><ul><li>手機打橫揸睇得最清楚。</li><li>中途離開都得，之後可以由嗰鋪開頭繼續。</li><li>打完之後，可以用現有結餘同一樣嘅規則，繼續打多 1 圈或者 4 圈。</li><li>每種番值幾多，可以喺「番數設定」睇同改。</li><li>遊戲入面嘅金額只係計數，唔會真係過數。</li></ul>`;

  const exText = (DICE, die) => `<p>莊家擲三粒骰：兩粒白、一粒紅。你可以喺開局前揀三種玩法：</p><ul><li><b>唔換牌：</b>擲骰只係用嚟開牌，補完花直接開打。</li><li><b>彩骰換牌：</b>擲中下面 14 種組合先換，每鋪約 25% 機會。</li><li><b>鋪鋪換牌：</b>擲到乜都換。</li></ul>
<h2>14 種彩骰組合</h2><p>只睇點數，唔理次序同顏色。</p>${Object.entries(DICE).map(([n, L]) => `<h2>${n}（${L.length} 種）</h2><div class="pt">${L.map(x => `<span>${[...({ 156: '561', 126: '612' }[x] || x)].map(v => die(+v, false)).join('')}</span>`).join('')}</div>`).join('')}
<h2>換幾多隻</h2><p>睇紅骰：1、2、3 點換 3 隻，4 點換 4 隻，5 點換 5 隻，6 點換 6 隻。</p>
<h2>點樣換</h2><ol><li>四家各自揀牌棄入池，面朝下。</li><li>由莊家開始輪流喺池入面揀返同樣數目，唔可以揀自己棄嗰啲。</li><li>換完莊家可以決定再換一次。會再擲一粒紅骰定張數，最多換兩次。</li></ol>
<h2>骰仔獎罰</h2><ul><li><b>圍骰：</b>莊家即刻收每家一底。</li><li><b>1-2-3：</b>莊家即刻付每家一底。</li></ul><p>彩骰換牌同鋪鋪換牌都有獎罰，唔換牌就冇。</p><p>成鋪只擲一次：同一手骰先決定開牌位，攞完牌、補完花之後先換牌。</p>`;

  let amt = 10;
  function support(box, pay) {
    box.innerHTML = `<p>呢個遊戲係民間自發開發，冇廣告，免費玩。如果你玩得開心，可以隨心支持，幫手應付伺服器同開發開支。</p><div class="am">${DONATE.amounts.map(a => `<button data-m="${a}" aria-pressed="${a === amt}">$${a}</button>`).join('')}</div><div class="money"><label for="oam">其他金額 $</label><input type="number" id="oam" min="1" max="9999" inputmode="numeric" placeholder="自訂"></div><h2>捐款之前</h2><ul><li>完全自願，唔捐都玩到所有功能。</li><li>捐款唔會影響摸牌、換牌同計番。</li><li>呢個唔係慈善機構，冇退稅收據。</li><li>付款會喺外面嘅收款網站進行，遊戲唔會見到你嘅卡資料。</li></ul>`;
    const upd = () => { box.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === amt)); if (/^https:\/\//.test(DONATE.link)) { pay.href = DONATE.link.replace('{amt}', amt); pay.textContent = `支持 $${amt}`; } else { pay.removeAttribute('href'); pay.textContent = '收款方式準備緊，暫時未收款'; } };
    box.onclick = e => { const m = e.target.dataset.m; if (m) { amt = +m; box.querySelector('#oam').value = ''; upd(); } };
    box.oninput = e => { const v = Math.round(+e.target.value); if (v > 0 && v < 10000) { amt = v; upd(); } }; upd();
  }
  return { play, stop, HOW, exText, support, DONATE, get on() { return !!tm; } };
})();
