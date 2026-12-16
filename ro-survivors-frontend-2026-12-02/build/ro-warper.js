/* 普隆德拉廣場的「傳送員」NPC：列出目前所有可以前往的野外／地下城地圖，點一下就飛過去。 */
(function () {
  'use strict';
  var ID = 'warper', SPRITE = 'npc_counselor', DX = 237, DY = 324;   // 相對廣場中心的位置（遠征隊長旁邊）
  var EXCLUDE = { prontera: 1, prontera_plaza: 1 };
  var box = null;

  (function css() {
    var st = document.createElement('style');
    st.textContent = '#rwp{position:fixed;inset:0;z-index:60;background:rgba(8,12,24,.55);display:flex;align-items:center;justify-content:center;font:14px/1.4 sans-serif}' +
      '#rwp .p{width:min(560px,94vw);max-height:84vh;display:flex;flex-direction:column;background:#f6efe0;color:#2b2418;border:2px solid #7a5c2e;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.5);overflow:hidden}' +
      '#rwp .h{display:flex;align-items:center;gap:8px;padding:10px 14px;background:#7a5c2e;color:#fff;font-weight:bold;font-size:16px}' +
      '#rwp .h span{flex:1}#rwp .h button{background:none;border:0;color:#fff;font-size:20px;cursor:pointer}' +
      '#rwp .s{padding:8px 12px;display:flex;gap:6px;flex-wrap:wrap;border-bottom:1px solid #d8c9a6}' +
      '#rwp input{flex:1;min-width:120px;padding:6px 8px;border:1px solid #b9a578;border-radius:6px;font-size:14px}' +
      '#rwp .t{padding:5px 10px;border:1px solid #b9a578;background:#fff8e6;border-radius:6px;cursor:pointer;font-size:13px}' +
      '#rwp .t.on{background:#7a5c2e;color:#fff;border-color:#7a5c2e}' +
      '#rwp .l{overflow:auto;padding:10px 12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}' +
      '#rwp .l button{padding:8px 6px;border:1px solid #c9b98f;background:#fffdf5;border-radius:8px;cursor:pointer;text-align:left;font-size:13px;color:#2b2418}' +
      '#rwp .l button:hover{background:#ffeab8;border-color:#7a5c2e}#rwp .l small{display:block;color:#8a7a58;font-size:11px}' +
      '#rwp .e{grid-column:1/-1;text-align:center;color:#8a7a58;padding:14px}#rwp .f{padding:6px 12px;font-size:12px;color:#8a7a58;border-top:1px solid #d8c9a6}';
    document.head.appendChild(st);
  })();

  function kind(id) { return /_fild|field|^moonfild|^tra_fild/.test(id) ? 'f' : /dun|maze|sewb|sewer|cave|pryd|sphinx|pyramid|abyss|tower|bunker|ruins|prison|cas|mjolnir|treasure|rockmi|rockrdg|orcs|glast|gl_|c_tower/.test(id) ? 'd' : 'o'; }
  function list() {
    var F = window.roFieldWarps || {}, H = F.H || {}, N = F.N || {}, out = [];
    Object.keys(H).forEach(function (id) { if (!EXCLUDE[id]) out.push({ id: id, name: N[id] || id, k: kind(id) }); });
    var zh = function (t) { return /[\u4e00-\u9fff]/.test(t) ? 0 : 1; };
    out.sort(function (a, b) { return (zh(a.name) - zh(b.name)) || a.name.localeCompare(b.name, 'zh-Hant', { numeric: true }); });
    return out;
  }
  function close() { if (box) { box.remove(); box = null; } document.removeEventListener('keydown', onKey, true); }
  function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }

  function go(m) {
    close();
    var H = (window.roFieldWarps && window.roFieldWarps.H[m.id]) || 400;
    fetch('./assets/maps/' + m.id + '/map.json').then(function (r) { return r.json(); }).then(function (j) {
      var w = (j.collision && j.collision.w) || 400, h = (j.collision && j.collision.h) || H;
      return { sx: Math.floor(w / 2), sy: Math.floor(h / 2) };
    }).catch(function () { return { sx: 200, sy: Math.floor(H / 2) }; }).then(function (c) {
      if (window.roGoField) window.roGoField(m.id, c, m.name);
    });
  }

  function open() {
    close();
    var all = list(), tab = 'a', q = '';
    box = document.createElement('div'); box.id = 'rwp';
    box.innerHTML = '<div class="p"><div class="h"><span>🪽 傳送員　選擇目的地</span><button aria-label="關閉">✕</button></div>' +
      '<div class="s"><input placeholder="搜尋地圖名稱…"><button class="t on" data-k="a">全部</button><button class="t" data-k="f">野外</button><button class="t" data-k="d">地下城</button><button class="t" data-k="o">其他</button></div>' +
      '<div class="l"></div><div class="f"></div></div>';
    document.body.appendChild(box);
    var L = box.querySelector('.l'), inp = box.querySelector('input'), foot = box.querySelector('.f');
    function draw() {
      var rows = all.filter(function (m) { return (tab === 'a' || m.k === tab) && (!q || (m.name + ' ' + m.id).toLowerCase().indexOf(q) >= 0); });
      L.innerHTML = '';
      if (!rows.length) { L.innerHTML = '<div class="e">找不到符合的地圖</div>'; }
      rows.forEach(function (m) {
        var b = document.createElement('button'); b.innerHTML = '<b></b><small></small>';
        b.firstChild.textContent = m.name; b.lastChild.textContent = m.id;
        b.addEventListener('click', function () { go(m); });
        L.appendChild(b);
      });
      foot.textContent = '共 ' + rows.length + ' 張地圖（點一下就會飛過去；到了地圖裡也能用蒼蠅翅膀隨機瞬移）';
    }
    box.addEventListener('mousedown', function (e) { if (e.target === box) close(); });
    box.querySelector('.h button').addEventListener('click', close);
    inp.addEventListener('input', function () { q = inp.value.trim().toLowerCase(); draw(); });
    box.querySelectorAll('.t').forEach(function (t) { t.addEventListener('click', function () {
      tab = t.getAttribute('data-k'); box.querySelectorAll('.t').forEach(function (x) { x.classList.toggle('on', x === t); }); draw(); }); });
    document.addEventListener('keydown', onKey, true);
    draw();
  }
  window.roWarperOpen = open;

  setInterval(function () {
    try {
      if (window.roSouth) return;
      var N = window.__roNpc, pl = N && N.plaza;
      if (!pl || !pl.npcs || typeof pl.addNpc !== 'function' || !pl.walk) return;
      if (pl.npcs.some(function (n) { return n.id === ID; }) || pl.__roWarperAdding) return;
      pl.__roWarperAdding = true;
      pl.addNpc(ID, SPRITE, '傳送員', '和傳送員交談', DX, DY, 2, open);
      setTimeout(function () { pl.__roWarperAdding = false; }, 15000);
    } catch (e) { console.warn('roWarper', e); }
  }, 700);
})();
