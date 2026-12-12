import { registerAdvancedJobs } from "./advanced-jobs.js";
import { playStrSkillAnimation } from "./str-skill-animation.js";

const classes = [
  ["ranger", "hunter", "Ranger", "遊俠", 3, 365],
  ["minstrel", "bard", "Minstrel", "宮廷樂師", 3, 350, "m"],
  ["wanderer", "bard", "Wanderer", "浪姬舞者", 3, 350, "f"],
  ["wind_hawk", "ranger", "Wind Hawk", "風鷹狩獵者", 4, 485],
  ["troubadour", "minstrel", "Troubadour", "天籟頌者", 4, 460, "m"],
  ["trouvere", "wanderer", "Trouvère", "樂之舞靈", 4, 460, "f"]
].map(([id, base, name, zh, rank, hp, promotionGender]) => ({
  id, base, name, zh, rank, hp, promotionGender, speed: rank === 4 ? 187 : 178,
  tier: rank === 4 ? "fourth" : "third", start: "double_strafe", castAction: "attack", scaling: "ranged",
  desc: "Unlock the advanced skills of the " + name + "."
}));

const hunters = [
  ["ranger", "Ranger's Barrage", "遊俠箭術", "ranged", [
    ["aimed_bolt", "Aimed Bolt", "瞄準標靶", "ra_aimedbolt", 7, 28, 1, 55, "向目標連射三箭，波及附近敵人。", { burst: 3 }],
    ["arrow_storm", "Arrow Storm", "箭雨風暴", "ra_arrowstorm", 11, 65, 1, 120, "向敵群降下大範圍箭雨。"]
  ]],
  ["ranger", "Warg Pursuit", "狼群追擊", "ranged", [
    ["warg_strike", "Warg Strike", "狼突擊", "ra_wugstrike", 7, 42, 2, 50, "突擊兩名敵人並標記附近敵人。", { mark: 0.08 }],
    ["warg_bite", "Warg Bite", "狼咬", "ra_wugbite", 8, 55, 1, 58, "撕咬敵人並使其減速。", { hit: { slow: 2 } }]
  ]],
  ["ranger", "Ranger Traps", "遊俠陷阱", "ranged", [
    ["firing_trap", "Firing Trap", "燃燒陷阱", "ra_firingtrap", 9, 61, 1, 108, "引爆火焰陷阱並擊退附近敵人。", { element: "fire", hit: { knock: 80 } }],
    ["icebound_trap", "Icebound Trap", "冰封陷阱", "ra_iceboundtrap", 9, 44, 1, 112, "引爆冰封陷阱，使範圍內的敵人短暫凍結。", { element: "water", hit: { freeze: 0.7, freezeChance: 1 } }]
  ]],
  ["wind_hawk", "Wind Archery", "風鷹箭術", "ranged", [
    ["crescive_bolt", "Crescive Bolt", "漸進狙擊", "wh_crescive_bolt", 6, 34, 1, 50, "連續射出三發狙擊箭，打擊目標及附近敵人。", { burst: 3 }],
    ["gale_storm", "Gale Storm", "毀滅風暴", "wh_galestorm", 11, 69, 2, 95, "朝兩處敵群射出風暴箭並擊退敵人。", { element: "wind", hit: { knock: 105 } }]
  ]],
  ["wind_hawk", "Hawk Hunt", "獵鷹追擊", "ranged", [
    ["hawk_rush", "Hawk Rush", "獵鷹突擊", "wh_hawkrush", 7, 48, 2, 60, "驅使獵鷹掠過兩處敵群。", { element: "wind" }],
    ["wind_sign", "Wind Sign", "風之標記", "wh_wind_sign", 9, 39, 2, 52, "在兩處留下風之印記，使敵人受到更多傷害。", { element: "wind", mark: 0.13 }]
  ]],
  ["wind_hawk", "Hunting Traps", "狩獵陷阱", "ranged", [
    ["flame_trap", "Flame Trap", "火焰陷阱", "wh_flametrap", 10, 39, 1, 113, "引爆兩波烈焰，擊退命中範圍內的敵人。", { element: "fire", burst: 2, burstGap: 0.25, hit: { knock: 90 } }],
    ["deep_blind_trap", "Deep Blind Trap", "深盲陷阱", "wh_deepblindtrap", 12, 72, 1, 125, "引爆深盲陷阱，使命中範圍內的敵人失明。", { hit: { blind: 2, blindChance: 1 } }]
  ]]
];

