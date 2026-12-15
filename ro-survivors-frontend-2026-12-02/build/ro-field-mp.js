/* 野外同圖玩家：每張野外圖一個即時頻道，互相看得到對方的位置與外觀（怪物各自獨立，不同步） */
(function () {
  'use strict';
  var ch = null, chMap = null, db = null, me = null, joining = false, peers = {}, self = null, sendAt = 0, lastX = 0, lastY = 0, lastMx = 0, lastMy = 0, lookAt = 0, fails = 0;
  var SPEED = 150;
  function kit() { return window.roAllyKit && window.roAllyKit(); }
  function dropPeer(id) {
    var p = peers[id]; if (!p) return;
    try { if (p.c && p.c.view) { if (p.c.view.parent) p.c.view.parent.removeChild(p.c.view); p.c.view.destroy({ children: true }); } } catch (e) {}
    delete peers[id];
  }
  function leave() {
    Object.keys(peers).forEach(dropPeer);
    try { if (ch && db) db.removeChannel(ch); } catch (e) {}
    ch = null; chMap = null;
  }
  function peer(id) { return peers[id] || (peers[id] = { id: id, x: 0, y: 0, tx: 0, ty: 0, mx: 0, my: 0, seen: Date.now(), name: '', look: null, c: null, building: false, g: null }); }
  async function join(map) {
    if (joining || fails > 3) return;
    joining = true;
    try {
      var cli = await window.roPlazaClient();
      if (!cli || !cli.user) { fails = 99; return; }
      db = cli.db; me = cli.user.id;
      var c = db.channel('ro-field-v1-' + map, { config: { presence: { key: me }, broadcast: { self: false } } });
      c.on('broadcast', { event: 'mv' }, function (m) {
        var d = m && m.payload; if (!d || !d.id || d.id === me) return;
        var p = peer(d.id); p.tx = d.x; p.ty = d.y; p.mx = d.mx || 0; p.my = d.my || 0; p.seen = Date.now();
        if (!p.c) { p.x = d.x; p.y = d.y; }
        if (d.look) { p.look = d.look; p.name = d.name || p.name; }
      });
      c.on('presence', { event: 'leave' }, function (m) {
        (m && m.leftPresences || []).forEach(function (x) { if (x && x.key) dropPeer(x.key); });
      });
      ch = c; chMap = map;
      c.subscribe();
    } catch (e) { fails++; console.warn('field-mp', e); }
    finally { joining = false; }
  }
  function build(g, p) {
    var K = kit(); if (!K || !p.look || p.building || p.c) return;
    p.building = true;
    K.build(p.look.job, p.look, p.look.equip).then(function (def) {
      if (!peers[p.id] || !g.entityLayer) return;
      var c = new K.Char(K.cls(p.look.job), def);
      c.x = p.x; c.y = p.y; c.view.x = c.x; c.view.y = c.y;
      g.entityLayer.addChild(c.view); p.c = c; p.g = g;
    }).catch(function (e) { console.warn('field-mp build', e); }).then(function () { p.building = false; });
  }
  function frame(g, dt, mode) {
    var sid = g && g.stageId || '';
    if (sid.indexOf('field_') !== 0 || !g.player) { if (ch) leave(); return; }
    var map = sid.slice(6), now = Date.now();
    if (chMap !== map) { if (ch) leave(); join(map); return; }
    if (!ch) return;
    var P = g.player;
    // 自己的位置：約每 150ms 廣播一次，外觀每 3 秒帶一次
    if (now - sendAt > 150) {
      var dx = P.x - lastX, dy = P.y - lastY, l = Math.hypot(dx, dy);
      lastMx = l > 1 ? dx / l : 0; lastMy = l > 1 ? dy / l : 0; lastX = P.x; lastY = P.y; sendAt = now;
      var pl = { id: me, x: Math.round(P.x), y: Math.round(P.y), mx: +lastMx.toFixed(2), my: +lastMy.toFixed(2) };
      if (now - lookAt > 3000) {
        lookAt = now;
        if (window.__roFieldSelf) { pl.look = window.__roFieldSelf.look; pl.name = window.__roFieldSelf.name; }
      }
      try { ch.send({ type: 'broadcast', event: 'mv', payload: pl }); } catch (e) {}
    }
    Object.keys(peers).forEach(function (id) {
      var p = peers[id];
      if (now - p.seen > 8000) { dropPeer(id); return; }
      if (!p.c) { build(g, p); return; }
      var dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy), mx = 0, my = 0;
      if (d > 600) { p.x = p.tx; p.y = p.ty; }
      else if (d > 4) { var step = Math.min(d, Math.max(SPEED, d * 3) * dt); p.x += dx / d * step; p.y += dy / d * step; mx = dx / d; my = dy / d; }
      p.c.x = p.x; p.c.y = p.y;
      try { p.c.update(dt, mx, my); p.c.view.x = p.x; p.c.view.y = p.y; if (p.c.view.zIndex !== undefined) p.c.view.zIndex = p.y; } catch (e) {}
    });
  }
  // 自己的外觀／名字：在廣場時記下來，進野外戰鬥時用
  setInterval(function () {
    try {
      var N = window.__roNpc, pl = N && N.plaza;
      if (pl && pl.net && typeof pl.net.state === 'function') { var s = pl.net.state(); if (s && s.look) window.__roFieldSelf = { name: s.name, look: s.look }; }
      if (!window.roGame || !window.roGame()) { if (ch) leave(); }
    } catch (e) {}
    if (window.roAddFrameHook && !window.__mpReg) { window.__mpReg = 1; window.roAddFrameHook(frame); }
  }, 500);
  window.__roFieldMp = { peers: peers, frame: frame };
})();
