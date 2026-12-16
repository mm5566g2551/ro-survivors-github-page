/* 普隆德拉廣場正下方（南端）的傳送點：走進光圈就自動前往南門；南門城門口前也有一個，走進去回普隆德拉。 */
(function () {
  'use strict';
  if (window.__roSouthWarp) return;
  var WARP = { x: 2048, y: 3800 };   // 往南延伸的道路盡頭（地圖可走格到 y≈4060）
  var YMAX = 3900, XMIN = 1720, XMAX = 2380;
  var R = 72, last = 0, fxAt = 0, armed = false;
  var FIELD_NAMES = {prt_fild08:"南門",prt_fild07:"普隆德拉野外 07",prt_fild05:"普隆德拉野外 05",prt_fild06:"普隆德拉野外 06",prt_fild09:"普隆德拉野外 09",moc_fild01:"魔王之地野外 01",izlude:"伊斯魯得"};
  var FIELD_WARPS = {"prt_fild08": [{"x": 16, "y": 187, "sx": 3, "sy": 17, "to": "prt_fild07", "tx": 380, "ty": 186}, {"x": 16, "y": 239, "sx": 3, "sy": 15, "to": "prt_fild07", "tx": 379, "ty": 239}, {"x": 170, "y": 378, "sx": 3, "sy": 2, "to": "prontera", "tx": 156, "ty": 26}, {"x": 233, "y": 16, "sx": 12, "sy": 1, "to": "moc_fild01", "tx": 238, "ty": 378}, {"x": 371, "y": 212, "sx": 3, "sy": 3, "to": "izlude", "tx": 24, "ty": 98}, {"x": 55, "y": 21, "sx": 4, "sy": 2, "to": "moc_fild01", "tx": 56, "ty": 380}], "prt_fild07": [{"x": 132, "y": 381, "sx": 9, "sy": 3, "to": "prt_fild05", "tx": 142, "ty": 18}, {"x": 206, "y": 12, "sx": 4, "sy": 2, "to": "prt_fild09", "tx": 224, "ty": 377}, {"x": 248, "y": 376, "sx": 8, "sy": 2, "to": "prt_fild05", "tx": 257, "ty": 18}, {"x": 383, "y": 239, "sx": 3, "sy": 20, "to": "prt_fild08", "tx": 20, "ty": 239}, {"x": 385, "y": 186, "sx": 3, "sy": 20, "to": "prt_fild08", "tx": 20, "ty": 186}, {"x": 84, "y": 13, "sx": 4, "sy": 2, "to": "prt_fild09", "tx": 87, "ty": 377}], "prt_fild05": [{"x": 134, "y": 14, "sx": 14, "sy": 3, "to": "prt_fild07", "tx": 129, "ty": 374}, {"x": 255, "y": 14, "sx": 12, "sy": 2, "to": "prt_fild07", "tx": 248, "ty": 369}, {"x": 373, "y": 205, "sx": 3, "sy": 3, "to": "prontera", "tx": 26, "ty": 203}], "prt_fild06": [{"x": 23, "y": 193, "sx": 2, "sy": 3, "to": "prontera", "tx": 285, "ty": 203}], "prt_fild09": [{"x": 224, "y": 380, "sx": 4, "sy": 2, "to": "prt_fild07", "tx": 206, "ty": 15}, {"x": 383, "y": 223, "sx": 2, "sy": 15, "to": "moc_fild01", "tx": 25, "ty": 242}, {"x": 383, "y": 251, "sx": 2, "sy": 15, "to": "moc_fild01", "tx": 25, "ty": 242}, {"x": 87, "y": 380, "sx": 5, "sy": 2, "to": "prt_fild07", "tx": 84, "ty": 16}], "moc_fild01": [{"x": 22, "y": 242, "sx": 2, "sy": 2, "to": "prt_fild09", "tx": 380, "ty": 237}, {"x": 239, "y": 382, "sx": 12, "sy": 1, "to": "prt_fild08", "tx": 233, "ty": 20}, {"x": 56, "y": 384, "sx": 3, "sy": 2, "to": "prt_fild08", "tx": 54, "ty": 24}], "izlude": [{"x": 20, "y": 98, "sx": 3, "sy": 3, "to": "prt_fild08", "tx": 367, "ty": 212}, {"x": 30, "y": 78, "sx": 3, "sy": 3, "to": "prt_fild08", "tx": 367, "ty": 212}]};
  var FIELD_H = {"prt_fild08": 400, "prt_fild07": 400, "prt_fild05": 400, "prt_fild06": 340, "prt_fild09": 400, "moc_fild01": 400, "izlude": 300};
  window.roFieldWarps = { W: FIELD_WARPS, H: FIELD_H, N: FIELD_NAMES };
  // 批次匯入的地圖：assets/field-data.json（由 batch_convert.py 產生）補上傳點/高度/名稱/怪物出沒點
  window.roFieldData = null;
  try {
    fetch('./assets/field-data.json?v=' + Date.now()).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d) return; window.roFieldData = d;
      Object.keys(d.H || {}).forEach(function (m) { if (!(m in FIELD_H)) FIELD_H[m] = d.H[m]; });
      Object.keys(d.N || {}).forEach(function (m) { if (!(m in FIELD_NAMES)) FIELD_NAMES[m] = d.N[m]; });
      Object.keys(d.warps || {}).forEach(function (m) {
        if (!(m in FIELD_WARPS)) { FIELD_WARPS[m] = d.warps[m]; return; }
        // 已有手工傳點的地圖：補上「去向相同且位置相近」以外的官方傳點
        d.warps[m].forEach(function (w) {
          var dup = FIELD_WARPS[m].some(function (o) { return o.to === w.to && Math.abs(o.x - w.x) < 30 && Math.abs(o.y - w.y) < 30; });
          if (!dup) FIELD_WARPS[m].push(w);
        });
      });
    }).catch(function () {});
  } catch (e) {}
  // 普隆德拉廣場的西門→野外05、東門→野外06（官方傳點：22,203→prt_fild05；289,203→prt_fild06）
  var GATES = [{ x: 920, y: 2048, to: 'prt_fild05', tx: 367, ty: 205 }, { x: 3180, y: 2048, to: 'prt_fild06', tx: 27, ty: 193 }];
  var BACK = { x: 5450, y: 860 };    // 南門城門口前的草地，走進去回普隆德拉廣場
  // 光圈特效每次都會連帶播傳送音效；這裡呼叫期間把音效暫時靜音，只留畫面
  function glow(pl, x, y) {
    var K = window.roAllyKit && window.roAllyKit(), snd = K && K.snd, play = snd && snd.play;
    try { if (snd) snd.play = function () {}; pl.warpFx(x, y); }
    finally { if (snd) snd.play = play; }
  }
  function btn(label) {
    var bs = document.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) if ((bs[i].textContent || '').trim() === label) return bs[i];
    return null;
  }
  window.__roSouthWarp = setInterval(function () {
    try {
      var N = window.__roNpc, pl = N && N.plaza;
      if (!pl || !pl.player || !pl.walk) return;
      var now = Date.now();
      if (window.roSouth) {
        var map = window.roFieldMap || 'prt_fild08', TA = 32, H = (pl.walk && pl.walk.h) || 400;
        var list = FIELD_WARPS[map] || [], inside = false;
        if (window.__roWarpMap !== map || window.__roWarpPl !== pl) { window.__roWarpMap = map; window.__roWarpPl = pl; armed = false; window.__roArr = { x: pl.player.x, y: pl.player.y }; }
        for (var wi = 0; wi < list.length; wi++) {
          var w = list[wi], cx = (w.x + 0.5) * TA, cy = (H - w.y - 0.5) * TA;
          var ddx = Math.abs(pl.player.x - cx), ddy = Math.abs(pl.player.y - cy);
          if (ddx < 900 && ddy < 900 && now - fxAt > 1300) { fxAt = now; glow(pl, Math.max(Math.min(pl.player.x, cx + (w.sx + 1) * TA), cx - (w.sx + 1) * TA), Math.max(Math.min(pl.player.y, cy + (w.sy + 1) * TA), cy - (w.sy + 1) * TA)); }
          var hit = ddx <= (w.sx + 1) * TA && ddy <= (w.sy + 1) * TA;
          if (hit) inside = true;
          if (hit && armed && now - last > 1500) {
            last = now; armed = false;
            if (w.to === 'prontera') { window.__roPlazaSpawn = map === 'prt_fild05' ? { x: GATES[0].x + 90, y: GATES[0].y } : map === 'prt_fild06' ? { x: GATES[1].x - 90, y: GATES[1].y } : null; var b2 = btn('返回廣場'); if (b2 && !b2.disabled) b2.click(); }
            else if (window.roGoField) window.roGoField(w.to, { sx: w.tx, sy: (FIELD_H[w.to] || 400) - 1 - w.ty }, FIELD_NAMES[w.to]);
            return;
          }
        }
        if (!inside) armed = true;
        else if (!armed && window.__roArr && Math.hypot(pl.player.x - window.__roArr.x, pl.player.y - window.__roArr.y) > 96) armed = true;
        return;
      }
      if (window.__roPlazaSpawn && pl.walk.w < 200) { var sp = window.__roPlazaSpawn; window.__roPlazaSpawn = null; pl.player.x = sp.x; pl.player.y = sp.y; last = now; }
      if (!pl.__roExt) {
        // 把廣場原本到 y=3072 的邊界，在中間道路往南延伸，讓玩家走得到傳送點
        pl.__roExt = true;
        var orig = pl.inPlaza.bind(pl);
        pl.inPlaza = function (x, y) {
          if (window.roSouth) return orig(x, y);
          var o = orig(x, y);
          if (y > o[1] && x > XMIN - 200 && x < XMAX + 200) return [Math.max(XMIN, Math.min(XMAX, x)), Math.min(y, YMAX)];
          if (y > 1900 && y < 2200 && (x < o[0] || x > o[0])) { if (x < 1024 || x > 3072) return [Math.max(880, Math.min(3216, x)), Math.max(1900, Math.min(2200, y))]; }
          return o;
        };
      }
      for (var gi = 0; gi < GATES.length; gi++) {
        var G = GATES[gi], gd = Math.hypot(pl.player.x - G.x, pl.player.y - G.y);
        if (gd < 900 && now - fxAt > 1300) { fxAt = now; glow(pl, G.x, G.y); }
        if (gd < R && now - last > 6000 && window.roGoField) { last = now; window.roGoField(G.to, { sx: G.tx, sy: (FIELD_H[G.to] || 400) - 1 - G.ty }, FIELD_NAMES[G.to]); return; }
      }
      var dx = pl.player.x - WARP.x, dy = pl.player.y - WARP.y, d = Math.hypot(dx, dy);
      if (d < 900 && now - fxAt > 1300) { fxAt = now; glow(pl, WARP.x, WARP.y); }
      if (d < R && now - last > 6000) {
        var b = btn('前往南門');
        if (b && !b.disabled) { last = now; b.click(); }
      }
    } catch (e) { console.warn('roSouthWarp', e); }
  }, 120);
})();
