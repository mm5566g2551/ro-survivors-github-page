import { registerAdvancedJobs } from "./advanced-jobs.js";
import { playStrSkillAnimation } from "./str-skill-animation.js";

const warlock = {
  id: "warlock", base: "wizard", name: "Warlock",
  desc: "Control the battlefield with ice, flame and spirit magic.",
  start: "firebolt", castAction: "cast", scaling: "magic", hp: 325, speed: 175, tier: "third", rank: 3
};
const archMage = {
  id: "arch_mage", base: "warlock", name: "Arch Mage",
  desc: "Choose crystal ice, elemental storms or arcane magic.",
  start: "firebolt", castAction: "cast", scaling: "magic", hp: 415, speed: 180, tier: "fourth", rank: 4
};
const skill = (id, name, zhName, icon, cooldown, damage, range, targets, splash, description, zhDescription, options = {}) =>
  { return { data: [id, name, icon, cooldown, damage, range, targets, splash, description,
    options.burst ?? 1, options.mark ?? 0, options], zhName, zhDescription }; };

const freeze = seconds => ({ freeze: seconds, freezeChance: 1 });
const branches = [
  {
    job: warlock.id, name: "Frost Control", zh: "冰霜控場", entries: [
      skill("frost_misty", "Frost Misty", "凍僵術", "wl_frostmisty", 8, 31, 330, 2, 76,
        "Chill two enemy groups and slow the enemies caught in the mist.", "以寒霧襲擊兩群敵人，使命中的敵人減速。", { element: "water", hit: { slow: 2 } }),
      skill("jack_frost", "Jack Frost", "霜凍之術", "wl_jackfrost", 11, 48, 350, 1, 110,
        "Freeze an area around the strongest enemy.", "凍結最強敵人及其周圍的目標。", { element: "water", hit: freeze(0.8) })
    ]
  },
  {
    job: warlock.id, name: "Elemental Destruction", zh: "元素破壞", entries: [
      skill("crimson_rock", "Crimson Rock", "碧血隕石", "wl_crimsonrock", 10, 58, 420, 1, 105,
        "Drop a blazing rock that knocks back nearby enemies.", "降下燃燒隕石，擊退命中範圍內的敵人。", { element: "fire", hit: { knock: 100 } }),
      skill("chain_lightning", "Chain Lightning", "連鎖電擊", "wl_chainlightning", 8, 23, 420, 3, 0,
        "Strike three visible enemies with lightning.", "以雷電攻擊視野內的三名敵人。", { element: "wind" })
    ]
  },
  {
    job: warlock.id, name: "Spirit and Shadow", zh: "靈魂與暗影", entries: [
      skill("soul_expansion", "Soul Expansion", "靈魂爆炸", "wl_soulexpansion", 6, 34, 440, 1, 65,
        "Burst a spirit charge that damages the target and its neighbors.", "引爆靈力，傷害目標及其周圍的敵人。", { element: "ghost" }),
      skill("hell_inferno", "Hell Inferno", "地獄火焰", "wl_hellinferno", 8, 26, 430, 1, 45,
        "Strike the strongest enemy twice with dark fire.", "以暗焰連續打擊最強敵人兩次。", { element: "shadow", burst: 2, burstGap: 0.16 })
    ]
  },
  {
    job: archMage.id, name: "Crystal Ice", zh: "冰晶", entries: [
      skill("frozen_slash", "Frozen Slash", "冰刃斬", "ag_frozen_slash", 6, 48, 220, 1, 90,
        "Slice through a nearby group with ice and briefly freeze them.", "以冰刃斬擊附近一群敵人，並使其短暫凍結。", { element: "water", target: "nearest", hit: freeze(0.6) }),
      skill("crystal_impact", "Crystal Impact", "水晶衝擊", "ag_crystal_impact", 10, 67, 380, 1, 125,
        "Shatter a large crystal on the strongest enemy and freeze nearby foes.", "在最強的敵人身上引爆巨型水晶，凍結周圍的敵人。", { element: "water", hit: freeze(0.9) })
    ]
  },
  {
    job: archMage.id, name: "Elemental Storm", zh: "元素風暴", entries: [
      skill("destructive_hurricane", "Destructive Hurricane", "毀滅颶風", "ag_destructive_hurricane", 9, 59, 410, 2, 92,
        "Unleash two gales that knock back nearby enemies.", "放出兩道暴風，擊退命中範圍內的敵人。", { element: "wind", hit: { knock: 110 } }),
      skill("rain_of_crystal", "Rain of Crystal", "水晶雨", "ag_rain_of_crystal", 12, 27, 440, 1, 118,
        "Rain down three waves of crystals over the target area.", "在目標區域降下三波水晶雨。", { element: "water", burst: 3, burstGap: 0.27, hit: { slow: 1.6 } })
    ]
  },
  {
    job: archMage.id, name: "Arcane Ruin", zh: "秘法破滅", entries: [
      skill("mystery_illusion", "Mystery Illusion", "神秘幻象", "ag_mystery_illusion", 9, 32, 430, 2, 80,
        "Trigger two pulses of darkness and mark enemies hit.", "引發兩波暗影衝擊，標記命中的敵人。", { element: "shadow", burst: 2, burstGap: 0.24, mark: 0.12 }),
      skill("soul_vulcan_strike", "Soul Vulcan Strike", "靈魂火神斬", "ag_soul_vc_strike", 7, 20, 460, 1, 64,
        "Unleash four spirit blasts around the strongest enemy.", "對最強敵人及其周圍連續釋放四次靈魂爆擊。", { element: "ghost", burst: 4, burstGap: 0.12 })
    ]
  }
];

