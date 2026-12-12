import { registerAdvancedJobs } from "./advanced-jobs.js";
import { playStrSkillAnimation } from "./str-skill-animation.js";

const classes = [

  ["kagerou", "ninja", "Kagerou", "日影忍者", 3, "m", "ranged", "shuriken", 385],
  ["oboro", "ninja", "Oboro", "月影忍者", 3, "f", "magic", "firebolt", 365],
  ["rebellion", "gunslinger", "Rebellion", "叛亂者", 3, undefined, "ranged", "triple_action", 390],
  ["star_emperor", "star_gladiator", "Star Emperor", "拳皇", 3, undefined, "melee", "tornado_kick", 425],
  ["soul_reaper", "soul_linker", "Soul Reaper", "獵靈士", 3, undefined, "magic", "soul_strike", 380],
  ["shinkiro", "kagerou", "Shinkiro", "流浪忍者", 4, "m", "melee", "envenom", 480],
  ["shiranui", "oboro", "Shiranui", "疾風忍者", 4, "f", "magic", "firebolt", 455],
  ["night_watch", "rebellion", "Night Watch", "夜行使", 4, undefined, "ranged", "triple_action", 495],
  ["sky_emperor", "star_emperor", "Sky Emperor", "天帝", 4, undefined, "melee", "tornado_kick", 520],
  ["soul_ascetic", "soul_reaper", "Soul Ascetic", "契靈士", 4, undefined, "magic", "soul_strike", 475]
].map(([id, base, name, zh, rank, promotionGender, scaling, start, hp]) => ({
  id, base, name, zh, rank, promotionGender, scaling, start, hp,
  speed: rank === 4 ? 184 : 176,
  tier: rank === 4 ? "fourth" : "third",
  castAction: scaling === "magic" ? "cast" : "attack",
  desc: "Learn the advanced techniques of " + name + "."
}));

