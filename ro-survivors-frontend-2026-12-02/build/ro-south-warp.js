/* 普隆德拉廣場正下方（南端）的傳送點：走進光圈就自動前往南門，等同按「前往南門」。 */
(function () {
  'use strict';
  if (window.__roSouthWarp) return;
  var WARP = { x: 2048, y: 3030 };   // 廣場可走範圍的正下方邊緣（可走範圍到 y=3072）
  var R = 72, last = 0, fxAt = 0;
  function btn() {
    var bs = document.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) if ((bs[i].textContent || '').trim() === '前往南門') return bs[i];
    return null;
  }
  window.__roSouthWarp = setInterval(function () {
    try {
      var N = window.__roNpc, pl = N && N.plaza;
      if (!pl || window.roSouth || !pl.player || !pl.walk) return;
      var dx = pl.player.x - WARP.x, dy = pl.player.y - WARP.y, d = Math.hypot(dx, dy), now = Date.now();
      if (d < 900 && now - fxAt > 1300) { fxAt = now; pl.warpFx(WARP.x, WARP.y); }
      if (d < R && now - last > 6000) {
        var b = btn();
        if (b && !b.disabled) { last = now; b.click(); }
      }
    } catch (e) { console.warn('roSouthWarp', e); }
  }, 120);
})();
