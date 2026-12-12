import { registerAdvancedJobs } from "./advanced-jobs.js";
import { playStrSkillAnimation } from "./str-skill-animation.js";

const classes = [
  ["arch_bishop", "priest", "Arch Bishop", "大主教", 3, 380, "holy_light", "magic"],
  ["sura", "monk", "Sura", "修羅", 3, 430, "holy_light", "melee"],
  ["mechanic", "blacksmith", "Mechanic", "機械工匠", 3, 425, "mammonite", "melee"],
  ["genetic", "alchemist", "Geneticist", "基因學者", 3, 400, "mammonite", "ranged"],
  ["cardinal", "arch_bishop", "Cardinal", "樞機主教", 4, 495, "holy_light", "magic"],
  ["inquisitor", "sura", "Inquisitor", "聖裁者", 4, 545, "holy_light", "melee"],
  ["meister", "mechanic", "Meister", "機甲神匠", 4, 565, "mammonite", "melee"],
  ["biolo", "genetic", "Biolo", "生命締造者", 4, 520, "mammonite", "ranged"]
].map(([id, base, name, zh, rank, hp, start, scaling]) => ({
  id, base, name, zh, rank, hp, start, scaling, armor: scaling === "melee" ? 3 : 0,
  speed: rank === 4 ? 183 : 175, tier: rank === 4 ? "fourth" : "third",
  castAction: scaling === "magic" ? "cast" : "attack",
  desc: "Learn the advanced specializations of " + name + "."
}));

const holy = { element: "holy" };
const flame = { element: "fire" };
const shock = { hit: { stun: 0.6, stunChance: 1 } };
const repel = { hit: { knock: 100 } };
const toxin = { hit: { poison: 5, poisonTime: 2 } };
const restore = fraction => world => {
  if (world.player.dead || world.hp >= world.stats.maxHp) return false;
  const amount = world.stats.maxHp * fraction;
  world.healPlayer(amount);
  return true;
};

