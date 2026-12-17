/* RO Survivors 私服：AI 隊友（關卡版）
 * 在廣場對話框打「邀請 阿晴」「阿晴 組隊」之類的話，就能把 AI 玩家加進隊伍（最多 4 位）；
 * 打「阿晴 離隊」「全部離隊」移除。進入任何關卡時，隊裡的 AI 會出現在你身邊，跟著你、自動攻擊附近的怪。
 * 隊伍只維持一次關卡：進關卡時 AI 入場並解散名單，結束或退出後需重新邀請。
 * 純單機行為：AI 隊友不會受傷、不會搶掉落／經驗，也不會影響存檔或其他玩家。
 * 由主程式在每個關卡畫面更新時呼叫 window.roAllyFrame(game, dt, mode)。
 */
(function () {
  'use strict';
  if (window.roAllyFrame) return;

  var KEY = 'roAllyParty';
  var MAX = 4;
  var ROLE = {
    mage:      { range: 340, cd: 1.1,  mult: 1.25, speed: 175, keep: 150, anim: 'cast' },
    archer:    { range: 380, cd: 0.9,  mult: 1.0,  speed: 185, keep: 160, anim: 'attack' },
    thief:     { range: 62,  cd: 0.55, mult: 0.85, speed: 235, keep: 90,  anim: 'attack', chase: 420 },
    acolyte:   { range: 230, cd: 1.4,  mult: 0.6,  speed: 170, keep: 110, anim: 'cast', heal: true },
    swordsman: { range: 72,  cd: 0.8,  mult: 1.5,  speed: 200, keep: 100, anim: 'attack', chase: 380 }
  };
  // 技能：unlock=需要的玩家等級；cd 秒；n=最多打幾隻；r=範圍半徑；m=傷害倍率
  var SKILLS = {
    mage:      [{ unlock: 1, cd: 5,  n: 3, r: 110, m: 2.6, anim: 'cast' }, { unlock: 6, cd: 12, n: 6, r: 200, m: 4.5, anim: 'cast' }, { unlock: 14, cd: 20, n: 10, r: 280, m: 8, anim: 'cast' }],
    archer:    [{ unlock: 1, cd: 3.5, n: 1, r: 0,   m: 2.8, anim: 'attack', hits: 2 }, { unlock: 6, cd: 10, n: 5, r: 160, m: 3.5, anim: 'attack' }, { unlock: 14, cd: 18, n: 8, r: 240, m: 6, anim: 'attack', hits: 2 }],
    thief:     [{ unlock: 1, cd: 4,  n: 1, r: 0,   m: 3.2, anim: 'rush', hits: 2 }, { unlock: 6, cd: 9, n: 3, r: 110, m: 3.6, anim: 'rush' }, { unlock: 14, cd: 16, n: 6, r: 160, m: 6.5, anim: 'rush', hits: 2 }],
    acolyte:   [{ unlock: 1, cd: 5,  n: 2, r: 100, m: 2.2, anim: 'cast' }, { unlock: 6, cd: 11, n: 5, r: 180, m: 3.5, anim: 'cast' }, { unlock: 14, cd: 20, n: 8, r: 240, m: 5.5, anim: 'cast' }],
    swordsman: [{ unlock: 1, cd: 4,  n: 1, r: 0,   m: 3.4, anim: 'attack' }, { unlock: 6, cd: 9, n: 6, r: 140, m: 3.8, anim: 'attack' }, { unlock: 14, cd: 16, n: 10, r: 200, m: 7, anim: 'attack' }]
  };
  var FXK = {
    mage: ['fire', 'blaze', 'thunder'], archer: ['wood', 'slash', 'gold'], thief: ['dark', 'venom', 'dark'],
    acolyte: ['holy', 'holy', 'gold'], swordsman: ['slash', 'dust', 'blaze']
  };
  var RING = { mage: 0xff8040, archer: 0x80e060, thief: 0xb060ff, acolyte: 0xfff0a0, swordsman: 0xffd070 };
  function fxAt(g, kind, x, y, r, quiet) {
    try { var K = window.roAllyKit && window.roAllyKit(); if (K && K.fx) K.fx(g, kind, x, y, r, quiet); } catch (e) { window.__allyErr = e; }
  }
  function ringAt(g, x, y, r, color) {
    try { var K = window.roAllyKit && window.roAllyKit(); if (K && K.ring) g.addFx(K.ring(x, y, r, color, 450)); } catch (e) { window.__allyErr = e; }
  }
  var SLOT = [[-120, 40], [120, 40], [-70, -90], [70, -90]];

  function npcs() { return (window.__roNpc && window.__roNpc.npcs) || window.__roNpcList || []; }
  function load() { try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  window.roAllyParty = load();

  // ---- 廣場聊天指令 ----
  // 回傳 {n, text} 供廣場 AI 說話；沒有命中指令回傳 null
  window.roAllyChat = function (text) {
    text = String(text || '');
    var list = npcs();
    var named = list.filter(function (n) { return text.indexOf(n.name) >= 0; });
    var invite = /(邀請|組隊|入隊|加入|一起|帶我|跟我|party)/i.test(text);
    var leave = /(離隊|退隊|解散|不用了|回去|退出)/.test(text);
    var all = /(全部|所有人|大家)/.test(text);
    var p = window.roAllyParty;
    if (leave && (named.length || all)) {
      var gone = all ? p.slice() : named.map(function (n) { return n.key; });
      window.roAllyParty = p.filter(function (k) { return gone.indexOf(k) < 0; });
      save(window.roAllyParty);
      var n0 = list.filter(function (n) { return gone.indexOf(n.key) >= 0; })[0] || list[0];
      return n0 ? { n: n0, text: all ? '好～我們先各忙各的，需要再叫我' : '好的，那我先離隊囉，下次再一起' } : null;
    }
    if (invite && named.length && !/(離隊|退隊|解散)/.test(text)) {
      var n = named[0];
      if (p.indexOf(n.key) >= 0) return { n: n, text: '我已經在隊伍裡了喔，進關卡我就會跟著你' };
      if (p.length >= MAX) return { n: n, text: '隊伍滿了（最多 ' + MAX + ' 位 AI），先請別人離隊吧' };
      p.push(n.key); save(p);
      return { n: n, text: ['好啊！進關卡我就會跟著你', '沒問題，我來幫你輸出（笑）', '收到，下一關帶我一起吧！'][Math.floor(Math.random() * 3)] };
    }
    return null;
  };

  // ---- 關卡內 ----
  function spawn(g, st) {
    var K = window.roAllyKit && window.roAllyKit();
    if (!K) { st.dead = true; return; }
    var keys = window.roAllyParty.slice(0, MAX);
    // 隊伍只管這一次關卡：開打後立刻解散名單，關卡結束／退出後要重新邀請
    window.roAllyParty = []; save([]);
    keys.forEach(function (key, i) {
      var n = npcs().filter(function (x) { return x.key === key; })[0];
      if (!n) return;
      var look = n.look;
      try { if (window.__roNpc && window.__roNpc.refresh) window.__roNpc.refresh(n); } catch (e) {}
      K.build(look.job, look, look.equip).then(function (def) {
        if (st.over) return;
        var cl; try { cl = K.cls(look.job); } catch (e0) {} if (!cl) cl = K.cls(n.base);
        var c = new K.Char(cl, def);
        var s = SLOT[i % SLOT.length];
        c.x = g.player.x + s[0]; c.y = g.player.y + s[1];
        c.view.x = c.x; c.view.y = c.y;
        g.entityLayer.addChild(c.view);
        st.list.push({ c: c, n: n, role: ROLE[n.base || look.job] || ROLE.swordsman, slot: i % SLOT.length, cd: 0.5 + i * 0.2, pending: 0, hit: null, hits: [], scd: [2 + i, 5 + i, 9 + i], heal: 3 });
      }).catch(function (e) { window.__allyErr = e; });
    });
  }

  function walkable(g, x, y) {
    try { if (g.walk && typeof g.walk.walkable === 'function') return !!g.walk.walkable(x, y); } catch (e) {}
    return true;
  }

  function dmgFor(g, a, e) {
    var lvl = g.level || 1;
    var base = (5 + lvl * 3.2) * a.role.mult * (1 + Math.min(lvl, 30) * 0.04);
    if (a.mul == null) {   // 隊友的進度、主屬性、技能點越高，打得越痛（每隻隊友只算一次）
      a.mul = 1;
      try { var R = window.__roNpc; a.mul = 1 + Math.min(60, R.prog(a.n)) * 0.012 + R.mainStat(a.n) * 0.008 + R.talentPts(a.n) * 0.01; } catch (e2) {}
    }
    base *= a.mul;
    var mh = e.maxHp || 30;
    if (mh > 1500) base = Math.max(base, mh * 0.0025 * a.role.mult);
    return Math.max(1, Math.round(base));
  }

  function clean(st) {
    st.over = true;
    st.list.forEach(function (a) { try { if (a.c.view.parent) a.c.view.parent.removeChild(a.c.view); a.c.view.destroy({ children: true }); } catch (e) {} });
    st.list = [];
  }

  window.roAllyFrame = function (g, dt, mode) {
    var st = window.__allySt;
    if (st && st.g !== g) { clean(st); st = window.__allySt = null; }
    if (!st) {
      if (!window.roAllyParty.length) return;
      st = window.__allySt = { g: g, list: [], over: false };
      spawn(g, st);
    }
    if (st.dead || mode !== 'playing' || !g.player) return;
    var P = g.player, enemies = g.enemies || [];
    st.list.forEach(function (a) {
      var c = a.c, R = a.role;
      // 自主行動：自己找最近的怪衝過去打；沒怪時在玩家附近隨意逛，不貼著玩家
      var dp = Math.hypot(P.x - c.x, P.y - c.y);
      var seek = R.chase ? 800 : 650, leash = R.chase ? 1150 : 950;
      var best = null, bd = 1e9;
      for (var i = 0; i < enemies.length; i++) {
        var e = enemies[i]; if (!e || e.dead) continue;
        var d = Math.hypot(e.x - c.x, e.y - c.y);
        if (d < bd && d < seek && Math.hypot(e.x - P.x, e.y - P.y) < leash) { bd = d; best = e; }
      }
      var rr = R.range + ((best && best.def && best.def.radius) || 14);
      if (dp > 1700) { var s0 = SLOT[a.slot]; c.x = P.x + s0[0]; c.y = P.y + s0[1]; dp = Math.hypot(P.x - c.x, P.y - c.y); }
      var tx = c.x, ty = c.y, stop = false, spd = 1;
      if (best) {
        if (bd > Math.max(R.range * 0.55, 24)) { tx = best.x; ty = best.y; } else stop = true;
      } else if (dp > 1000) { tx = P.x; ty = P.y; spd = 1.6; }
      else {
        a.wt = (a.wt || 0) - dt;
        if (!a.wp || a.wt <= 0 || Math.hypot(a.wp.x - c.x, a.wp.y - c.y) < 20) {
          var ang = Math.random() * Math.PI * 2, rad = 160 + Math.random() * 260;
          a.wp = { x: P.x + Math.cos(ang) * rad, y: P.y + Math.sin(ang) * rad * 0.8 };
          a.wt = 3 + Math.random() * 3;
        }
        tx = a.wp.x; ty = a.wp.y; spd = 0.6;
        if (Math.random() < 0.002) stop = true;
      }
      var dx = tx - c.x, dy = ty - c.y, dl = Math.hypot(dx, dy) || 1, mx = 0, my = 0;
      if (!stop && dl > 12) {
        var sp = R.speed * spd * dt;
        mx = dx / dl; my = dy / dl;
        var nx = c.x + mx * sp, ny = c.y + my * sp;
        if (walkable(g, nx, ny)) { c.x = nx; c.y = ny; }
        else if (walkable(g, nx, c.y)) { c.x = nx; my = 0; }
        else if (walkable(g, c.x, ny)) { c.y = ny; mx = 0; }
        else { mx = 0; my = 0; }
      }
      // 攻擊
      a.cd -= dt;
      for (var q = a.hits.length - 1; q >= 0; q--) {
        var H = a.hits[q]; H.t -= dt;
        if (H.t <= 0) {
          a.hits.splice(q, 1);
          if (H.fx && H.e) fxAt(g, H.fx.kind, H.e.x, H.e.y, H.fx.r, H.fx.q);
          if (H.m > 0 && H.e && !H.e.dead) { try { g.damageEnemy(H.e, Math.max(1, Math.round(dmgFor(g, a, H.e) * H.m)), { src: 'ally', part: 'ally', power: 1, fromX: c.x, fromY: c.y }); } catch (er) { window.__allyErr = er; } }
        }
      }
      var used = false;
      if (best && bd <= rr * 1.15) {
        // 技能：由高階往低階檢查，冷卻好就放
        var SK = SKILLS[a.n.base || a.n.look.job] || SKILLS[c.__job] || [];
        for (var k = SK.length - 1; k >= 0 && !used; k--) {
          var sk = SK[k]; a.scd[k] = (a.scd[k] === undefined ? 0 : a.scd[k]) - dt;
          if ((g.level || 1) >= sk.unlock && a.scd[k] <= 0 && bd <= Math.max(rr, sk.r) * 1.15) {
            a.scd[k] = sk.cd; used = true; a.cd = 0.5;
            c.facingX = best.x - c.x; c.facingY = best.y - c.y;
            try { if (sk.anim === 'cast') c.cast(); else if (sk.anim === 'rush' && c.rush) c.rush(); else c.attack(); } catch (er) {}
            var tg = [best];
            if (sk.n > 1) {
              enemies.slice().filter(function (e2) { return e2 && !e2.dead && e2 !== best && Math.hypot(e2.x - best.x, e2.y - best.y) <= sk.r; })
                .sort(function (u, v) { return Math.hypot(u.x - best.x, u.y - best.y) - Math.hypot(v.x - best.x, v.y - best.y); })
                .slice(0, sk.n - 1).forEach(function (e2) { tg.push(e2); });
            }
            var job = a.n.base || a.n.look.job, kind = (FXK[job] || FXK.swordsman)[k], fr = sk.r || 55;
            ringAt(g, c.x, c.y, 50 + k * 25, RING[job] || 0xffffff);
            if (sk.n > 1) a.hits.push({ e: best, t: 0.16, m: 0, fx: { kind: kind, r: fr, q: k === 0 } });
            tg.forEach(function (e2, ti) {
              if (sk.n <= 1 || ti > 0 && k === 0) a.hits.push({ e: e2, t: 0.16 + ti * 0.04, m: 0, fx: { kind: kind, r: fr > 80 ? 60 : fr, q: true } }); for (var hh = 0; hh < (sk.hits || 1); hh++) a.hits.push({ e: e2, t: 0.18 + ti * 0.05 + hh * 0.15, m: sk.m / (sk.hits || 1) }); });
            // 補師技能同時治療玩家
            if (R.heal) { try { var mhx = g.stats && g.stats.maxHp; if (mhx && g.hp > 0 && g.hp < mhx) g.hp = Math.min(mhx, g.hp + mhx * (0.05 + k * 0.04)); } catch (er) {} }
          }
        }
      }
      if (!used && best && bd <= rr && a.cd <= 0) {
        a.cd = R.cd;
        c.facingX = best.x - c.x; c.facingY = best.y - c.y;
        try { if (R.anim === 'cast') c.cast(); else c.attack(); } catch (er) {}
        a.hits.push({ e: best, t: 0.18, m: 1, fx: { kind: (FXK[a.n.base || a.n.look.job] || FXK.swordsman)[0], r: 34, q: true } });
      }
      // 補師：偶爾幫玩家補血
      if (R.heal) {
        a.heal -= dt;
        if (a.heal <= 0) {
          a.heal = 6;
          try { var mh2 = g.stats && g.stats.maxHp; if (mh2 && g.hp > 0 && g.hp < mh2) g.hp = Math.min(mh2, g.hp + mh2 * 0.04); } catch (er) {}
        }
      }
      try {
        if (mx || my) c.update(dt, mx, my); else c.update(dt, 0, 0);
        c.view.x = c.x; c.view.y = c.y;
        if (c.view.zIndex !== undefined) c.view.zIndex = c.y;
      } catch (er) { window.__allyErr = er; }
    });
  };
})();