const hit = (...names) => ({hit:names});
const slow = { hit: { slow: 1.8 } };
const knock = { hit: { knock: 90 } };
const stun = { hit: { stun: 0.55, stunChance: 1 } };
const freeze = { hit: { freeze: 0.65, freezeChance: 1 } };
const burn = { element: "fire", burst: 2, burstGap: 0.24 };
const definitions = [
  ["oboro","Moon Talismans","月影符術","magic",
    ["ko_kaihou","Release Ninja Spell","符咒解放",7,43,1,75,"解放符咒能量，攻擊目標周圍。"],
    ["ko_zenkai","Deploy Ninja Spell","符咒展開",10,24,1,105,"展開符咒，對敵群造成三波傷害。",{burst:3,burstGap:0.2}]],
  ["oboro","Hidden Blades","暗影飛刃","ranged",
    ["ko_happokunai","Kunai Splash","八方飛刀",6,31,2,63,"向兩處敵群擲出飛刀。"],
    ["ko_huumaranka","Swirling Petal","風魔飛鏢之飛舞",9,52,1,100,"投擲風魔飛鏢，擊退附近的敵人。",knock]],
  ["oboro","Moonlight Seals","月光咒印","magic",
    ["ob_zangetsu","Distorted Crescent","殘月",8,36,2,62,"月影打擊兩處敵群，並留下增傷標記。",{mark:0.13}],
    ["ob_akaitsuki","Moonlight Fantasy","幻術殘影",10,55,1,91,"幻影打擊並使附近敵人減速。",slow]],


  ["rebellion","Bullet Dance","彈幕舞步","ranged",
    ["rl_firedance","Fire Dance","火焰舞",7,33,2,65,"對兩處敵群連續開火。",{burst:2}],
    ["rl_qd_shot","Quick Draw Shot","快速抽槍",6,29,1,52,"快速連射三發。",{burst:3}]],
  ["rebellion","Rebel Rifle","叛亂狙擊","ranged",
    ["rl_mass_spiral","Mass Spiral","螺旋穿刺",8,76,1,55,"狙擊並留下增傷標記。",{mark:0.1}],
    ["rl_banishing_buster","Banishing Buster","粉碎驅逐",10,63,1,108,"重砲打擊範圍內的敵人並擊退。",knock]],
  ["rebellion","Suppressing Fire","壓制火力","ranged",
    ["rl_fire_rain","Fire Rain","火雨",9,32,1,102,"向敵群降下三波火雨。",{element:"fire",burst:3,burstGap:0.2}],
    ["rl_s_storm","Shatter Storm","破碎風暴",8,50,2,60,"射擊兩處敵群並使其減速。",slow]],
  ["star_emperor","Solar Kicks","日輪拳法","melee",
    ["sj_prominencekick","Prominence Kick","日光爆裂踢",7,47,2,62,"向兩處敵群踢出日炎。",{element:"fire"}],
    ["sj_solarburst","Solar Burst","太陽爆炸",10,55,1,102,"日輪爆發，造成兩段傷害。",burn]],
  ["star_emperor","Lunar Kicks","月輪拳法","melee",
    ["sj_newmoonkick","New Moon Kick","朔月腳",7,40,2,57,"月影踢擊兩處敵群並使其減速。",slow],
    ["sj_fullmoonkick","Full Moon Kick","滿月腳",9,67,1,112,"滿月踢擊附近敵人，使其短暫暈眩。",stun]],
  ["star_emperor","Stellar Kicks","星辰拳法","melee",
    ["sj_flashkick","Flash Kick","星光腳",6,43,2,54,"以星光踢擊兩處敵群並標記。",{mark:0.1}],
    ["sj_fallingstar","Falling Star","流星殞落",10,33,1,103,"向敵群降下三波流星。",{burst:3,burstGap:0.22}]],
  ["soul_reaper","Soul Bolts","靈魂彈術","magic",
    ["sp_spa","Espa","艾斯帕",7,48,2,55,"凝聚靈力，轟擊兩處敵群。",{element:"ghost"}],
    ["sp_swhoo","Eswhoo","艾斯核",10,66,1,115,"以靈力轟擊大範圍內的敵人。",{element:"ghost"}]],
  ["soul_reaper","Soul Curses","死靈咒印","magic",
    ["sp_soulcurse","Soul Curse","靈魂詛咒",9,42,2,78,"詛咒兩處敵群並留下增傷標記。",{mark:0.15}],
    ["sp_curseexplosion","Curse Explosion","詛咒爆炸",11,76,1,110,"引爆靈魂詛咒並擊退敵群。",knock]],
  ["soul_reaper","Soul Rupture","裂魂術","magic",
    ["sp_souldivision","Soul Division","靈魂分裂",8,33,2,63,"以靈力連續打擊兩處敵群。",{burst:2}],
    ["sp_soulexplosion","Soul Explosion","靈魂爆裂",10,62,1,109,"引爆靈力，擊暈範圍內的敵人。",stun]],

  ["shinkiro","Shadow Art","詭影忍術","melee",
    ["ss_kagegari","Shadow Hunting","詭影狩獵",6,41,2,53,"以詭影攻擊兩處敵群，並留下增傷標記。",{mark:0.1},hit("kagegari")],
    ["ss_kagenomai","Shadow Dance","詭影舞動",8,32,1,101,"以影刃連斬三次，波及附近敵人。",{burst:3},hit("kagenomai")]],
  ["shinkiro","Huuma Arts","風魔飛鏢術","ranged",
    ["ss_fuumashouaku","Huuma Grasp","風魔飛鏢－掌握",7,43,2,67,"飛鏢攻擊兩處敵群並使其減速。",slow,hit("fuumashouaku")],
    ["ss_fuumakouchiku","Huuma Construct","風魔飛鏢－構築",11,65,1,112,"飛鏢打擊目標區域，隨即爆開。",{burst:2,burstGap:0.22},hit("fuumakouchiku","fuumakouchiku_blasting")]],
  ["shinkiro","Kunai Assault","飛刀突襲","ranged",
    ["ss_kunaikaiten","Kunai Rotation","飛刀－旋轉",8,28,1,87,"旋轉飛刀分三波打擊敵群。",{burst:3},hit("kunaikaiten_00")],
    ["ss_kunaikussetsu","Kunai Distortion","飛刀－曲折",7,49,2,62,"曲折的飛刀襲擊兩處敵群。",{},hit("kunaikussetsu")]],

  ["shiranui","Fire and Ice Cannon","冰火遁砲","magic",
    ["ss_sekienhou","Scarlet Flame Cannon","火焰砲",8,40,1,98,"以火屬性法術連續轟擊敵群兩次。",burn,hit("sekienhou")],
    ["ss_reiketsuhou","Cold Flame Cannon","冷焰砲",8,49,2,71,"以水屬性冷焰打擊兩處敵群並短暫凍結。",{element:"water",...freeze},hit("reiketsuhou")]],
  ["shiranui","Thunder and Dragon Cannon","雷龍遁砲","magic",
    ["ss_raidenpou","Thunder Cannon","雷電砲",9,55,2,67,"風屬性雷砲轟擊兩處敵群，並使其短暫暈眩。",{element:"wind",...stun},hit("raidenpou")],
    ["ss_kinryuuhou","Golden Dragon Cannon","金龍砲",11,87,1,123,"以地屬性金龍轟擊範圍敵人。",{element:"earth"},{cast:["kinryuuhou"],hit:["kinryuuhou_hit"]}]],
  ["shiranui","Nightmare Blades","夢魘飛刃","ranged",
    ["ss_kageakumu","Shadow Flash","詭影閃光",9,60,1,98,"閃光影刃打擊敵群並留下增傷標記。",{mark:0.16},hit("kageakumu")],
    ["ss_kunaiwaikyoku","Kunai Warp","飛刀－扭曲",8,38,2,66,"扭曲的飛刀連續打擊兩處敵群。",{burst:2},hit("kunaiwaikyoku")]],

  ["night_watch","Midnight Rifles","夜間狙擊","ranged",
    ["nw_only_one_bullet","Only One Bullet","獨一槍彈",7,105,1,0,"瞄準範圍內最強目標，射出一發高傷害子彈。",{},hit("only_one_bullet_hit")],
    ["nw_the_vigilante_at_night","The Vigilante at Night","夜裡的警惕",10,73,1,112,"以夜間伏擊轟擊敵群並留下增傷標記。",{mark:0.13},hit("the_vigilante_at_night_bottom","the_vigilante_at_night_crack")]],
  ["night_watch","Rapid Gunfire","高速火力","ranged",
    ["nw_wild_shot","Wild Shot","狂野射擊",7,29,2,52,"朝兩處敵群各連射三發。",{burst:3},hit("wild_shot_hit")],
    ["nw_spiral_shooting","Spiral Shooting","螺旋射擊",8,55,2,70,"以螺旋火力射擊兩處敵群，並擊退命中的敵人。",knock,hit("spiral_shooting")]],
  ["night_watch","Explosive Gunfire","槍械爆破","ranged",
    ["nw_wild_fire","Wild Fire","曠野之火",11,45,1,126,"以火屬性爆破分兩波轟擊範圍敵人。",burn,hit("wild_fire")],
    ["nw_basic_grenade","Basic Grenade","初階手榴彈",8,55,1,101,"投擲手榴彈，使爆炸範圍中的敵人短暫暈眩。",stun,hit("basic_grenade_bottom","basic_grenade")]],

  ["sky_emperor","Solar Arts","太陽武術","melee",
    ["ske_dawn_break","Dawn Break","天晨一陽",7,50,2,62,"以晨曦之力踢擊兩處敵群。",{element:"fire"},hit("ske_dawn_break")],
    ["ske_noon_blast","Noon Blast","天陽",10,66,1,119,"引爆日輪，對範圍敵人造成兩段火屬性打擊。",burn,hit("ske_noon_blast")]],
  ["sky_emperor","Lunar Arts","月亮武術","melee",
    ["ske_sky_moon","Sky Moon","天月",8,46,2,71,"以月華打擊兩處敵群並使其減速。",slow,hit("sky_moon_hit")],
    ["ske_midnight_kick","Midnight Kick","天晨一月",10,74,1,108,"以月影踢擊並暈眩範圍敵人。",stun,hit("ske_midnight_kick")]],
  ["sky_emperor","Stellar Arts","星辰武術","melee",
    ["ske_star_light_kick","Starlight Kick","天星",6,43,2,55,"以星光踢擊兩處敵群並留下增傷標記。",{mark:0.11},hit("star_light_kick_hit")],
    ["ske_star_cannon","Star Cannon","天羅萬象",11,38,1,119,"引動星辰造成三波範圍打擊。",{burst:3,burstGap:0.24},hit("ske_star_cannon")]],

  ["soul_ascetic","Dragon and Phoenix","青龍朱雀符","magic",
    ["soa_talisman_of_blue_dragon","Talisman of Blue Dragon","青龍符",8,51,2,71,"以水屬性護符打擊兩處敵群並短暫凍結。",{element:"water",...freeze},hit("talisman_of_blue_dragon")],
    ["soa_talisman_of_red_phoenix","Talisman of Red Phoenix","朱雀符",9,40,1,109,"朱雀降下兩波火屬性傷害。",burn,hit("talisman_of_red_phoenix")]],
  ["soul_ascetic","Tiger and Tortoise","白虎玄武符","magic",
    ["soa_talisman_of_white_tiger","Talisman of White Tiger","白虎符",8,54,2,65,"白虎以風屬性打擊兩處敵群並擊退敵人。",{element:"wind",...knock},hit("talisman_of_white_tiger")],
    ["soa_talisman_of_black_tortoise","Talisman of Black Tortoise","玄武符",10,70,1,114,"以地屬性玄武符打擊敵群並使其減速。",{element:"earth",...slow},hit("talisman_of_black_tortoise")]],
  ["soul_ascetic","Soul Exorcism","契靈驅邪","magic",
    ["soa_exorcism_of_malicious_soul","Exorcism of Malicious Soul","惡靈驅逐",10,71,1,115,"以靈力驅逐敵群並留下增傷標記。",{element:"ghost",mark:0.15},hit("exorcism_of_malicuous_soul")],
    ["soa_totem_of_tutelary","Totem of Tutelary","守護神圖騰",12,34,1,109,"守護神圖騰於目標區域造成三波傷害。",{element:"holy",burst:3,burstGap:0.32},hit("totem_of_tutelary_start")]]
];

