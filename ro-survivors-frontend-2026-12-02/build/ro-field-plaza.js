/* 野外怪物（廣場版）：怪物直接站在官方野外地圖上，不經過關卡引擎。
 * 走近會追你、會打你；你停下來會自動攻擊範圍內最近的怪；打死賺經驗，原地重生。 */
(function () {
  'use strict';
  window.roPlazaMobs = true;
  var AGGRO = 260, ACTIVE = 1500, LEASH = 900, TA = 32;
  var S = null; // 目前廣場實例的狀態
  var lastT = 0, hpFlushAt = 0;

  function rnd(seed) { var t = seed + 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }

  // ---- CSS ----
  (function () {
    var st = document.createElement('style');
    st.textContent = '.pm-bar{position:absolute;left:0;top:0;width:44px;height:5px;background:rgba(0,0,0,.65);border:1px solid #000;border-radius:2px;pointer-events:none;z-index:3}' +
      '.pm-bar i{display:block;height:100%;background:#e84a4a}' +
      '.pm-dmg{position:absolute;left:0;top:0;pointer-events:none;font:bold 15px sans-serif;color:#fff;text-shadow:0 0 3px #000,0 0 3px #000;z-index:4;white-space:nowrap}' +
      '.pm-dmg.me{color:#ff6a6a}.pm-dmg.exp{color:#9dff9d;font-size:13px}.pm-dmg.crit{color:#ffd24a;font-size:19px}' +
      '#pm-hud{position:fixed;left:8px;top:64px;z-index:30;pointer-events:none;font:12px sans-serif;color:#fff;text-shadow:0 0 3px #000;min-width:120px}' +
      '#pm-hud .b{height:8px;background:rgba(0,0,0,.6);border:1px solid #000;border-radius:3px;margin-top:2px}#pm-hud .b i{display:block;height:100%;background:#4ade80}' +
      '#pm-hud .x i{background:#60a5fa}#pm-dead{position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);z-index:40;font:bold 22px sans-serif;color:#fff;text-shadow:0 0 6px #000;pointer-events:none}';
    document.head.appendChild(st);
  })();

  function getChar(pl) {
    try {
      var name = pl.nameLabel && pl.nameLabel.textContent, job = pl.classDef && pl.classDef.id;
      var raw = JSON.parse(localStorage.getItem('ro-survivors.characters.v1') || 'null');
      var list = Array.isArray(raw) ? raw : (raw && raw.characters) || [];
      var best = null;
      for (var i = 0; i < list.length; i++) {
        var c = list[i]; if (!c) continue;
        if (c.name === name && (!best || c.job === job)) best = c;
      }
      if (best && window.roCharById) return window.roCharById(best.id) || null;
    } catch (e) {}
    try { return window.roCharById && window.roCharById(window.roCurChar && window.roCurChar()); } catch (e) { return null; }
  }

  function statOf(c, k) { return (c && c.stats && c.stats[k]) || 1; }

  function setup(pl, map) {
    var L = window.roLib, SP = window.roFieldSP && window.roFieldSP[map];
    if (!L || !SP || !SP.length) return null;
    var H = (window.roFieldHH && window.roFieldHH[map]) || 400, W = pl.walk.w;
    var slots = [], n = 0, keys = {};
    SP.forEach(function (r) {
      keys[r[0]] = 1;
      for (var i = 0; i < r[5]; i++) slots.push({ key: r[0], x: r[1], y: r[2], xs: r[3], ys: r[4], rs: Math.max(4, Math.min(25, r[6])), seed: ++n * 7919, home: null, m: null, at: 0, tries: 0 });
    });
    var ks = Object.keys(keys).filter(function (k) { return window.roMobTbl[k] && L.lib.manifest.sprites[k]; });
    try { L.lib.loadSheets(ks); } catch (e) { window.__pmErr = e; }
    var c = getChar(pl);
    var hud = document.createElement('div'); hud.id = 'pm-hud';
    hud.innerHTML = '<div class="n"></div><div class="b"><i></i></div><div class="b x"><i></i></div>';
    document.body.appendChild(hud);
    var maxHp = calcMaxHp(pl, c);
    return { pl: pl, map: map, H: H, W: W, slots: slots, mobs: [], c: c, hud: hud, hp: maxHp, maxHp: maxHp, atkAt: 0, hurtAt: 0, deadAt: 0, pend: { b: 0, j: 0, k: 0 }, kills: 0, t: 0, regen: 0 };
  }

  function calcMaxHp(pl, c) {
    var lv = (c && c.level) || 1, base = (pl.classDef && pl.classDef.hp) || 100;
    return Math.round(base * (1 + (lv - 1) * 0.08) + statOf(c, 'vit') * 6);
  }

  function teardown() {
    if (!S) return;
    flush(true);
    S.mobs.forEach(function (m) { killView(m); });
    S.mobs = [];
    try { S.hud.remove(); } catch (e) {}
    var d = document.getElementById('pm-dead'); if (d) d.remove();
    S = null;
  }

  function killView(m) {
    try { if (m.bar) m.bar.remove(); } catch (e) {}
    try { if (m.e && m.e.view) { m.e.view.removeFromParent(); m.e.view.destroy({ children: true }); } } catch (e) {}
  }

  function home(s, slot) {
    var pl = S.pl;
    for (var k = 0; k < 8; k++) {
      var cx, cy;
      if (slot.xs || slot.ys) { cx = slot.x + Math.round((rnd(slot.seed + k * 13) * 2 - 1) * slot.xs); cy = slot.y + Math.round((rnd(slot.seed + k * 29 + 1) * 2 - 1) * slot.ys); }
      else { cx = Math.floor(rnd(slot.seed + k * 13) * s.W); cy = Math.floor(rnd(slot.seed + k * 29 + 1) * s.H); }
      var px = (cx + 0.5) * TA, py = (s.H - cy - 0.5) * TA;
      try {
        var r = pl.walk.nearestWalkable(px, py);
        if (r && Math.hypot(r[0] - px, r[1] - py) < 24) return { x: r[0], y: r[1] };
      } catch (e) {}
    }
    return null;
  }

  function spawn(slot) {
    var L = window.roLib, def = window.roMobTbl[slot.key];
    if (!def || !L.lib.sheetInfo(slot.key)) return null;
    var e;
    try { e = new L.Enemy(def, slot.home.x, slot.home.y, 1, false); } catch (er) { window.__pmErr = er; return null; }
    try { e.setState('move'); } catch (er) {}
    S.pl.entityLayer.addChild(e.view);
    var bar = document.createElement('div'); bar.className = 'pm-bar'; bar.innerHTML = '<i style="width:100%"></i>'; bar.style.display = 'none';
    document.getElementById('lobby-labels').appendChild(bar);
    var m = { e: e, def: def, slot: slot, bar: bar, st: 'idle', cd: 0, atkT: 0, hitDone: true, deadT: 0, hx: slot.home.x, hy: slot.home.y, dmgAt: 0 };
    S.mobs.push(m);
    return m;
  }

  function floatText(x, y, txt, cls) {
    var pl = S.pl, el = document.createElement('div');
    el.className = 'pm-dmg ' + (cls || ''); el.textContent = txt;
    document.getElementById('lobby-labels').appendChild(el);
    var t0 = performance.now(), lift = 50 + Math.random() * 10;
    (function step() {
      var k = (performance.now() - t0) / 800;
      if (k >= 1 || !S || S.pl !== pl) { el.remove(); return; }
      try { pl.placeAbove(el, x, y, lift + k * 36); } catch (e) {}
      el.style.opacity = 1 - k * k;
      requestAnimationFrame(step);
    })();
  }

  function flush(force) {
    if (!S || !S.c || !window.roAddExp) return;
    var p = S.pend;
    if (!p.b && !p.j) return;
    if (!force && performance.now() - hpFlushAt < 6000) return;
    hpFlushAt = performance.now();
    try {
      var r = window.roAddExp(S.c, p.b, p.j);
      p.b = 0; p.j = 0;
      if (r.levels > 0) {
        floatText(S.pl.player.x, S.pl.player.y, 'LEVEL UP! Lv.' + r.level, 'crit');
        S.maxHp = calcMaxHp(S.pl, S.c); S.hp = S.maxHp;
      } else if (r.jobLevels > 0) floatText(S.pl.player.x, S.pl.player.y, 'JOB LEVEL UP!', 'crit');
    } catch (e) { window.__pmErr = e; }
  }

  function playerMoving(pl) {
    if (pl.movePath && pl.movePath.length) return true;
    if (pl.touchMove && (pl.touchMove.x || pl.touchMove.y)) return true;
    var k = pl.keys; if (k && k.size) { var a = ['a', 'd', 'w', 's', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown']; for (var i = 0; i < a.length; i++) if (k.has(a[i])) return true; }
    return false;
  }

  function dist(a, b, c, d) { return Math.hypot(a - c, b - d); }

  function dmgMob(m, dmg, crit) {
    var e = m.e;
    e.hp = Math.max(0, e.hp - dmg);
    m.dmgAt = performance.now();
    floatText(e.x, e.y, String(dmg), crit ? 'crit' : '');
    if (m.st === 'idle') m.st = 'chase';
    try { e.setState('flinch'); m.flinchT = 0.25; } catch (er) {}
    if (e.hp <= 0) mobDie(m);
  }

  function mobDie(m) {
    m.st = 'dead'; m.deadT = 0;
    try { m.e.setState('dead'); } catch (er) {}
    var def = m.def, c = S.c;
    var lv = (c && c.level) || 1;
    var b = Math.max(1, def.exp * 3), j = Math.max(1, def.exp * 2);
    S.pend.b += b; S.pend.j += j; S.pend.k++; S.kills++;
    floatText(m.e.x, m.e.y, '+' + b + ' EXP', 'exp');
    m.slot.m = null; m.slot.at = S.t + m.slot.rs;
    if (m.bar) m.bar.style.display = 'none';
  }

  function hurtPlayer(m) {
    var d = Math.max(1, Math.round(m.def.damage * (0.85 + Math.random() * 0.3)));
    S.hp -= d; S.hurtAt = S.t;
    floatText(S.pl.player.x, S.pl.player.y, String(d), 'me');
    if (S.hp <= 0) playerDie();
  }

  function playerDie() {
    S.hp = 0; S.deadAt = S.t;
    try { S.pl.player.die(); } catch (e) {}
    flush(true);
    var d = document.createElement('div'); d.id = 'pm-dead'; d.textContent = '你倒下了… 正在回到普隆德拉'; document.body.appendChild(d);
    var cid = S.c && S.c.id;
    setTimeout(function () {
      window.roSouth = false; window.roFieldMap = null; window.roFieldCfg = null; window.roFieldName = null;
      try { var dd = document.getElementById('pm-dead'); if (dd) dd.remove(); } catch (e) {}
      try { window.roToPlaza(cid); } catch (e) { console.error(e); }
    }, 2600);
  }

  function frame() {
    requestAnimationFrame(frame);
    var now = performance.now(), dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
    var N = window.__roNpc, pl = N && N.plaza;
    var map = window.roFieldMap || 'prt_fild08';
    var ok = !!(window.roSouth && pl && pl.player && pl.walk && pl.walk.w > 200 && !(window.roGame && window.roGame()) && window.roFieldSP && window.roFieldSP[map] && window.roFieldSP[map].length);
    if (!ok || (S && (S.pl !== pl || S.map !== map))) { if (S) teardown(); if (!ok) return; }
    if (!S) { S = setup(pl, map); if (!S) return; }
    try { step(dt); } catch (e) { window.__pmErr = e; }
  }

  function step(dt) {
    var s = S, pl = s.pl, P = pl.player, L = window.roLib;
    if (!s.c) s.c = getChar(pl);
    s.t += dt;
    var c = s.c, lv = (c && c.level) || 1;
    var dead = s.hp <= 0;

    // --- 玩家 HUD ---
    var n = s.hud.firstChild; n.textContent = (pl.nameLabel ? pl.nameLabel.textContent : '') + '  Lv.' + lv + '  HP ' + Math.max(0, Math.ceil(s.hp)) + '/' + s.maxHp;
    s.hud.children[1].firstChild.style.width = Math.max(0, s.hp / s.maxHp * 100) + '%';
    s.hud.children[2].style.display = 'none';

    // --- 回血（脫戰 5 秒後） ---
    if (!dead && s.t - s.hurtAt > 5 && s.hp < s.maxHp) s.hp = Math.min(s.maxHp, s.hp + s.maxHp * 0.02 * dt);

    // --- 重生/生成 ---
    var spawned = 0;
    for (var i = 0; i < s.slots.length; i++) {
      var sl = s.slots[i];
      if (sl.m) {
        if (!sl.m.e.removed && sl.m.st !== 'dead' && sl.m.st === 'idle' && dist(sl.m.e.x, sl.m.e.y, P.x, P.y) > ACTIVE * 1.5) { killView(sl.m); s.mobs.splice(s.mobs.indexOf(sl.m), 1); sl.m = null; sl.at = s.t; }
        continue;
      }
      if (s.t < sl.at || spawned >= 4) continue;
      if (!sl.home) { if (sl.tries > 6) continue; sl.tries++; sl.home = home(s, sl); if (!sl.home) continue; }
      if (dist(sl.home.x, sl.home.y, P.x, P.y) > ACTIVE) continue;
      if (!L.lib.sheetInfo(sl.key)) continue;
      var m = spawn(sl);
      if (m) { sl.m = m; spawned++; } else sl.at = s.t + 3;
    }

    // --- 怪物 AI ---
    var alive = [];
    for (var j = s.mobs.length - 1; j >= 0; j--) {
      var mo = s.mobs[j], e = mo.e, def = mo.def;
      if (mo.st === 'dead') {
        mo.deadT += dt;
        try { e.sprite.update(dt * 1000); } catch (er) {}
        if (mo.deadT > 1.0) { killView(mo); s.mobs.splice(j, 1); }
        continue;
      }
      var d = dist(e.x, e.y, P.x, P.y);
      if (mo.st === 'idle' && !dead && d < AGGRO) mo.st = 'chase';
      var reach = def.ranged ? 240 : (def.radius || 14) + 34;
      if (mo.flinchT > 0) { mo.flinchT -= dt; if (mo.flinchT <= 0) { try { e.setState('move'); } catch (er) {} } try { e.sprite.update(dt * 1000); } catch (er) {} }
      else if (mo.st === 'chase') {
        if (dead || d > LEASH) { mo.st = 'return'; try { e.setState('move'); } catch (er) {} }
        else if (d <= reach) {
          if (mo.cd > 0) mo.cd -= dt;
          e.face(P.x - e.x, P.y - e.y);
          if (mo.cd <= 0 && mo.atkT <= 0) { mo.atkT = 0.7; mo.hitDone = false; mo.cd = 1.5; try { e.setState('attack'); } catch (er) {} }
        } else {
          if (mo.atkT <= 0) {
            var sp = (def.speed || 70) * (e.speedMult === undefined ? 1 : e.speedMult) * 1.0;
            var nx = e.x + (P.x - e.x) / d * sp * dt, ny = e.y + (P.y - e.y) / d * sp * dt;
            var r = pl.walk.resolve(e.x, e.y, nx, ny); e.x = r[0]; e.y = r[1];
            e.face(P.x - e.x, P.y - e.y);
          }
          if (mo.cd > 0) mo.cd -= dt;
        }
        if (mo.atkT > 0) {
          mo.atkT -= dt;
          if (!mo.hitDone && mo.atkT <= 0.35) { mo.hitDone = true; if (!dead && dist(e.x, e.y, P.x, P.y) <= reach * 1.5) hurtPlayer(mo); }
          if (mo.atkT <= 0) { try { e.setState('move'); } catch (er) {} }
        }
        try { e.sprite.update(dt * 1000); } catch (er) {}
      } else if (mo.st === 'return') {
        var hd = dist(e.x, e.y, mo.hx, mo.hy);
        if (hd < 8) { mo.st = 'idle'; e.hp = e.maxHp; }
        else {
          var sp2 = (def.speed || 70) * 1.6, r2 = pl.walk.resolve(e.x, e.y, e.x + (mo.hx - e.x) / hd * sp2 * dt, e.y + (mo.hy - e.y) / hd * sp2 * dt); e.x = r2[0]; e.y = r2[1];
          e.face(mo.hx - e.x, mo.hy - e.y); try { e.sprite.update(dt * 1000); } catch (er) {}
        }
        if (!dead && d < AGGRO * 0.7) mo.st = 'chase';
      }
      try { e.view.position.set(e.x, e.y); e.view.zIndex = e.y; } catch (er) {}
      // 血條（只在受傷或很近時顯示）
      var show = e.hp < e.maxHp || d < 420;
      if (show && mo.st !== 'idle' || e.hp < e.maxHp) {
        mo.bar.style.display = '';
        mo.bar.firstChild.style.width = Math.max(0, e.hp / e.maxHp * 100) + '%';
        try { pl.placeAbove(mo.bar, e.x, e.y, 46); } catch (er) {}
      } else mo.bar.style.display = 'none';
    }

    // --- 玩家自動攻擊 ---
    if (!dead && P && !playerMoving(pl)) {
      var melee = !pl.classDef || pl.classDef.scaling === 'melee' || !pl.classDef.scaling;
      var range = melee ? 85 : 300;
      var agi = statOf(c, 'agi'), cdT = Math.max(0.45, 0.95 - agi * 0.004);
      if (s.t >= s.atkAt) {
        var best = null, bd = 1e9;
        for (var q = 0; q < s.mobs.length; q++) { var mm = s.mobs[q]; if (mm.st === 'dead') continue; var dd = dist(mm.e.x, mm.e.y, P.x, P.y) - (mm.def.radius || 14); if (dd < range && dd < bd) { bd = dd; best = mm; } }
        if (best) {
          s.atkAt = s.t + cdT;
          P.facingX = best.e.x - P.x; P.facingY = best.e.y - P.y;
          try { if (!melee && pl.classDef.castAction) P.cast(); else P.attack(); } catch (er) {}
          var main = melee ? statOf(c, 'str') : Math.max(statOf(c, 'int'), statOf(c, 'dex'));
          var base = 5 + lv * 1.7 + main * 1.3, crit = Math.random() < 0.08;
          var dmg = Math.max(1, Math.round(base * (0.85 + Math.random() * 0.3) * (crit ? 1.7 : 1)));
          setTimeout(function (t, d2, cr) { if (S && t.st !== 'dead' && !t.e.removed) dmgMob(t, d2, cr); }, 220, best, dmg, crit);
        }
      }
    }
    flush(false);
  }

  requestAnimationFrame(function (t) { lastT = performance.now(); frame(); });
  window.roPlazaMobsState = function () { return S; };
})();