const performance = [
  ["Performance Arrows", "藝能箭術", "ranged", [
    ["severe_rainstorm", "Severe Rainstorm", "大暴雨", "wm_severe_rainstorm", 10, 30, 1, 116, "在目標區域降下三波箭雨。", { burst: 3, burstGap: 0.24 }],
    ["great_echo", "Great Echo", "高聲歌唱", "wm_great_echo", 8, 44, 2, 62, "以迴響攻擊兩處敵群。"]
  ]],
  ["Resonant Sound", "共鳴音波", "magic", [
    ["reverberation", "Reverberation", "回音震盪", "wm_reverberation", 9, 60, 1, 113, "音波爆發，傷害並減速附近敵人。", { hit: { slow: 1.6 } }],
    ["metallic_sound", "Metallic Sound", "金屬音樂", "wm_metalicsound", 6, 36, 2, 49, "在兩處敵群引爆金屬音。"]
  ]],
  ["Stage Control", "舞台控制", "magic", [
    ["sound_of_destruction", "Sound of Destruction", "毀滅之聲", "wm_sound_of_destruction", 11, 61, 1, 112, "以破壞音暈眩附近敵人。", { hit: { stun: 0.55, stunChance: 1 } }],
    ["dominion_impulse", "Dominion Impulse", "共振脈衝", "wm_dominion_impulse", 7, 32, 2, 55, "在兩處敵群引發回音並標記敵人。", { mark: 0.09 }]
  ]]
];
const masters = [
  ["Rhythm Archery", "節奏箭術", "ranged", [
    ["rhythm_shooting", "Rhythm Shooting", "節奏射擊", "tr_rhythmshooting", 7, 28, 1, 68, "順著節奏連射三次，波及目標周圍。", { burst: 3 }],
    ["rose_blossom", "Rose Blossom", "玫瑰箭矢", "tr_roseblossom", 9, 62, 2, 75, "射出兩發玫瑰箭，在目標周圍綻放。"]
  ]],
  ["Metal Resonance", "金屬共鳴", "magic", [
    ["metallic_fury", "Metallic Fury", "金屬狂怒", "tr_metalic_fury", 8, 42, 1, 96, "釋放兩段金屬魔音，打擊附近敵群。", { burst: 2 }],
    ["sound_blend", "Sound Blend", "混聲烙印", "tr_soundblend", 8, 42, 2, 77, "給兩處敵群留下混聲印記。", { mark: 0.15 }]
  ]],
  ["Stage Symphony", "舞台協奏", "magic", [
    ["rhythmical_wave", "Rhythmical Wave", "節奏戰波", "tr_rhythmical_wave", 10, 37, 1, 121, "在目標區域釋放三波節奏衝擊，使敵人減速。", { burst: 3, burstGap: 0.23, hit: { slow: 1.7 } }],
    ["roki_capriccio", "Roki Capriccio", "洛奇奏鳴曲", "tr_roki_capriccio", 14, 104, 1, 139, "奏出終曲，傷害並暈眩大範圍內的敵人。", { hit: { stun: 0.65, stunChance: 1 } }]
  ]]
];

const animations = {
  crescive_bolt: { cast: ["crescivebolt_cast"], projectile: ["crescivebolt"], hit: ["crescivebolt_hit"] },
  gale_storm: { cast: ["galestorm_cast"], projectile: ["galestorm_arrow"], hit: ["galestorm", "galestorm_hit"] },
  hawk_rush: { hit: ["hawkrush"] },
  wind_sign: { hit: ["windsign"] },
  flame_trap: { hit: ["flametrap_bottom", "flametrap", "flametrap_hit"] },
  deep_blind_trap: { hit: ["deepblindtrap_bottom", "deepblindtrap", "deepblindtrap_hit"] },
  rhythm_shooting: { cast: ["rhythmshooting_cast"], projectile: ["rhythmshooting_shot"], hit: ["rhythmshooting_hit"] },
  rose_blossom: { cast: ["roseblossom_cast"], projectile: ["roseblossom_shot"], hit: ["roseblossom_rose", "roseblossom_hit"] },
  metallic_fury: { hit: ["metalicfury"] },
  sound_blend: { cast: ["soundblend_cast"], hit: ["soundblend"] },
  rhythmical_wave: { cast: ["rhythmical_wave_cast"], hit: ["rhythmical_wave_bottom", "rhythmical_wave", "rhythmical_wave_hit"] },
  roki_capriccio: { cast: ["roki_capriccio_cast_bottom", "roki_capriccio_cast"], hit: ["roki_capriccio"] }
};

function branch(job, name, zh, style, skills) {
  return {
    job, name, zh, style,
    skills: skills.map(([id, label, , icon, cd, damage, count, splash, description, options = {}]) => [
      id, label, icon, cd, damage, 480, count, splash, description, options.burst ?? 1, options.mark ?? 0, options
    ]),
    labels: skills.map(([, label, translated]) => [label, translated])
  };
}
const performerBranches = (jobs, definitions) => definitions.flatMap(definition => {
  const shared = branch(jobs[0], ...definition);
  return jobs.map(job => ({ ...shared, job }));
});
const branches = [
  ...hunters.map(definition => branch(...definition)),
  ...performerBranches(["minstrel", "wanderer"], performance),
  ...performerBranches(["troubadour", "trouvere"], masters)
];

export function addArcherTraditionalChinese(dictionary) {
  for (const job of classes) {
    dictionary[job.name] = job.zh;
    dictionary[job.desc] = "解鎖" + job.zh + "的進階技能與專精。";
  }
  for (const { name, zh, labels } of branches) {
    dictionary[name] = zh;
    dictionary[labels.map(([label]) => label).join(" / ")] = labels.map(([, label]) => label).join("／");
    for (const [label, translated] of labels) {
      dictionary[label] = translated;
      dictionary[label + " Mastery"] = translated + "精通";
      dictionary[label + " Momentum"] = translated + "連擊";
    }
  }
}

export function registerArcherJobs(game) {
  registerAdvancedJobs(game, {
    classes, branches, styles: {
      ranged: { tags: ["physical", "ranged_strike"], sound: "hit_sword", color: 0x95edff },
      magic: { tags: ["magic"], sound: "ef_tremor", color: 0xe9a8ff }
    },
    playAnimation: (create, id, world, x, y) => playStrSkillAnimation(create, id, world, x, y, animations[id])
  });
}