const animations = {
  frozen_slash: {
    cast: ["frozen_slash_cast_bottom", "frozen_slash_cast"],
    hit: ["frozen_slash", "frozen_slash_ice_01", "frozen_slash_hit"]
  },
  crystal_impact: {
    cast: ["crystal_impact_cast_bottom", "crystal_impact_cast"],
    hit: ["crystal_impact_bottom", "crystal_impact", "crystal_impact_hit"]
  },
  destructive_hurricane: {
    cast: ["destructive_hurricane_cast_bottom", "destructive_hurricane_cast"],
    hit: ["destructive_hurricane_bottom", "destructive_hurricane", "destructive_hurricane_hit"]
  },
  rain_of_crystal: {
    cast: ["rain_of_crystal_casting_bottom", "rain_of_crystal_casting"],
    hit: ["rain_of_crystal_attack_bottom", "rain_of_crystal_attack"]
  },
  mystery_illusion: {
    cast: ["mystery_illusion_cast_bottom", "mystery_illusion_cast"],
    hit: ["mystery_illusion_bottom", "mystery_illusion", "mystery_illusion_hit"]
  },
  soul_vulcan_strike: {
    cast: ["soul_vc_strike_cast_bottom", "soul_vc_strike_cast"],
    hit: ["soul_vc_strike_hit"]
  }
};

export function addArchMageTraditionalChinese(dictionary) {
  Object.assign(dictionary, {
    Warlock: "咒術士",
    "Arch Mage": "大法師",
    [warlock.desc]: "以寒冰、烈火與靈魂魔法掌控戰場。",
    [archMage.desc]: "可專精於冰晶、元素風暴或秘法。"
  });
  for (const branch of branches) {
    dictionary[branch.name] = branch.zh;
    dictionary[branch.entries.map(entry => entry.data[1]).join(" / ")] =
      branch.entries.map(entry => entry.zhName).join("／");
    for (const { data, zhName, zhDescription } of branch.entries) {
      const [, name,,,,,,, description] = data;
      dictionary[name] = zhName;
      dictionary[description] = zhDescription;
      dictionary[name + " Mastery"] = zhName + "精通";
      dictionary[name + " Momentum"] = zhName + "連擊";
    }
  }
}

export function registerArchMage(game) {
  registerAdvancedJobs(game, {
    classes: [warlock, archMage],
    branches: branches.map(branch => ({ ...branch, style: "magic", skills: branch.entries.map(entry => entry.data) })),
    styles: { magic: { tags: ["magic"], sound: "ef_tremor", color: 0x9bbaff } },
    playAnimation: (create, id, world, x, y) => playStrSkillAnimation(create, id, world, x, y, animations[id])
  });
}
