/* 每張地圖的小地圖（右上角，在按鈕列下方）＋ 蒼蠅翅膀（地圖內隨機瞬移） */
(function () {
  'use strict';
  var TA = 32, box = null, cv = null, ttl = null, wing = null, curPl = null, curKey = '', wingAt = 0;
  var img = null, imgKey = '', mask = null, zoom = 2, ZMAX = 5, curName = '';
  try { var zs = +localStorage.getItem('ro-minimap-zoom'); if (zs >= 1 && zs <= ZMAX) zoom = zs; } catch (e) {}
  var narrow = function () { return window.innerWidth < 700; };

  (function css() {
    var st = document.createElement('style');
    st.textContent = '#rmm{position:fixed;right:8px;top:54px;z-index:25;width:160px;pointer-events:none;font:11px sans-serif;color:#fff}' +
      '#rmm .w{border:2px solid rgba(255,255,255,.75);border-radius:10px;background:#050810;overflow:hidden;box-shadow:0 2px 10px rgba(0,0,0,.5)}' +
      '#rmm .t{height:24px;line-height:24px;padding:0 7px;background:linear-gradient(#86a3e6,#3a5aa6);color:#fff;font:bold 12px sans-serif;text-shadow:0 1px 2px #000,0 0 3px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#rmm .f{position:relative;width:100%;aspect-ratio:1/1;background:#000;border-top:2px solid #0a0f20}' +
      '#rmm canvas{position:absolute;left:0;top:0;width:100%;height:100%}' +
      '#rmm .z{position:absolute;right:4px;bottom:4px;display:flex;gap:4px;pointer-events:auto}' +
      '#rmm .z button{width:26px;height:22px;padding:0;border:1px solid #7d8fbf;border-radius:6px;background:linear-gradient(#fdfeff,#cdd8f0);color:#2a3f78;font:bold 15px/1 sans-serif;cursor:pointer}' +
      '#rmm .z button:active{filter:brightness(.9)}' +
      '#rwing{position:fixed;right:8px;top:236px;z-index:26;pointer-events:auto;width:160px;padding:6px 0;border:1px solid rgba(255,255,255,.6);border-radius:6px;background:rgba(40,60,110,.85);color:#fff;font:bold 13px sans-serif;cursor:pointer}' +
      '#rwing:active{filter:brightness(1.3)}#rwing[disabled]{opacity:.5}' +
      '@media(max-width:700px){#rmm,#rwing{width:112px}#rmm .t{font-size:10px;height:20px;line-height:20px}#rmm .z button{width:22px;height:18px;font-size:13px}#rwing{font-size:12px}}';
    document.head.appendChild(st);
  })();

  function ensure() {
    if (box) return;
    box = document.createElement('div'); box.id = 'rmm';
    box.innerHTML = '<div class="w"><div class="t"></div><div class="f"><canvas></canvas><div class="z"><button data-z="-1" aria-label="縮小">−</button><button data-z="1" aria-label="放大">+</button></div></div></div>';
    document.body.appendChild(box);
    cv = box.querySelector('canvas'); ttl = box.querySelector('.t');
    box.querySelector('.z').addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      zoom = Math.max(1, Math.min(ZMAX, zoom + (+b.getAttribute('data-z')))); try { localStorage.setItem('ro-minimap-zoom', String(zoom)); } catch (e) {}
      if (curPl) draw(curPl);
    });
    wing = document.createElement('button'); wing.id = 'rwing'; wing.textContent = '🪽 蒼蠅翅膀';
    wing.addEventListener('click', flyWing);
    document.body.appendChild(wing);
  }
  function remove() {
    if (box) { box.remove(); box = null; }
    if (wing) { wing.remove(); wing = null; }
    curPl = null; curKey = ''; img = null; imgKey = ''; mask = null;
  }

  // 底圖：優先用該地圖的官方小地圖圖（assets/maps/<名>/minimap.png），沒有就退回可走區域遮罩
  function loadBase(pl, mapKey) {
    img = null; mask = null; imgKey = mapKey;
    var im = new Image();
    im.onload = function () { if (imgKey === mapKey) img = im; };
    im.onerror = function () { if (imgKey === mapKey) mask = buildMask(pl); };
    im.src = 'assets/maps/' + mapKey + '/minimap.png';
  }
  function buildMask(pl) {
    var w = pl.walk, W = w.w, H = w.h, c = document.createElement('canvas'); c.width = W; c.height = H;
    var ctx = c.getContext('2d'), id = ctx.createImageData(W, H), d = id.data;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var ok = false; try { ok = w.walkable((x + 0.5) * TA, (y + 0.5) * TA); } catch (e) {}
      var i = (y * W + x) * 4;
      if (ok) { d[i] = 150; d[i + 1] = 185; d[i + 2] = 120; d[i + 3] = 255; } else { d[i] = 20; d[i + 1] = 30; d[i + 2] = 60; d[i + 3] = 255; }
    }
    ctx.putImageData(id, 0, 0); return c;
  }

  function warpRects() {
    var map = window.roFieldMap || 'prt_fild08', F = window.roFieldWarps;
    if (!window.roSouth || !F || !F.W[map]) return [];
    var H = F.H[map] || 400;
    return F.W[map].map(function (w) { return { x: w.x - w.sx, y: H - 1 - w.y - w.sy, w: w.sx * 2 + 1, h: w.sy * 2 + 1 }; });
  }

  function draw(pl) {
    if (!cv) return;
    var W = pl.walk.w, H = pl.walk.h, P = pl.player, dpr = Math.min(2, window.devicePixelRatio || 1);
    var css = cv.clientWidth || 150, S = Math.round(css * dpr);
    if (cv.width !== S) { cv.width = S; cv.height = S; }
    var c = cv.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.fillStyle = '#000'; c.fillRect(0, 0, S, S);
    var n = 1 / zoom, px = P.x / TA / W, py = P.y / TA / H;
    var x0 = zoom === 1 ? 0 : px - n / 2, y0 = zoom === 1 ? 0 : py - n / 2;
    var src = img || mask;
    if (src) {
      var iw = src.width || src.naturalWidth, ih = src.height || src.naturalHeight;
      var sx = x0 * iw, sy = y0 * ih, sw = n * iw, sh = n * ih;
      var cx0 = Math.max(sx, 0), cy0 = Math.max(sy, 0), cx1 = Math.min(sx + sw, iw), cy1 = Math.min(sy + sh, ih);
      if (cx1 > cx0 && cy1 > cy0) c.drawImage(src, cx0, cy0, cx1 - cx0, cy1 - cy0, (cx0 - sx) / sw * S, (cy0 - sy) / sh * S, (cx1 - cx0) / sw * S, (cy1 - cy0) / sh * S);
    }
    function pt(wx, wy) { return [((wx / TA / W) - x0) / n * S, ((wy / TA / H) - y0) / n * S]; }
    function dot(wx, wy, col, r) {
      var q = pt(wx, wy); if (q[0] < -r || q[1] < -r || q[0] > S + r || q[1] > S + r) return;
      c.beginPath(); c.arc(q[0], q[1], r, 0, 6.283); c.fillStyle = col; c.fill(); c.lineWidth = Math.max(1, dpr * 0.8); c.strokeStyle = 'rgba(0,0,0,.85)'; c.stroke();
    }
    var r = 3 * dpr;
    try { var S1 = window.roPlazaMobsState && window.roPlazaMobsState(); if (S1 && S1.pl === pl) S1.mobs.forEach(function (m) { if (m.st !== 'dead') dot(m.e.x, m.e.y, '#ff2a2a', r * 0.85); }); } catch (e) {}
    try { pl.others.forEach(function (o) { if (o && typeof o.x === 'number') dot(o.x, o.y, '#5ee0ff', r); }); } catch (e) {}
    try { var S2 = window.roPlazaMobsState && window.roPlazaMobsState(); if (S2 && S2.net) Object.keys(S2.net.peers).forEach(function (k) { var pp = S2.net.peers[k]; dot(pp.x, pp.y, '#5ee0ff', r); }); } catch (e) {}
    // 玩家：朝向箭頭（原版樣式：白底紅邊的箭頭）
    var me = pt(P.x, P.y), fx = P.facingX || 0, fy = (P.facingX || P.facingY) ? (P.facingY || 0) : 1, ang = Math.atan2(-fx, fy), k = dpr * 1.05;
    c.save(); c.translate(me[0], me[1]); c.rotate(ang); c.scale(k, k);
    c.beginPath(); c.moveTo(0, 9); c.lineTo(-6.5, -7); c.lineTo(0, -3); c.lineTo(6.5, -7); c.closePath();
    c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#e02020'; c.stroke(); c.restore();
    var cx = Math.floor(P.x / TA), cy = H - 1 - Math.floor(P.y / TA);
    if (ttl) ttl.textContent = (curName || '') + ' (' + cx + ', ' + cy + ')';
    if (wing) wing.style.top = (box.getBoundingClientRect().bottom + 6) + 'px';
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
      var mk = window.roSouth ? (window.roFieldMap || 'prt_fild08') : 'prontera';
      var key = mk + ':' + pl.walk.w;
      if (pl !== curPl || key !== curKey) { curPl = pl; curKey = key; curName = (window.roSouth && (window.roFieldName || (window.roFieldWarps && window.roFieldWarps.N[mk]))) || (pl.map && pl.map.name) || mk; loadBase(pl, mk); }
      draw(pl);
    } catch (e) { window.__uiErr = e; }
  }, 120);

  // 露天商店側欄：在野外／南門不顯示，回廣場才顯示（找到「露天商店 N」標題後，往上取不含其他介面的最大容器）
  var stallEl = null;
  function findStall() {
    if (stallEl && document.body.contains(stallEl)) return stallEl;
    stallEl = null;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, hit = null;
    while ((n = w.nextNode())) { var tv = n.nodeValue; if (tv.length < 40 && (/^\s*露天商店[\s\d▾▼▲▴⌄∨]*$/.test(tv) || /[^\s]{1,12}的露天商店\s*$/.test(tv))) { hit = n.parentElement; break; } }
    if (!hit) return null;
    var keep = '#lobby-chat,#lobby-actions,#lobby-online,#lobby-place,#lobby-prompt,#rmm,#rwing,#pm-hud,#pm-sk,canvas,.ro-cursor';
    var el = hit;
    while (el.parentElement && el.parentElement !== document.body && !el.parentElement.matches('#lobby-ui,#lobby-labels') && !el.parentElement.querySelector(keep)) el = el.parentElement;
    stallEl = el; return el;
  }
  setInterval(function () {
    try {
      var el = findStall(); if (!el) return;
      var hide = !!window.roSouth;
      if (hide && el.style.display !== 'none') { el.dataset.roStallDisp = el.style.display || ''; el.style.display = 'none'; }
      else if (!hide && el.style.display === 'none' && el.dataset.roStallDisp !== undefined) { el.style.display = el.dataset.roStallDisp; delete el.dataset.roStallDisp; }
    } catch (e) { window.__uiErr = e; }
  }, 400);
})();
