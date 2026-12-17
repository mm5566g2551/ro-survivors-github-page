/* RO Survivors 私服：仿真人 AI 玩家（廣場版）
 * 5 位常駐 AI 冒險者：在廣場走動、聊天、回應玩家、依時間推進關卡進度。
 * 完全在每個玩家的瀏覽器內「依時間決定」：位置、台詞、進度都由 (時間, 角色種子) 的雜湊算出，
 * 所以每台裝置看到的是同一個畫面，不需要伺服器、不花錢。
 * 對外只有一個入口：window.roNpcAttach(plaza)（由主程式進廣場時呼叫）。
 * 若有人直接問「你是不是 AI／機器人」，他們會老實回答。
 */
(function () {
  'use strict';
  if (window.roNpcAttach) return;

  var EPOCH = Date.UTC(2026, 11, 14, 0, 0, 0);
  var SEG = 40000;          // 每段行程 40 秒：走過去 + 停留
  var SPEED = 62;           // 像素/秒
  var TICK = 150;           // 位置更新間隔 (ms)
  var AI_TAG = false;       // true 的話名字後面加 (AI)

  var STAGES = ['普隆德拉原野', '普隆德拉下水道', '沉沒的船', '拜拉島', '波利森林', '波利洞窟', '普隆德拉城堡',
    '吉芬原野', '哥布林營地', '哥布林王座', '摩洛克金字塔', '艾音貝赫礦山', '吉芬地下城', '時計塔', '深淵湖',
    '格拉斯海姆', '尼芙菲姆', '天津', '吉芬尼亞', '雷神火山', '達納托斯之塔', '朱諾遺跡', '齊爾的機械工廠',
    '生體工學研究所', '研究所最深處', '索格拉特沙漠', '螞蟻地獄', '人面獅身像', '次元裂縫'];

  var NPCS = window.__roNpcList = [
    { key: 'qing', name: '阿晴', seed: 11, pace: 21, start: 12, look: { job: 'mage', gender: 'f', hair: 3, hairColor: 2, cloth: 0, equip: { weapon: 1601 } },
      idle: ['今天運氣好像不錯～', '有人要一起打關卡嗎？', '魔力藥水快沒了，等等去補貨', '廣場的噴水池好好看喔', '我法師血很薄，拜託大家罩我一下 XD', '剛剛有人從我旁邊衝過去，嚇到'],
      prog: ['我現在在打{stage}，怪好多', '{stage}我還卡著，有人有推薦的配點嗎', '昨天終於過了{prev}，今天挑戰{stage}'],
      done: ['終於過了{stage}！！', '{stage}通關～好累但好開心'] },
    { key: 'dong', name: '凜冬', seed: 23, pace: 26, start: 15, look: { job: 'archer', gender: 'm', hair: 5, hairColor: 1, cloth: 0, equip: { weapon: 1701 } },
      idle: ['嗯', '看了一下攻略，還是自己摸索比較有趣', '箭要補了', '今天不想講話……騙你的', '誰有多的卡片可以換？', '站著發呆也是一種休息'],
      prog: ['{stage}的王有點難，要走位', '我在推{stage}', '{prev}過了，{stage}還在試'],
      done: ['{stage}過了。', '搞定{stage}，下一個'] },
    { key: 'kuro', name: 'Kuro', seed: 37, pace: 19, start: 9, look: { job: 'thief', gender: 'm', hair: 2, hairColor: 0, cloth: 0, equip: { weapon: 1201 } },
      idle: ['欸欸，有人看到我的錢包嗎（開玩笑）', '今天也是閒晃的一天', '誰要跟我賭一把', '我剛剛在想晚餐吃什麼', '這邊風景不錯，先蹲一下', '好無聊喔來個人聊天啦'],
      prog: ['{stage}好玩欸，怪一直衝過來', '我剛進{stage}就被打趴 哈哈', '{prev}還行，{stage}有點硬'],
      done: ['{stage}過關！！爽！', '耶 {stage} 拿下'] },
    { key: 'seal', name: '小海豹', seed: 41, pace: 30, start: 6, look: { job: 'acolyte', gender: 'f', hair: 8, hairColor: 4, cloth: 0, equip: { weapon: 1501 } },
      idle: ['大家要注意補血喔～', '我是新手，請多指教', '好想快點變強', '這裡人好多好熱鬧', '有人知道哪裡可以刷錢嗎？', '今天還沒吃東西……'],
      prog: ['我在打{stage}，我好怕王', '{stage}終於有點起色了', '有人{stage}能帶我一起嗎？'],
      done: ['嗚嗚終於過{stage}了！', '{stage}通過了！謝謝大家的建議'] },
    { key: 'k', name: '老K', seed: 53, pace: 24, start: 18, look: { job: 'swordsman', gender: 'm', hair: 6, hairColor: 3, cloth: 0, equip: { weapon: 1101, shield: 2101 } },
      idle: ['年輕人，打關卡要穩，不要貪', '我這把劍用很久了', '今天先逛逛，晚點再衝', '裝備不是越貴越好，要搭得對', '以前這裡可沒這麼多人', '各位晚安啊——現在是白天？'],
      prog: ['{stage}我打過好幾輪了，有手感', '{prev}過了，{stage}慢慢磨', '在推{stage}，不急'],
      done: ['{stage}穩穩過。', '又一關，{stage}收下'] }
  ];

  // ---------- 小工具 ----------
  function hash(a, b, c) {         // 回傳 [0,1) 的確定性雜湊
    var h = (a * 374761393 + (b | 0) * 668265263 + (c | 0) * 2147483647) | 0;
    h = (h ^ (h >>> 13)) * 1274126177 | 0;
    h = (h ^ (h >>> 16)) >>> 0;
    return h / 4294967296;
  }
  function pick(arr, r) { return arr[Math.floor(r * arr.length) % arr.length]; }
  function fill(s, v) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return v[k] != null ? v[k] : ''; }); }
  function strHash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }

  // ---- 進度：不再封頂。prog 是累積進度（會一直往上），關卡名稱用 prog 對 STAGES 取餘數做「周回」 ----
  function prog(n, t) {
    var days = (t - EPOCH) / 86400000;
    return Math.max(0, n.start + Math.floor(days * 24 / n.pace));
  }
  function stageIndex(n, t) { return prog(n, t) % STAGES.length; }
  function levelOf(p) { return Math.min(99, 8 + p * 2); }
  // ---- 全身裝備（每個職業一條由弱到強的階梯；道具 ID 來自遊戲自己的道具表）：[id, 需要等級(, 是否雙手)] ----
  var GEAR = {"swordsman":{"w":[[1101,2,0],[1104,2,0],[1105,2,0],[1108,2,0],[1107,2,0],[1110,14,0],[1124,5,0],[1125,14,0],[1131,40,0],[1133,40,0],[13435,40,0],[1127,27,0],[1126,27,0],[1128,27,0],[1135,40,0],[13420,70,0],[1138,40,0]],"s":[[2101,0],[2102,0],[2103,0],[2104,0],[2107,0],[2108,0],[2114,65],[2115,65]],"a":[[2301,0],[2303,0],[2305,0],[2328,0],[2311,30],[2307,0],[2320,0],[2310,0],[2367,50],[2353,65],[2314,0],[2316,40]],"g":[[2501,0],[2503,0],[2507,40],[2505,0],[2511,75],[2526,50]],"f":[[2401,0],[2403,0],[2419,54],[2418,65],[2405,0]],"c":[[2607,0],[2609,0],[2610,0],[2611,0],[2612,0],[2613,0],[2621,0],[2635,0],[2638,0],[2639,0],[2645,0],[2647,0],[2648,0],[2649,0],[2654,0],[2666,0],[2675,0],[2677,0],[2678,0],[2679,0]],"ht":[[2207,0],[2274,0],[2282,0],[2289,0],[5149,0],[5464,0],[19465,0],[19999,0],[31123,0],[400725,0],[19023,70],[2209,0],[2272,0],[5008,0],[5064,0],[5370,0],[5531,0],[2285,30],[2211,0],[2220,0],[2221,0],[2250,0],[5380,0],[5527,0],[5252,20],[5098,50],[2213,0],[2214,0],[2244,0],[2298,0],[5214,0],[5554,0],[5867,0],[18691,0],[18555,10],[18707,20],[18718,30],[5126,33],[5035,38],[2254,0],[2257,0],[2275,0],[2280,0],[2287,0],[5213,0],[5411,0],[5285,30],[5528,30],[5360,45],[5038,64],[2245,0],[2247,0],[2248,0],[2264,0],[5010,0],[5012,0],[5046,0],[5167,0],[5312,0],[5453,0],[5498,0],[5678,0],[5870,0],[19040,0],[5367,10],[18893,10],[5132,38],[5177,40],[5504,70],[2255,0],[5508,0],[18753,0],[5254,20],[5255,20],[18713,20],[5062,50],[2226,0],[2227,0],[18725,33],[5473,30],[2256,0],[2299,0],[2246,40],[5452,0],[5019,0],[5451,0],[5017,70],[5013,0],[5366,0]],"hm":[[2201,0],[2205,0],[2212,0],[2263,0],[2291,0],[18655,50],[2286,70],[2288,0],[2297,0],[5087,0],[5088,0],[5089,0],[2260,0],[2276,0],[5090,0]],"hl":[[2262,0],[2265,0],[2270,0],[5113,0],[18703,0],[18677,20],[420225,20]]},"mage":{"w":[[1601,0,0],[1602,0,0],[1604,12,0],[1663,50,0],[1648,50,0],[1607,12,0],[1612,24,0],[1610,24,0],[1613,24,0]],"s":[],"a":[[2301,0],[2303,0],[2305,0],[2333,0],[2311,30],[2307,0],[2320,0],[2310,0],[2367,50],[2353,65],[2316,40]],"g":[[2501,0],[2503,0],[2507,40],[2509,75],[2511,75],[2526,50]],"f":[[2401,0],[2403,0],[2419,54],[2418,65]],"c":[[2607,0],[2609,0],[2610,0],[2611,0],[2612,0],[2613,0],[2621,0],[2635,0],[2638,0],[2639,0],[2645,0],[2647,0],[2648,0],[2649,0],[2654,0],[2666,0],[2675,0],[2677,0],[2678,0],[2679,0]],"ht":[[2207,0],[2274,0],[2282,0],[2289,0],[5149,0],[5464,0],[19465,0],[19999,0],[31123,0],[400725,0],[19023,70],[2209,0],[2272,0],[5008,0],[5064,0],[5370,0],[5531,0],[2285,30],[2211,0],[2220,0],[2221,0],[2250,0],[5380,0],[5527,0],[5252,20],[5098,50],[2213,0],[2214,0],[2244,0],[2298,0],[5214,0],[5554,0],[5867,0],[18691,0],[18555,10],[18707,20],[18718,30],[5126,33],[5035,38],[2254,0],[2257,0],[2275,0],[2280,0],[2287,0],[5213,0],[5411,0],[5285,30],[5528,30],[5360,45],[5038,64],[2245,0],[2247,0],[2248,0],[2264,0],[5010,0],[5012,0],[5046,0],[5167,0],[5453,0],[5498,0],[5678,0],[5870,0],[19040,0],[5367,10],[18893,10],[5132,38],[5177,40],[5504,70],[2255,0],[5508,0],[18753,0],[5254,20],[5255,20],[18713,20],[5062,50],[2252,0],[18725,33],[5473,30],[2246,40],[5452,0],[5019,0],[5451,0],[5013,0],[5366,0]],"hm":[[2201,0],[2205,0],[2212,0],[2263,0],[2291,0],[18655,50],[2286,70],[2288,0],[2297,0],[5087,0],[5088,0],[5089,0],[2260,0],[2276,0],[5090,0]],"hl":[[2262,0],[2265,0],[2270,0],[5113,0],[18703,0],[18677,20],[420225,20]]},"archer":{"w":[[1702,4,1],[1701,4,1],[1704,4,1],[1708,18,1],[1707,18,1],[1711,18,1],[1710,18,1],[1724,60,1],[1734,65,1]],"s":[],"a":[[2301,0],[2303,0],[2305,0],[2330,45],[2311,30],[2307,0],[2320,0],[2310,0],[2367,50],[2353,65],[2316,40]],"g":[[2501,0],[2503,0],[2507,40],[2511,75],[2526,50]],"f":[[2401,0],[2403,0],[2419,54],[2418,65],[2405,0]],"c":[[2607,0],[2609,0],[2610,0],[2611,0],[2612,0],[2613,0],[2621,0],[2635,0],[2638,0],[2639,0],[2645,0],[2647,0],[2648,0],[2649,0],[2654,0],[2666,0],[2675,0],[2677,0],[2678,0],[2679,0]],"ht":[[2207,0],[2274,0],[2282,0],[2289,0],[5149,0],[5464,0],[19465,0],[19999,0],[31123,0],[400725,0],[19023,70],[2209,0],[2272,0],[5008,0],[5064,0],[5370,0],[5531,0],[2285,30],[2211,0],[2220,0],[2221,0],[2250,0],[5380,0],[5527,0],[5252,20],[5098,50],[2213,0],[2214,0],[2244,0],[2298,0],[5214,0],[5554,0],[5867,0],[18691,0],[18555,10],[18707,20],[18718,30],[5126,33],[5035,38],[2254,0],[2257,0],[2275,0],[2280,0],[2287,0],[5213,0],[5411,0],[5285,30],[5528,30],[5360,45],[5038,64],[2245,0],[2247,0],[2248,0],[2264,0],[5010,0],[5012,0],[5046,0],[5167,0],[5453,0],[5498,0],[5678,0],[5870,0],[19040,0],[5367,10],[18893,10],[5132,38],[5177,40],[5504,70],[2255,0],[5508,0],[18753,0],[5254,20],[5255,20],[18713,20],[5062,50],[2226,0],[2227,0],[18725,33],[5473,30],[2246,40],[5452,0],[5019,0],[5451,0],[5013,0],[5366,0]],"hm":[[2201,0],[2205,0],[2212,0],[2263,0],[2291,0],[18655,50],[2286,70],[2288,0],[2297,0],[5087,0],[5088,0],[5089,0],[2260,0],[2276,0],[5090,0],[2296,50]],"hl":[[2262,0],[2265,0],[2270,0],[5113,0],[18703,0],[18677,20],[420225,20]]},"acolyte":{"w":[[1501,2,0],[1502,2,0],[1506,2,0],[1504,2,0],[1505,2,0],[1508,14,0],[1511,14,0],[1519,14,0],[1513,27,0],[1524,40,0],[1517,27,0],[1518,27,0],[1525,40,0],[1528,40,0]],"s":[[2101,0],[2102,0],[2103,0],[2104,0],[2114,65],[2115,65]],"a":[[2301,0],[2303,0],[2305,0],[2323,0],[2311,30],[2307,0],[2320,0],[2310,0],[2367,50],[2353,65],[2316,40]],"g":[[2501,0],[2503,0],[2507,40],[2511,75],[2526,50]],"f":[[2401,0],[2403,0],[2419,54],[2418,65]],"c":[[2607,0],[2609,0],[2610,0],[2611,0],[2612,0],[2613,0],[2621,0],[2635,0],[2638,0],[2639,0],[2645,0],[2647,0],[2648,0],[2649,0],[2654,0],[2666,0],[2675,0],[2677,0],[2678,0],[2679,0]],"ht":[[2207,0],[2274,0],[2282,0],[2289,0],[5149,0],[5464,0],[19465,0],[19999,0],[31123,0],[400725,0],[19023,70],[2209,0],[2272,0],[5008,0],[5064,0],[5370,0],[5531,0],[2285,30],[2211,0],[2220,0],[2221,0],[2250,0],[5380,0],[5527,0],[5252,20],[5098,50],[2213,0],[2214,0],[2244,0],[2298,0],[5214,0],[5554,0],[5867,0],[18691,0],[18555,10],[18707,20],[18718,30],[5126,33],[5035,38],[2254,0],[2257,0],[2275,0],[2277,0],[2280,0],[2287,0],[5213,0],[5411,0],[5285,30],[5528,30],[5360,45],[5038,64],[2245,0],[2247,0],[2248,0],[2264,0],[5010,0],[5012,0],[5046,0],[5167,0],[5453,0],[5498,0],[5678,0],[5870,0],[19040,0],[5367,10],[18893,10],[5132,38],[5177,40],[5504,70],[2255,0],[5508,0],[18753,0],[5254,20],[5255,20],[18713,20],[5062,50],[18725,33],[5473,30],[2246,40],[2251,0],[5452,0],[5019,0],[5451,0],[5013,0],[5366,0]],"hm":[[2201,0],[2205,0],[2212,0],[2263,0],[2291,0],[18655,50],[2286,70],[2288,0],[2297,0],[5087,0],[5088,0],[5089,0],[2260,0],[2276,0],[5090,0]],"hl":[[2262,0],[2265,0],[2270,0],[5113,0],[18703,0],[18677,20],[420225,20]]},"thief":{"w":[[1202,0,0],[1201,0,0],[1208,0,0],[1207,0,0],[1209,0,0],[1234,36,0],[1210,12,0],[1214,12,0],[1213,12,0],[1228,36,0],[1217,12,0],[1218,12,0],[1216,12,0],[1220,24,0],[1221,24,0],[1219,24,0],[13046,50,0],[1222,24,0]],"s":[],"a":[[2301,0],[2303,0],[2305,0],[2311,30],[2307,0],[2320,0],[2310,0],[2367,50],[2353,65],[2314,0],[2337,50],[2316,40]],"g":[[2501,0],[2503,0],[2507,40],[2505,0],[2511,75],[2526,50]],"f":[[2401,0],[2403,0],[2419,54],[2418,65],[2405,0]],"c":[[2607,0],[2609,0],[2610,0],[2611,0],[2612,0],[2613,0],[2621,0],[2635,0],[2638,0],[2639,0],[2645,0],[2647,0],[2648,0],[2649,0],[2654,0],[2666,0],[2675,0],[2677,0],[2678,0],[2679,0]],"ht":[[2207,0],[2274,0],[2282,0],[2289,0],[5149,0],[5464,0],[19465,0],[19999,0],[31123,0],[400725,0],[19023,70],[2209,0],[2272,0],[5008,0],[5064,0],[5370,0],[5531,0],[2285,30],[2211,0],[2220,0],[2221,0],[2250,0],[5380,0],[5527,0],[5252,20],[5098,50],[2213,0],[2214,0],[2244,0],[2298,0],[5214,0],[5554,0],[5867,0],[18691,0],[18555,10],[18707,20],[18718,30],[5126,33],[5035,38],[2254,0],[2257,0],[2275,0],[2280,0],[2287,0],[5213,0],[5411,0],[5285,30],[5528,30],[5360,45],[5038,64],[2245,0],[2247,0],[2248,0],[2264,0],[5010,0],[5012,0],[5046,0],[5167,0],[5312,0],[5453,0],[5498,0],[5678,0],[5870,0],[19040,0],[5367,10],[18893,10],[5132,38],[5177,40],[5504,70],[2255,0],[5508,0],[18753,0],[5254,20],[5255,20],[18713,20],[5062,50],[2226,0],[2227,0],[18725,33],[5473,30],[2299,0],[2246,40],[5452,0],[5019,0],[5451,0],[5013,0],[5366,0]],"hm":[[2201,0],[2205,0],[2212,0],[2263,0],[2291,0],[18655,50],[2286,70],[2288,0],[2297,0],[5087,0],[5088,0],[5089,0],[2260,0],[2276,0],[5090,0]],"hl":[[2262,0],[2265,0],[2270,0],[5113,0],[18703,0],[18677,20],[420225,20]]}};
  function gHash(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function pickTier(list, lv, frac, seed, salt, spread) {
    if (!list || !list.length) return null;
    var el = list.filter(function (x) { return x[1] <= lv; });
    if (!el.length) el = [list[0]];
    var f = Math.max(0, Math.min(1, frac + (gHash(seed, salt) - 0.5) * (spread == null ? 0.12 : spread)));
    return el[Math.round(f * (el.length - 1))];
  }
  // 依目前進度算出整套裝備：render = 會畫在角色身上的（武器/盾/頭飾），list = 「查看」面板用的全部欄位
  function equipFor(n, t) {
    var p = prog(n, t == null ? Date.now() : t), lv = levelOf(p), frac = Math.max(0, Math.min(1, (lv - 8) / 84));
    var G = GEAR[n.look.job] || GEAR.swordsman, sd = n.seed;
    var w = pickTier(G.w, lv, frac, sd, 1, 0.04), render = {}, list = [];
    var refine = Math.min(10, Math.floor(p / 4));
    if (w) { render.weapon = w[0]; list.push({ slot: 'weapon', itemId: w[0], cards: [], quality: 0, refine: refine, affixes: [] }); }
    var sh = (w && w[2]) ? null : pickTier(G.s, lv, frac, sd, 2);
    if (sh) { render.shield = sh[0]; list.push({ slot: 'shield', itemId: sh[0], cards: [], quality: 0, refine: Math.min(10, Math.floor(p / 6)), affixes: [] }); }
    // 頭飾：Lv15 起戴上段、Lv30 起中段、其中一半的人 Lv45 起再戴下段；款式由角色種子決定，越高級越往後挑
    var ht = lv >= 15 ? pickTier(G.ht, lv, frac * 0.5 + 0.25, sd, 3, 0.5) : null;
    var hm = lv >= 30 ? pickTier(G.hm, lv, frac, sd, 4, 0.5) : null;
    var hl = (lv >= 45 && sd % 2) ? pickTier(G.hl, lv, frac, sd, 5, 0.5) : null;
    if (ht) { render.headTop = ht[0]; list.push({ slot: 'head_top', itemId: ht[0], cards: [], quality: 0, refine: 0, affixes: [] }); }
    if (hm) { render.headMid = hm[0]; list.push({ slot: 'head_mid', itemId: hm[0], cards: [], quality: 0, refine: 0, affixes: [] }); }
    if (hl) { render.headLow = hl[0]; list.push({ slot: 'head_low', itemId: hl[0], cards: [], quality: 0, refine: 0, affixes: [] }); }
    [['armor', G.a, 6], ['garment', G.g, 7], ['shoes', G.f, 8]].forEach(function (r) {
      var x = pickTier(r[1], lv, frac, sd, r[2]);
      if (x) list.push({ slot: r[0], itemId: x[0], cards: [], quality: 0, refine: Math.min(10, Math.floor(p / 5)), affixes: [] });
    });
    var c1 = pickTier(G.c, lv, frac, sd, 9), c2 = pickTier(G.c, lv, frac, sd, 10, 0.3);
    if (c1 && lv >= 20) list.push({ slot: 'acc1', itemId: c1[0], cards: [], quality: 0, refine: 0, affixes: [] });
    if (c2 && lv >= 35 && (!c1 || c2[0] !== c1[0])) list.push({ slot: 'acc2', itemId: c2[0], cards: [], quality: 0, refine: 0, affixes: [] });
    var jl = Math.min(50, 5 + p);
    return { render: render, list: list, prog: p, level: lv, jobLevel: jl, stats: statsFor(n, lv), talents: talentsFor(n, jl) };
  }

  // ---- 屬性點與技能點：跟真人一樣照遊戲規則花 ----
  // 屬性點：Lv1 有 48 點，每升一級 +floor(lv/5)+3；把某項從 v 加到 v+1 要 floor((v-1)/10)+2 點，單項上限 99
  var STAT_IDS = ['str', 'agi', 'vit', 'int', 'dex', 'luk'];
  var STAT_W = { swordsman: [5, 1.5, 3, 0.2, 2, 0.5], mage: [0.2, 1.5, 2, 5, 3, 0.5], archer: [1.5, 3.5, 1, 0.2, 5, 1],
    acolyte: [0.2, 1.5, 3.5, 4, 3, 0.5], thief: [3, 5, 1.5, 0.2, 2.5, 1.5] };
  var MAIN_STAT = { swordsman: 'str', mage: 'int', archer: 'dex', acolyte: 'int', thief: 'agi' };
  function statTotal(lv) { var t = 48; for (var l = 1; l < lv; l++) t += Math.floor(l / 5) + 3; return t; }
  var statCache = {};
  function statsFor(n, lv) {
    var key = n.key + ':' + lv; if (statCache[key]) return statCache[key];
    var W = (STAT_W[n.look.job] || STAT_W.swordsman).map(function (w, i) { return w * (0.85 + gHash(n.seed, 20 + i) * 0.3); });
    var v = [1, 1, 1, 1, 1, 1], left = statTotal(lv);
    for (var guard = 0; guard < 2000; guard++) {
      var best = -1, bs = 1e9;
      for (var i = 0; i < 6; i++) {
        if (v[i] >= 99 || Math.floor((v[i] - 1) / 10) + 2 > left) continue;
        var sc = v[i] / W[i]; if (sc < bs) { bs = sc; best = i; }
      }
      if (best < 0) break;
      left -= Math.floor((v[best] - 1) / 10) + 2; v[best]++;
    }
    var o = {}; STAT_IDS.forEach(function (k, i) { o[k] = v[i]; });
    return (statCache[key] = o);
  }
  // 技能點：每級職業等級 1 點，3 條天賦樹（層級 r 要該樹已投 5*r 點、要先點過上一格）；主修樹優先，副修樹其次
  var TREES = {"mage":[["Fire",[["firebolt_dmg",5,0,0,[]],["firewall_dmg",5,1,1,[]],["inner_heat",5,2,0,[]],["firebolt_bolts",2,3,0,[]],["fire_infusion",1,0,1,[0]],["firebolt_count",1,3,2,[7]],["firewall_cd",3,1,2,[1]],["combustion",3,3,1,[]],["sight_count",3,2,2,[]],["pyro",2,2,1,[2]],["warmth",5,3,3,[]],["eternal_fire",5,1,4,[]],["fire_conduit",1,0,3,[4]],["heat_wave",3,3,5,[]],["orbit_flames",2,2,4,[8]],["pyromaniac",1,0,5,[]],["firestorm",1,3,4,[]],["meteor",1,1,6,[11]]]],["Ice",[["coldbolt_dmg",5,0,0,[]],["coldbolt_bolts",2,3,0,[]],["frost_dmg",5,2,0,[]],["energy_coat",5,1,1,[]],["water_infusion",1,0,1,[0]],["freeze",5,3,1,[]],["shatter",2,3,2,[5]],["glaciation",5,2,2,[]],["frost_armor",3,2,1,[]],["ice_rain",5,1,4,[]],["frost_chain",2,2,3,[7]],["water_conduit",1,0,3,[4]],["winter_skin",5,3,3,[]],["slow",1,0,5,[11]],["frost_area",1,2,5,[10]],["eternal_winter",1,1,6,[9]]]],["Arcane",[["soul_dmg",5,3,0,[]],["lightning_dmg",5,0,0,[]],["lightning_bolts",2,2,0,[]],["quick_cast",5,2,1,[]],["wind_infusion",1,0,1,[1]],["stone_curse",3,2,2,[]],["soul_count",2,3,1,[0]],["storm_dmg",3,1,1,[]],["storm_area",2,1,2,[7]],["storm_cd",3,1,3,[8]],["napalm_area",5,2,3,[]],["wind_conduit",1,0,3,[4]],["double_cast",3,0,5,[]],["arcane_power",3,2,5,[]],["clearcast",2,2,4,[10]],["soul_split",5,3,3,[6]],["soul_ward",1,3,6,[15]],["lord_of_storms",1,1,6,[9]]]]],"archer":[["Marksman",[["owls_eye",5,0,0,[]],["ds_dmg",5,1,0,[]],["bow_mastery",3,2,0,[]],["kiting",5,0,1,[]],["ds_cd",3,1,1,[1]],["ds_count",1,1,2,[4]],["piercing",1,2,2,[2]],["retreat_cd",3,3,2,[]],["hunter",3,0,3,[]],["covering_fire",3,3,3,[7]],["serrated",3,2,3,[6]],["ds_ramp",2,1,4,[]],["twin_arrows",1,2,4,[10]],["vultures_eye",2,0,5,[]],["weak_point",5,3,5,[]],["strafe_storm",1,1,6,[11]]]],["Arcane",[["haste",5,0,0,[]],["arcane_dmg",5,1,0,[]],["pulse_area",3,1,1,[1]],["live_flame",5,2,1,[]],["fire_area",3,2,3,[3]],["insight",5,3,2,[]],["fire_targets",2,0,5,[10]],["arcane_surge",3,0,2,[]],["gravity",2,1,4,[]],["elemental_focus",5,3,3,[]],["embers",3,0,3,[]],["arcane_twin",1,1,3,[2]],["reach",3,2,4,[]],["flow",5,3,5,[]],["convergence",1,1,6,[]]]],["Siege",[["field",5,0,5,[]],["improve_concentration",3,0,1,[]],["siege_stance",5,0,2,[]],["camouflage",3,0,3,[]],["shower_dmg",5,1,0,[]],["shower_volley",1,1,4,[6]],["mark_prey",3,1,2,[4]],["rain_dmg",5,2,0,[]],["more_arrows",2,2,3,[9]],["weighted",2,2,1,[7]],["repel_dmg",5,3,1,[]],["repel_cd",3,3,2,[10]],["repel_wide",3,3,4,[11]],["arrow_crafting",1,3,5,[]],["siege_rain",1,1,6,[]]]]],"thief":[["Assassination",[["toxicology",5,0,0,[]],["edp",5,0,2,[]],["venom_mix",1,0,4,[1]],["poison",5,1,0,[]],["envenom_cd",3,1,1,[]],["fan",1,1,2,[4]],["poison_react",3,1,5,[]],["venom_splasher",1,1,6,[6]],["bomb_area",5,2,1,[]],["bomb_cd",3,2,3,[8]],["toxin",2,2,4,[]],["bomb_count",1,2,5,[10]],["envenom_dmg",3,3,0,[]],["potent",3,3,3,[]],["fumes",5,3,1,[]]]],["Combat",[["double_attack",5,0,0,[]],["dagger",5,3,0,[]],["quick_hands",5,3,1,[]],["fan_dmg",3,0,1,[]],["blind",3,2,2,[7]],["fan_area",2,0,2,[3]],["stone_dmg",5,1,2,[]],["sand_cd",3,2,0,[]],["strip",3,3,2,[2]],["thief_eye",5,1,1,[]],["stone_stun",2,1,4,[6]],["sand_area",2,2,3,[4]],["raid",1,3,3,[8]],["stone_count",1,1,5,[10]],["reflexes",3,0,4,[]],["crit_blow",2,0,5,[]],["gangster",2,2,5,[]],["sonic_blow",1,2,6,[16]]]],["Shadows",[["improve_dodge",5,0,0,[]],["stealth",5,1,0,[]],["hiding_cd",3,2,0,[]],["breath",2,0,1,[]],["hiding_dur",3,2,1,[2]],["shadow_fan",1,2,3,[4]],["backslide",3,0,2,[]],["reject",2,0,5,[]],["step_cd",2,3,4,[12]],["tough",3,3,2,[]],["preserve",3,0,3,[]],["opportunist",3,3,1,[]],["step_dur",5,3,3,[]],["caltrop_count",2,1,1,[]],["instinct",3,1,4,[]],["caltrop_dur",2,1,2,[13]],["ambush",1,1,5,[14]],["dimension_door",3,3,5,[8]],["cloaking",1,3,6,[17]]]]],"acolyte":[["Holy",[["angelus",5,0,0,[]],["heal_dmg",5,1,0,[]],["aqua_dmg",5,2,0,[]],["divine_protection",5,0,1,[]],["heal_area",3,1,1,[1]],["bless_dur",3,3,1,[]],["grace_dmg",2,1,3,[]],["aqua_area",3,2,2,[2]],["meditatio",3,0,3,[]],["heal_cd",3,1,2,[4]],["aqua_heal",3,2,3,[]],["bless_haste",1,3,3,[5]],["assumptio",3,0,4,[]],["aqua_slow",2,2,4,[]],["basilica",3,1,5,[]],["mana_recharge",5,3,4,[]],["fountain",1,1,6,[]]]],["Exorcism",[["demon_bane",5,0,0,[]],["holy_dmg",5,1,0,[]],["crucis_dmg",5,2,0,[]],["holy_cd",3,1,1,[1]],["crucis_area",3,2,1,[2]],["decagi_area",2,3,1,[]],["lex_divina",2,0,2,[]],["holy_count",1,1,2,[3]],["sin",2,3,2,[]],["lex_aeterna",3,1,4,[7]],["condemn",3,2,3,[4]],["judgement",2,3,5,[]],["faith",5,0,4,[]],["crucis_dur",3,2,5,[]],["suffragium",3,3,4,[]],["purify",2,0,3,[]],["zeal",2,3,3,[]],["divine_judgement",1,1,6,[]]]],["Retribution",[["mace_mastery",5,0,0,[]],["smite_dmg",5,1,0,[]],["ruwach_dmg",5,2,0,[]],["increase_agi",5,3,1,[]],["fervor",2,1,2,[1]],["ruwach_count",1,2,1,[2]],["iron_hand",5,3,2,[]],["smite_cd",3,0,4,[13]],["triple_attack",5,3,3,[]],["ruwach_cd",1,2,3,[5]],["blessed_hand",1,1,4,[]],["investigate",3,2,4,[]],["holy_rhythm",3,0,5,[7]],["holy_sweep",1,0,2,[15]],["faith_power",2,2,5,[]],["bless_proc",3,0,1,[0]],["light_strike",1,1,6,[10]]]]],"swordsman":[["Weapons",[["sword_mastery",5,0,2,[]],["tempered",3,0,0,[]],["bash_dmg",5,1,0,[]],["deep_cut",2,0,1,[1]],["fatal_blow",3,1,2,[2]],["magnum_dmg",5,3,2,[]],["two_hand",5,2,2,[]],["weapon_mastery",3,0,4,[]],["giant_slayer",3,2,3,[]],["magnum_cd",3,3,3,[5]],["coup",1,1,4,[4]],["magnum_mark",2,3,4,[9]],["lethal",3,0,5,[]],["warrior_reach",2,2,4,[8]],["magnum_inferno",1,2,5,[]],["shout_weaken",5,3,0,[]],["shout_dread",2,3,1,[15]],["bowling_bash",1,1,6,[10]]]],["Fury",[["brutality",5,1,0,[]],["charge",2,0,1,[]],["double_slash",5,1,1,[]],["frenzy",5,0,2,[]],["auto_berserk",3,1,2,[]],["quicken",3,3,2,[]],["bloodthirst",2,1,3,[4]],["relentless",5,2,0,[]],["cleave",1,3,3,[]],["adrenaline",2,0,4,[]],["roar",2,0,5,[]],["steel_fury",2,3,5,[8]],["berserk",1,1,6,[6]],["dance_dmg",5,2,1,[]],["dance_area",2,2,3,[13]],["dance_cd",3,2,5,[]],["dance_finale",1,2,6,[15]]]],["Protection",[["hard_skin",5,0,0,[]],["stance",5,1,0,[]],["recovery",3,0,1,[0]],["shield_mastery",3,1,1,[]],["provoke_area",3,2,1,[]],["endure_cd",3,3,0,[]],["moving_recovery",2,0,2,[2]],["guard_up",3,1,2,[]],["taunt",2,2,2,[4]],["faith",5,1,3,[]],["endure_heal",2,3,1,[5]],["shield_bash_dmg",5,3,2,[]],["shield_bash_reach",2,3,4,[11]],["bulldozer",1,3,5,[12]],["parry",3,0,4,[]],["presence",2,2,4,[]],["immovable",2,0,5,[]],["wall",2,1,5,[]],["last_breath",1,1,6,[17]]]]]};
  var SKIP = { two_hand: 1, quicken: 1 };   // 需要雙手劍的天賦（隊友用單手劍＋盾）
  var BUILD = { qing: [0, 2], dong: [0, 2], kuro: [1, 0], seal: [0, 2], k: [0, 2] };
  var talCache = {};
  function talentsFor(n, pts) {
    var key = n.key + ':' + pts; if (talCache[key]) return talCache[key];
    var job = n.look.job, T = TREES[job] || TREES.swordsman, B = BUILD[n.key] || [0, 1];
    var rank = T.map(function (t) { return t[1].map(function () { return 0; }); }), tp = T.map(function () { return 0; });
    function avail(ti) {
      var r = [];
      T[ti][1].forEach(function (nd, ni) {
        if (rank[ti][ni] >= nd[1] || tp[ti] < 5 * nd[3] || SKIP[nd[0]]) return;
        for (var k = 0; k < nd[4].length; k++) if (rank[ti][nd[4][k]] < 1) return;
        r.push(ni);
      });
      return r;
    }
    for (var step = 0; step < pts; step++) {
      var order = (tp[B[0]] < 18 || gHash(n.seed, 100 + step) < 0.7) ? [B[0], B[1]] : [B[1], B[0]];
      var third = [0, 1, 2].filter(function (x) { return x !== B[0] && x !== B[1]; })[0];
      order.push(third);
      var done = false;
      for (var oi = 0; oi < order.length && !done; oi++) {
        var ti = order[oi], c = avail(ti); if (!c.length) continue;
        var bi = c[0], bs = 1e9;
        c.forEach(function (ni) {
          var sc = T[ti][1][ni][3] + gHash(n.seed, step * 31 + ni) * 1.6 - (rank[ti][ni] > 0 ? 0.9 : 0);
          if (sc < bs) { bs = sc; bi = ni; }
        });
        rank[ti][bi]++; tp[ti]++; done = true;
      }
      if (!done) break;
    }
    var o = {};
    T.forEach(function (t, ti) { t[1].forEach(function (nd, ni) { if (rank[ti][ni] > 0) o[job + '.' + ti + '.' + nd[0]] = rank[ti][ni]; }); });
    return (talCache[key] = o);
  }
  function refreshLook(n, t) { try { n.look.equip = equipFor(n, t).render; } catch (e) { console.warn('roNpc equip', e); } return n.look.equip; }
  function stageName(i) { var L = STAGES.length; return STAGES[((i % L) + L) % L]; }

  // ---------- 對話庫 ----------
  var CONVOS = [
    [['{a}：欸，{b}，你有看到剛剛那個超大隻的怪嗎', '{b}：有啊，我差點被踩到 哈哈'], ['{a}：今天要不要一起去打關卡？', '{b}：好啊等我補個藥', '{a}：OK 我在噴水池等你']],
    [['{a}：你們覺得哪個職業最好玩？', '{b}：我偏心我自己的啦 XD', '{a}：笑死，每個人都這樣說']],
    [['{a}：我剛剛撿到一張怪卡，不知道值不值錢', '{b}：拿去問問看商人們吧', '{a}：好主意']],
    [['{a}：廣場今天人好多', '{b}：對啊，假日嘛', '{a}：我也想請假']]
  ];
  var GREET = ['嗨～', '哈囉！', '你好呀', '安安～', '午安', '來啦～'];
  var PARTY_REPLY = ['等我打完這輪就可以～', '好啊，不過我手上這關還沒結束', '組隊啊……我想想，先讓我補個血', '晚點可以！你先去，我隨後跟上', '現在有點忙，等等找你'];
  var STAGE_TALK = ['卡關的話可以換個配點試試', '王的話先觀察招式，再閃', '我也常被打趴，不要氣餒', '遇到卡關就先去打別關刷裝備吧'];
  var THANKS = ['不客氣～', '小事啦', '互相幫忙嘛', '嘿嘿～'];
  var AI_ANS = ['被你發現了～我是這座城的 AI 冒險者，不過我也有認真在打關卡喔', '對，我是 AI 冒險者，陪大家逛廣場、聊天用的', '是 AI 沒錯，不過聊天我是認真的'];
  var FALLBACK = ['哈哈是喔', '真的假的', '原來如此～', '嗯嗯，我懂', '有道理欸', '哈哈哈'];

  // ---------- 主體 ----------
  window.roNpcAttach = function (plaza) {
    try { if (window.__roNpc && window.__roNpc.stop) window.__roNpc.stop(); } catch (e) {}
    var net = plaza && plaza.net, on = net && net.on;
    if (!on || typeof on.join !== 'function' || !plaza.walk || typeof plaza.spot !== 'function') return;

    var stopped = false, timers = [];
    var state = {};     // key -> {x,y,f,joined}
    var pathCache = {};
    var lastSpoke = {}; // key -> 下一次要觸發的絕對時間點（避免補發）
    var origChat = on.chat, origSend = net.send;
    var replyCooldown = 0;

    function id(n) { return 'npc:' + n.key; }
    function dispName(n) { return n.name + (AI_TAG ? ' (AI)' : ''); }
    function walkable(x, y) { try { return plaza.walk.walkable(x, y); } catch (e) { return false; } }

    function segPoint(n, k) {
      for (var t = 0; t < 10; t++) {
        var dx = (hash(n.seed, k, t * 2) - 0.5) * 1300, dy = (hash(n.seed, k, t * 2 + 1) - 0.5) * 1000;
        var p = plaza.spot(dx, dy);
        if (p && walkable(p[0], p[1])) return [Math.round(p[0]), Math.round(p[1])];
      }
      var o = plaza.spot(0, 0); return [Math.round(o[0]), Math.round(o[1])];
    }
    function route(n, k) {
      var key = n.key + ':' + k;
      if (pathCache[key]) return pathCache[key];
      var a = segPoint(n, k), b = segPoint(n, k + 1), pts = [a], p = null;
      try { p = plaza.walk.pathTo(a[0], a[1], b[0], b[1]); } catch (e) {}
      if (p && p.length) p.forEach(function (q) { pts.push([q.x, q.y]); }); else pts = [a];
      var len = 0, legs = [];
      for (var i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); legs.push(d); len += d; }
      var r = { pts: pts, legs: legs, len: len };
      var keys = Object.keys(pathCache); if (keys.length > 60) delete pathCache[keys[0]];
      return (pathCache[key] = r);
    }
    function where(n, t) {
      var k = Math.floor(t / SEG), el = (t - k * SEG) / 1000, r = route(n, k);
      var d = Math.min(r.len, el * SPEED), x = r.pts[0][0], y = r.pts[0][1], leg = 0, acc = 0;
      for (var i = 0; i < r.legs.length; i++) {
        if (d <= acc + r.legs[i] || i === r.legs.length - 1) {
          var u = r.legs[i] ? Math.min(1, (d - acc) / r.legs[i]) : 1;
          x = r.pts[i][0] + (r.pts[i + 1][0] - r.pts[i][0]) * u; y = r.pts[i][1] + (r.pts[i + 1][1] - r.pts[i][1]) * u; leg = i; break;
        }
        acc += r.legs[i];
      }
      var f = 0;
      if (r.pts.length > 1) { var a = r.pts[leg], b = r.pts[leg + 1]; f = Math.round(Math.atan2(b[1] - a[1], b[0] - a[0]) / (Math.PI * 2) * 256) & 0xff; }
      return { x: Math.round(x), y: Math.round(y), f: f };
    }

    function ensureJoined(n, p) {
      var present = plaza.others && plaza.others.has && plaza.others.has(id(n));
      var st = state[n.key];
      if (!present || !st || !st.joined) {
        refreshLook(n);
        on.join({ id: id(n), name: dispName(n), look: n.look, x: p.x, y: p.y, f: p.f, guest: false, gm: false });
        state[n.key] = { x: p.x, y: p.y, f: p.f, joined: true };
        return true;
      }
      return false;
    }

    function say(n, text) {
      if (stopped || !text || window.roSouth) return;
      // 只顯示角色頭上的泡泡，不寫進頻道聊天紀錄：呼叫期間暫時把紀錄的 add 換成空函式
      var ch = plaza.chat, own = ch && Object.prototype.hasOwnProperty.call(ch, 'add'), orig = ch && ch.add;
      try { if (ch) ch.add = function () {}; on.chat({ id: id(n), name: dispName(n), text: String(text).slice(0, 80), ch: 'local', c: 0, gm: false }); } catch (e) {}
      finally { if (ch) { if (own) ch.add = orig; else delete ch.add; } }
    }

    // ---- 台詞選擇 ----
    function lineFor(n, t, slot, r1, r2) {
      var si = stageIndex(n, t), kind = r1;
      if (kind < 0.5) return pick(n.idle, r2);
      if (kind < 0.88) return fill(pick(n.prog, r2), { stage: stageName(si), prev: stageName(si - 1) });
      return pick(GREET, r2) + '有人要組隊打關卡嗎？';
    }

    function tick() {
      if (stopped) return;
      if (window.roSouth) return;
      if (net.ended || (plaza.net !== net)) return stop();
      var t = Date.now();
      NPCS.forEach(function (n) {
        var p = where(n, t);
        ensureJoined(n, p);
        var st = state[n.key];
        if (p.x !== st.x || p.y !== st.y || p.f !== st.f) {
          st.x = p.x; st.y = p.y; st.f = p.f;
          try { on.moves([[id(n), p.x, p.y, p.f]]); } catch (e) {}
        }
        // 環境聊天：每 70~190 秒一個時段，雜湊決定這時段要不要說、說什麼、何時說
        var slotLen = 70000 + Math.floor(hash(n.seed, 1, 99) * 120000), slot = Math.floor(t / slotLen);
        var fire = slot * slotLen + Math.floor(hash(n.seed, slot, 3) * slotLen * 0.8);
        if (hash(n.seed, slot, 5) < 0.65 && lastSpoke[n.key] !== slot && t >= fire && t - fire < 2000) {
          lastSpoke[n.key] = slot;
          say(n, lineFor(n, t, slot, hash(n.seed, slot, 7), hash(n.seed, slot, 11)));
        } else if (t >= fire && lastSpoke[n.key] !== slot) lastSpoke[n.key] = slot;
        // 通關播報：進度跨過整數的那一刻（只有當下在場的人看得到）
        var si = prog(n, t), ps = prog(n, t - TICK - 5);
        if (si > ps && lastSpoke[n.key + ':up'] !== si) {
          lastSpoke[n.key + ':up'] = si;
          say(n, fill(pick(n.done, hash(n.seed, si, 13)), { stage: stageName(si - 1) }));
        }
      });
      // 兩人對話：約每 4~6 分鐘一次
      var cl = 300000, cs = Math.floor(t / cl), cfire = cs * cl + Math.floor(hash(97, cs, 1) * cl * 0.7);
      if (lastSpoke.convo !== cs && t >= cfire) {
        lastSpoke.convo = cs;
        if (t - cfire < 2000 && hash(97, cs, 2) < 0.8) {
          var ai = Math.floor(hash(97, cs, 3) * NPCS.length), bi = (ai + 1 + Math.floor(hash(97, cs, 4) * (NPCS.length - 1))) % NPCS.length;
          var tpl = pick(CONVOS, hash(97, cs, 5)), lines = pick(tpl, hash(97, cs, 6));
          lines.forEach(function (ln, i) {
            timers.push(setTimeout(function () {
              var sp = (i % 2 === 0) ? NPCS[ai] : NPCS[bi];
              var txt = fill(ln, { a: NPCS[ai].name, b: NPCS[bi].name }).replace(/^[^：]*：/, '');
              say(sp, txt);
            }, i * 4500));
          });
        }
      }
    }

    // ---- 玩家說話 → AI 回話（每台裝置依同一個雜湊挑回覆，所以大家看到的一樣）----
    function maybeReply(msg) {
      if (stopped || !msg || String(msg.id).indexOf('npc:') === 0) return;
      var text = String(msg.text || ''), now = Date.now();
      if (!text) return;
      try {
        var ac = window.roAllyChat && window.roAllyChat(text);
        if (ac) { timers.push(setTimeout(function () { say(ac.n, ac.text); }, 900 + Math.random() * 900)); replyCooldown = now + 3000; return; }
      } catch (e) {}
      if (now < replyCooldown) return;
      var seed = strHash(String(msg.id) + '|' + text) >>> 0;
      var named = NPCS.filter(function (n) { return text.indexOf(n.name) >= 0; })[0];
      var isAsk = /(機器人|AI|bot|真人|npc|假人)/i.test(text);
      var hello = /(你好|哈囉|嗨|安安|hello|hi\b)/i.test(text);
      var party = /(組隊|揪|有人.*(打|一起)|一起.*打|party)/i.test(text);
      var stage = /(關|卡住|打不過|王|boss|mvp)/i.test(text);
      var thanks = /(謝|感恩|thx|thanks)/i.test(text);
      if (!named && !isAsk && !hello && !party && !stage && !thanks && hash(seed, 1, 1) > 0.18) return;
      var n = named || NPCS[Math.floor(hash(seed, 2, 2) * NPCS.length)];
      var out;
      if (isAsk) out = pick(AI_ANS, hash(seed, 3, 3));
      else if (party) out = pick(PARTY_REPLY, hash(seed, 3, 3));
      else if (hello) out = pick(GREET, hash(seed, 3, 3));
      else if (stage) out = pick(STAGE_TALK, hash(seed, 3, 3));
      else if (thanks) out = pick(THANKS, hash(seed, 3, 3));
      else out = pick(FALLBACK, hash(seed, 3, 3));
      replyCooldown = now + 6000;
      timers.push(setTimeout(function () { say(n, out); }, 1500 + Math.floor(hash(seed, 4, 4) * 2500)));
    }
    on.chat = function (m) { var r = origChat.apply(this, arguments); try { maybeReply(m); } catch (e) {} return r; };

    // ---- 對 AI 的私訊／邀請 ----
    net.send = function (msg) {
      try {
        var hit = null;
        if (msg && typeof msg === 'object') {
          Object.keys(msg).forEach(function (k) {
            var v = msg[k];
            NPCS.forEach(function (n) { if (v === id(n) || (typeof v === 'string' && v === n.name)) hit = n; });
          });
        }
        if (hit) {
          var t = msg.t, reply;
          if (t === 'whisper') reply = pick(['嗨～我在廣場，要聊的話直接在這裡說就好', '收到～等等回你', '怎麼啦？'], Math.random());
          else if (/party/i.test(String(t))) reply = '我現在手上有事，等等再說喔～';
          else if (/trade/i.test(String(t))) reply = '交易我先不用了，謝謝～';
          else if (/friend/i.test(String(t))) reply = '好友功能我晚點再加你喔～';
          else reply = '我這邊先忙一下～';
          timers.push(setTimeout(function () { say(hit, reply); }, 1200 + Math.random() * 1500));
          return true;
        }
      } catch (e) {}
      return origSend.apply(this, arguments);
    };

    function stop() {
      if (stopped) return; stopped = true;
      timers.forEach(clearTimeout);
      try { on.chat = origChat; net.send = origSend; } catch (e) {}
      NPCS.forEach(function (n) { try { if (plaza.others && plaza.others.has(id(n))) on.leave(id(n)); } catch (e) {} });
    }
    var iv = setInterval(function () { if (stopped) return clearInterval(iv); try { tick(); } catch (e) { console.warn('roNpc tick', e); } }, TICK);
    timers.push(iv);
    window.__roNpc = { stop: stop, npcs: NPCS, plaza: plaza, say: say, stage: function (n) { return stageIndex(n, Date.now()); }, prog: function (n) { return prog(n, Date.now()); }, equipFor: function (n) { return equipFor(n, Date.now()); }, refresh: refreshLook, level: function (n) { return levelOf(prog(n, Date.now())); }, mainStat: function (n) { var e = equipFor(n, Date.now()); return (e.stats[MAIN_STAT[n.look.job] || 'str'] || 1); }, talentPts: function (n) { return Math.min(50, 5 + prog(n, Date.now())); }, stageName: stageName };
    tick();
  };
})();

