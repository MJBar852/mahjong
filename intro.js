/* 玩法說明、換牌條件、支持開發 */
const INTRO = (() => {
  /* 收款連結。PayPal.me 或者 Ko-fi 之類；要帶金額就寫 {amt}，例如 https://paypal.me/xxx/{amt} */
  const DONATE = { link: '', amounts: [5, 10, 20, 50] };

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
  /* 麻雀功能願望井。暫時係樣板：未接駁收件同收款，所以一定要講明未送出、未收款 */
  const wishCard = `<div class="card wish"><h3>麻雀功能願望井</h3><p>想要一啲而家未有嘅計番或者玩法？話畀我們知！</p><button data-a="wish">撳入嚟許願</button></div>`;
  const well = `<svg viewBox="0 0 240 190" role="img" aria-label="一口井，麻雀牌同金幣跌緊落去"><path d="M62 118V52M178 118V52" stroke="#8a5a2b" stroke-width="9"/><path d="M40 60 120 14l80 46z" fill="#c9302c"/><path d="M40 60h160" stroke="#8e1d18" stroke-width="7"/><g transform="rotate(-14 100 88)"><rect x="86" y="68" width="28" height="38" rx="5" fill="#fbf7ea" stroke="#d9a13a" stroke-width="2.5"/><text x="100" y="96" text-anchor="middle" font-size="22" font-weight="900" fill="#c9302c">中</text></g><g transform="rotate(16 142 92)"><rect x="129" y="75" width="26" height="35" rx="5" fill="#fbf7ea" stroke="#d9a13a" stroke-width="2.5"/><text x="142" y="101" text-anchor="middle" font-size="20" font-weight="900" fill="#17733a">發</text></g><circle cx="121" cy="66" r="8" fill="#ffd75e" stroke="#a97c10" stroke-width="2"/><ellipse cx="120" cy="122" rx="74" ry="16" fill="#02120d"/><path d="M46 122c0 9 33 16 74 16s74-7 74-16v42c0 9-33 17-74 17s-74-8-74-17z" fill="var(--well)"/><path d="M46 143c10 8 40 12 74 12s64-4 74-12M82 136v17M120 138v17M158 136v17M64 150v18M101 155v24M139 155v24M176 150v18" stroke="var(--well2)" stroke-width="3" fill="none"/></svg>`;
  let tip = 0;
  function wish(box, store) {
    box.innerHTML = `<div class="wh">${well}<div><h1>麻雀功能願望井</h1><p><b>你希望我們開發一些現在未有的計番或者玩法？</b></p><p>快啲支持我們！告訴我們你們想開發什麼計番花式或者玩法，並隨心打賞我們，我們必當盡力滿足你的要求！</p></div></div>
<label for="wtx"><h2>你嘅願望</h2></label><textarea id="wtx" rows="4" maxlength="500" placeholder="例如：想加「十三不搭」，計 20 番"></textarea><div class="bar"><button class="q" data-w="copy">複製願望</button><span id="wn"></span></div>
<h2>隨心打賞</h2><div class="am">${[0, ...DONATE.amounts].map(a => `<button data-m="${a}">${a ? '$' + a : '下次先'}</button>`).join('')}</div><p class="only"><b>打賞功能準備緊，暫時未收款。</b>而家揀金額只係試睇，唔會扣錢。</p>
<div class="fine"><b>許願之前請留意</b><ul><li>我們會盡力，但並不保證一定按你嘅要求去做，亦唔保證幾時完成。</li><li>會考慮大家嘅口味、玩法合唔合理同實際操作性，可能會修改、合併或者唔採用。</li><li>打賞純屬自願支持，唔係購買或者訂製功能，金額多少唔會影響採用與否。</li><li>採用咗嘅功能會開放畀所有玩家。</li><li>請唔好喺願望入面寫電話、地址等個人資料。</li></ul></div><p id="wmsg" role="status"></p>`;
    const t = box.querySelector('#wtx'), say = m => { box.querySelector('#wmsg').textContent = m; }, upd = () => { box.querySelector('#wn').textContent = `${t.value.length}／500`; box.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === tip)); };
    t.value = store.get('wish', ''); upd(); t.oninput = () => { store.set('wish', t.value || null); upd(); say(''); };
    box.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) { tip = +b.dataset.m; return upd(); }
      if (!t.value.trim()) { say('請先寫低你嘅願望'); return t.focus(); }
      try { await navigator.clipboard.writeText('麻雀功能願望：' + t.value.trim()); say('已複製，可以貼去 WhatsApp 傳畀開發者'); } catch { t.select(); say('複製唔到，請長按上面文字自己複製'); }
    };
  }
  function wishSend(box) { const t = box.querySelector('#wtx'), m = box.querySelector('#wmsg'); if (!t.value.trim()) { m.textContent = '請先寫低你嘅願望'; t.focus(); return; } m.textContent = '送出功能準備緊，願望仲未送出，亦冇收款。你寫嘅字已經留喺呢部機，可以先撳「複製願望」傳畀開發者。'; m.scrollIntoView({ block: 'center' }); }
  return { HOW, exText, support, DONATE, wish, wishSend, wishCard };
})();