const definitions = [
  ["arch_bishop", "Holy Judgement", "神聖制裁", "magic",
    ["ab_judex","Judex","審判",6,38,1,70,"聖光傷害目標與附近敵人。",holy],
    ["ab_adoramus","Adoramus","謳歌",10,62,1,112,"對敵群降下大範圍聖光。",holy]],
  ["arch_bishop", "Pastoral Care", "聖療祝福", "magic",
    ["ab_highnessheal","Highness Heal","高階治癒術",11,0,1,0,"恢復自身最大生命的 22%。",{ support: restore(0.22) }],
    ["ab_epiclesis","Epiclesis","聖靈降臨",15,0,1,0,"恢復自身最大生命的 32%。",{ support: restore(0.32) }]],
  ["arch_bishop", "Light of Faith", "信仰之光", "magic",
    ["ab_duplelight","Duple Light","二道聖光",7,26,2,60,"兩處聖光各攻擊兩次。",{...holy,burst:2}],
    ["ab_silentium","Silentium","沉默之術",10,41,2,71,"聖光傷害兩處敵群並使其短暫暈眩。",{...holy,...shock}]],

  ["sura", "Dragon Fists", "龍拳連擊", "melee",
    ["sr_dragoncombo","Dragon Combo","雙龍腳",6,27,1,64,"連續兩次攻擊目標周圍。",{burst:2}],
    ["sr_fallenempire","Fallen Empire","大纏崩墜",9,63,1,96,"重擊範圍內的敵人並使其暈眩。",shock]],
  ["sura", "Tiger Force", "猛虎勁", "melee",
    ["sr_tigercannon","Tiger Cannon","虎砲",11,72,1,110,"發出虎砲，擊退目標周圍的敵人。",repel],
    ["sr_knucklearrow","Knuckle Arrow","修羅身彈",7,45,2,60,"打擊兩處敵群。"]],
  ["sura", "Lightning Fist", "雷霆拳術", "melee",
    ["sr_rideinlightning","Ride in Lightning","雷光彈",8,27,2,54,"兩處雷光各攻擊兩次。",{element:"wind",burst:2}],
    ["sr_earthshaker","Earth Shaker","地雷震",10,52,1,112,"震裂地面並暈眩敵群。",{element:"earth",...shock}]],

  ["mechanic", "Axe Workshop", "戰斧工坊", "melee",
    ["nc_axetornado","Axe Tornado","戰斧颶風",8,48,1,110,"以旋風戰斧攻擊敵群。"],
    ["nc_powerswing","Power Swing","強力揮擊",7,42,2,64,"重擊兩處敵群並擊退敵人。",repel]],
  ["mechanic", "Machine Cannon", "魔導砲", "ranged",
    ["nc_armscannon","Arm Cannon","加農砲",8,53,2,72,"對兩處敵群發射砲彈。"],
    ["nc_vulcanarm","Vulcan Arm","火神砲",6,21,1,52,"連射三發砲彈。",{burst:3}]],
  ["mechanic", "Thermal Drives", "熱能機構", "ranged",
    ["nc_flamelauncher","Flame Launcher","火焰噴射器",8,38,2,61,"向兩處敵群噴出烈焰。",flame],
    ["nc_magma_eruption","Magma Eruption","岩漿噴發",11,32,1,104,"在目標區域引發三波岩漿。",{...flame,burst:3,burstGap:0.22}]],

  ["genetic", "Genetic Artillery", "基因砲術", "ranged",
    ["gn_cartcannon","Cart Cannon","手推車加農砲",8,50,2,72,"對兩處敵群發射手推車砲彈。"],
    ["gn_cart_tornado","Cart Tornado","手推車龍捲風",9,54,1,109,"以手推車旋風擊退敵人。",repel]],
  ["genetic", "Chemical Fire", "藥劑烈焰", "ranged",
    ["gn_demonic_fire","Demonic Fire","惡魔火焰",9,35,1,93,"在目標區域引發三波火焰。",{...flame,burst:3,burstGap:0.23}],
    ["gn_fire_expansion","Fire Expansion","火焰擴張",11,64,1,121,"引爆火藥並擊退敵人。",{...flame,...repel}]],
  ["genetic", "Spore Cultivation", "孢子培育", "ranged",
    ["gn_spore_explosion","Spore Explosion","爆炸孢子",8,42,2,60,"使兩處孢子爆開並令敵人中毒。",toxin],
    ["gn_crazyweed","Crazy Weed","瘋狂野草",10,51,2,72,"在兩處引發野草衝擊。",repel]],

  ["cardinal", "Cardinal's Judgement", "樞機制裁", "magic",
    ["cd_arbitrium","Arbitrium","制裁謳歌",8,40,1,101,"對敵群發出兩段聖光制裁。",{...holy,burst:2}],
    ["cd_pneumaticus_procella","Pneumaticus Procella","驅魔風暴",13,98,1,139,"以大範圍驅魔風暴打擊敵群。"]],
  ["cardinal", "Holy Restoration", "聖光療癒", "magic",
    ["cd_divinus_flos","Divinus Flos","神聖花雨",9,52,2,74,"在兩處敵群降下神聖花雨。",holy],
    ["cd_reparatio","Reparatio","聖光復原",14,0,1,0,"恢復自身最大生命的 36%。",{support:restore(0.36)}]],
  ["cardinal", "Saint's Strikes", "聖武鎮魂", "melee",
    ["cd_petitio","Petitio","聖光打擊",7,51,2,62,"以聖光武器打擊兩處敵群。",holy],
    ["cd_effligo","Effligo","聖靈鎮魂",11,72,1,126,"鎮魂聖光打擊並暈眩敵群。",{...holy,...shock}]],

  ["inquisitor", "Faith Combo", "信念連擊", "melee",
    ["iq_first_brand","First Brand","第一擊：烙印",6,47,1,72,"以聖擊標記目標與周圍敵人。",{...holy,mark:0.12}],
    ["iq_second_judgement","Second Judgement","第二擊：審判",7,33,1,90,"用兩段連擊審判敵群。",{...holy,burst:2}]],
  ["inquisitor", "Holy Penalty", "聖油懲治", "melee",
    ["iq_third_punish","Third Punish","第三擊：懲治",10,75,1,112,"重擊並暈眩附近的敵人。",shock],
    ["iq_oleum_sanctum","Oleum Sanctum","聖油洗禮",9,43,2,78,"給兩處敵群留下聖油印記。",{...holy,mark:0.16}]],
  ["inquisitor", "Blazing Verdict", "烈焰裁決", "melee",
    ["iq_exposion_blaster","Explosion Blaster","爆破衝擊",10,83,1,126,"爆破衝擊並擊退敵人。",repel],
    ["iq_massive_f_blaster","Third Flame Bomb","第三擊：火焰彈",11,34,1,107,"向敵群引爆三波火焰。",{...flame,burst:3,burstGap:0.19}]],

  ["meister", "Master Axes", "神匠戰斧", "melee",
    ["mt_axe_stomp","Axe Stomp","戰斧踏滅",9,71,1,118,"將戰斧砸向地面並擊暈敵群。",shock],
    ["mt_mighty_smash","Mighty Smash","強力粉碎",7,58,2,65,"重擊兩處敵群並擊退敵人。",repel]],
  ["meister", "Power Machinery", "動力機構", "melee",
    ["mt_powerful_swing","Powerful Swing","強力揮斧",8,38,2,67,"重斧在兩處敵群各打兩次。",{burst:2}],
    ["mt_spark_blaster","Spark Blaster","火花衝擊波",9,45,2,91,"向兩群敵人放出電火花，使其短暫暈眩。",{element:"wind",...shock}]],
  ["meister", "Machine Artillery", "機甲砲術", "ranged",
    ["mt_triple_laser","Triple Laser","三重雷射",8,28,1,58,"連射三道雷射並波及附近敵人。",{burst:3}],
    ["mt_energy_cannonade","Energy Cannonade","能量砲擊",14,108,1,140,"向目標發射大範圍能量砲。"]],

  ["biolo", "Bionic Growth", "生化培育", "ranged",
    ["bo_mayhemic_thorns","Mayhemic Thorns","混亂的荊棘",8,56,2,78,"在兩處長出荊棘並使敵人減速。",{hit:{slow:1.7}}],
    ["bo_dust_explosion","Dust Explosion","粉塵爆炸",11,79,1,127,"引爆粉塵並擊退附近敵人。",repel]],
  ["biolo", "Explosive Chemistry", "爆破藥劑", "ranged",
    ["bo_explosive_powder","Explosive Powder","爆炸炸藥",8,34,2,58,"在兩處敵群各引爆兩次。",{...flame,burst:2}],
    ["bo_acidified_zone_fire","Fire Acidified Zone","強酸禁地：火",11,37,1,118,"在目標區域引發三波火焰強酸。",{...flame,burst:3,burstGap:0.23}]],
  ["biolo", "Acid Cultivation", "強酸培育", "ranged",
    ["bo_acidified_zone_water","Water Acidified Zone","強酸禁地：水",10,57,2,78,"在兩處釋放水強酸並降低敵人移速。",{element:"water",hit:{slow:1.8}}],
    ["bo_acidified_zone_ground","Earth Acidified Zone","強酸禁地：地",12,67,1,126,"以大地強酸中毒並擊退附近敵人。",{element:"earth",hit:{...toxin.hit,knock:95}}]]
];

