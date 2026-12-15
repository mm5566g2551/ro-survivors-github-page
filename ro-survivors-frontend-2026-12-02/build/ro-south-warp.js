/* 普隆德拉廣場正下方（南端）的傳送點：走進光圈就自動前往南門；南門城門口前也有一個，走進去回普隆德拉。 */
(function () {
  'use strict';
  if (window.__roSouthWarp) return;
  var WARP = { x: 2048, y: 3800 };   // 往南延伸的道路盡頭（地圖可走格到 y≈4060）
  var YMAX = 3900, XMIN = 1720, XMAX = 2380;
  var R = 72, last = 0, fxAt = 0;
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
        var bd = Math.hypot(pl.player.x - BACK.x, pl.player.y - BACK.y);
        if (bd < 900 && now - fxAt > 1300) { fxAt = now; glow(pl, BACK.x, BACK.y); }
        if (bd < 56 && now - last > 6000) { var b2 = btn('返回廣場'); if (b2 && !b2.disabled) { last = now; b2.click(); } }
        return;
      }
      if (!pl.__roExt) {
        // 把廣場原本到 y=3072 的邊界，在中間道路往南延伸，讓玩家走得到傳送點
        pl.__roExt = true;
        var orig = pl.inPlaza.bind(pl);
        pl.inPlaza = function (x, y) {
          if (window.roSouth) return orig(x, y);
          var o = orig(x, y);
          if (y > o[1] && x > XMIN - 200 && x < XMAX + 200) return [Math.max(XMIN, Math.min(XMAX, x)), Math.min(y, YMAX)];
          return o;
        };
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
