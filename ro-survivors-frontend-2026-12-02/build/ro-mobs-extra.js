/* 追加怪物定義（官方出沒表用到、但原遊戲沒有的怪）。圖在 assets/sprites，數值在 assets/mobdefs-extra.json */
(function () {
  'use strict';
  fetch('assets/mobdefs-extra.json?v=R316').then(function (r) { return r.json(); }).then(function (defs) {
    var t0 = Date.now();
    (function merge() {
      var T = window.roMobTbl;
      if (!T) { if (Date.now() - t0 < 60000) return setTimeout(merge, 300); return; }
      Object.keys(defs).forEach(function (k) { if (!T[k]) T[k] = defs[k]; });
      window.roMobExtraLoaded = Object.keys(defs).length;
    })();
  }).catch(function () {});
})();
