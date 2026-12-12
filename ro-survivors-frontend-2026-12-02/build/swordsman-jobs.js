import { registerAdvancedJobs } from "./advanced-jobs.js";
import { playStrSkillAnimation } from "./str-skill-animation.js";

const classes = [
  { id: "rune_knight", base: "knight", name: "Rune Knight", zh: "盧恩騎士", hp: 460, armor: 4 },
  { id: "royal_guard", base: "crusader", name: "Royal Guard", zh: "皇家禁衛軍", hp: 480, armor: 6 },
  { id: "dragon_knight", base: "rune_knight", name: "Dragon Knight", zh: "盧恩龍爵", hp: 600, armor: 5 },
  { id: "imperial_guard", base: "royal_guard", name: "Imperial Guard", zh: "帝國聖衛軍", hp: 620, armor: 8 }
].map((job, index) => {
  const rank = index < 2 ? 3 : 4;
  return {
    ...job, rank, tier: rank === 3 ? "third" : "fourth", speed: rank === 3 ? 173 : 178,
    start: "bash", castAction: "attack", scaling: "melee",
    desc: "Advance from " + job.base.replaceAll("_", " ") + " to master new combat techniques."
  };
});

const stagger = { stun: 0.55, stunChance: 1 };
const repel = { knock: 105 };
const branches = [
  ["rune_knight", "Rune Blades", "盧恩重刃", "melee", [
    ["ignition_break", "Ignition Break", "致命爆裂", "rk_ignitionbreak", 9, 53, 1, 108, "火焰爆裂波及目標周圍並擊退敵人。", { element: "fire", hit: repel }],
    ["wind_cutter", "Wind Cutter", "風壓飛刃", "rk_windcutter", 6, 32, 2, 50, "兩道風刃斬向敵群。", { element: "wind" }]
  ]],
  ["rune_knight", "Knight Lances", "騎士長槍", "melee", [
    ["hundred_spear", "Hundred Spear", "百矛穿刺", "rk_hundredspear", 8, 26, 1, 40, "以長槍連續刺擊三次。", { burst: 3 }],
    ["phantom_thrust", "Phantom Thrust", "幻影刺擊", "rk_phantomthrust", 7, 36, 2, 0, "刺擊兩名敵人並使其暈眩。", { hit: stagger }]
  ]],
  ["rune_knight", "Dragon Runes", "龍息符文", "melee", [
    ["dragon_breath", "Dragon Breath", "龍之氣息", "rk_dragonbreath", 10, 60, 1, 120, "龍焰燒向目標周圍的敵人。", { element: "fire" }],
    ["sonic_wave", "Sonic Wave", "音速衝擊波", "rk_sonicwave", 6, 42, 1, 75, "衝擊波傷害目標和附近敵人。"]
  ]],
  ["royal_guard", "Royal Spears", "皇家槍術", "melee", [
    ["cannon_spear", "Cannon Spear", "加農砲攻擊", "lg_cannonspear", 7, 41, 2, 60, "長槍重擊兩處敵群。"],
    ["overbrand", "Overbrand", "放逐攻擊", "lg_overbrand", 9, 34, 1, 95, "兩段掃擊並擊退敵人。", { burst: 2, hit: repel }]
  ]],
  ["royal_guard", "Guard Shields", "禁衛盾術", "melee", [
    ["shield_press", "Shield Press", "盾牌重擊", "lg_shieldpress", 6, 45, 1, 40, "以盾牌重擊目標並使敵人暈眩。", { hit: stagger }],
    ["earth_drive", "Earth Drive", "大地毀滅", "lg_earthdrive", 10, 54, 1, 116, "震裂地面並擊退驅散周圍敵人。", { element: "earth", hit: repel }]
  ]],
  ["royal_guard", "Holy Vanguard", "聖光先鋒", "magic", [
    ["ray_of_genesis", "Ray of Genesis", "創世之光", "lg_rayofgenesis", 11, 58, 1, 120, "降下聖光，打擊目標和周圍敵人。", { element: "holy" }],
    ["hesperus_lit", "Hesperus Lit", "支配烙印", "lg_hesperuslit", 8, 26, 1, 70, "三道聖光連擊並標記敵人。", { element: "holy", burst: 3, mark: 0.1 }]
  ]],
  ["dragon_knight", "Storm Blades", "風暴重刃", "melee", [
    ["storm_slash", "Storm Slash", "風暴斬擊", "dk_stormslash", 6, 25, 1, 79, "三段風暴斬擊打向敵群。", { burst: 3 }],
    ["hack_and_slasher", "Hack and Slasher", "橫揮斬", "dk_hackandslasher", 8, 65, 2, 68, "橫掃兩處敵群並擊退敵人。", { hit: repel }]
  ]],
  ["dragon_knight", "Dragon Assault", "龍魂突擊", "melee", [
    ["dragonic_breath", "Dragonic Breath", "天龍氣息", "dk_dragonic_breath", 11, 71, 1, 125, "龍焰噴向目標及周圍敵人。", { element: "fire" }],
    ["dragonic_pierce", "Dragonic Pierce", "神龍貫刺", "dk_dragonic_pierce", 9, 32, 1, 70, "以龍力貫刺三次並標記敵人。", { burst: 3, mark: 0.1 }]
  ]],
  ["dragon_knight", "Rune Rupture", "符文破軍", "melee", [
    ["madness_crusher", "Madness Crusher", "狂暴粉碎", "dk_madness_crusher", 13, 101, 1, 134, "落下重擊，擊暈範圍內的敵人。", { hit: stagger }],
    ["servant_weapon", "Servant Weapon", "死侍武器", "dk_servantweapon", 10, 29, 2, 50, "召出符文武器攻擊兩處敵群，各打兩次。", { burst: 2 }]
  ]],
  ["imperial_guard", "Imperial Spear", "帝國槍術", "melee", [
    ["overslash", "Overslash", "瞬間斬擊", "ig_overslash", 6, 25, 1, 92, "以三段瞬斬掃擊敵群。", { burst: 3 }],
    ["radiant_spear", "Radiant Spear", "光輝刺擊", "ig_radiant_spear", 8, 62, 2, 60, "以兩道聖矛刺擊並標記敵人。", { element: "holy", mark: 0.1 }]
  ]],
  ["imperial_guard", "Shield Vanguard", "聖衛盾陣", "melee", [
    ["shield_shooting", "Shield Shooting", "盾牌投擲", "ig_shield_shooting", 7, 62, 1, 74, "以飛盾重擊目標，並擊退附近敵人。", { hit: repel }],
    ["imperial_cross", "Imperial Cross", "帝國十字斬", "ig_imperial_cross", 10, 67, 1, 112, "以神聖十字斬暈眩敵群。", { element: "holy", hit: stagger }]
  ]],
  ["imperial_guard", "Holy Judgement", "聖光審判", "magic", [
    ["cross_rain", "Cross Rain", "聖十字雨", "ig_judgement_cross", 11, 29, 1, 118, "在目標周圍降下三波聖十字雨。", { element: "holy", burst: 3, burstGap: 0.24 }],
    ["grand_judgement", "Grand Judgement", "末日審判", "ig_grand_judgement", 15, 110, 1, 143, "以大範圍聖光重擊並標記敵人。", { element: "holy", mark: 0.13 }]
  ]]
];