const original = {
  cd_arbitrium: {cast:["arbitrium_cast"],hit:["arbitrium","arbitrium_hit"]},
  cd_pneumaticus_procella: {cast:["new_pneumaticusprocella_cast"],hit:["new_pneumaticusprocella","new_pneumaticusprocella_target"]},
  cd_divinus_flos: {cast:["divinus_flos_cast"],hit:["divinus_flos","divinus_flos_hit"]},
  cd_reparatio: {cast:["new_reparatio_cast"],hit:["new_reparatio","new_reparatio_target"]},
  cd_petitio: {hit:["petitio_bottom","petitio"]},
  cd_effligo: {hit:["effligo","effligo_hit"]},
  iq_first_brand: {hit:["firstbrand","firstbrand_hit"]},
  iq_second_judgement: {hit:["secondjudgement"]},
  iq_third_punish: {hit:["thirdpunish_bottom","thirdpunish"]},
  iq_oleum_sanctum: {hit:["oleumsanctum","oleumsanctum_hit"]},
  iq_exposion_blaster: {hit:["explosionblaster","explosionblaster_hit"]},
  iq_massive_f_blaster: {hit:["thirdflamebomb_bottom","thirdflamebomb"]},
  mt_axe_stomp: {hit:["new_axe_stomp","new_axe_stomp_hit"]},
  mt_mighty_smash: {hit:["mighty_smash"]},
  mt_powerful_swing: {hit:["powerful_swing","powerful_swing_hit"]},
  mt_spark_blaster: {hit:["spark_blaster_bottom","spark_blaster"]},
  mt_triple_laser: {projectile:["triple_laser"]},
  mt_energy_cannonade: {cast:["energy_cannonade_cast"],projectile:["energy_cannonade"],hit:["energy_cannonade_hit"]},
  bo_mayhemic_thorns: {hit:["mayhemic_thorns_bottom","mayhemic_thorns"]},
  bo_dust_explosion: {hit:["dust_explosion","dust_explosion_hit"]},
  bo_explosive_powder: {hit:["explosive_powder"]}
};
for (const element of ["fire","water","ground"]) {
  const name = "acidified_zone_" + element;
  original["bo_" + name] = {cast:[name+"_cast"],hit:[name+"_a_start",name+"_hit"]};
}

