/* 野外怪物（廣場版）：怪物直接站在官方野外地圖上，不經過關卡引擎。
 * 走近會追你、會打你；你停下來會自動攻擊範圍內最近的怪；打死賺經驗，原地重生。 */
(function () {
  'use strict';
  window.roPlazaMobs = true;
  var AGGRO = 260, ACTIVE = 2200, LEASH = 900, TA = 32, DESPAWN = 3400;
  // 野外擊殺掉「該怪物的卡片」：官方掉率 0.01%（1/10000）。要調整就改這個數字。MVP 卡不掉（避免被拿來刷點數）。
  var MOBMUL = 4, MAXLIVE = 75;   // 官方刷怪數 ×4；同時在場上限（手機效能保護）
  var CARD_RATE = 0.01;   // 卡片 1%
  var GEAR_CAP = 0.03, GEAR_MUL = 1;   // 裝備：沿用關卡的官方掉落表（rate/10000 = 機率），單項上限 3%
  var MOBCARD = null;
  try { fetch('assets/mobcard.json?v=R334').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { MOBCARD = d; }).catch(function () {}); } catch (e) {}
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
      for (var i = 0; i < r[5] * MOBMUL; i++) slots.push({ key: r[0], x: r[1], y: r[2], xs: r[3], ys: r[4], rs: Math.max(4, Math.min(25, r[6])), seed: ++n * 7919, home: null, m: null, at: 0, tries: 0 });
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
    skTeardown();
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

  // 野外怪血量：至少要被打 HITS 下才會死（依目前角色單發傷害算，裝備/等級變強怪也跟著變厚），
  // 最少 ×2；倍率上限 MAXMUL 避免小怪血量離譜。
  var HITS = 7, MINMUL = 2, MAXMUL = 60;
  function avgHit() {
    var c = S && S.c; if (!c) return 10;
    var lv = c.level || 1, cm = combatOf(c);
    if (!cm) return 5 + lv * 1.7 + 10;
    var scl = S.pl.classDef && S.pl.classDef.scaling, A;
    if (scl === 'magic') A = (cm.matk || 0) * (cm.powerMagic || 1);
    else if (scl === 'ranged') A = (cm.atkRanged || 0) * (cm.powerRanged || 1);
    else if (scl === 'hybrid') A = Math.max(cm.atk || 0, cm.matk || 0) * (cm.powerHybrid || 1);
    else A = (cm.atk || 0) * (cm.powerMelee || 1);
    return (5 + lv * 1.7 + A * 0.9) * (cm.damageMult || 1);
  }
  function scaledHp(hp0) {
    hp0 = hp0 || 1;
    var want = avgHit() * HITS;
    var hp = Math.max(hp0 * MINMUL, Math.min(want, hp0 * MAXMUL));
    return Math.max(hp0, Math.round(hp));
  }

  function spawn(key, x, y, mid) {
    var L = window.roLib, def = window.roMobTbl[key];
    if (!def || !L.lib.sheetInfo(key)) return null;
    var e;
    try { e = new L.Enemy(def, x, y, 1, false); } catch (er) { window.__pmErr = er; return null; }
    try { var nh = scaledHp(e.maxHp); e.maxHp = nh; e.hp = nh; } catch (er) {}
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
    if ((!cls || cls === 'crit' || cls === 'me') && /^\d+$/.test(txt)) { try { if (stageNum(x, y, +txt, cls)) return; } catch (e) {} }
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
    rollGear(def, x, y);
  }

  // 左側「已獲得」掉落提示（樣式仿關卡內的提示）
  var lootBox = null;
  function lootFeed(id, name, kind) {
    try {
      if (!lootBox || !document.body.contains(lootBox)) {
        if (!document.getElementById('pm-loot-css')) {
          var st = document.createElement('style'); st.id = 'pm-loot-css';
          st.textContent = '#pm-loot{position:fixed;left:8px;top:34%;z-index:60;display:flex;flex-direction:column;gap:6px;pointer-events:none;max-width:60vw}' +
            '#pm-loot .r{display:flex;align-items:center;gap:8px;padding:5px 26px 5px 8px;font-weight:800;font-size:14px;color:#2f4a8a;white-space:nowrap;background:linear-gradient(90deg,rgba(248,249,253,.97) 70%,rgba(248,249,253,0));border:1px solid #9fb3e0;border-right:0;border-radius:8px 0 0 8px;box-shadow:0 2px 8px rgba(0,0,0,.25);animation:pmlt 4.2s forwards}' +
            '#pm-loot .r img{width:26px;height:26px;image-rendering:pixelated}#pm-loot .r b{color:#e06f08;font-weight:800}#pm-loot .r.c b{color:#8a3fd0}' +
            '@keyframes pmlt{0%{opacity:0;transform:translateX(-30px)}8%{opacity:1;transform:none}85%{opacity:1}100%{opacity:0;transform:translateY(-10px)}}';
          document.head.appendChild(st);
        }
        lootBox = document.createElement('div'); lootBox.id = 'pm-loot'; document.body.appendChild(lootBox);
      }
      var r = document.createElement('div'); r.className = 'r' + (kind === 'card' ? ' c' : '');
      r.innerHTML = '<img src="assets/' + (kind === 'card' ? 'cards' : 'items') + '/' + id + '.png" alt="" onerror="this.style.display=\'none\'"><span></span>';
      r.lastChild.textContent = name + ' ';
      var b = document.createElement('b'); b.textContent = '已獲得'; r.lastChild.appendChild(b);
      lootBox.appendChild(r);
      while (lootBox.children.length > 5) lootBox.removeChild(lootBox.firstChild);
      setTimeout(function () { try { r.remove(); } catch (e) {} }, 4300);
    } catch (e) { window.__pmErr = e; }
  }

  // 裝備掉落：用關卡同一份怪物掉落表（window.roLib.drops[怪id] = [{id, rate}]），直接放進角色背包（格式同起始裝備）
  function rollGear(def, x, y) {
    try {
      var T = window.roLib && window.roLib.drops, list = T && def && T[def.id];
      if (!list || !list.length || !S || !S.c) return;
      var got = null;
      for (var i = 0; i < list.length; i++) {
        var d = list[i], pr = Math.min(GEAR_CAP, (d.rate || 0) / 10000 * GEAR_MUL);
        if (pr > 0 && Math.random() < pr) { got = d.id; break; }
      }
      if (got == null) return;
      var c = S.c, live = null;
      try { live = window.roCharById && window.roCharById(c.id); } catch (e) {}
      var tgt = live || c; if (!tgt.inventory) tgt.inventory = [];
      if (tgt.inventory.length >= 400) return;   // 背包上限保護
      var uid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36) + Math.random().toString(36).slice(2, 4);
      tgt.inventory.push({ uid: uid, itemId: got, cards: [], owner: tgt.id });
      if (c !== tgt) c.inventory = tgt.inventory;
      var nm = String(got);
      try { var r = window.roGMItemSearch && window.roGMItemSearch(String(got)); if (r) for (var k = 0; k < r.length; k++) if (r[k][0] === got) { nm = r[k][1]; break; } } catch (e) {}
      floatText(x, y - 50, '獲得 ' + nm, 'crit');
      lootFeed(got, nm, 'gear');
      if (window.roAddExp) window.roAddExp(tgt, 0, 0);
      try { if (window.roFlushSave) window.roFlushSave(); } catch (e) {}
    } catch (e) { window.__pmErr = e; }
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
      lootFeed(id, nm, 'card');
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
    // 不再僵直：受擊只閃一下，不打斷移動與攻擊
    try { e.view.tint = 0xff9a9a; m.flashT = 0.1; } catch (er) {}
    if (S.hostId === myId() && e.hp <= 0) mobDie(m);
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

  // ===== 野外技能欄：技能清單／冷卻／音效／特效沿用關卡（window.RO_K、roSkillXT/Dp），傷害用野外的戰鬥公式 =====
  var SK_BASE = { knight: 'swordsman', crusader: 'swordsman', wizard: 'mage', sage: 'mage', hunter: 'archer', bard: 'archer', dancer: 'archer', priest: 'acolyte', monk: 'acolyte', assassin: 'thief', rogue: 'thief', blacksmith: 'merchant', alchemist: 'merchant', star_gladiator: 'taekwon', soul_linker: 'taekwon', kagerou: 'ninja', oboro: 'ninja', rebellion: 'gunslinger' };
  var SK_TYPES = { single: 1, multi: 1, projectile: 1, aoe: 1, zone: 1, orbit: 1 };
  var skMeta = {}, skUI = null, skSel = 0, skKeyBound = false;
  function skJobChain(job) {
    var out = [], seen = {}, j = job, guard = 0;
    var base = {}; (window.RO_J3_JOBS || []).concat(window.RO_J4_JOBS || []).forEach(function (x) { if (x && x.id && x.base) base[x.id] = x.base; });
    while (j && !seen[j] && guard++ < 8) { seen[j] = 1; out.push(j); j = base[j] || SK_BASE[j]; }
    return out;
  }
  function skInfo(id) {
    if (skMeta[id]) return skMeta[id];
    var K = window.RO_K, def = K && K.yt && K.yt[id]; if (!def) return null;
    var tags = []; try { tags = Object.keys(def.tags || {}).map(function (k) { return def.tags[k]; }); } catch (e) {}
    var cdBase = 6, element = 'neutral';
    try { var inst = def.create(); cdBase = inst.cdBase || 6; element = inst.element || 'neutral'; } catch (e) {}
    var isMagic = tags.indexOf('magic') >= 0, ranged = !isMagic && (tags.indexOf('ranged_strike') >= 0 || tags.indexOf('projectile') >= 0);
    var m = { id: id, def: def, type: def.type, tags: tags, icon: def.icon, element: element,
      kind: isMagic ? 'magic' : ranged ? 'ranged' : 'melee', aura: tags.indexOf('aura') >= 0,
      cd: Math.max(3, Math.min(12, cdBase * 0.7)) };
    m.mult = 1.6 + m.cd * 0.35;
    skMeta[id] = m; return m;
  }
  function skName(id) { try { return window.RO_K.skillName(id); } catch (e) { return id; } }
  function skPool(job) {
    var XT = window.roSkillXT || {}, Dp = window.roSkillDp || {}, seen = {}, out = [];
    skJobChain(job).reverse().forEach(function (j) {
      (XT[j] || []).concat(Dp[j] || []).forEach(function (id) {
        if (seen[id]) return; seen[id] = 1;
        var m = skInfo(id); if (m && m.def.kind === 'weapon' && SK_TYPES[m.type]) out.push(id);
      });
    });
    return out;
  }
  function skLoad(c) {
    var pool = skPool(c && c.job), key = 'ro-field-skills.v1.' + (c && c.id), ls = null;
    try { ls = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {}
    var set = {}; pool.forEach(function (i) { set[i] = 1; });
    var sl = [];
    for (var i = 0; i < 4; i++) sl[i] = (ls && ls[i] && set[ls[i]]) ? ls[i] : null;
    if (!ls) { pool.slice(0, 4).forEach(function (id, k) { sl[k] = id; }); }
    return { pool: pool, slots: sl, key: key };
  }
  function skSave() { try { localStorage.setItem(S.sk.key, JSON.stringify(S.sk.slots)); } catch (e) {} }
  function iconUrl(icon) {
    try { var p = window.roLib.lib.manifest.icons[icon]; if (p) return 'assets/' + p; } catch (e) {}
    return 'assets/icons/' + icon + '.png';
  }
  function skStyle() {
    if (document.getElementById('pm-sk-style')) return;
    var st = document.createElement('style'); st.id = 'pm-sk-style';
    st.textContent = '#pm-sk{position:fixed;right:14px;bottom:20px;z-index:31;display:flex;gap:8px;align-items:flex-end;user-select:none;-webkit-user-select:none;touch-action:manipulation}' +
      '#pm-sk .s{position:relative;width:54px;height:54px;border-radius:12px;background:rgba(20,24,40,.82);border:2px solid #c9b27a;box-shadow:0 2px 6px rgba(0,0,0,.5);overflow:hidden;cursor:pointer;display:flex;align-items:center;justify-content:center}' +
      '#pm-sk .s img{width:40px;height:40px;image-rendering:pixelated;pointer-events:none}' +
      '#pm-sk .s .k{position:absolute;left:4px;top:1px;font:bold 11px sans-serif;color:#fff;text-shadow:0 0 3px #000}' +
      '#pm-sk .s .cd{position:absolute;left:0;bottom:0;width:100%;background:rgba(0,0,0,.65);height:0;pointer-events:none}' +
      '#pm-sk .s .ct{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:bold 16px sans-serif;color:#fff;text-shadow:0 0 4px #000;pointer-events:none}' +
      '#pm-sk .s.e{border-style:dashed;opacity:.6}#pm-sk .s:active{transform:scale(.94)}' +
      '#pm-sk .g{width:34px;height:34px;border-radius:50%;background:rgba(20,24,40,.82);border:2px solid #c9b27a;color:#ffe9a8;font:bold 16px sans-serif;display:flex;align-items:center;justify-content:center;cursor:pointer}' +
      '#pm-skp{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;width:min(92vw,420px);max-height:80vh;background:#f6efdc;border:3px solid #7a5c2e;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.6);display:flex;flex-direction:column;font:14px sans-serif;color:#3a2c14}' +
      '#pm-skp h4{margin:0;padding:10px 12px;background:#7a5c2e;color:#fff;font-size:15px;display:flex;justify-content:space-between}#pm-skp h4 b{cursor:pointer;padding:0 6px}' +
      '#pm-skp .sl{display:flex;gap:8px;padding:10px 12px;border-bottom:1px solid #d8c9a6}' +
      '#pm-skp .sl div{width:50px;height:50px;border:2px solid #b89c64;border-radius:10px;background:#fff8e6;display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative}' +
      '#pm-skp .sl div.on{border-color:#d8451c;box-shadow:0 0 0 2px #ffb9a3}#pm-skp .sl img{width:38px;height:38px}#pm-skp .sl i{position:absolute;left:3px;top:0;font:bold 11px sans-serif;font-style:normal;color:#7a5c2e}' +
      '#pm-skp .ls{overflow:auto;padding:6px 8px;display:grid;grid-template-columns:1fr 1fr;gap:6px}' +
      '#pm-skp .ls button{display:flex;gap:6px;align-items:center;text-align:left;background:#fffdf5;border:1px solid #d8c9a6;border-radius:8px;padding:5px 6px;font:13px sans-serif;color:#3a2c14;cursor:pointer}' +
      '#pm-skp .ls button.u{background:#ffeab8;border-color:#b8863a}#pm-skp .ls img{width:30px;height:30px}#pm-skp .ls small{display:block;color:#8a7a58;font-size:11px}' +
      '#pm-skp .f{padding:6px 12px;font-size:12px;color:#8a7a58;border-top:1px solid #d8c9a6}' +
      '.pm-ring{position:absolute;left:0;top:0;pointer-events:none;border-radius:50%;z-index:3;border:3px solid #fff;box-shadow:0 0 12px currentColor}' +
      '@media (max-width:600px){#pm-sk{right:8px;bottom:122px;gap:6px}#pm-sk .s{width:50px;height:50px}}';
    document.head.appendChild(st);
  }
  function skBuild() {
    skStyle();
    var el = document.createElement('div'); el.id = 'pm-sk'; document.body.appendChild(el); skUI = el;
    skRender();
    if (!skKeyBound) {
      skKeyBound = true;
      window.addEventListener('keydown', function (e) {
        if (!S || !S.sk) return;
        var t = e.target, tn = t && t.tagName; if (tn === 'INPUT' || tn === 'TEXTAREA' || (t && t.isContentEditable)) return;
        var k = e.key; if (k >= '1' && k <= '4' && !e.ctrlKey && !e.metaKey && !e.altKey) { skCast(+k - 1); }
      });
    }
  }
  function skRender() {
    if (!skUI || !S || !S.sk) return;
    var h = '';
    for (var i = 0; i < 4; i++) {
      var id = S.sk.slots[i], m = id && skInfo(id);
      h += '<div class="s' + (m ? '' : ' e') + '" data-i="' + i + '"' + (m ? ' title="' + skName(id) + '"' : '') + '>' + (m ? '<img src="' + iconUrl(m.icon) + '" alt="">' : '') + '<span class="k">' + (i + 1) + '</span><div class="cd"></div><div class="ct"></div></div>';
    }
    h += '<div class="g" data-g="1" title="換技能">⚙</div>';
    skUI.innerHTML = h;
    skUI.onclick = function (ev) {
      var t = ev.target.closest('[data-i],[data-g]'); if (!t) return;
      if (t.getAttribute('data-g')) skPicker(); else skCast(+t.getAttribute('data-i'));
    };
  }
  function skPicker() {
    var old = document.getElementById('pm-skp'); if (old) { old.remove(); return; }
    var box = document.createElement('div'); box.id = 'pm-skp'; document.body.appendChild(box);
    function draw() {
      var s = S && S.sk; if (!s) { box.remove(); return; }
      var h = '<h4><span>技能設定（點格子再點技能）</span><b data-x="1">✕</b></h4><div class="sl">';
      for (var i = 0; i < 4; i++) { var id = s.slots[i], m = id && skInfo(id); h += '<div class="' + (i === skSel ? 'on' : '') + '" data-s="' + i + '"><i>' + (i + 1) + '</i>' + (m ? '<img src="' + iconUrl(m.icon) + '" alt="">' : '') + '</div>'; }
      h += '</div><div class="ls">';
      s.pool.forEach(function (id) {
        var m = skInfo(id), used = s.slots.indexOf(id) >= 0;
        h += '<button data-k="' + id + '" class="' + (used ? 'u' : '') + '"><img src="' + iconUrl(m.icon) + '" alt=""><span>' + skName(id) + '<small>冷卻 ' + m.cd.toFixed(1) + ' 秒</small></span></button>';
      });
      h += '</div><div class="f">技能沿用關卡的職業技能；傷害依角色裝備／等級計算。電腦按 1–4 也可施放。</div>';
      box.innerHTML = h;
    }
    box.onclick = function (ev) {
      var t = ev.target.closest('[data-x],[data-s],[data-k]'); if (!t) return;
      if (t.hasAttribute('data-x')) { box.remove(); return; }
      if (t.hasAttribute('data-s')) { skSel = +t.getAttribute('data-s'); draw(); return; }
      var id = t.getAttribute('data-k'), s = S.sk, at = s.slots.indexOf(id);
      if (at >= 0) s.slots[at] = s.slots[skSel];
      s.slots[skSel] = id; skSave(); skRender(); skSel = (skSel + 1) % 4; draw();
    };
    draw();
  }
  function skRing(x, y, r, color) {
    try {
      var el = document.createElement('div'); el.className = 'pm-ring'; el.style.color = color; el.style.borderColor = color;
      document.getElementById('lobby-labels').appendChild(el);
      var pl = S.pl, t0 = performance.now(), k0 = Math.max(40, r);
      (function st() {
        var k = (performance.now() - t0) / 450;
        if (k >= 1 || !S || S.pl !== pl) { el.remove(); return; }
        var w = k0 * (0.5 + k) * 0.9; el.style.width = el.style.height = w + 'px'; el.style.opacity = 1 - k;
        try { pl.placeAbove(el, x, y, 0); } catch (e) {}
        el.style.marginLeft = el.style.marginTop = (-w / 2) + 'px';
        requestAnimationFrame(st);
      })();
    } catch (e) {}
  }
  var EL_COLOR = { fire: '#ff7a3a', water: '#5ab8ff', wind: '#8affb0', earth: '#c9a066', holy: '#fff2a0', ghost: '#c8a0ff', shadow: '#b090e0', poison: '#9be04a', neutral: '#ffffff' };
  // ── 關卡引擎的特效 / 傷害數字：用關卡的 Game 類別當原型建一個「假世界」，直接呼叫關卡自己的 addNumber / addFx / placeOverlay ──
  var skW = null;
  function skWorld() {
    var pl = S && S.pl; if (!pl || !pl.world3d) return null;
    if (skW && skW._pl === pl) return skW;
    if (skW) { try { ['fxLayer', 'warnLayer', 'numberLayer'].forEach(function (k) { var c = skW[k]; c.removeFromParent(); c.destroy({ children: true }); }); } catch (e) {} skW = null; }
    var GC = window.roGameCls; if (!GC) return null;
    try {
      var C = pl.entityLayer.constructor, w = Object.create(GC.prototype);
      var host = window.roEs && window.roEs.stage; if (!host) return null;
      var lay = function () { var c = new C(); host.addChild(c); return c; };
      Object.assign(w, {
        _pl: pl, world3d: pl.world3d, entityLayer: pl.entityLayer, fxLayer: lay(), warnLayer: lay(), numberLayer: lay(),
        fx: [], numbers: [], projectiles: [], enemies: [], pickups: [], player: pl.player, hp: 100, time: 0, weapons: [], casts: [], cylinders: [],
        placeHpBars: function () {}, placePlayerBar: function () {}, shake: function () {}, schedule: function () {}
      });
      skW = new Proxy(w, { get: function (t, k) {
        if (k in t) return t[k];
        if (typeof k === 'symbol' || k === 'then') return undefined;
        return function () {};
      } });
      skW._pl = pl; return skW;
    } catch (e) { return null; }
  }
  window.roPlazaSkW = function () { return skW; };
  function stageNum(x, y, v, cls) {
    var w = skWorld(); if (!w) return false;
    var crit = cls === 'crit', n = w.addNumber(v, x, y, 50, crit ? 0xffe066 : cls === 'me' ? 0xff6a6a : 0xffffff, crit ? 1.8 : 1.6, crit);
    return !!n;
  }
  function skEffect(m, x, y, r) {
    var ok = false;
    try {
      var K = window.RO_K, cfg = K.cfg(m.id), w = skWorld();
      if (cfg && typeof cfg.fx === 'function' && w) {
        // 關卡內各技能的 fx 參數不同：0=無視覺、1=只吃 world(用 player 位置)、3/4=(world,x,y[,r])、5 且是 projectile=(world,起x,起y,終x,終y)
        var ar = cfg.fx.length, P = S.pl.player, before = w.fx.length, e = null;
        if (ar === 1) e = cfg.fx(w);
        else if (ar === 3 || ar === 4) e = cfg.fx(w, x, y, r);
        else if (ar === 5 && m.type === 'projectile') {   // 弓箭：(world, 起點, 終點, 左右, 飛行ms, 第幾支)
          var fl = (cfg.flight || 0.13) * 1000, gap = (cfg.gap || 0.05) * 1000;
          var shoot = function (i) { try { var ww = skWorld(); if (!ww) return; var ee = cfg.fx(ww, { x: P.x, y: P.y }, { x: x, y: y }, i % 2 ? -1 : 1, fl, i); if (ee && ee.view && ww.fx.indexOf(ee) < 0) ww.addFx(ee); } catch (er) {} };
          shoot(0); setTimeout(function () { shoot(1); }, gap + 30); e = null; before = -1;
        }
        if (e && e.view && w.fx.indexOf(e) < 0) w.addFx(e);
        ok = w.fx.length > before;
      }
    } catch (er) { ok = false; window.__pmErr = String(er && er.stack || er).slice(0, 300); }
    if (!ok) skRing(x, y, r, EL_COLOR[m.element] || '#fff');
  }
  function skSound(m, x, y) {
    var n = null; try { var cfg = window.RO_K.cfg(m.id); n = cfg && cfg.sound; } catch (e) {}
    if (typeof n !== 'string' || !hasSnd(n)) n = m.kind === 'magic' ? 'ef_napalmbeat' : m.kind === 'ranged' ? 'hit_arrow' : 'hit_sword';
    sfx(n, x, y, 0.9, 4);
  }
  function skBase(kind) {
    var c = S.c, lv = (c && c.level) || 1, cm = combatOf(c);
    var main = kind === 'melee' ? statOf(c, 'str') : Math.max(statOf(c, 'int'), statOf(c, 'dex'));
    var base = 5 + lv * 1.7 + main * 1.3, crit = Math.random() < 0.08, cmul = 1.7;
    if (cm) {
      var A = kind === 'magic' ? (cm.matk || 0) * (cm.powerMagic || 1) : kind === 'ranged' ? (cm.atkRanged || 0) * (cm.powerRanged || 1) : (cm.atk || 0) * (cm.powerMelee || 1);
      base = (5 + lv * 1.7 + A * 0.9) * (cm.damageMult || 1);
      crit = Math.random() < Math.max(0.05, cm.critChance || 0); cmul = cm.critMult || 1.6;
    }
    return { d: Math.max(1, Math.round(base * (0.85 + Math.random() * 0.3) * (crit ? cmul : 1))), crit: crit };
  }
  function skHit(t, d, cr, kind) {
    if (!S || t.st === 'dead' || t.e.removed) return;
    hitSnd(t, kind, cr);
    if (S.hostId === myId()) dmgMob(t, d, cr, myId());
    else { floatText(t.e.x, t.e.y, String(d), cr ? 'crit' : ''); t.e.hp = Math.max(1, t.e.hp - d); S.net.send('hit', { id: myId(), mid: t.mid, dmg: d }); }
  }
  function skToast(txt) {
    var el = document.createElement('div'); el.textContent = txt;
    el.style.cssText = 'position:fixed;left:50%;bottom:38%;transform:translateX(-50%);z-index:45;background:rgba(0,0,0,.7);color:#fff;padding:6px 14px;border-radius:14px;font:14px sans-serif;pointer-events:none';
    document.body.appendChild(el); setTimeout(function () { el.remove(); }, 900);
  }
  function skCast(i) {
    if (!S || !S.sk || S.hp <= 0) return;
    var id = S.sk.slots[i]; if (!id) { skPicker(); return; }
    var m = skInfo(id); if (!m) return;
    var now = performance.now(); if ((S.sk.cd[id] || 0) > now) return;
    var P = S.pl.player, reach = m.kind === 'melee' ? 115 : 340;
    var list = S.mobs.filter(function (q) { return q.st !== 'dead' && !q.e.removed; }).map(function (q) { return { q: q, d: dist(q.e.x, q.e.y, P.x, P.y) - (q.def.radius || 14) }; }).sort(function (a, b) { return a.d - b.d; });
    var tgt = list[0] && list[0].d <= reach ? list[0].q : null;
    if (!tgt) { skToast('範圍內沒有目標'); return; }
    S.sk.cd[id] = now + m.cd * 1000; S.sk.cdTotal[id] = m.cd * 1000;
    var cx = m.aura ? P.x : tgt.e.x, cy = m.aura ? P.y : tgt.e.y, radius = m.aura ? 150 : (m.type === 'aoe' || m.type === 'zone' ? 125 : 90);
    var victims = [], mul = m.mult, ticks = 1;
    if (m.type === 'single' || m.type === 'projectile') { victims = [tgt]; }
    else if (m.type === 'multi') { victims = list.filter(function (x) { return x.d <= reach; }).slice(0, 3).map(function (x) { return x.q; }); mul *= 0.8; }
    else { victims = S.mobs.filter(function (q) { return q.st !== 'dead' && !q.e.removed && dist(q.e.x, q.e.y, cx, cy) <= radius + (q.def.radius || 14); }).sort(function (a, b) { return dist(a.e.x, a.e.y, cx, cy) - dist(b.e.x, b.e.y, cx, cy); }).slice(0, 8); mul *= m.type === 'zone' ? 0.45 : m.type === 'orbit' ? 0.5 : 0.75; if (m.type === 'zone') ticks = 3; if (m.type === 'orbit') ticks = 2; }
    P.facingX = tgt.e.x - P.x; P.facingY = tgt.e.y - P.y;
    try { if (!P.moving) { if (m.kind === 'magic' && S.pl.classDef.castAction) P.cast(); else P.attack(); } } catch (er) {}
    skSound(m, P.x, P.y);
    setTimeout(function () { if (S) skEffect(m, cx, cy, radius); }, 120);
    victims.forEach(function (v, vi) {
      for (var tk = 0; tk < ticks; tk++) {
        setTimeout(function (vv) {
          var h = skBase(m.kind); skHit(vv, Math.max(1, Math.round(h.d * mul)), h.crit, m.kind);
        }, 260 + vi * 70 + tk * 450, v);
      }
    });
  }
  function skTick(dt) {
    if (!S) return;
    var w = skW; if (w) { try { w.time += dt; w.updateFxList(dt * 1000); w.placeOverlay(); } catch (er) { window.__pmErr = String(er && er.stack || er).slice(0, 300); } }
    if (!S.sk) { var c = S.c; if (!c || !c.job || !window.roSkillXT || !window.RO_K) return; S.sk = skLoad(c); S.sk.cd = {}; S.sk.cdTotal = {}; skBuild(); }
    var now = performance.now();
    if (skUI) {
      var cells = skUI.querySelectorAll('.s');
      for (var i = 0; i < cells.length; i++) {
        var id = S.sk.slots[i], left = id ? (S.sk.cd[id] || 0) - now : 0, tot = (id && S.sk.cdTotal[id]) || 1;
        var cd = cells[i].querySelector('.cd'), ct = cells[i].querySelector('.ct');
        if (left > 0) { cd.style.height = Math.min(100, left / tot * 100) + '%'; ct.textContent = (left / 1000).toFixed(left > 9500 ? 0 : 1); }
        else { cd.style.height = '0'; ct.textContent = ''; }
      }
    }
  }
  function skTeardown() {
    try { if (skUI) skUI.remove(); } catch (e) {} skUI = null;
    var p = document.getElementById('pm-skp'); if (p) p.remove();
    if (skW) { try { ['fxLayer', 'warnLayer', 'numberLayer'].forEach(function (k) { var c = skW[k]; c.removeFromParent(); c.destroy({ children: true }); }); } catch (e) {} }
    skW = null;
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
    try { skTick(dt); } catch (e) { window.__pmErr = e; }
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
    if (best < k * 0.3) { mo.stuck = (mo.stuck || 0) + dt; if (mo.stuck > 0.3) { mo.stuck = 0; mo.slide = (Math.random() < 0.5 ? 1 : -1) * (0.7 + Math.random() * 0.9); } }
    else mo.stuck = 0;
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
      if (s.t < sl.at || spawned >= 6 || s.mobs.length >= MAXLIVE) continue;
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
          if (td <= reach && mo.atkT <= 0 && mo.cd > 0 && !def.ranged) {   // 等攻擊冷卻時不要呆站：繞著目標慢慢走
            mo.orb = mo.orb || (Math.random() < 0.5 ? 1 : -1);
            var oa = Math.atan2(e.y - tg.y, e.x - tg.x) + mo.orb * 0.5, orr = Math.max(reach * 0.8, 30);
            walking = moveMob(mo, tg.x + Math.cos(oa) * orr, tg.y + Math.sin(oa) * orr, (def.speed || 70) * 0.5, dt) > 0.01;
            e.face(tg.x - e.x, tg.y - e.y);
          }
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
          var w = moveMob(mo, mo.wx, mo.wy, (def.speed || 70) * 0.85, dt);
          walking = w > 0.01;
          if (!walking || dist(e.x, e.y, mo.wx, mo.wy) < 6) { mo.walking = false; mo.wt = 0.1 + Math.random() * 0.9; }
        } else {
          mo.wt -= dt;
          if (mo.wt <= 0) { var a = Math.random() * 6.283, rr = 60 + Math.random() * 220; mo.wx = mo.hx + Math.cos(a) * rr; mo.wy = mo.hy + Math.sin(a) * rr; mo.walking = true; }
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

    // 走動時立刻解除出招動作鎖，腳步動畫不被卡住
    if (P && P.moving && P.castLock > 0) P.castLock = 0;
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
      if (mo.flashT > 0) { mo.flashT -= dt; if (mo.flashT <= 0) { try { e.view.tint = 0xffffff; } catch (er) {} } }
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
          try { if (!P.moving) { if (!melee && pl.classDef.castAction) P.cast(); else P.attack(); } } catch (er) {}   // 走動中邊走邊打，不播固定的出招動作（否則會像卡住）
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
