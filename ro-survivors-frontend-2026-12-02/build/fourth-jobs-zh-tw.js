const abyssSkills = [
  ["Abyss Dagger", "深淵匕首", "Cut two nearby enemies and slash the enemies beside them.", "斬擊附近兩名敵人，並波及他們身旁的敵人。"],
  ["Deft Stab", "敏捷刺擊", "Deliver three rapid stabs to the strongest nearby target.", "對附近最強的敵人快速刺擊三次。"],
  ["Chasing Shot", "追擊射擊", "Fire at two distant targets and splash nearby enemies.", "射擊兩個遠處目標，並波及目標周圍的敵人。"],
  ["Frenzy Shot", "狂亂射擊", "Fire a concentrated four-shot volley at the strongest target.", "朝最強的敵人集中射擊四次。"],
  ["Abyss Square", "深淵方陣", "Detonate two shadow sigils and mark nearby enemies.", "引爆兩個暗影符印，並標記附近的敵人。"],
  ["Omega Abyss Strike", "終極深淵打擊", "Call down a heavy abyss blast on the strongest enemy.", "對最強的敵人降下強力的深淵爆擊，波及周圍的敵人。"]
];

export function addFourthJobTraditionalChinese(dictionary) {
  Object.assign(dictionary, {
    "Shadow Cross": "十字暗影",
    "The guillotine's shadow given form: cross strikes sharpened to the edge of death.": "將斬首者的暗影化為實體，以致命的十字斬擊撕裂敵人。",
    "Abyss Chaser": "深淵追跡者",
    "Specialize in daggers, arrows or magic from the abyss.": "可專精於短劍、弓箭或深淵魔法。",
    "Abyss Blades": "深淵短刃",
    "Pursuit Archery": "追擊弓術",
    "Abyss Magic": "深淵魔法",
    "Increase damage, add critical strikes and mark targets.": "提升傷害與暴擊威力，並標記目標。",
    "Reach more enemies and cast more often.": "攻擊更多敵人，並縮短技能冷卻。",
    "Quick Hands": "俐落身手",
    "Shadow Step": "暗影步伐",
    "Prepared Defense": "有備無患",
    "Keen Eye": "銳利目光",
    "Evasion": "閃避",
    "Deadly Focus": "致命專注",
    "Wide Reach": "廣域攻勢",
    "Extra Strike": "追加攻擊",
    "Hardened": "堅韌",
    "Deep Strike": "強力打擊",
    "Precise Strike": "精準打擊",
    "Mark Prey": "標記獵物",
    "Quick Follow-up": "迅速追擊",
    "Finishing Strike": "終結一擊",
    "Extra Target": "追加目標",
    "Fast Recovery": "快速恢復",
    "Crippling Hit": "遲緩打擊",
    "Relentless Hit": "強勢追擊",
    "Unbroken Momentum": "連綿攻勢"
  });

  for (const [name, translatedName, description, translatedDescription] of abyssSkills) {
    dictionary[name] = translatedName;
    dictionary[description] = translatedDescription;
    dictionary[name + " Mastery"] = translatedName + "精通";
    dictionary[name + " Momentum"] = translatedName + "連擊";
  }
  for (let i = 0; i < abyssSkills.length; i += 2) {
    const left = abyssSkills[i], right = abyssSkills[i + 1];
    dictionary[left[0] + " / " + right[0]] = left[1] + "／" + right[1];
  }
}
