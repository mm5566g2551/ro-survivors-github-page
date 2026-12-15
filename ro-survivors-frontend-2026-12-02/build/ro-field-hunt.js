/* 野外自動戰鬥：走進官方野外地圖就直接進入跟關卡一樣的戰鬥（怪物依官方出沒表），走到官方傳點會直接換圖 */
window.roFrameHooks = window.roFrameHooks || [];
window.roAddFrameHook = function (fn) { window.roFrameHooks.push(fn); };
setInterval(function () {
  var f = window.roAllyFrame;
  if (f && !f.__hooks) {
    var w = function (g, dt, mode) { try { f(g, dt, mode); } catch (e) {} for (var i = 0; i < window.roFrameHooks.length; i++) { try { window.roFrameHooks[i](g, dt, mode); } catch (e) { window.__hookErr = e; } } };
    w.__hooks = 1; window.roAllyFrame = w;
  }
}, 300);
(function () {
  var SPAWN = {"prt_fild08": {"poring": 107, "lunatic": 67, "fabre": 77, "pupa": 20}, "prt_fild07": {"rocker": 203, "savage_babe": 67}, "prt_fild05": {"hornet": 199, "thief_bug_egg": 42, "thief_bug": 42}, "prt_fild06": {"fabre": 149, "poring": 32, "lunatic": 32}, "prt_fild09": {"mandragora": 212, "thief_bug": 91}, "moc_fild01": {"condor": 93, "mandragora": 202, "peco_egg": 31}, "izlude": {}}, CAP = {"prt_fild08": 12, "prt_fild06": 14, "prt_fild05": 16, "prt_fild07": 18, "prt_fild09": 22, "moc_fild01": 22};
  var overAt = 0, seen = 0, busy = 0, armed = false, curMap = null, curChar = null, lastWarp = 0, fxAt = 0;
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
      waves: [{ from: 0, to: 99999, pool: p, perSecond: 0.0001, maxAlive: 0 }],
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
    window.roRunStage(c, define(map, cx, cy), { events: 0 });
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
        if (window.roPlazaMobs) return;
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
      try { var tm = document.getElementById('timer'); if (tm) tm.style.visibility = sid.indexOf('field_') === 0 ? 'hidden' : ''; } catch (e) {}
      if (sid.indexOf('field_') !== 0 || !F || !G.player) return;
      if (G.state === 'over') {
        // 死亡或戰鬥結束：先顯示結算，幾秒後自動回普隆德拉廣場
        if (!overAt) { overAt = now; window.roSouth = false; window.roFieldMap = null; window.roFieldCfg = null; window.roFieldName = null; curMap = null; }
        if (now - overAt > 5000) {
          overAt = 0; busy = now;
          var cid = window.roCurChar && window.roCurChar() || curChar;
          try { window.roEndRun(); } catch (e) { console.error(e); }
          setTimeout(function () { window.roToPlaza(cid); }, 300);
        }
        return;
      }
      overAt = 0;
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

  // ---- 官方出沒點：怪物事先站在地圖上，靠近才追，打死後原地重生 ----
  var SP = {"prt_fild08":[["poring",0,0,0,0,20,5],["lunatic",0,0,0,0,20,5],["fabre",0,0,0,0,10,5],["poring",305,233,10,10,2,15],["lunatic",305,233,10,10,2,15],["fabre",305,233,10,10,2,15],["poring",271,249,20,20,5,15],["lunatic",271,249,20,20,5,15],["fabre",271,249,20,20,5,15],["poring",94,335,50,50,20,10],["poring",166,334,50,50,20,10],["poring",253,337,50,50,20,10],["lunatic",228,230,30,30,10,10],["lunatic",246,263,50,50,10,10],["lunatic",190,237,50,50,10,10],["lunatic",100,256,50,50,10,10],["fabre",70,164,70,70,20,10],["fabre",144,147,70,70,20,10],["fabre",263,79,90,90,20,10],["pupa",336,113,40,40,20,10],["poring",330,269,40,40,20,10]],"prt_fild07":[["rocker",0,0,0,0,203,5],["savage_babe",0,0,0,0,67,5],["spore",225,110,5,5,3,360]],"prt_fild05":[["hornet",0,0,0,0,199,5],["thief_bug_egg",0,0,0,0,42,5],["thief_bug",0,0,0,0,42,5]],"prt_fild06":[["fabre",0,0,0,0,149,5],["poring",0,0,0,0,32,5],["lunatic",0,0,0,0,32,5]],"prt_fild09":[["mandragora",0,0,0,0,212,5],["thief_bug",0,0,0,0,91,5]],"moc_fild01":[["condor",0,0,0,0,93,5],["mandragora",0,0,0,0,202,5],["peco_egg",0,0,0,0,31,5]]};
  var HH = { prt_fild06: 340 };
  window.roFieldSP = SP; window.roFieldHH = HH;
  var AGGRO = 330, ACTIVE = 1700, DESPAWN = 2300;
  function rnd(seed) { var t = seed + 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function mkSlots(g, map) {
    var list = SP[map] || [], H = HH[map] || 400, W = g.walk && g.walk.w || 400, slots = [], n = 0;
    list.forEach(function (r) {
      for (var i = 0; i < r[5]; i++) slots.push({ key: r[0], x: r[1], y: r[2], xs: r[3], ys: r[4], rs: Math.max(4, Math.min(25, r[6])), seed: ++n * 7919, home: null, e: null, at: 0, tries: 0, H: H, W: W });
    });
    return slots;
  }
  function home(g, s) {
    for (var k = 0; k < 8; k++) {
      var cx, cy;
      if (s.xs || s.ys) { cx = s.x + Math.round((rnd(s.seed + k * 13) * 2 - 1) * s.xs); cy = s.y + Math.round((rnd(s.seed + k * 29 + 1) * 2 - 1) * s.ys); }
      else { cx = Math.floor(rnd(s.seed + k * 13) * s.W); cy = Math.floor(rnd(s.seed + k * 29 + 1) * s.H); }
      var px = (cx + 0.5) * 32, py = (s.H - cy - 0.5) * 32;
      try { if (g.spawnable(px, py)) return { x: px, y: py }; } catch (e) {}
    }
    return null;
  }
  function spHook(g, dt, mode) {
    var sid = g && g.stageId || '';
    if (sid.indexOf('field_') !== 0 || !g.player || mode !== 'playing') return;
    var st = g.__sp; if (!st) st = g.__sp = { slots: mkSlots(g, sid.slice(6)), t: 0 };
    st.t -= dt;
    var P = g.player, now = g.time;
    // 每一幀：遠處的怪維持待機（不追、不打）；被打到或你靠近就醒來
    var en = g.enemies || [];
    for (var i = 0; i < en.length; i++) {
      var e = en[i];
      if (!e || e.dead || !e.__slot) continue;
      if (!e.__awake && (e.hp < e.maxHp || Math.hypot(e.x - P.x, e.y - P.y) < AGGRO)) e.__awake = true;
      if (!e.__awake) { e.speedMult = 0; e.kx = 0; e.ky = 0; } else if (e.speedMult === 0) e.speedMult = 1;
    }
    if (st.t > 0) return;
    st.t = 0.4;
    var spawned = 0;
    for (var j = 0; j < st.slots.length; j++) {
      var s = st.slots[j];
      if (s.e) {
        if (s.e.dead || s.e.removed) { s.e = null; s.at = now + s.rs; continue; }
        if (!s.e.__awake && Math.hypot(s.e.x - P.x, s.e.y - P.y) > DESPAWN) { try { g.vanishEnemy(s.e); } catch (er) {} s.e = null; s.at = now; }
        continue;
      }
      if (now < s.at || spawned >= 6) continue;
      if (!s.home) { if (s.tries > 6) continue; s.tries++; s.home = home(g, s); if (!s.home) continue; }
      if (Math.hypot(s.home.x - P.x, s.home.y - P.y) > ACTIVE) continue;
      var m = null;
      try { m = g.spawnEnemy(s.key, g.mobHp, false, { x: s.home.x, y: s.home.y }); } catch (er) { window.__spErr = er; }
      if (m) { m.__slot = true; m.__awake = false; s.e = m; spawned++; } else { s.at = now + 3; }
    }
  }
  setInterval(function () {
    try { if (window.roAddFrameHook && !window.__spReg) { window.__spReg = 1; window.roAddFrameHook(spHook); } } catch (e) {}
  }, 500);
})();