const animations = Object.fromEntries(definitions.flatMap(([, , , , ...rows]) =>
  rows.filter(row => row[9]).map(row => [row[0],row[9]])));
const branches = definitions.map(([job,name,zh,style,...rows]) => ({
  job,name,zh,style,
  labels:rows.map(([,name,zh])=>[name,zh]),
  skills:rows.map(([id,name,,cd,damage,count,splash,description,options={}]) => [
    id,name,id,cd,damage,style==="melee"?300:490,count,splash,description,options.burst??1,options.mark??0,{element:"neutral",...options}
  ])
}));

export function addExpandedTraditionalChinese(dictionary) {
  for (const job of classes) {
    dictionary[job.name] = job.zh;
    dictionary[job.desc] = "解鎖" + job.zh + "的進階技能與專精。";
  }
  for (const {name,zh,labels} of branches) {
    dictionary[name]=zh;
    dictionary[labels.map(([name])=>name).join(" / ")]=labels.map(([,zh])=>zh).join("／");
    for (const [name,zh] of labels) {
      dictionary[name]=zh;
      dictionary[name+" Mastery"]=zh+"精通";
      dictionary[name+" Momentum"]=zh+"連擊";
    }
  }
}

export function registerExpandedJobs(game) {
  const ninjaBranches = branches.filter(branch => branch.job === "oboro");
  registerAdvancedJobs(game,{
    classes,branches:[...branches,...ninjaBranches.map(branch => ({...branch, job:"kagerou"}))],styles:{
      melee:{tags:["physical","melee"],sound:"hit_fist3",color:0xffc78c},
      ranged:{tags:["physical","ranged_strike"],sound:"hit_sword",color:0xffde8c},
      magic:{tags:["magic"],sound:"ef_tremor",color:0xa4dcff}
    },
    playAnimation:(create,id,world,x,y)=>playStrSkillAnimation(create,id,world,x,y,animations[id])
  });
}