/* ---- 點 AI 玩家跳出的選單：查看／邀請組隊／其他 ---- */
(function () {
  'use strict';
  function findNpc(peer) {
    var R = window.__roNpc; if (!R) return null;
    var k = String(peer.id).replace(/^npc:/, '');
    return R.npcs.filter(function (n) { return n.key === k; })[0] || null;
  }
  function sys(plaza, t) { try { plaza.chat.system(t); } catch (e) {} }
  window.roNpcMenuPost = function (el, peer, plaza) {
    if (!el || !peer || String(peer.id).indexOf('npc:') !== 0) return;
    var n = findNpc(peer), R = window.__roNpc;
    if (!n) return;
    var close = function () { try { plaza.closeMenu(); } catch (e) {} };
    var speak = function (t) { setTimeout(function () { try { R.say(n, t); } catch (e) {} }, 900 + Math.random() * 900); };
    var acts = {
      '查看': function () {
        close();
        var E = R.equipFor(n), st = E.prog, lv = E.level, L = n.look, gear = E.list;
        var data = { gear: gear, stats: E.stats, talents: E.talents, level: lv, jobLevel: E.jobLevel, gs: 100 + lv * 12,
          record: { stage: R.stage(n), bestLevel: lv, wins: st * 3 + 5, runs: st * 4 + 9, totalKills: 400 + st * 650, mvps: Math.floor(st / 3), bestTime: 0, bestKills: 0 } };
        try { window.roInspect(n.name, { job: L.job, gender: L.gender, hair: L.hair, hairColor: L.hairColor, cloth: L.cloth }, data); }
        catch (e) { console.warn('roNpc inspect', e); sys(plaza, n.name + '：目前進度 ' + R.stageName(R.stage(n))); }
      },
      '邀請組隊': function () {
        close();
        var inParty = (window.roAllyParty || []).indexOf(n.key) >= 0;
        var r = window.roAllyChat && window.roAllyChat((inParty ? '離隊 ' : '邀請 ') + n.name);
        if (r) { sys(plaza, inParty ? n.name + ' 已離開隊伍' : '已邀請 ' + n.name + ' 加入隊伍（AI 隊友會在關卡裡跟著你戰鬥）'); speak(r.text); }
      },
      '加為好友': function () { close(); sys(plaza, n.name + ' 是 AI 玩家，暫時不能加好友'); speak('好友功能我晚點再加你喔～'); },
      '交易': function () { close(); sys(plaza, n.name + ' 是 AI 玩家，不能交易'); speak('交易我先不用了，謝謝～'); },
      '檢舉': function () { close(); sys(plaza, n.name + ' 是 AI 玩家，不需要檢舉'); },
      '密語': function () { close(); sys(plaza, n.name + ' 是 AI 玩家，直接在廣場頻道說話她就會回應'); speak('嗨～要聊的話直接在廣場說就好'); }
    };
    var SYN = { 'Inspect': '查看', 'Whisper': '密語', 'Add friend': '加為好友', 'Trade': '交易', 'Report': '檢舉', 'Invite to party': '邀請組隊' };
    var ORDER = ['查看', '密語', '加為好友', '交易', '檢舉', '邀請組隊'];
    var btns = el.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      (function (b, i) {
        var t = (b.textContent || '').replace(/\s+/g, ' ').trim();
        var key = acts[t] ? t : (SYN[t] || (btns.length === 6 ? ORDER[i] : null));
        if (key && acts[key]) { b.disabled = false; b.onclick = acts[key]; }
      })(btns[i], i);
    }
  };
})();
