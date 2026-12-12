export function registerAdvancedJobs({ jobs, localizeJob, kit, effects }, { classes, branches, styles, playAnimation }) {
  const { Ce, cls, q, ae, ut, tree3, step, fin, stat, L } = kit;
  for (const job of classes) {
    const registered = localizeJob({
      start: "envenom", castAction: "attack", scaling: "melee", armor: 0, ...job
    }, ["name", "desc"]);
    jobs.push(registered);
    const promotions = job.rank === 3 ? (window.RO_J3_JOBS ??= []) : (window.RO_J4_JOBS ??= []);
    promotions.push(registered);
  }

  const registeredSkills = new Map();
  function makeTree(branch) {
    const style = styles[branch.style];
    for (const definition of branch.skills) {
      const [id, name, icon, cd, damage, range, count, splash, description, burst = 1, mark = 0, options = {}] = definition;
      if (registeredSkills.has(id)) {
        if (registeredSkills.get(id) !== definition) throw new Error("Conflicting shared skill " + id);
        continue;
      }
      registeredSkills.set(id, definition);
      if (options.support) {
        Ce(id, name, icon, { cd, type: "buff", tags: ["buff", "holy"] },
          () => description,
          skill => new cls.pa(skill, q(cd), world => {
            if (!options.support(world)) return false;
            world.player.cast();
            const { x, y } = world.player;
            if (!playAnimation(effects.original, id, world, x, y)) {
              const effect = effects[branch.style](world, x, y, 45, style.color);
              if (effect) world.addFx(effect);
            }
            return true;
          }, ["cd"]));
        continue;
      }
      Ce(id, name, icon, {
        cd, type: splash ? "aoe" : "single",
        tags: [...style.tags, splash ? "area" : "single", options.element ?? "shadow"]
      }, level => level === 1 ? description : L("+20% damage.", "傷害 +20%。"),
      skill => new cls.At(skill, {
        cd: q(cd), dmg: ae(damage, 0.2), count: q(count), target: options.target ?? "strongest", range,
        splash: q(splash), splashPct: splash ? 0.6 : 0,
        burst: q(burst), burstGap: options.burstGap ?? 0.09, sound: style.sound,
        hit: () => ({ sound: style.sound, ...(mark && { mark, markTime: 4 }),
          ...(id === "chaos_panic" && { stun: 0.5, stunChance: 1 }), ...options.hit }),
        fx: (world, x, y, radius) => {
          if (playAnimation(effects.original, id, world, x, y)) return null;
          return effects[branch.style](world, x, y, Math.max(24, radius || splash), style.color);
        }
      }));
    }

    const paths = branch.skills.flatMap(([id, name, icon, , , , , , , , , options]) => options?.support ? [
      {
        name: name + " Renewal", desc: "Shorten the cooldown of the healing spell.",
        steps: [ut.ic(ut.sc("Quick Follow-up", id, 0.06, 3), icon)],
        final: fin.quick(id + ".a", id, "Unbroken Momentum", icon)
      },
      {
        name: name + " Recovery", desc: "Reduce the time between heals.",
        steps: [ut.ic(ut.sc("Fast Recovery", id, 0.07, 3), icon)],
        final: fin.quick(id + ".b", id, "Unbroken Momentum", icon)
      }
    ] : [
      {
        name: name + " Mastery", desc: "Increase damage, add critical strikes and mark targets.",
        steps: [
          ut.ic(ut.sd("Deep Strike", id, 0.08, 3), icon),
          step.crit("Precise Strike", id, icon, 3),
          step.mark("Mark Prey", id, icon, 3),
          ut.ic(ut.sc("Quick Follow-up", id, 0.06, 3), icon)
        ],
        final: fin.heavy(id + ".a", id, "Finishing Strike", icon, 1, 0.25)
      },
      {
        name: name + " Momentum", desc: "Reach more enemies and cast more often.",
        steps: [
          ut.ic(ut.sn("Extra Target", id, 1, 2, "objetivo"), icon),
          ut.ic(ut.sc("Fast Recovery", id, 0.07, 3), icon),
          step.slow("Crippling Hit", id, icon, 3),
          ut.ic(ut.sd("Relentless Hit", id, 0.08, 3), icon)
        ],
        final: fin.quick(id + ".b", id, "Unbroken Momentum", icon)
      }
    ]);
    const icon = branch.skills[0][2];
    const passives = [
      ["Quick Hands", stat.haste(0.02)], ["Shadow Step", stat.speedMult(0.015)],
      ["Prepared Defense", stat.maxHpPct(0.02)], ["Keen Eye", stat.critChance(0.01)],
      ["Evasion", stat.flee(0.01)], ["Deadly Focus", stat.critMult(0.05)],
      ["Wide Reach", stat.areaMult(0.02)], ["Extra Strike", stat.doubleChance(0.015)],
      ["Hardened", stat.damageReduction(0.01)]
    ].map(([name, bonus]) => ut.st(name, icon, bonus, 5));
    return tree3(branch.job, {
      name: branch.name, icon, desc: branch.skills.map(skill => skill[1]).join(" / "),
      skills: branch.skills.map(skill => skill[0]), paths, passives
    });
  }

  for (const job of classes) {
    const trees = branches.filter(branch => branch.job === job.id).map(makeTree);
    ut.trees(job.id, trees);
  }
}
