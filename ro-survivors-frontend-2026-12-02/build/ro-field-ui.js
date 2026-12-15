/* 每張地圖的小地圖（右上角，在按鈕列下方）＋ 蒼蠅翅膀（地圖內隨機瞬移） */
(function () {
  'use strict';
  var TA = 32, box = null, cv = null, dots = null, label = null, wing = null, curPl = null, curKey = '', lastDraw = 0, wingAt = 0;
  var narrow = function () { return window.innerWidth < 700; };

  (function css() {
    var st = document.createElement('style');
    st.textContent = '#rmm{position:fixed;right:8px;top:54px;z-index:25;width:150px;pointer-events:none;font:11px sans-serif;color:#fff;text-shadow:0 0 3px #000}' +
      '#rmm .f{position:relative;width:150px;height:150px;background:rgba(10,16,30,.55);border:1px solid rgba(255,255,255,.55);border-radius:6px;overflow:hidden}' +
      '#rmm canvas{position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated}' +
      '#rmm .n{text-align:center;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#rwing{position:fixed;right:8px;top:226px;z-index:26;pointer-events:auto;width:150px;padding:6px 0;border:1px solid rgba(255,255,255,.6);border-radius:6px;background:rgba(40,60,110,.85);color:#fff;font:bold 13px sans-serif;cursor:pointer}' +
      '#rwing:active{filter:brightness(1.3)}#rwing[disabled]{opacity:.5}' +
      '@media(max-width:700px){#rmm,#rmm .f{width:104px}#rmm .f{height:104px}#rwing{width:104px;top:176px;font-size:12px}}';
    document.head.appendChild(st);
  })();

  function ensure() {
    if (box) return;
    box = document.createElement('div'); box.id = 'rmm';
    box.innerHTML = '<div class="f"><canvas class="m"></canvas><canvas class="d"></canvas></div><div class="n"></div>';
    document.body.appendChild(box);
    cv = box.querySelector('.m'); dots = box.querySelector('.d'); label = box.querySelector('.n');
    wing = document.createElement('button'); wing.id = 'rwing'; wing.textContent = '🪽 蒼蠅翅膀';
    wing.addEventListener('click', flyWing);
    document.body.appendChild(wing);
  }
  function remove() {
    if (box) { box.remove(); box = null; }
    if (wing) { wing.remove(); wing = null; }
    curPl = null; curKey = '';
  }

  function drawBase(pl) {
    var w = pl.walk, W = w.w, H = w.h;
    cv.width = W; cv.height = H; dots.width = W; dots.height = H;
    var ctx = cv.getContext('2d'), img = ctx.createImageData(W, H), d = img.data;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var ok = false; try { ok = w.walkable((x + 0.5) * TA, (y + 0.5) * TA); } catch (e) {}
      var i = (y * W + x) * 4;
      if (ok) { d[i] = 120; d[i + 1] = 150; d[i + 2] = 110; d[i + 3] = 230; } else { d[i + 3] = 0; }
    }
    ctx.putImageData(img, 0, 0);
  }

  function warpRects() {
    var map = window.roFieldMap || 'prt_fild08', F = window.roFieldWarps;
    if (!window.roSouth || !F || !F.W[map]) return [];
    var H = F.H[map] || 400;
    return F.W[map].map(function (w) { return { x: w.x - w.sx, y: H - 1 - w.y - w.sy, w: w.sx * 2 + 1, h: w.sy * 2 + 1 }; });
  }

  function drawDots(pl) {
    var W = pl.walk.w, H = pl.walk.h, c = dots.getContext('2d'), P = pl.player;
    c.clearRect(0, 0, W, H);
    var r = Math.max(2, W / 70);
    c.fillStyle = 'rgba(255,230,80,.85)';
    warpRects().forEach(function (q) { c.fillRect(q.x, q.y, Math.max(2, q.w), Math.max(2, q.h)); });
    function dot(x, y, col, rr) { c.fillStyle = col; c.beginPath(); c.arc(x / TA, y / TA, rr, 0, 6.283); c.fill(); }
    try { var S = window.roPlazaMobsState && window.roPlazaMobsState(); if (S && S.pl === pl) S.mobs.forEach(function (m) { if (m.st !== 'dead') dot(m.e.x, m.e.y, '#ff4a4a', r * 0.8); }); } catch (e) {}
    try { pl.others.forEach(function (o) { if (o && typeof o.x === 'number') dot(o.x, o.y, '#5ee0ff', r); }); } catch (e) {}
    try { var S2 = window.roPlazaMobsState && window.roPlazaMobsState(); if (S2 && S2.net) Object.keys(S2.net.peers).forEach(function (k) { var p = S2.net.peers[k]; dot(p.x, p.y, '#5ee0ff', r); }); } catch (e) {}
    dot(P.x, P.y, '#ffffff', r * 1.3);
    c.strokeStyle = '#000'; c.lineWidth = 1; c.beginPath(); c.arc(P.x / TA, P.y / TA, r * 1.3, 0, 6.283); c.stroke();
  }

  function flyWing() {
    var now = Date.now(), pl = curPl;
    if (!pl || now - wingAt < 1200) return;
    var S = window.roPlazaMobsState && window.roPlazaMobsState();
    if (S && S.hp <= 0) return;
    var w = pl.walk, P = pl.player, rects = warpRects(), tries = 0;
    while (tries++ < 80) {
      var cx = Math.floor(Math.random() * w.w), cy = Math.floor(Math.random() * w.h), px = (cx + 0.5) * TA, py = (cy + 0.5) * TA;
      var ok = false; try { ok = w.walkable(px, py); } catch (e) {}
      if (!ok) continue;
      var inWarp = rects.some(function (q) { return cx >= q.x - 2 && cx <= q.x + q.w + 2 && cy >= q.y - 2 && cy <= q.y + q.h + 2; });
      if (inWarp) continue;
      try { var path = w.pathTo(P.x, P.y, px, py); if (!path || !path.length) continue; } catch (e) {}
      wingAt = now; wing.disabled = true; setTimeout(function () { if (wing) wing.disabled = false; }, 1200);
      try { pl.warpFx(P.x, P.y); } catch (e) {}
      P.x = px; P.y = py; pl.movePath = null; pl.talkTo = null;
      try { pl.warpFx(px, py); } catch (e) {}
      return;
    }
  }

  // 讀取畫面文字：前往野外時顯示目的地名稱，不要一直顯示「前往普隆德拉」
  setInterval(function () {
    try {
      var el = document.querySelector('#loading .loading-text'); if (!el) return;
      var F = window.roFieldWarps, map = window.roFieldMap || 'prt_fild08';
      if (window.roSouth) {
        var nm = window.roFieldName || (F && F.N[map]) || '野外';
        var t = '前往' + nm + '…';
        if (el.textContent !== t) el.textContent = t;
      } else if (window.__roLoadingBack) { var t2 = '前往普隆德拉…'; if (el.textContent !== t2) el.textContent = t2; }
    } catch (e) {}
  }, 60);
  setInterval(function () {
    try {
      var N = window.__roNpc, pl = N && N.plaza, ingame = window.roGame && window.roGame();
      if (!pl || !pl.player || !pl.walk || ingame) { if (box) remove(); return; }
      ensure();
      var key = (window.roSouth ? (window.roFieldMap || 'prt_fild08') : 'prontera') + ':' + pl.walk.w;
      if (pl !== curPl || key !== curKey) { curPl = pl; curKey = key; drawBase(pl); label.textContent = (window.roSouth && window.roFieldName) || (pl.map && pl.map.name) || ''; }
      drawDots(pl);
    } catch (e) { window.__uiErr = e; }
  }, 150);
})();
