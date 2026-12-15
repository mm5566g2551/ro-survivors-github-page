/* 野外狩獵：在目前所在的官方野外地圖上，開一場跟關卡一模一樣的戰鬥（怪物依官方出沒表） */
(function () {
  var SPAWN = {"prt_fild08": {"poring": 107, "lunatic": 67, "fabre": 77, "pupa": 20}, "prt_fild07": {"rocker": 203, "savage_babe": 67}, "prt_fild05": {"hornet": 199, "thief_bug_egg": 42, "thief_bug": 42}, "prt_fild06": {"fabre": 149, "poring": 32, "lunatic": 32}, "prt_fild09": {"mandragora": 212, "thief_bug": 91}, "moc_fild01": {"condor": 93, "mandragora": 202, "peco_egg": 31}, "izlude": {}}, CAP = {"prt_fild08": 12, "prt_fild06": 14, "prt_fild05": 16, "prt_fild07": 18, "prt_fild09": 22, "moc_fild01": 22};
  function pool(map) {
    var o = SPAWN[map], ks = Object.keys(o || {}), tot = 0, out = [], i, n;
    for (i = 0; i < ks.length; i++) tot += o[ks[i]];
    for (i = 0; i < ks.length; i++) { n = Math.max(1, Math.round(10 * o[ks[i]] / tot)); while (n-- > 0) out.push(ks[i]); }
    return out;
  }
  function btn(label) {
    var bs = document.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) if ((bs[i].textContent || '').trim() === label) return bs[i];
    return null;
  }
  function start() {
    var N = window.__roNpc, pl = N && N.plaza, T = window.roStageTbl;
    if (!pl || !pl.player || !T || !window.roStartStage) return;
    var map = window.roFieldMap || 'prt_fild08', p = pool(map);
    if (!p.length) return;
    var id = 'field_' + map, base = T.prontera;
    T[id] = Object.assign({}, base, {
      map: map, start: [Math.floor(pl.player.x / 32), Math.floor(pl.player.y / 32)],
      waves: [{ from: 0, to: 600, pool: p, perSecond: 1.2, maxAlive: 40 }, { from: 600, to: 99999, pool: p, perSecond: 2, maxAlive: 70 }],
      bosses: [{ t: 99990, id: 'eclipse' }], runLength: 99999, jobCap: CAP[map] || 12, jobExp: base.jobExp
    });
    var c = window.roCharById && window.roCharById(window.roCurChar());
    if (c) window.roStartStage(c, id);
  }
  setInterval(function () {
    try {
      var ex = document.getElementById('ro-hunt-btn');
      var map = window.roFieldMap || 'prt_fild08';
      if (!window.roSouth || !SPAWN[map]) { if (ex) ex.remove(); return; }
      if (ex) return;
      var back = btn('返回廣場');
      if (!back) return;
      var b = document.createElement('button');
      b.id = 'ro-hunt-btn'; b.className = back.className; b.textContent = '狩獵';
      b.onclick = function () { b.disabled = true; setTimeout(function () { b.disabled = false; }, 3000); start(); };
      back.parentNode.insertBefore(b, back);
    } catch (e) {}
  }, 1000);
})();