const animations = {
  storm_slash: { hit: ["stormslash_1"] },
  hack_and_slasher: { hit: ["hackandslash_bottom", "hackandslash", "hackandslash_hit"] },
  dragonic_breath: { hit: ["dragonic_breath_bottom", "dragonic_breath", "dragonic_breath_hit"] },
  dragonic_pierce: { cast: ["dragonic_pierce_cast"], hit: ["dragonic_pierce_horizon", "dragonic_pierce_hit"] },
  madness_crusher: { hit: ["madness_crusher_bottom", "madness_crusher"] },
  servant_weapon: { cast: ["servantweapon_cast", "servantweapon"], hit: ["servantweapon_shoot", "servantweapon_hit"] },
  overslash: { hit: ["overslash_bottom", "overslash", "overslash_hit"] },
  radiant_spear: { cast: ["radiant_spear_cast"], hit: ["radiant_spear_rightdown_bottom", "radiant_spear_rightdown"] },
  shield_shooting: { cast: ["shield_shooting_cast"], projectile: ["shield_shooting"], hit: ["shield_shooting_hit"] },
  imperial_cross: { hit: ["imperial_cross"] },
  cross_rain: { cast: ["cross_rain_cast"], hit: ["cross_rain_bottom", "cross_rain"] },
  grand_judgement: { cast: ["grand_judgement_cast"], hit: ["grand_judgement_bottom", "grand_judgement"] }
};

export function addSwordsmanTraditionalChinese(dictionary) {
  for (const job of classes) {
    dictionary[job.name] = job.zh;
    dictionary[job.desc] = "掌握進階戰技，解鎖這個職業的專精技能。";
  }
  for (const [, name, zh, , skills] of branches) {
    dictionary[name] = zh;
    dictionary[skills.map(skill => skill[1]).join(" / ")] = skills.map(skill => skill[2]).join("／");
    for (const [, skillName, translated] of skills) {
      dictionary[skillName] = translated;
      dictionary[skillName + " Mastery"] = translated + "精通";
      dictionary[skillName + " Momentum"] = translated + "連擊";
    }
  }
}

export function registerSwordsmanJobs(game) {
  registerAdvancedJobs(game, {
    classes, branches: branches.map(([job, name, , style, skills]) => ({
      job, name, style,
      skills: skills.map(([id, name, , icon, cd, damage, count, splash, description, options = {}]) =>
        [id, name, icon, cd, damage, 290, count, splash, description, options.burst ?? 1, options.mark ?? 0, options])
    })),
    styles: {
      melee: { tags: ["physical", "melee"], sound: "hit_sword", color: 0xffae6e },
      magic: { tags: ["magic"], sound: "ef_tremor", color: 0xffefb4 }
    },
    playAnimation: (create, id, world, x, y) => playStrSkillAnimation(create, id, world, x, y, animations[id])
  });
}
