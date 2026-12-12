import { registerAdvancedJobs } from "./advanced-jobs.js";
import { playStrSkillAnimation } from "./str-skill-animation.js";

const sorcerer = {
  id: "sorcerer", base: "sage", name: "Sorcerer",
  desc: "Control enemies with elemental fields and psychic magic.",
  start: "firebolt", castAction: "cast", scaling: "magic", hp: 340, speed: 175, tier: "third", rank: 3
};
const elementalMaster = {
  id: "elemental_master", base: "sorcerer", name: "Elemental Master",
  desc: "Combine cold, storms, magma, and poison with powerful psychic spells.",
  start: "firebolt", castAction: "cast", scaling: "magic", hp: 430, speed: 180, tier: "fourth", rank: 4
};

function skill(id, name, zhName, icon, cooldown, damage, range, targets, splash, description, zhDescription, options = {}) {
  return { data: [id, name, icon, cooldown, damage, range, targets, splash, description,
    options.burst ?? 1, options.mark ?? 0, options], zhName, zhDescription };
}

const branches = [
  {
    job: sorcerer.id, name: "Frost and Lightning", zh: "霜雷術",
    entries: [
      skill("diamond_dust", "Diamond Dust", "鑽石星塵", "so_diamonddust", 8, 36, 400, 1, 108,
        "Freeze enemies around the strongest target with diamond dust.", "以鑽石星塵凍結最強目標及其周圍的敵人。", { element: "water", hit: { freeze: 0.65, freezeChance: 1 } }),
      skill("varetyr_spear", "Varetyr Spear", "聖槍刺擊", "so_varetyr_spear", 7, 38, 430, 2, 44,
        "Call down lightning spears on two enemies and stagger nearby foes.", "以雷槍攻擊兩名敵人，並使附近敵人短暫暈眩。", { element: "wind", hit: { stun: 0.5, stunChance: 1 } })
    ]
  },
  {
    job: sorcerer.id, name: "Fire and Poison", zh: "炎毒術",
    entries: [
      skill("fire_walk", "Fire Walk", "黑火之路", "so_firewalk", 9, 28, 370, 2, 65,
        "Burn two enemy groups with repeated fire pulses.", "以兩波火焰攻擊兩群敵人。", { element: "fire", burst: 2, burstGap: 0.24 }),
      skill("cloud_kill", "Cloud Kill", "雲殺", "so_cloud_kill", 11, 36, 410, 1, 112,
        "Poison enemies in a wide cloud around the strongest target.", "以毒雲籠罩最強目標，使命中範圍內的敵人中毒。", { element: "neutral", hit: { poison: 3, poisonTime: 1 } })
    ]
  },
  {
    job: sorcerer.id, name: "Earth and Mind", zh: "地脈心靈",
    entries: [
      skill("earth_grave", "Earth Grave", "大地墳場", "so_earthgrave", 10, 55, 410, 1, 112,
        "Rupture the ground and knock enemies outward.", "震裂地面並擊退範圍內的敵人。", { element: "earth", hit: { knock: 100 } }),
      skill("psychic_wave", "Psychic Wave", "超自然波", "so_psychic_wave", 11, 23, 450, 1, 115,
        "Send three waves of psychic power through the target area.", "在目標區域連續放出三波超自然波。", { element: "neutral", burst: 3, burstGap: 0.25 })
    ]
  },
  {
    job: elementalMaster.id, name: "Ice and Thunder", zh: "冰雷元素",
    entries: [
      skill("diamond_storm", "Diamond Storm", "鑽石風暴", "em_diamond_storm", 9, 66, 430, 1, 124,
        "Unleash a crystal storm that freezes enemies around the target.", "在目標周圍引發晶體風暴，凍結範圍內的敵人。", { element: "water", hit: { freeze: 0.9, freezeChance: 1 } }),
      skill("lightning_land", "Lightning Land", "雷霆陣地", "em_lightning_land", 10, 30, 425, 1, 112,
        "Strike the target area three times with lightning and stagger enemies.", "在目標區域連續落雷三次，使命中的敵人短暫暈眩。", { element: "wind", burst: 3, burstGap: 0.25, hit: { stun: 0.4, stunChance: 1 } })
    ]
  },
  {
    job: elementalMaster.id, name: "Magma and Venom", zh: "炎毒元素",
    entries: [
      skill("conflagration", "Conflagration", "灼熱岩漿", "em_conflagration", 11, 38, 420, 1, 128,
        "Erupt three waves of magma around the strongest enemy.", "在最強敵人周圍引發三波岩漿噴發。", { element: "fire", burst: 3, burstGap: 0.28 }),
      skill("venom_swamp", "Venom Swamp", "毒液沼澤", "em_venom_swamp", 12, 31, 420, 2, 92,
        "Create two toxic pools that damage and poison surrounding enemies.", "生成兩處毒液沼澤，傷害周圍的敵人並使其中毒。", { element: "neutral", hit: { poison: 6, poisonTime: 2, slow: 1.6 } })
    ]
  },
  {
    job: elementalMaster.id, name: "Elemental Convergence", zh: "元素匯流",
    entries: [
      skill("psychic_stream", "Psychic Stream", "念力洪流", "em_psychic_stream", 8, 32, 490, 1, 103,
        "Strike the target area with three pulses of psychic energy.", "以三波念力衝擊打擊目標與周圍的敵人。", { element: "neutral", burst: 3, burstGap: 0.16 }),
      skill("elemental_buster", "Elemental Buster", "元素爆破", "em_elemental_buster", 18, 31, 470, 1, 137,
        "Detonate five elemental pulses around the target. The damage is neutral magic.",
        "在目標周圍依序引爆五波元素能量，傷害以無屬性魔法結算。", { element: "neutral", burst: 5, burstGap: 0.20 })
    ]
  }
];

