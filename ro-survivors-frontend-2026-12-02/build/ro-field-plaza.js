/* 野外怪物（廣場版）：怪物直接站在官方野外地圖上，不經過關卡引擎。
 * 走近會追你、會打你；你停下來會自動攻擊範圍內最近的怪；打死賺經驗，原地重生。 */
(function () {
  'use strict';
  window.roPlazaMobs = true;
  var AGGRO = 260, ACTIVE = 2200, LEASH = 900, TA = 32, DESPAWN = 3400;
  // 野外擊殺掉「該怪物的卡片」：官方掉率 0.01%（1/10000）。要調整就改這個數字。MVP 卡不掉（避免被拿來刷點數）。
  var CARD_RATE = 0.0001;
  var MOBCARD = null;
  try { fetch('assets/mobcard.json?v=R320').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { MOBCARD = d; }).catch(function () {}); } catch (e) {}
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


  // ---- 同圖連線：每張圖一個頻道；id 最小的玩家當「主機」負責模擬怪物，其他人收快照並回報攻擊 ----
  function openNet(map) {
    var net = { me: null, peers: {}, h: {}, ch: null, bc: null, closed: false };
    net.on = function (ev, fn) { net.h[ev] = fn; };
    net.send = function () {};
    function dispatch(ev, p) { if (net.closed || !p) return; var f = net.h[ev]; if (f) { try { f(p); } catch (e) { window.__pmErr = e; } } }
    net.close = function () {
      net.closed = true;
      try { if (net.bc) net.bc.close(); } catch (e) {}
      try { if (net.ch && net.db) net.db.removeChannel(net.ch); } catch (e) {}
    };
    if (window.roPmTestBC) {
      net.me = String(window.roPmTestBC);
      net.bc = new BroadcastChannel('pm-' + map);
      net.send = function (ev, p) { try { net.bc.postMessage({ ev: ev, p: p }); } catch (e) {} };
      net.bc.onmessage = function (m) { if (m.data && m.data.p && m.data.p.id !== net.me) dispatch(m.data.ev, m.data.p); };
      return net;
    }
    (async function () {
      try {
        var cli = window.roPlazaClient && await window.roPlazaClient();
        if (net.closed || !cli || !cli.user) return;
        net.db = cli.db;
        var c = cli.db.channel('ro-fmob-v1-' + map, { config: { broadcast: { self: false } } });
        ['p', 'mob', 'hit', 'die', 'hurt'].forEach(function (ev) {
          c.on('broadcast', { event: ev }, function (m) { var d = m && m.payload; if (d && d.id !== net.me) dispatch(ev, d); });
        });
        net.ch = c; c.subscribe(function (st) {
          if (st === 'SUBSCRIBED') {
            net.me = cli.user.id;
            net.send = function (ev, p) { try { c.send({ type: 'broadcast', event: ev, payload: p }); } catch (e) {} };
          }
        });
      } catch (e) { console.warn('plaza-mob net', e); }
    })();
    return net;
  }
  function myId() { return S.net.me || 'local'; }
  function freshPeers() {
    var now = performance.now(), out = [];
    Object.keys(S.net.peers).forEach(function (id) { var p = S.net.peers[id]; if (now - p.at < 3500) out.push(p); else delete S.net.peers[id]; });
    return out;
  }
  function wireNet() {
    var n = S.net;
    n.on('p', function (d) { var p = n.peers[d.id] || (n.peers[d.id] = { id: d.id }); p.x = d.x; p.y = d.y; p.at = performance.now(); });
    n.on('mob', function (d) { if (d.id !== S.hostId) return; S.lastSnap = performance.now(); applySnap(d.m); });
    n.on('hit', function (d) {
      if (S.hostId !== myId()) return;
      for (var i = 0; i < S.mobs.length; i++) if (S.mobs[i].mid === d.mid && S.mobs[i].st !== 'dead') { dmgMob(S.mobs[i], d.dmg, false, d.id, true); break; }
    });
    n.on('hurt', function (d) { if (d.to === myId() && S.hp > 0) hurtPlayerD(d.d); });
    n.on('die', function (d) {
      var m = S.byId[d.mid]; if (m && m.st !== 'dead') killLocal(m);
      if (d.by && d.by.indexOf(myId()) >= 0 && S.hostId !== myId()) award(window.roMobTbl[d.key] || (m && m.def), d.x, d.y);
    });
  }

  function spOf(map) {
    return (window.roFieldSP && window.roFieldSP[map]) || (window.roFieldData && window.roFieldData.sp && window.roFieldData.sp[map]) || null;
  }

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

  // 戰鬥數值：用遊戲本身「角色→戰鬥數值」的算法（含等級、配點、裝備、卡片），和進關卡時一致。
  // 取不到（舊版或出錯）就回 null，戰鬥退回原本只看等級+基礎屬性的算法。
  var cmCache = null, cmAt = -99;
  function combatOf(c) {
    try {
      if (!window.roCombat || !c) return null;
      var now = performance.now();
      if (cmCache && cmCache.id === c.id && now - cmAt < 1500) return cmCache.st;
      var live = (window.roCharById && window.roCharById(c.id)) || c;
      var st = window.roCombat(live);
      cmCache = { id: c.id, st: st }; cmAt = now;
      return st;
    } catch (e) { window.__pmErr = e; return null; }
  }

  function setup(pl, map) {
    var L = window.roLib, SP = spOf(map);
    if (!L || !SP || !SP.length) return null;
    var H = pl.walk.h || (window.roFieldHH && window.roFieldHH[map]) || 400, W = pl.walk.w;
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
    return { pl: pl, map: map, H: H, W: W, slots: slots, mobs: [], c: c, hud: hud, hp: maxHp, maxHp: maxHp, atkAt: 0, hurtAt: 0, deadAt: 0, pend: { b: 0, j: 0, k: 0 }, kills: 0, t: 0, regen: 0, net: openNet(map), hostId: null, snapAt: 0, sendAt: 0, byId: {}, lastSnap: 0 };
  }

  function calcMaxHp(pl, c) {
    var lv = (c && c.level) || 1, base = (pl.classDef && pl.classDef.hp) || 100;
    var hp = Math.round(base * (1 + (lv - 1) * 0.08) + statOf(c, 'vit') * 6);
    var cm = combatOf(c); if (cm && cm.maxHp > hp) hp = Math.round(cm.maxHp); // 裝備加血
    return hp;
  }

  function teardown() {
    if (!S) return;
    flush(true);
    S.mobs.forEach(function (m) { killView(m); });
    S.mobs = [];
    try { S.net.close(); } catch (e) {}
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

  function spawn(key, x, y, mid) {
    var L = window.roLib, def = window.roMobTbl[key];
    if (!def || !L.lib.sheetInfo(key)) return null;
    var e;
    try { e = new L.Enemy(def, x, y, 1, false); } catch (er) { window.__pmErr = er; return null; }
    try { e.setState('move'); } catch (er) {}
    S.pl.entityLayer.addChild(e.view);
    var bar = document.createElement('div'); bar.className = 'pm-bar'; bar.innerHTML = '<i style="width:100%"></i>'; bar.style.display = 'none';
    document.getElementById('lobby-labels').appendChild(bar);
    var m = { e: e, def: def, mid: mid, bar: bar, st: 'idle', cd: 0, atkT: 0, hitDone: true, deadT: 0, hx: x, hy: y, wt: Math.random() * 2, wx: 0, wy: 0, walking: false, by: {}, tx: x, ty: y, code: 0, seen: performance.now() };
    S.mobs.push(m); S.byId[mid] = m;
    try { if (window.roSfx) { warmBase(); warmMob(def); } } catch (er) {}
    return m;
  }

  // ===== 音效：沿用關卡的音效管理器（window.roSfx），名稱規則同 assets/sounds =====
  var SNDSET = null;
  try { fetch('assets/manifest.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { SNDSET = (d && d.sounds) || null; }).catch(function () {}); } catch (e) {}
  var sfxAt = {};
  function hasSnd(n) { return !!(SNDSET && SNDSET[n]); }
  function sfx(name, x, y, vol, prio) {
    try {
      var M = window.roSfx; if (!M || !name) return;
      var k = 1;
      if (x != null && S && S.pl && S.pl.player) { var d = Math.hypot(x - S.pl.player.x, y - S.pl.player.y); k = Math.max(0, 1 - d / 900); if (k < 0.08) return; }
      var now = performance.now(); if (sfxAt[name] && now - sfxAt[name] < 70) return; sfxAt[name] = now;
      M.play(name, Math.max(0.001, (vol == null ? 0.8 : vol) * k), prio || 3);
    } catch (e) {}
  }
  function mobSnd(def, kind) {
    var k = String((def && def.id) || '').toLowerCase();
    var names = kind === 'die' ? [k + '_die', k + '_die1'] : [k + '_' + kind];
    for (var i = 0; i < names.length; i++) if (hasSnd(names[i])) return names[i];
    return null;
  }
  // 預熱：第一次播放會先載入音檔，所以怪物出現時先載入
  var warmed = {};
  function warmMob(def) {
    var k = String((def && def.id) || '').toLowerCase(); if (!k || warmed[k]) return; warmed[k] = 1;
    ['damage', 'die', 'attack'].forEach(function (t) { var n = mobSnd(def, t); if (n) try { window.roSfx.play(n, 0.001, 1); } catch (e) {} });
  }
  function warmBase() {
    if (warmed.__base) return; warmed.__base = 1;
    ['hit_sword', 'hit_arrow', 'ef_napalmbeat', 'ef_hit2', 'ef_hit4', 'monster_flesh'].forEach(function (n) { try { window.roSfx.play(n, 0.001, 1); } catch (e) {} });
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

  function award(def, x, y) {
    if (!def || !S) return;
    var b = Math.max(1, def.exp * 3), j = Math.max(1, def.exp * 2);
    S.pend.b += b; S.pend.j += j; S.pend.k++; S.kills++;
    floatText(x, y, '+' + b + ' EXP', 'exp');
    rollCard(def, x, y);
  }

  // 卡片掉落：直接寫進角色的 cards（和 GM 給卡同一份資料），並存檔
  function rollCard(def, x, y) {
    try {
      var id = MOBCARD && def && MOBCARD[def.id];
      if (!id || Math.random() >= CARD_RATE || !S || !S.c) return;
      if (window.roIsMvpCard && window.roIsMvpCard(id)) return;
      // S.c 是從 localStorage 讀出的副本；卡片要寫進遊戲目前使用的那份角色資料，避免之後被舊資料蓋掉
      var c = S.c, live = null;
      try { live = window.roCharById && window.roCharById(c.id); } catch (e) {}
      var tgt = live || c; if (!tgt.cards) tgt.cards = {};
      tgt.cards[id] = (tgt.cards[id] || 0) + 1;
      c.cards = tgt.cards; // 兩份共用同一個物件
      if (window.roAddExp) window.roAddExp(tgt, 0, 0); // 內部會存檔
      var nm = String(id);
      try { var r = window.roGMItemSearch && window.roGMItemSearch(String(id)); if (r && r[0]) nm = String(r[0][1]).replace('（卡片）', ''); } catch (e) {}
      floatText(x, y - 30, '獲得 ' + nm, 'crit');
      try { if (window.roFlushSave) window.roFlushSave(); } catch (e) {}
    } catch (e) { window.__pmErr = e; }
  }

  // 打擊聲：武器聲 + 怪物受擊聲（沒有專屬受擊聲就用肉體聲）
  function hitSnd(m, kind, crit) {
    var e = m.e;
    sfx(kind === 'ranged' ? 'hit_arrow' : kind === 'magic' ? 'ef_napalmbeat' : 'hit_sword', e.x, e.y, 0.85, 3);
    if (crit) sfx('ef_hit4', e.x, e.y, 0.7, 3);
    var dn = mobSnd(m.def, 'damage');
    sfx(dn || 'monster_flesh', e.x, e.y, 0.8, 3);
  }

  function dmgMob(m, dmg, crit, by, silent) {
    var e = m.e;
    e.hp = Math.max(0, e.hp - dmg);
    m.dmgAt = performance.now();
    if (by) m.by[by] = 1;
    if (!silent) floatText(e.x, e.y, String(dmg), crit ? 'crit' : '');
    if (silent) hitSnd(m, 'melee', false);
    if (m.st === 'idle' || m.st === 'return') m.st = 'chase';
    if (S.hostId === myId()) { try { e.setState('flinch'); m.flinchT = 0.25; } catch (er) {} if (e.hp <= 0) mobDie(m); }
  }

  function killLocal(m) {
    m.st = 'dead'; m.deadT = 0; m.e.hp = 0;
    { var dsn = mobSnd(m.def, 'die'); if (dsn) sfx(dsn, m.e.x, m.e.y, 0.9, 4); }
    try { m.e.setState('dead'); } catch (er) {}
    if (m.bar) m.bar.style.display = 'none';
  }

  function mobDie(m) {
    killLocal(m);
    var by = Object.keys(m.by); if (!by.length) by = [myId()];
    var sl = S.slots[m.mid]; if (sl) { sl.m = null; sl.at = S.t + sl.rs; }
    if (by.indexOf(myId()) >= 0) award(m.def, m.e.x, m.e.y);
    S.net.send('die', { id: myId(), mid: m.mid, by: by, key: m.def.id, x: Math.round(m.e.x), y: Math.round(m.e.y) });
  }

  function hurtPlayerD(d) {
    var cmh = combatOf(S && S.c);
    if (cmh) d = Math.max(1, Math.round(d * (1 - Math.min(0.8, cmh.damageReduction || 0)) * (1 - Math.min(0.5, (cmh.def || 0) * 0.01))));
    S.hp -= d; S.hurtAt = S.t;
    floatText(S.pl.player.x, S.pl.player.y, String(d), 'me');
    sfx('ef_hit2', null, null, 0.6, 4);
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

  // 客戶端：套用主機送來的怪物快照 [mid,x,y,hp,maxHp,code,fx,fy]
  function applySnap(list) {
    var now = performance.now(), L = window.roLib;
    for (var i = 0; i < list.length; i++) {
      var r = list[i], m = S.byId[r[0]];
      if (!m) {
        var sl = S.slots[r[0]]; if (!sl || !L.lib.sheetInfo(sl.key)) continue;
        m = spawn(sl.key, r[1], r[2], r[0]); if (!m) continue;
        m.e.x = r[1]; m.e.y = r[2];
      }
      if (m.st === 'dead') continue;
      m.tx = r[1]; m.ty = r[2]; m.e.hp = r[3]; m.e.maxHp = r[4]; m.seen = now; m.fx = r[6]; m.fy = r[7];
      if (r[5] === 2 && m.code !== 2) { try { m.e.setState('attack'); } catch (er) {} }
      else if (r[5] !== 2 && m.code === 2) { try { m.e.setState('move'); } catch (er) {} }
      m.code = r[5];
    }
  }

  function dist(a, b, c, d) { return Math.hypot(a - c, b - d); }

  function playerMoving(pl) {
    if (pl.movePath && pl.movePath.length) return true;
    if (pl.touchMove && (pl.touchMove.x || pl.touchMove.y)) return true;
    var k = pl.keys; if (k && k.size) { var a = ['a', 'd', 'w', 's', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown']; for (var i = 0; i < a.length; i++) if (k.has(a[i])) return true; }
    return false;
  }

  function frame() {
    requestAnimationFrame(frame);
    var now = performance.now(), dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
    var N = window.__roNpc, pl = N && N.plaza;
    var map = window.roFieldMap || 'prt_fild08';
    var ok = !!(window.roSouth && pl && pl.player && pl.walk && pl.walk.w > 200 && !(window.roGame && window.roGame()) && (spOf(map) || []).length);
    if (!ok || (S && (S.pl !== pl || S.map !== map))) { if (S) teardown(); if (!ok) return; }
    if (!S) { S = setup(pl, map); if (!S) return; wireNet(); }
    try { step(dt); } catch (e) { window.__pmErr = e; }
  }

  function moveMob(mo, tx, ty, sp, dt) {
    var e = mo.e, d = dist(e.x, e.y, tx, ty); if (d < 1) return 0;
    var k = Math.min(d, sp * dt), base = Math.atan2(ty - e.y, tx - e.x), best = 0, bx = e.x, by = e.y;
    var offs = mo.slide ? [mo.slide, 0, -mo.slide, 1.2, -1.2, 2.2, -2.2] : [0, 0.8, -0.8, 1.5, -1.5, 2.3, -2.3];
    for (var i = 0; i < offs.length; i++) {
      var a = base + offs[i], r = S.pl.walk.resolve(e.x, e.y, e.x + Math.cos(a) * k, e.y + Math.sin(a) * k);
      var mv = dist(e.x, e.y, r[0], r[1]);
      if (mv > k * 0.6) { best = mv; bx = r[0]; by = r[1]; mo.slide = offs[i] === 0 ? 0 : offs[i]; break; }
      if (mv > best) { best = mv; bx = r[0]; by = r[1]; }
    }
    e.x = bx; e.y = by;
    e.face(tx - e.x, ty - e.y);
    return best;
  }

  function hostSim(dt, targets) {
    var s = S, pl = s.pl, L = window.roLib, P = pl.player, dead = s.hp <= 0;
    // 生成：任何玩家附近
    var spawned = 0;
    for (var i = 0; i < s.slots.length; i++) {
      var sl = s.slots[i];
      if (sl.m) {
        if (sl.m.st === 'idle') {
          var near = false; for (var t = 0; t < targets.length; t++) if (dist(sl.m.e.x, sl.m.e.y, targets[t].x, targets[t].y) < DESPAWN) near = true;
          if (!near) { killView(sl.m); s.mobs.splice(s.mobs.indexOf(sl.m), 1); delete s.byId[i]; sl.m = null; sl.at = s.t; }
        }
        continue;
      }
      if (s.t < sl.at || spawned >= 6) continue;
      if (!sl.home) { if (sl.tries > 6) continue; sl.tries++; sl.home = home(s, sl); if (!sl.home) continue; }
      var inr = false; for (var t2 = 0; t2 < targets.length; t2++) if (dist(sl.home.x, sl.home.y, targets[t2].x, targets[t2].y) < ACTIVE) inr = true;
      if (!inr || !L.lib.sheetInfo(sl.key)) continue;
      var m = spawn(sl.key, sl.home.x, sl.home.y, i);
      if (m) { sl.m = m; spawned++; } else sl.at = s.t + 3;
    }
    // AI
    for (var j = s.mobs.length - 1; j >= 0; j--) {
      var mo = s.mobs[j], e = mo.e, def = mo.def;
      if (mo.st === 'dead') continue;
      var tg = null, td = 1e9;
      for (var q = 0; q < targets.length; q++) { var dd = dist(e.x, e.y, targets[q].x, targets[q].y); if (dd < td) { td = dd; tg = targets[q]; } }
      if (mo.st === 'idle' && tg && td < AGGRO) mo.st = 'chase';
      var reach = def.ranged ? 240 : (def.radius || 14) + 34;
      var walking = false;
      if (mo.flinchT > 0) { mo.flinchT -= dt; if (mo.flinchT <= 0) { try { e.setState('move'); } catch (er) {} } }
      else if (mo.st === 'chase') {
        if (!tg || td > LEASH) { mo.st = 'return'; }
        else {
          if (mo.cd > 0) mo.cd -= dt;
          if (td <= reach) {
            e.face(tg.x - e.x, tg.y - e.y);
            if (mo.cd <= 0 && mo.atkT <= 0) { mo.atkT = 0.7; mo.hitDone = false; mo.cd = 1.5; try { e.setState('attack'); } catch (er) {} { var asn = mobSnd(def, 'attack'); if (asn) sfx(asn, e.x, e.y, 0.7, 3); } }
          } else if (mo.atkT <= 0) { walking = moveMob(mo, tg.x, tg.y, (def.speed || 70), dt) > 0.01; }
          if (mo.atkT > 0) {
            mo.atkT -= dt;
            if (!mo.hitDone && mo.atkT <= 0.35) {
              mo.hitDone = true;
              if (dist(e.x, e.y, tg.x, tg.y) <= reach * 1.5) {
                var dm = Math.max(1, Math.round(def.damage * (0.85 + Math.random() * 0.3)));
                if (tg.self) { if (!dead) hurtPlayerD(dm); } else s.net.send('hurt', { id: myId(), to: tg.id, d: dm });
              }
            }
            if (mo.atkT <= 0) { try { e.setState('move'); } catch (er) {} }
          }
        }
      }
      if (mo.st === 'return') {
        var hd = dist(e.x, e.y, mo.hx, mo.hy);
        if (hd < 8) { mo.st = 'idle'; e.hp = e.maxHp; } else walking = moveMob(mo, mo.hx, mo.hy, (def.speed || 70) * 1.6, dt) > 0.01;
        if (tg && td < AGGRO * 0.7) mo.st = 'chase';
      } else if (mo.st === 'idle') {
        // 自己閒逛
        if (mo.walking && mo.wx !== undefined) {
          var w = moveMob(mo, mo.wx, mo.wy, (def.speed || 70) * 0.75, dt);
          walking = w > 0.01;
          if (!walking || dist(e.x, e.y, mo.wx, mo.wy) < 6) { mo.walking = false; mo.wt = 0.6 + Math.random() * 2.2; }
        } else {
          mo.wt -= dt;
          if (mo.wt <= 0) { var a = Math.random() * 6.283, rr = 70 + Math.random() * 170; mo.wx = mo.hx + Math.cos(a) * rr; mo.wy = mo.hy + Math.sin(a) * rr; mo.walking = true; }
        }
      }
      mo.moving = walking || mo.atkT > 0 || mo.flinchT > 0;
      mo.code = mo.atkT > 0 ? 2 : (walking ? 1 : 0);
    }
  }

  function step(dt) {
    var s = S, pl = s.pl, P = pl.player, L = window.roLib, net = s.net;
    if (!s.c) s.c = getChar(pl);
    s.t += dt;
    var c = s.c, lv = (c && c.level) || 1, dead = s.hp <= 0, now = performance.now();

    // HUD
    var n = s.hud.firstChild; n.textContent = (pl.nameLabel ? pl.nameLabel.textContent : '') + '  Lv.' + lv + '  HP ' + Math.max(0, Math.ceil(s.hp)) + '/' + s.maxHp;
    s.hud.children[1].firstChild.style.width = Math.max(0, s.hp / s.maxHp * 100) + '%';
    s.hud.children[2].style.display = 'none';
    if (!dead && s.t - s.hurtAt > 5 && s.hp < s.maxHp) s.hp = Math.min(s.maxHp, s.hp + s.maxHp * 0.02 * dt);

    // 連線：廣播自己位置；決定主機（id 最小者）
    var peers = freshPeers(), me = myId(), host = me;
    peers.forEach(function (p) { if (p.id < host) host = p.id; });
    if (host !== s.hostId) {
      // 換主機：清掉現有怪物，改由新主機快照重建（或自己重新模擬）
      s.mobs.forEach(killView); s.mobs = []; s.byId = {};
      s.slots.forEach(function (x) { x.m = null; x.at = s.t + 1; });
      s.hostId = host;
    }
    var isHost = host === me;
    if (net.me && now - s.sendAt > 200) { s.sendAt = now; net.send('p', { id: me, x: Math.round(P.x), y: Math.round(P.y) }); }
    var targets = [{ id: me, x: P.x, y: P.y, self: true }];
    if (dead) targets = [];
    peers.forEach(function (p) { targets.push({ id: p.id, x: p.x, y: p.y, self: false }); });

    if (isHost) {
      hostSim(dt, targets);
      if (net.me && now - s.snapAt > 200 && peers.length) {
        s.snapAt = now;
        var snap = [];
        s.mobs.forEach(function (m) { if (m.st !== 'dead') snap.push([m.mid, Math.round(m.e.x), Math.round(m.e.y), m.e.hp, m.e.maxHp, m.code, +(m.e.faceX || 0).toFixed(2), +(m.e.faceY || 0).toFixed(2)]); });
        net.send('mob', { id: me, m: snap });
      }
    } else {
      // 客戶端：往快照位置靠；太久沒更新的怪移除
      for (var k = s.mobs.length - 1; k >= 0; k--) {
        var mm = s.mobs[k];
        if (mm.st === 'dead') continue;
        if (now - mm.seen > 1500) { killView(mm); s.mobs.splice(k, 1); delete s.byId[mm.mid]; continue; }
        var dx = mm.tx - mm.e.x, dy = mm.ty - mm.e.y, dl = Math.hypot(dx, dy);
        if (dl > 400) { mm.e.x = mm.tx; mm.e.y = mm.ty; } else if (dl > 1) { var stp = Math.min(dl, Math.max(60, dl * 6) * dt); mm.e.x += dx / dl * stp; mm.e.y += dy / dl * stp; }
        if (mm.fx || mm.fy) { try { mm.e.face(mm.fx, mm.fy); } catch (er) {} }
        mm.moving = dl > 2 || mm.code === 2;
      }
    }

    // 共同：動畫、位置、血條、死亡清除
    for (var j = s.mobs.length - 1; j >= 0; j--) {
      var mo = s.mobs[j], e = mo.e;
      if (mo.st === 'dead') {
        mo.deadT += dt;
        try { e.sprite.update(dt * 1000); } catch (er) {}
        if (mo.deadT > 1.0) { killView(mo); s.mobs.splice(j, 1); if (s.byId[mo.mid] === mo) delete s.byId[mo.mid]; continue; }
      } else if (mo.moving) { try { e.sprite.update(dt * 1000); } catch (er) {} }
      try { e.view.position.set(e.x, e.y); e.view.zIndex = e.y; } catch (er) {}
      var d = dist(e.x, e.y, P.x, P.y);
      if (mo.st !== 'dead' && (e.hp < e.maxHp || (mo.st === 'chase' && d < 500))) {
        mo.bar.style.display = '';
        mo.bar.firstChild.style.width = Math.max(0, e.hp / e.maxHp * 100) + '%';
        try { pl.placeAbove(mo.bar, e.x, e.y, 46); } catch (er) {}
      } else mo.bar.style.display = 'none';
    }

    // 玩家自動攻擊
    if (!dead && P) {
      var melee = !pl.classDef || pl.classDef.scaling === 'melee' || !pl.classDef.scaling;
      var range = melee ? 85 : 300;
      var cm = combatOf(c);
      var agi = statOf(c, 'agi'), cdT = Math.max(0.45, 0.95 - agi * 0.004);
      if (cm) cdT = Math.max(0.4, 0.95 / (1 + (cm.haste || 0)));
      if (s.t >= s.atkAt) {
        var best = null, bd = 1e9;
        for (var q = 0; q < s.mobs.length; q++) { var mq = s.mobs[q]; if (mq.st === 'dead') continue; var d2 = dist(mq.e.x, mq.e.y, P.x, P.y) - (mq.def.radius || 14); if (d2 < range && d2 < bd) { bd = d2; best = mq; } }
        if (best) {
          s.atkAt = s.t + cdT;
          P.facingX = best.e.x - P.x; P.facingY = best.e.y - P.y;
          try { if (!melee && pl.classDef.castAction) P.cast(); else P.attack(); } catch (er) {}
          var main = melee ? statOf(c, 'str') : Math.max(statOf(c, 'int'), statOf(c, 'dex'));
          var base = 5 + lv * 1.7 + main * 1.3, crit = Math.random() < 0.08, cmul = 1.7;
          if (cm) {
            // 依職業取對應的攻擊力 × 威力倍率（裝備/卡片/配點/等級都已算在裡面）
            var scl = pl.classDef && pl.classDef.scaling, A;
            if (scl === 'magic') A = (cm.matk || 0) * (cm.powerMagic || 1);
            else if (scl === 'ranged') A = (cm.atkRanged || 0) * (cm.powerRanged || 1);
            else if (scl === 'hybrid') A = Math.max(cm.atk || 0, cm.matk || 0) * (cm.powerHybrid || 1);
            else A = (cm.atk || 0) * (cm.powerMelee || 1);
            base = (5 + lv * 1.7 + A * 0.9) * (cm.damageMult || 1);
            crit = Math.random() < Math.max(0.05, cm.critChance || 0); cmul = cm.critMult || 1.6;
          }
          var dmg = Math.max(1, Math.round(base * (0.85 + Math.random() * 0.3) * (crit ? cmul : 1)));
          var hk = melee ? 'melee' : (pl.classDef.scaling === 'ranged' ? 'ranged' : 'magic');
          setTimeout(function (t, d3, cr) {
            if (!S || t.st === 'dead' || t.e.removed) return;
            hitSnd(t, hk, cr);
            if (S.hostId === myId()) dmgMob(t, d3, cr, myId());
            else { floatText(t.e.x, t.e.y, String(d3), cr ? 'crit' : ''); t.e.hp = Math.max(1, t.e.hp - d3); S.net.send('hit', { id: myId(), mid: t.mid, dmg: d3 }); }
          }, 220, best, dmg, crit);
        }
      }
    }
    flush(false);
  }

  requestAnimationFrame(function (t) { lastT = performance.now(); frame(); });
  window.roPlazaMobsState = function () { return S; };
})();
