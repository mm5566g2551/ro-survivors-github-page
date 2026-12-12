import { registerAdvancedJobs } from "./advanced-jobs.js";
import { playAbyssAnimation } from "./abyss-effects.js";

const shadowChaser = {
  id: "shadow_chaser", base: "rogue", name: "Shadow Chaser",
  desc: "Follow the trail with blades, arrows and shadow magic.",
  hp: 375, speed: 180, tier: "third", rank: 3
};

const abyssChaser = {
  id: "abyss_chaser", base: shadowChaser.id, name: "Abyss Chaser",
  desc: "Specialize in daggers, arrows or magic from the abyss.",
  hp: 500, speed: 185, tier: "fourth", rank: 4
};

const branches = [
  {
    job: shadowChaser.id, name: "Ambush", style: "melee",
    skills: [
      ["fatal_menace", "Fatal Menace", "sc_fatalmenace", 7, 30, 160, 2, 58, "Strike two nearby enemies and damage their neighbors."],
      ["feint_bomb", "Feint Bomb", "sc_feintbomb", 11, 48, 240, 1, 95, "Drop a decoy blast on the strongest enemy in range."]
    ]
  },
  {
    job: shadowChaser.id, name: "Pursuit", style: "ranged",
    skills: [
      ["triangle_shot", "Triangle Shot", "sc_triangleshot", 6, 15, 410, 1, 0, "Fire three quick shots at the strongest target.", 3],
      ["shadow_formation", "Shadow Formation", "sc_shadowform", 10, 26, 360, 3, 0, "Strike three enemies and mark them for follow-up damage.", 1, 0.1]
    ]
  },
  {
    job: shadowChaser.id, name: "Shadow Magic", style: "magic",
    skills: [
      ["shadow_spell", "Shadow Spell", "sc_autoshadowspell", 6, 30, 350, 2, 42, "Conjure two shadow blasts around enemies."],
      ["chaos_panic", "Chaos Panic", "sc_chaospanic", 11, 45, 320, 1, 95, "Blast and stagger enemies inside a wide shadow ring."]
    ]
  },
  {
    job: abyssChaser.id, name: "Abyss Blades", style: "melee",
    skills: [
      ["abyss_dagger", "Abyss Dagger", "abc_abyss_dagger", 7, 38, 190, 2, 65, "Cut two nearby enemies and slash the enemies beside them."],
      ["deft_stab", "Deft Stab", "abc_deft_stab", 5, 22, 175, 1, 0, "Deliver three rapid stabs to the strongest nearby target.", 3]
    ]
  },
  {
    job: abyssChaser.id, name: "Pursuit Archery", style: "ranged",
    skills: [
      ["chasing_shot", "Chasing Shot", "abc_chasing_shot", 8, 43, 470, 2, 70, "Fire at two distant targets and splash nearby enemies."],
      ["frenzy_shot", "Frenzy Shot", "abc_frenzy_shot", 6, 16, 480, 1, 0, "Fire a concentrated four-shot volley at the strongest target.", 4]
    ]
  },
  {
    job: abyssChaser.id, name: "Abyss Magic", style: "magic",
    skills: [
      ["abyss_square", "Abyss Square", "abc_abyss_square", 9, 49, 370, 2, 90, "Detonate two shadow sigils and mark nearby enemies.", 1, 0.1],
      ["omega_abyss_strike", "Omega Abyss Strike", "abc_abyss_strike", 15, 100, 490, 1, 135, "Call down a heavy abyss blast on the strongest enemy."]
    ]
  }
];

const styles = {
  melee: { tags: ["physical", "melee"], sound: "attack_dagger", color: 0xe05090 },
  ranged: { tags: ["physical", "ranged_strike"], sound: "hit_sword", color: 0x65cfff },
  magic: { tags: ["magic"], sound: "ef_tremor", color: 0xba75fc }
};

export function registerAbyssChaser(game) {
  registerAdvancedJobs(game, { classes: [shadowChaser, abyssChaser], branches, styles, playAnimation: playAbyssAnimation });
}
