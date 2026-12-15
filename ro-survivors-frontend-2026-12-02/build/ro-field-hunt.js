/* 野外自動戰鬥：走進官方野外地圖就直接進入跟關卡一樣的戰鬥（怪物依官方出沒表），走到官方傳點會直接換圖 */
(function () {
  var SPAWN = {"prt_fild08": {"poring": 107, "lunatic": 67, "fabre": 77, "pupa": 20}, "prt_fild07": {"rocker": 203, "savage_babe": 67}, "prt_fild05": {"hornet": 199, "thief_bug_egg": 42, "thief_bug": 42}, "prt_fild06": {"fabre": 149, "poring": 32, "lunatic": 32}, "prt_fild09": {"mandragora": 212, "thief_bug": 91}, "moc_fild01": {"condor": 93, "mandragora": 202, "peco_egg": 31}, "izlude": {}}, CAP = {"prt_fild08": 12, "prt_fild06": 14, "prt_fild05": 16, "prt_fild07": 18, "prt_fild09": 22, "moc_fild01": 22};
  var seen = 0, busy = 0, armed = false, curMap = null, curChar = null, lastWarp = 0, fxAt = 0;
  function pool(map) {
    var o = SPAWN[map], ks = Object.keys(o || {}), tot = 0, out = [], i, n;
    for (i = 0; i < ks.length; i++) tot += o[ks[i]];
    for (i = 0; i < ks.length; i++) { n = Math.max(1, Math.round(10 * o[ks[i]] / tot)); while (n-- > 0) out.push(ks[i]); }
    return out;
  }
  function define(map, cx, cy) {
    var T = window.roStageTbl, base = T.prontera, p = pool(map), id = 'field_' + map;
    T[id] = Object.assign({}, base, {
      map: map, start: [cx, cy],
      waves: [{ from: 0, to: 600, pool: p, perSecond: 1.2, maxAlive: 40 }, { from: 600, to: 99999, pool: p, perSecond: 2, maxAlive: 70 }],
      bosses: [{ t: 99990, id: 'eclipse' }], runLength: 99999, jobCap: CAP[map] || 12, jobExp: base.jobExp
    });
    return id;
  }
  function enter(map, cx, cy) {
    if (!window.roRunStage || !window.roStageTbl) return;
    var cid = window.roCurChar && window.roCurChar() || curChar;
    if (cid) curChar = cid;
    var G = window.roGame && window.roGame();
    if (G) { try { window.roEndRun(); } catch (e) { console.error(e); } }
    var c = window.roCharById(curChar);
    if (!c) return;
    window.roSouth = true; window.roFieldMap = map === 'prt_fild08' ? null : map;
    window.roFieldCfg = null; window.roFieldName = (window.roFieldWarps && window.roFieldWarps.N[map]) || null;
    busy = Date.now(); armed = false; curMap = map;
    window.roRunStage(c, define(map, cx, cy));
  }
  function leave(dest, tx, ty) {
    var F = window.roFieldWarps, H = (F.H[dest] || 400);
    if (dest === 'prontera') {
      try { window.roEndRun(); } catch (e) { console.error(e); }
      window.roSouth = false; window.roFieldMap = null; window.roFieldCfg = null; window.roFieldName = null; curMap = null;
      busy = Date.now();
      setTimeout(function () { window.roToPlaza(curChar); }, 300);
      return;
    }
    if (SPAWN[dest]) { enter(dest, tx, H - 1 - ty); return; }
    try { window.roEndRun(); } catch (e) { console.error(e); }
    curMap = null; busy = Date.now();
    setTimeout(function () { window.roGoField(dest, { sx: tx, sy: H - 1 - ty }, F.N[dest]); }, 300);
  }
  setInterval(function () {
    try {
      var G = window.roGame && window.roGame(), now = Date.now();
      var F = window.roFieldWarps;
      if (!G) {
        // 在廣場模式的野外圖（例如南門）→ 自動進入戰鬥
        var N = window.__roNpc, pl = N && N.plaza, map = window.roFieldMap || 'prt_fild08';
        if (!(window.roSouth && pl && pl.player && pl.walk && pl.walk.w > 200)) seen = 0;
        else if (!seen) seen = now;
        if (seen && now - seen > 4000 && SPAWN[map] && now - busy > 6000) {
          seen = 0;
          enter(map, Math.floor(pl.player.x / 32), Math.floor(pl.player.y / 32));
        }
        return;
      }
      var sid = G.stageId || '';
      if (sid.indexOf('field_') !== 0 || !F || !G.player) return;
      var m = sid.slice(6), list = F.W[m] || [], H = F.H[m] || 400, TA = 32, inside = false;
      for (var i = 0; i < list.length; i++) {
        var w = list[i], cx = (w.x + 0.5) * TA, cy = (H - w.y - 0.5) * TA;
        var dx = Math.abs(G.player.x - cx), dy = Math.abs(G.player.y - cy);
        var hit = dx <= (w.sx + 0.5) * TA && dy <= (w.sy + 0.5) * TA;
        if (hit) inside = true;
        if (hit && armed && now - lastWarp > 2000) { lastWarp = now; armed = false; leave(w.to, w.tx, w.ty); return; }
      }
      if (!inside && now - busy > 1500) armed = true;
    } catch (e) { console.error(e); }
  }, 400);
})();
