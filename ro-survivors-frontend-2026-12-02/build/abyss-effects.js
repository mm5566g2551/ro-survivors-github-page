const animations = {
  abyss_dagger: { cast: ["abyss_dagger"], hit: ["abyss_dagger_hit"] },
  deft_stab: { hit: ["deft_stab"] },
  chasing_shot: {
    cast: ["chasing_shot_cast_bottom", "chasing_shot_cast"],
    projectile: ["chasing_shot_single"],
    hit: ["chasing_shot_hitsub", "chasing_shot_hit"]
  },
  frenzy_shot: { projectile: ["frenzy_shot"], hit: ["frenzy_shot_hit"] },
  abyss_square: { hit: ["abyss_square_bottom", "abyss_square", "abyss_square_hit"] },
  omega_abyss_strike: {
    cast: ["abyss_strike_cast_bottom", "abyss_strike_cast"],
    hit: ["abyss_strike_ground_bottom", "abyss_strike_ground", "abyss_strike_bottom", "abyss_strike", "abyss_strike_hit"]
  }
};

const lastCasterEffect = new WeakMap();

export function playAbyssAnimation(createEffect, id, world, x, y) {
  const pattern = animations[id];
  if (!pattern) return false;

  let played = false;
  const addLayers = (layers, originX, originY, scale = 1, angle = 0) => {
    for (const name of layers ?? []) {
      const effect = createEffect("str_" + name, originX, originY, scale);
      if (!effect) continue;
      if (angle) effect.inner.rotation = angle;
      world.addFx(effect);
      played = true;
    }
  };

  const player = world.player;
  if (pattern.cast && player) {
    const casts = lastCasterEffect.get(world) ?? new Map();
    const last = casts.get(id);
    if (last === undefined || world.time < last || world.time - last > 0.4) {
      casts.set(id, world.time);
      lastCasterEffect.set(world, casts);
      addLayers(pattern.cast, player.x, player.y);
    }
  }
  if (pattern.projectile && player) {
    const dx = x - player.x, dy = y - player.y;
    const distance = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const scale = Math.max(0.2, Math.min(1.8, distance / (id === "frenzy_shot" ? 310 : 190)));
    addLayers(pattern.projectile, player.x, player.y, scale, angle);
  }
  addLayers(pattern.hit, x, y);
  return played;
}
