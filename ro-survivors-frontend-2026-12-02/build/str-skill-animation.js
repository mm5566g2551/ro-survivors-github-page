const lastCasterEffect = new WeakMap();

export function playStrSkillAnimation(createEffect, id, world, x, y, pattern) {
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
    const scale = Math.max(0.2, Math.min(1.8, distance / (pattern.projectileLength ?? 190)));
    addLayers(pattern.projectile, player.x, player.y, scale, angle);
  }
  addLayers(pattern.hit, x, y);
  return played;
}