const branches = definitions.map(([job,name,zh,style,...rows]) => ({
  job,name,zh,style,
  labels: rows.map(([,name,zh])=>[name,zh]),
  skills: rows.map(([id,name,,cd,damage,count,splash,description,options={}]) => [
    id,name,id,cd,damage,style==="melee"?300:460,count,splash,description,options.burst??1,options.mark??0,options
  ])
}));

export function addClergyMerchantTraditionalChinese(dictionary) {
  for (const job of classes) {
    dictionary[job.name] = job.zh;
    dictionary[job.desc] = "解鎖" + job.zh + "的進階技能與專精。";
  }
  for (const {name,zh,labels} of branches) {
    dictionary[name]=zh;
    dictionary[labels.map(([en])=>en).join(" / ")]=labels.map(([,zh])=>zh).join("／");
    for (const [label,translated] of labels) {
      dictionary[label]=translated;
      dictionary[label+" Mastery"]=translated+"精通";
      dictionary[label+" Momentum"]=translated+"連擊";
      dictionary[label+" Renewal"]=translated+"復原";
      dictionary[label+" Recovery"]=translated+"回復";
    }
  }
  dictionary["Shorten the cooldown of the healing spell."]="縮短治療技能的冷卻時間。";
  dictionary["Reduce the time between heals."]="縮短兩次治療之間的間隔。";
}

export function registerClergyMerchantJobs(game) {
  registerAdvancedJobs(game,{
    classes,branches,styles:{
      melee:{tags:["physical","melee"],sound:"hit_fist3",color:0xffc19a},
      ranged:{tags:["physical","ranged_strike"],sound:"hit_sword",color:0x93ffb4},
      magic:{tags:["magic"],sound:"ef_tremor",color:0xffeca7}
    },
    playAnimation:(create,id,world,x,y)=>playStrSkillAnimation(create,id,world,x,y,original[id])
  });
}
