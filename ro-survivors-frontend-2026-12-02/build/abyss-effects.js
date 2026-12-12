import { playStrSkillAnimation } from "./str-skill-animation.js";

const animations = {
  abyss_dagger: { cast: ["abyss_dagger"], hit: ["abyss_dagger_hit"] },
  deft_stab: { hit: ["deft_stab"] },
  chasing_shot: {
    cast: ["chasing_shot_cast_bottom", "chasing_shot_cast"],
    projectile: ["chasing_shot_single"],
    hit: ["chasing_shot_hitsub", "chasing_shot_hit"]
  },
  frenzy_shot: { projectileLength: 310, projectile: ["frenzy_shot"], hit: ["frenzy_shot_hit"] },
  abyss_square: { hit: ["abyss_square_bottom", "abyss_square", "abyss_square_hit"] },
  omega_abyss_strike: {
    cast: ["abyss_strike_cast_bottom", "abyss_strike_cast"],
    hit: ["abyss_strike_ground_bottom", "abyss_strike_ground", "abyss_strike_bottom", "abyss_strike", "abyss_strike_hit"]
  }
};

export function playAbyssAnimation(createEffect, id, world, x, y) {
  return playStrSkillAnimation(createEffect, id, world, x, y, animations[id]);
}