const animations = {
  diamond_storm: {
    cast: ["diamond_storm_cast_bottom", "diamond_storm_cast"],
    hit: ["diamond_storm_bottom", "diamond_storm", "diamond_storm_hit"]
  },
  lightning_land: {
    cast: ["lightning_land_cast_bottom", "lightning_land_cast"],
    hit: ["lightning_land_bottom", "lightning_land", "lightning_land_hit"]
  },
  conflagration: {
    cast: ["conflagration_cast_bottom", "conflagration_cast"],
    hit: ["conflagration_bottom", "conflagration", "conflagration_hit"]
  },
  venom_swamp: {
    cast: ["venom_swamp_cast_bottom", "venom_swamp_cast"],
    hit: ["venom_swamp_bottom", "venom_swamp_hit"]
  },
  psychic_stream: {
    cast: ["psychic_stream_cast"],
    hit: ["psychic_stream_bottom", "psychic_stream", "psychic_stream_hit"]
  }
};
const busterVariants = ["fire", "water", "wind", "land", "poison"].map(element => {
  const name = "elemental_buster_" + element;
  return { hit: [name + "_bottom", name, name + "_hit"] };
});
busterVariants[0].cast = ["elemental_buster_cast"];

const busterProgress = new WeakMap();
function playAnimation(create, id, world, x, y) {
  if (id !== "elemental_buster") return playStrSkillAnimation(create, id, world, x, y, animations[id]);
  const previous = busterProgress.get(world);
  const index = previous && world.time >= previous.time && world.time - previous.time < 0.6
    ? (previous.index + 1) % busterVariants.length : 0;
  busterProgress.set(world, { index, time: world.time });
  return playStrSkillAnimation(create, id, world, x, y, busterVariants[index]);
}

export function addElementalMasterTraditionalChinese(dictionary) {
  Object.assign(dictionary, {
    Sorcerer: "妖術師",
    "Elemental Master": "元素支配者",
    [sorcerer.desc]: "以元素結界與念力魔法掌控敵人。",
    [elementalMaster.desc]: "將冰雷、岩漿和毒液與念力魔法結合。"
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

export function registerElementalMaster(game) {
  registerAdvancedJobs(game, {
    classes: [sorcerer, elementalMaster],
    branches: branches.map(branch => ({ ...branch, style: "magic", skills: branch.entries.map(entry => entry.data) })),
    styles: { magic: { tags: ["magic"], sound: "ef_tremor", color: 0xa0d68f } },
    playAnimation
  });
}
