export const expeditionStages = {
  "c2_gef": {
    "map": "gef_dun01",
    "bgm": "c2_gef",
    "waves": [
      {
        "from": 0,
        "to": 65,
        "pool": [
          "expedition_jakk",
          "expedition_drainliar",
          "expedition_ghoul"
        ],
        "perSecond": 1.64,
        "maxAlive": 59
      },
      {
        "from": 65,
        "to": 130,
        "pool": [
          "expedition_jakk",
          "expedition_ghoul",
          "expedition_marionette",
          "expedition_drainliar"
        ],
        "perSecond": 1.87,
        "maxAlive": 68
      },
      {
        "from": 130,
        "to": 238,
        "pool": [
          "expedition_ghoul",
          "expedition_marionette",
          "expedition_whisper",
          "expedition_deviruchi"
        ],
        "perSecond": 2.09,
        "maxAlive": 78
      },
      {
        "from": 238,
        "to": 389,
        "pool": [
          "expedition_marionette",
          "expedition_deviruchi",
          "expedition_nightmare",
          "expedition_jakk"
        ],
        "perSecond": 2.34,
        "maxAlive": 92
      },
      {
        "from": 389,
        "to": 518,
        "pool": [
          "expedition_deviruchi",
          "expedition_nightmare",
          "expedition_ghoul",
          "expedition_whisper"
        ],
        "perSecond": 2.62,
        "maxAlive": 105
      },
      {
        "from": 518,
        "to": 734,
        "pool": [
          "expedition_nightmare",
          "expedition_deviruchi",
          "expedition_marionette",
          "expedition_ghoul",
          "expedition_jakk",
          "expedition_whisper"
        ],
        "perSecond": 3.49,
        "maxAlive": 130
      }
    ],
    "bosses": [
      {
        "id": "expedition_giant_whisper",
        "t": 130
      },
      {
        "id": "expedition_ogretooth",
        "t": 259
      },
      {
        "id": "expedition_doppelganger",
        "t": 432
      },
      {
        "id": "expedition_dracula",
        "t": 605
      }
    ],
    "bossHp": {
      "expedition_giant_whisper": 290000,
      "expedition_ogretooth": 420000,
      "expedition_doppelganger": 550000,
      "expedition_dracula": 5400000
    },
    "runLength": 734,
    "mvpTime": 129,
    "jobCap": 50,
    "jobExp": 3.8,
    "gemExp": 1.15,
    "ramp": {
      "hp": 0.13,
      "damage": 0.35,
      "gems": 0.28,
      "full": 420,
      "early": {
        "hp": 0.27,
        "until": 60
      }
    },
    "climb": 2.05,
    "hpClimb": 2.08,
    "mobHp": 0.87,
    "mobAtk": 0.9,
    "mobDmg": 0.82
  },
  "c2_clock": {
    "map": "alde_dun03",
    "bgm": "c2_clock",
    "waves": [
      {
        "from": 0,
        "to": 65,
        "pool": [
          "expedition_punk",
          "expedition_clock"
        ],
        "perSecond": 1.67,
        "maxAlive": 61
      },
      {
        "from": 65,
        "to": 130,
        "pool": [
          "expedition_punk",
          "expedition_clock",
          "expedition_alarm"
        ],
        "perSecond": 1.89,
        "maxAlive": 70
      },
      {
        "from": 130,
        "to": 238,
        "pool": [
          "expedition_alarm",
          "expedition_rideword",
          "expedition_bathory",
          "expedition_mimic"
        ],
        "perSecond": 2.11,
        "maxAlive": 80
      },
      {
        "from": 238,
        "to": 389,
        "pool": [
          "expedition_rideword",
          "expedition_bathory",
          "expedition_joker",
          "expedition_clock"
        ],
        "perSecond": 2.37,
        "maxAlive": 94
      },
      {
        "from": 389,
        "to": 518,
        "pool": [
          "expedition_joker",
          "expedition_dark_frame",
          "expedition_alarm",
          "expedition_rideword"
        ],
        "perSecond": 2.65,
        "maxAlive": 107
      },
      {
        "from": 518,
        "to": 734,
        "pool": [
          "expedition_dark_frame",
          "expedition_joker",
          "expedition_mimic",
          "expedition_rideword",
          "expedition_alarm",
          "expedition_bathory"
        ],
        "perSecond": 3.52,
        "maxAlive": 132
      }
    ],
    "bosses": [
      {
        "id": "expedition_clock_tower_manager",
        "t": 108
      },
      {
        "id": "expedition_owl_duke",
        "t": 216
      },
      {
        "id": "expedition_executioner",
        "t": 346
      },
      {
        "id": "expedition_mysteltainn",
        "t": 475
      },
      {
        "id": "expedition_owl_baron",
        "t": 605
      }
    ],
    "bossHp": {
      "expedition_clock_tower_manager": 314650,
      "expedition_owl_duke": 455700,
      "expedition_executioner": 596750,
      "expedition_mysteltainn": 737800,
      "expedition_owl_baron": 5859000
    },
    "runLength": 734,
    "mvpTime": 129,
    "jobCap": 50,
    "jobExp": 3.8,
    "gemExp": 1.15,
    "ramp": {
      "hp": 0.13,
      "damage": 0.35,
      "gems": 0.28,
      "full": 420,
      "early": {
        "hp": 0.27,
        "until": 60
      }
    },
    "climb": 2.05,
    "hpClimb": 2.08,
    "mobHp": 0.87,
    "mobAtk": 0.9,
    "mobDmg": 0.82
  },
  "c2_abyss": {
    "map": "abyss_03",
    "bgm": "c2_abyss",
    "waves": [
      {
        "from": 0,
        "to": 65,
        "pool": [
          "expedition_novus",
          "expedition_novus_novus",
          "expedition_dragon_egg"
        ],
        "perSecond": 1.69,
        "maxAlive": 62
      },
      {
        "from": 65,
        "to": 130,
        "pool": [
          "expedition_novus",
          "expedition_novus_novus",
          "expedition_ferus_ferus",
          "expedition_dragon_egg"
        ],
        "perSecond": 1.92,
        "maxAlive": 72
      },
      {
        "from": 130,
        "to": 238,
        "pool": [
          "expedition_ferus_ferus",
          "expedition_novus_novus",
          "expedition_ancient_mimic",
          "expedition_dragon_egg"
        ],
        "perSecond": 2.14,
        "maxAlive": 82
      },
      {
        "from": 238,
        "to": 389,
        "pool": [
          "expedition_ferus_ferus",
          "expedition_acidus_acidus",
          "expedition_ancient_mimic",
          "expedition_novus"
        ],
        "perSecond": 2.39,
        "maxAlive": 96
      },
      {
        "from": 389,
        "to": 518,
        "pool": [
          "expedition_acidus_acidus",
          "expedition_ferus_ferus",
          "expedition_novus_novus",
          "expedition_dragon_egg"
        ],
        "perSecond": 2.67,
        "maxAlive": 108
      },
      {
        "from": 518,
        "to": 734,
        "pool": [
          "expedition_acidus_acidus",
          "expedition_ferus_ferus",
          "expedition_ancient_mimic",
          "expedition_novus",
          "expedition_novus_novus"
        ],
        "perSecond": 3.54,
        "maxAlive": 134
      }
    ],
    "bosses": [
      {
        "id": "expedition_ferus",
        "t": 216
      },
      {
        "id": "expedition_acidus",
        "t": 216
      },
      {
        "id": "expedition_ktullanux",
        "t": 346
      },
      {
        "id": "expedition_hydrolancer",
        "t": 432
      },
      {
        "id": "expedition_detardeurus",
        "t": 605
      }
    ],
    "bossHp": {
      "expedition_ferus": 341395,
      "expedition_acidus": 494435,
      "expedition_ktullanux": 2943063,
      "expedition_hydrolancer": 800513,
      "expedition_detardeurus": 6357015
    },
    "runLength": 734,
    "mvpTime": 129,
    "jobCap": 50,
    "jobExp": 3.8,
    "gemExp": 1.15,
    "ramp": {
      "hp": 0.13,
      "damage": 0.35,
      "gems": 0.28,
      "full": 420,
      "early": {
        "hp": 0.27,
        "until": 60
      }
    },
    "climb": 2.05,
    "hpClimb": 2.08,
    "mobHp": 0.87,
    "mobAtk": 0.9,
    "mobDmg": 0.82
  },
  "c2_glast": {
    "map": "gl_church",
    "bgm": "c2_glast",
    "waves": [
      {
        "from": 0,
        "to": 65,
        "pool": [
          "expedition_zombie_prisoner",
          "expedition_skeleton_prisoner"
        ],
        "perSecond": 1.72,
        "maxAlive": 64
      },
      {
        "from": 65,
        "to": 130,
        "pool": [
          "expedition_zombie_prisoner",
          "expedition_skeleton_prisoner",
          "expedition_raydric"
        ],
        "perSecond": 1.94,
        "maxAlive": 73
      },
      {
        "from": 130,
        "to": 238,
        "pool": [
          "expedition_raydric",
          "expedition_raydric_archer",
          "expedition_wraith",
          "expedition_skeleton_prisoner"
        ],
        "perSecond": 2.17,
        "maxAlive": 84
      },
      {
        "from": 238,
        "to": 389,
        "pool": [
          "expedition_raydric",
          "expedition_raydric_archer",
          "expedition_evil_druid",
          "expedition_wraith"
        ],
        "perSecond": 2.42,
        "maxAlive": 98
      },
      {
        "from": 389,
        "to": 518,
        "pool": [
          "expedition_evil_druid",
          "expedition_khalitzburg",
          "expedition_raydric_archer",
          "expedition_wraith"
        ],
        "perSecond": 2.7,
        "maxAlive": 110
      },
      {
        "from": 518,
        "to": 734,
        "pool": [
          "expedition_khalitzburg",
          "expedition_evil_druid",
          "expedition_raydric",
          "expedition_raydric_archer",
          "expedition_wraith",
          "expedition_zombie_prisoner"
        ],
        "perSecond": 3.57,
        "maxAlive": 136
      }
    ],
    "bosses": [
      {
        "id": "expedition_chimera",
        "t": 108
      },
      {
        "id": "expedition_abysmal_knight",
        "t": 216
      },
      {
        "id": "expedition_bloody_knight",
        "t": 346
      },
      {
        "id": "expedition_dark_illusion",
        "t": 475
      },
      {
        "id": "expedition_dark_lord",
        "t": 605
      }
    ],
    "bossHp": {
      "expedition_chimera": 370414,
      "expedition_abysmal_knight": 536461,
      "expedition_bloody_knight": 702509,
      "expedition_dark_illusion": 868557,
      "expedition_dark_lord": 6897361
    },
    "runLength": 734,
    "mvpTime": 129,
    "jobCap": 50,
    "jobExp": 3.8,
    "gemExp": 1.15,
    "ramp": {
      "hp": 0.13,
      "damage": 0.35,
      "gems": 0.28,
      "full": 420,
      "early": {
        "hp": 0.27,
        "until": 60
      }
    },
    "climb": 2.05,
    "hpClimb": 2.08,
    "mobHp": 0.87,
    "mobAtk": 0.9,
    "mobDmg": 0.82
  },
  "c2_nif": {
    "map": "nif_fild01",
    "bgm": "c2_nif",
    "waves": [
      {
        "from": 0,
        "to": 65,
        "pool": [
          "expedition_lude",
          "expedition_quve",
          "expedition_whisper"
        ],
        "perSecond": 1.74,
        "maxAlive": 66
      },
      {
        "from": 65,
        "to": 130,
        "pool": [
          "expedition_lude",
          "expedition_quve",
          "expedition_heirozoist",
          "expedition_whisper"
        ],
        "perSecond": 1.97,
        "maxAlive": 75
      },
      {
        "from": 130,
        "to": 238,
        "pool": [
          "expedition_quve",
          "expedition_heirozoist",
          "expedition_gibbet",
          "expedition_lude"
        ],
        "perSecond": 2.19,
        "maxAlive": 86
      },
      {
        "from": 238,
        "to": 389,
        "pool": [
          "expedition_heirozoist",
          "expedition_gibbet",
          "expedition_disguise",
          "expedition_whisper"
        ],
        "perSecond": 2.44,
        "maxAlive": 99
      },
      {
        "from": 389,
        "to": 518,
        "pool": [
          "expedition_gibbet",
          "expedition_disguise",
          "expedition_heirozoist",
          "expedition_quve"
        ],
        "perSecond": 2.72,
        "maxAlive": 112
      },
      {
        "from": 518,
        "to": 734,
        "pool": [
          "expedition_disguise",
          "expedition_gibbet",
          "expedition_heirozoist",
          "expedition_lude",
          "expedition_quve",
          "expedition_whisper"
        ],
        "perSecond": 3.59,
        "maxAlive": 137
      }
    ],
    "bosses": [
      {
        "id": "expedition_bloody_murderer",
        "t": 173
      },
      {
        "id": "expedition_fallen_bishop_hibram",
        "t": 346
      },
      {
        "id": "expedition_loli_ruri",
        "t": 389
      },
      {
        "id": "expedition_dullahan",
        "t": 389
      },
      {
        "id": "expedition_lord_of_the_dead",
        "t": 605
      }
    ],
    "bossHp": {
      "expedition_bloody_murderer": 401899,
      "expedition_fallen_bishop_hibram": 3464647,
      "expedition_loli_ruri": 762222,
      "expedition_dullahan": 942384,
      "expedition_lord_of_the_dead": 7483637
    },
    "runLength": 734,
    "mvpTime": 129,
    "jobCap": 50,
    "jobExp": 3.8,
    "gemExp": 1.15,
    "ramp": {
      "hp": 0.13,
      "damage": 0.35,
      "gems": 0.28,
      "full": 420,
      "early": {
        "hp": 0.27,
        "until": 60
      }
    },
    "climb": 2.05,
    "hpClimb": 2.08,
    "mobHp": 0.87,
    "mobAtk": 0.9,
    "mobDmg": 0.82
  },
  "c3_amatsu": {
    "map": "amatsu",
    "bgm": "c3_amatsu",
    "waves": [
      {
        "from": 0,
        "to": 79,
        "pool": [
          "expedition_miyabi_doll",
          "expedition_poison_toad"
        ],
        "perSecond": 1.79,
        "maxAlive": 68
      },
      {
        "from": 79,
        "to": 173,
        "pool": [
          "expedition_miyabi_doll",
          "expedition_poison_toad",
          "expedition_jing_guai",
          "expedition_karakasa"
        ],
        "perSecond": 2.05,
        "maxAlive": 78
      },
      {
        "from": 173,
        "to": 266,
        "pool": [
          "expedition_jing_guai",
          "expedition_firelock_soldier",
          "expedition_bloody_butterfly",
          "expedition_karakasa"
        ],
        "perSecond": 2.27,
        "maxAlive": 89
      },
      {
        "from": 266,
        "to": 360,
        "pool": [
          "expedition_firelock_soldier",
          "expedition_bloody_butterfly",
          "expedition_shinobi",
          "expedition_mao_guai"
        ],
        "perSecond": 2.55,
        "maxAlive": 102
      },
      {
        "from": 360,
        "to": 540,
        "pool": [
          "expedition_shinobi",
          "expedition_mao_guai",
          "expedition_evil_nymph",
          "expedition_firelock_soldier",
          "expedition_karakasa"
        ],
        "perSecond": 2.89,
        "maxAlive": 118
      },
      {
        "from": 540,
        "to": 648,
        "pool": [
          "expedition_evil_nymph",
          "expedition_shinobi",
          "expedition_mao_guai",
          "expedition_bloody_butterfly",
          "expedition_miyabi_doll"
        ],
        "perSecond": 3.39,
        "maxAlive": 132
      }
    ],
    "bosses": [
      {
        "id": "expedition_tengu",
        "t": 79
      },
      {
        "id": "expedition_taoist_hermit",
        "t": 173
      },
      {
        "id": "expedition_tao_gunka",
        "t": 266
      },
      {
        "id": "expedition_sealed_cat_o_nine_tails",
        "t": 346
      },
      {
        "id": "expedition_mao_guai_lord",
        "t": 374
      },
      {
        "id": "expedition_evil_nymph_queen",
        "t": 374
      },
      {
        "id": "expedition_samurai_specter",
        "t": 540
      }
    ],
    "bossHp": {
      "expedition_tengu": 436060,
      "expedition_taoist_hermit": 631536,
      "expedition_tao_gunka": 827011,
      "expedition_sealed_cat_o_nine_tails": 3759142,
      "expedition_mao_guai_lord": 1217962,
      "expedition_evil_nymph_queen": 1413437,
      "expedition_samurai_specter": 8119746
    },
    "runLength": 648,
    "mvpTime": 108,
    "jobCap": 50,
    "jobExp": 3.8,
    "gemExp": 1.15,
    "ramp": {
      "hp": 0.13,
      "damage": 0.35,
      "gems": 0.28,
      "full": 420,
      "early": {
        "hp": 0.27,
        "until": 60
      }
    },
    "climb": 2.05,
    "hpClimb": 2.08,
    "mobHp": 0.87,
    "mobAtk": 0.9,
    "mobDmg": 0.82
  },
  "c3_gefenia": {
    "map": "gefenia01",
    "bgm": "c3_gefenia",
    "waves": [
      {
        "from": 0,
        "to": 79,
        "pool": [
          "expedition_false_angel",
          "expedition_diabolic"
        ],
        "perSecond": 1.82,
        "maxAlive": 70
      },
      {
        "from": 79,
        "to": 173,
        "pool": [
          "expedition_false_angel",
          "expedition_diabolic",
          "expedition_deleter",
          "expedition_alice"
        ],
        "perSecond": 2.07,
        "maxAlive": 80
      },
      {
        "from": 173,
        "to": 266,
        "pool": [
          "expedition_deleter",
          "expedition_violy",
          "expedition_medusa",
          "expedition_alice"
        ],
        "perSecond": 2.3,
        "maxAlive": 90
      },
      {
        "from": 266,
        "to": 374,
        "pool": [
          "expedition_violy",
          "expedition_medusa",
          "expedition_incubus",
          "expedition_succubus",
          "expedition_mini_demon"
        ],
        "perSecond": 2.58,
        "maxAlive": 104
      },
      {
        "from": 374,
        "to": 562,
        "pool": [
          "expedition_incubus",
          "expedition_succubus",
          "expedition_nightmare_terror",
          "expedition_banshee",
          "expedition_mini_demon"
        ],
        "perSecond": 2.91,
        "maxAlive": 120
      },
      {
        "from": 562,
        "to": 670,
        "pool": [
          "expedition_nightmare_terror",
          "expedition_banshee",
          "expedition_succubus",
          "expedition_incubus",
          "expedition_violy",
          "expedition_alice"
        ],
        "perSecond": 3.42,
        "maxAlive": 134
      }
    ],
    "bosses": [
      {
        "id": "expedition_dark_priest",
        "t": 79
      },
      {
        "id": "expedition_medusa_queen",
        "t": 173
      },
      {
        "id": "expedition_necromancer",
        "t": 266
      },
      {
        "id": "expedition_sealed_gloom_under_night",
        "t": 346
      },
      {
        "id": "expedition_incubus_duke",
        "t": 374
      },
      {
        "id": "expedition_succubus_duchess",
        "t": 374
      },
      {
        "id": "expedition_valkyrie_randgris",
        "t": 562
      }
    ],
    "bossHp": {
      "expedition_dark_priest": 473126,
      "expedition_medusa_queen": 685216,
      "expedition_necromancer": 897307,
      "expedition_sealed_gloom_under_night": 4078669,
      "expedition_incubus_duke": 1321489,
      "expedition_succubus_duchess": 1533579,
      "expedition_valkyrie_randgris": 8809925
    },
    "runLength": 670,
    "mvpTime": 108,
    "jobCap": 50,
    "jobExp": 3.8,
    "gemExp": 1.15,
    "ramp": {
      "hp": 0.13,
      "damage": 0.35,
      "gems": 0.28,
      "full": 420,
      "early": {
        "hp": 0.27,
        "until": 60
      }
    },
    "climb": 2.05,
    "hpClimb": 2.08,
    "mobHp": 0.87,
    "mobAtk": 0.9,
    "mobDmg": 0.82
  },
  "c3_thor": {
    "map": "thor_v03",
    "bgm": "c3_thor",
    "waves": [
      {
        "from": 0,
        "to": 86,
        "pool": [
          "expedition_magmaring",
          "expedition_golem"
        ],
        "perSecond": 1.84,
        "maxAlive": 71
      },
      {
        "from": 86,
        "to": 194,
        "pool": [
          "expedition_magmaring",
          "expedition_golem",
          "expedition_knocker",
          "expedition_bomb_poring"
        ],
        "perSecond": 2.1,
        "maxAlive": 82
      },
      {
        "from": 194,
        "to": 302,
        "pool": [
          "expedition_knocker",
          "expedition_explosion",
          "expedition_kaho",
          "expedition_bomb_poring"
        ],
        "perSecond": 2.32,
        "maxAlive": 92
      },
      {
        "from": 302,
        "to": 410,
        "pool": [
          "expedition_explosion",
          "expedition_kaho",
          "expedition_fire_imp",
          "expedition_lava_golem"
        ],
        "perSecond": 2.57,
        "maxAlive": 105
      },
      {
        "from": 410,
        "to": 583,
        "pool": [
          "expedition_fire_imp",
          "expedition_lava_golem",
          "expedition_kaho",
          "expedition_explosion",
          "expedition_bomb_poring"
        ],
        "perSecond": 2.91,
        "maxAlive": 120
      },
      {
        "from": 583,
        "to": 691,
        "pool": [
          "expedition_lava_golem",
          "expedition_fire_imp",
          "expedition_explosion",
          "expedition_knocker",
          "expedition_magmaring"
        ],
        "perSecond": 3.38,
        "maxAlive": 136
      }
    ],
    "bosses": [
      {
        "id": "expedition_byorgue",
        "t": 86
      },
      {
        "id": "expedition_kasa",
        "t": 194
      },
      {
        "id": "expedition_salamander",
        "t": 302
      },
      {
        "id": "expedition_sealed_ifrit",
        "t": 346
      },
      {
        "id": "expedition_lava_golem_king",
        "t": 410
      },
      {
        "id": "expedition_golem_king",
        "t": 410
      },
      {
        "id": "expedition_ifrit",
        "t": 583
      }
    ],
    "bossHp": {
      "expedition_byorgue": 513341,
      "expedition_kasa": 743460,
      "expedition_salamander": 973578,
      "expedition_sealed_ifrit": 4425356,
      "expedition_lava_golem_king": 1433815,
      "expedition_golem_king": 1663934,
      "expedition_ifrit": 9558768
    },
    "runLength": 691,
    "mvpTime": 108,
    "jobCap": 50,
    "jobExp": 3.8,
    "gemExp": 1.15,
    "ramp": {
      "hp": 0.13,
      "damage": 0.35,
      "gems": 0.28,
      "full": 420,
      "early": {
        "hp": 0.27,
        "until": 60
      }
    },
    "climb": 2.05,
    "hpClimb": 2.08,
    "mobHp": 0.87,
    "mobAtk": 0.9,
    "mobDmg": 0.82
  },
  "c3_thanatos": {
    "map": "tha_t07",
    "bgm": "c3_thanatos",
    "waves": [
      {
        "from": 0,
        "to": 86,
        "pool": [
          "expedition_vanberk",
          "expedition_isilla"
        ],
        "perSecond": 1.87,
        "maxAlive": 73
      },
      {
        "from": 86,
        "to": 194,
        "pool": [
          "expedition_vanberk",
          "expedition_isilla",
          "expedition_hodremlin",
          "expedition_seeker"
        ],
        "perSecond": 2.12,
        "maxAlive": 84
      },
      {
        "from": 194,
        "to": 302,
        "pool": [
          "expedition_hodremlin",
          "expedition_agav",
          "expedition_echio",
          "expedition_seeker"
        ],
        "perSecond": 2.35,
        "maxAlive": 94
      },
      {
        "from": 302,
        "to": 410,
        "pool": [
          "expedition_agav",
          "expedition_echio",
          "expedition_baroness_of_retribution",
          "expedition_isilla"
        ],
        "perSecond": 2.6,
        "maxAlive": 107
      },
      {
        "from": 410,
        "to": 605,
        "pool": [
          "expedition_baroness_of_retribution",
          "expedition_mistress_of_shelter",
          "expedition_echio",
          "expedition_agav",
          "expedition_seeker"
        ],
        "perSecond": 2.93,
        "maxAlive": 122
      },
      {
        "from": 605,
        "to": 713,
        "pool": [
          "expedition_mistress_of_shelter",
          "expedition_baroness_of_retribution",
          "expedition_agav",
          "expedition_hodremlin",
          "expedition_vanberk"
        ],
        "perSecond": 3.41,
        "maxAlive": 138
      }
    ],
    "bosses": [
      {
        "id": "expedition_lady_solace",
        "t": 86
      },
      {
        "id": "expedition_maero_of_thanatos",
        "t": 194
      },
      {
        "id": "expedition_dolor_of_thanatos",
        "t": 302
      },
      {
        "id": "expedition_sealed_dark_lord",
        "t": 346
      },
      {
        "id": "expedition_odium_of_thanatos",
        "t": 410
      },
      {
        "id": "expedition_despero_of_thanatos",
        "t": 410
      },
      {
        "id": "expedition_memory_of_thanatos",
        "t": 605
      }
    ],
    "bossHp": {
      "expedition_lady_solace": 556975,
      "expedition_maero_of_thanatos": 806654,
      "expedition_dolor_of_thanatos": 1056332,
      "expedition_sealed_dark_lord": 4801511,
      "expedition_odium_of_thanatos": 1555690,
      "expedition_despero_of_thanatos": 1805368,
      "expedition_memory_of_thanatos": 10371263
    },
    "runLength": 713,
    "mvpTime": 108,
    "jobCap": 50,
    "jobExp": 3.8,
    "gemExp": 1.15,
    "ramp": {
      "hp": 0.13,
      "damage": 0.35,
      "gems": 0.28,
      "full": 420,
      "early": {
        "hp": 0.27,
        "until": 60
      }
    },
    "climb": 2.05,
    "hpClimb": 2.08,
    "mobHp": 0.87,
    "mobAtk": 0.9,
    "mobDmg": 0.82
  },
  "c4_juperos": {
    "map": "juperos_02",
    "bgm": "c4_juperos",
    "waves": [
      {
        "from": 0,
        "to": 86,
        "pool": [
          "expedition_venatu",
          "expedition_plasma"
        ],
        "perSecond": 1.64,
        "maxAlive": 67
      },
      {
        "from": 86,
        "to": 194,
        "pool": [
          "expedition_venatu",
          "expedition_plasma",
          "expedition_dimik"
        ],
        "perSecond": 1.74,
        "maxAlive": 71
      },
      {
        "from": 194,
        "to": 302,
        "pool": [
          "expedition_dimik",
          "expedition_remover",
          "expedition_plasma",
          "expedition_venatu"
        ],
        "perSecond": 1.83,
        "maxAlive": 75
      },
      {
        "from": 302,
        "to": 410,
        "pool": [
          "expedition_dimik",
          "expedition_archdam",
          "expedition_remover"
        ],
        "perSecond": 1.93,
        "maxAlive": 80
      },
      {
        "from": 410,
        "to": 540,
        "pool": [
          "expedition_archdam",
          "expedition_dimik",
          "expedition_remover",
          "expedition_plasma",
          "expedition_venatu"
        ],
        "perSecond": 2.07,
        "maxAlive": 86
      },
      {
        "from": 540,
        "to": 648,
        "pool": [
          "expedition_archdam",
          "expedition_dimik",
          "expedition_remover",
          "expedition_venatu"
        ],
        "perSecond": 2.26,
        "maxAlive": 92
      }
    ],
    "bosses": [
      {
        "id": "expedition_dame_of_sentinel",
        "t": 86
      },
      {
        "id": "expedition_gemini_s58",
        "t": 194
      },
      {
        "id": "expedition_monemus",
        "t": 302
      },
      {
        "id": "expedition_apocalipse",
        "t": 410
      },
      {
        "id": "expedition_vesper",
        "t": 540
      }
    ],
    "bossHp": {
      "expedition_dame_of_sentinel": 604318,
      "expedition_gemini_s58": 875219,
      "expedition_monemus": 1146121,
      "expedition_apocalipse": 1417022,
      "expedition_vesper": 11252821
    },
    "runLength": 648,
    "mvpTime": 108,
    "jobCap": 50,
    "jobExp": 3.8,
    "gemExp": 1.15,
    "ramp": {
      "hp": 0.13,
      "damage": 0.35,
      "gems": 0.28,
      "full": 420,
      "early": {
        "hp": 0.27,
        "until": 60
      }
    },
    "climb": 2.05,
    "hpClimb": 2.08,
    "mobHp": 0.87,
    "mobAtk": 0.9,
    "mobDmg": 0.82
  },
  "c4_kiel": {
    "map": "kh_dun02",
    "bgm": "c4_kiel",
    "waves": [
      {
        "from": 0,
        "to": 86,
        "pool": [
          "expedition_constant",
          "expedition_aliza"
        ],
        "perSecond": 1.67,
        "maxAlive": 69
      },
      {
        "from": 86,
        "to": 194,
        "pool": [
          "expedition_constant",
          "expedition_aliza",
          "expedition_photon_cannon"
        ],
        "perSecond": 1.77,
        "maxAlive": 73
      },
      {
        "from": 194,
        "to": 302,
        "pool": [
          "expedition_aliza",
          "expedition_photon_cannon",
          "expedition_alicel",
          "expedition_constant"
        ],
        "perSecond": 1.86,
        "maxAlive": 77
      },
      {
        "from": 302,
        "to": 410,
        "pool": [
          "expedition_alicel",
          "expedition_aliot",
          "expedition_photon_cannon"
        ],
        "perSecond": 1.96,
        "maxAlive": 82
      },
      {
        "from": 410,
        "to": 562,
        "pool": [
          "expedition_aliot",
          "expedition_alicel",
          "expedition_aliza",
          "expedition_photon_cannon",
          "expedition_constant"
        ],
        "perSecond": 2.09,
        "maxAlive": 88
      },
      {
        "from": 562,
        "to": 670,
        "pool": [
          "expedition_aliot",
          "expedition_alicel",
          "expedition_photon_cannon",
          "expedition_aliza"
        ],
        "perSecond": 2.28,
        "maxAlive": 94
      }
    ],
    "bosses": [
      {
        "id": "expedition_rsx_0806",
        "t": 86
      },
      {
        "id": "expedition_alicel_prototype",
        "t": 194
      },
      {
        "id": "expedition_aliot_guardian",
        "t": 302
      },
      {
        "id": "expedition_aliza_head_maid",
        "t": 410
      },
      {
        "id": "expedition_kiel_d01",
        "t": 562
      }
    ],
    "bossHp": {
      "expedition_rsx_0806": 655685,
      "expedition_alicel_prototype": 949613,
      "expedition_aliot_guardian": 1243541,
      "expedition_aliza_head_maid": 1537469,
      "expedition_kiel_d01": 12209311
    },
    "runLength": 670,
    "mvpTime": 108,
    "jobCap": 50,
    "jobExp": 3.8,
    "gemExp": 1.15,
    "ramp": {
      "hp": 0.13,
      "damage": 0.35,
      "gems": 0.28,
      "full": 420,
      "early": {
        "hp": 0.27,
        "until": 60
      }
    },
    "climb": 2.05,
    "hpClimb": 2.08,
    "mobHp": 0.87,
    "mobAtk": 0.9,
    "mobDmg": 0.82
  },
  "c4_biolab": {
    "map": "lhz_dun02",
    "bgm": "c4_biolab",
    "waves": [
      {
        "from": 0,
        "to": 108,
        "pool": [
          "expedition_egnigem_cenia",
          "expedition_wickebine_tres"
        ],
        "perSecond": 1.69,
        "maxAlive": 70
      },
      {
        "from": 108,
        "to": 238,
        "pool": [
          "expedition_egnigem_cenia",
          "expedition_wickebine_tres",
          "expedition_armeyer_dinze",
          "expedition_laurell_weinder"
        ],
        "perSecond": 1.79,
        "maxAlive": 74
      },
      {
        "from": 238,
        "to": 389,
        "pool": [
          "expedition_armeyer_dinze",
          "expedition_errende_ebecee",
          "expedition_kavach_icarus",
          "expedition_laurell_weinder"
        ],
        "perSecond": 1.88,
        "maxAlive": 79
      },
      {
        "from": 389,
        "to": 490,
        "pool": [
          "expedition_errende_ebecee",
          "expedition_kavach_icarus",
          "expedition_egnigem_cenia",
          "expedition_wickebine_tres"
        ],
        "perSecond": 1.98,
        "maxAlive": 84
      },
      {
        "from": 490,
        "to": 583,
        "pool": [
          "expedition_kavach_icarus",
          "expedition_armeyer_dinze",
          "expedition_errende_ebecee",
          "expedition_egnigem_cenia",
          "expedition_laurell_weinder"
        ],
        "perSecond": 2.12,
        "maxAlive": 90
      },
      {
        "from": 583,
        "to": 691,
        "pool": [
          "expedition_egnigem_cenia",
          "expedition_wickebine_tres",
          "expedition_armeyer_dinze",
          "expedition_errende_ebecee",
          "expedition_kavach_icarus"
        ],
        "perSecond": 2.31,
        "maxAlive": 96
      }
    ],
    "bosses": [
      {
        "id": "expedition_seyren_windsor",
        "t": 108
      },
      {
        "id": "expedition_eremes_guile",
        "t": 238
      },
      {
        "id": "expedition_whitesmith_howard",
        "t": 389
      },
      {
        "id": "expedition_lord_knight_seyren",
        "t": 583
      },
      {
        "id": "expedition_assassin_cross_eremes",
        "t": 583
      }
    ],
    "bossHp": {
      "expedition_seyren_windsor": 711418,
      "expedition_eremes_guile": 1030330,
      "expedition_whitesmith_howard": 1349242,
      "expedition_lord_knight_seyren": 9812668,
      "expedition_assassin_cross_eremes": 13247102
    },
    "runLength": 691,
    "mvpTime": 108,
    "jobCap": 50,
    "jobExp": 3.8,
    "gemExp": 1.15,
    "ramp": {
      "hp": 0.13,
      "damage": 0.35,
      "gems": 0.28,
      "full": 420,
      "early": {
        "hp": 0.27,
        "until": 60
      }
    },
    "climb": 2.05,
    "hpClimb": 2.08,
    "mobHp": 0.87,
    "mobAtk": 0.9,
    "mobDmg": 0.82
  },
  "c4_biolab3": {
    "map": "lhz_dun03",
    "bgm": "c4_biolab3",
    "waves": [
      {
        "from": 0,
        "to": 108,
        "pool": [
          "expedition_howard_alt_eisen",
          "expedition_margaretha_sorin"
        ],
        "perSecond": 1.72,
        "maxAlive": 72
      },
      {
        "from": 108,
        "to": 238,
        "pool": [
          "expedition_howard_alt_eisen",
          "expedition_margaretha_sorin",
          "expedition_cecil_damon"
        ],
        "perSecond": 1.82,
        "maxAlive": 76
      },
      {
        "from": 238,
        "to": 389,
        "pool": [
          "expedition_margaretha_sorin",
          "expedition_cecil_damon",
          "expedition_kathryne_keyron"
        ],
        "perSecond": 1.91,
        "maxAlive": 80
      },
      {
        "from": 389,
        "to": 497,
        "pool": [
          "expedition_cecil_damon",
          "expedition_kathryne_keyron",
          "expedition_howard_alt_eisen"
        ],
        "perSecond": 2.01,
        "maxAlive": 85
      },
      {
        "from": 497,
        "to": 605,
        "pool": [
          "expedition_kathryne_keyron",
          "expedition_howard_alt_eisen",
          "expedition_margaretha_sorin",
          "expedition_cecil_damon"
        ],
        "perSecond": 2.14,
        "maxAlive": 91
      },
      {
        "from": 605,
        "to": 713,
        "pool": [
          "expedition_howard_alt_eisen",
          "expedition_margaretha_sorin",
          "expedition_cecil_damon",
          "expedition_kathryne_keyron"
        ],
        "perSecond": 2.33,
        "maxAlive": 98
      }
    ],
    "bosses": [
      {
        "id": "expedition_mutated_egnigem",
        "t": 108
      },
      {
        "id": "expedition_mutated_kavach",
        "t": 238
      },
      {
        "id": "expedition_sniper_cecil",
        "t": 346
      },
      {
        "id": "expedition_mutated_errende",
        "t": 389
      },
      {
        "id": "expedition_high_priest_margaretha",
        "t": 605
      },
      {
        "id": "expedition_high_wizard_kathryne",
        "t": 605
      }
    ],
    "bossHp": {
      "expedition_mutated_egnigem": 771889,
      "expedition_mutated_kavach": 1117908,
      "expedition_sniper_cecil": 6654216,
      "expedition_mutated_errende": 1809947,
      "expedition_high_priest_margaretha": 10646745,
      "expedition_high_wizard_kathryne": 14373106
    },
    "runLength": 713,
    "mvpTime": 108,
    "jobCap": 50,
    "jobExp": 3.8,
    "gemExp": 1.15,
    "ramp": {
      "hp": 0.13,
      "damage": 0.35,
      "gems": 0.28,
      "full": 420,
      "early": {
        "hp": 0.27,
        "until": 60
      }
    },
    "climb": 2.05,
    "hpClimb": 2.08,
    "mobHp": 0.87,
    "mobAtk": 0.9,
    "mobDmg": 0.82
  },
  "c5_sograt": {
    "map": "moc_fild17",
    "bgm": "c5_sograt",
    "waves": [
      {
        "from": 0,
        "to": 86,
        "pool": [
          "expedition_scorpion",
          "expedition_desert_wolf"
        ],
        "perSecond": 1.72,
        "maxAlive": 73
      },
      {
        "from": 86,
        "to": 194,
        "pool": [
          "expedition_scorpion",
          "expedition_desert_wolf",
          "expedition_anacondaq"
        ],
        "perSecond": 1.81,
        "maxAlive": 77
      },
      {
        "from": 194,
        "to": 302,
        "pool": [
          "expedition_desert_wolf",
          "expedition_frilldora",
          "expedition_anacondaq",
          "expedition_hode"
        ],
        "perSecond": 1.89,
        "maxAlive": 81
      },
      {
        "from": 302,
        "to": 410,
        "pool": [
          "expedition_frilldora",
          "expedition_sandman",
          "expedition_hode"
        ],
        "perSecond": 1.98,
        "maxAlive": 85
      },
      {
        "from": 410,
        "to": 540,
        "pool": [
          "expedition_sandman",
          "expedition_frilldora",
          "expedition_desert_wolf",
          "expedition_anacondaq",
          "expedition_scorpion"
        ],
        "perSecond": 2.09,
        "maxAlive": 90
      },
      {
        "from": 540,
        "to": 648,
        "pool": [
          "expedition_sandman",
          "expedition_frilldora",
          "expedition_hode",
          "expedition_desert_wolf"
        ],
        "perSecond": 2.26,
        "maxAlive": 96
      }
    ],
    "bosses": [
      {
        "id": "expedition_desert_wolf_alpha",
        "t": 86
      },
      {
        "id": "expedition_frilldora_king",
        "t": 194
      },
      {
        "id": "expedition_sandman_colossus",
        "t": 302
      },
      {
        "id": "expedition_phreeoni",
        "t": 540
      }
    ],
    "bossHp": {
      "expedition_desert_wolf_alpha": 837500,
      "expedition_frilldora_king": 1212930,
      "expedition_sandman_colossus": 1588361,
      "expedition_phreeoni": 15594820
    },
    "runLength": 648,
    "mvpTime": 108,
    "jobCap": 50,
    "jobExp": 3.8,
    "gemExp": 1.15,
    "ramp": {
      "hp": 0.13,
      "damage": 0.35,
      "gems": 0.28,
      "full": 420,
      "early": {
        "hp": 0.27,
        "until": 60
      }
    },
    "climb": 2.05,
    "hpClimb": 2.08,
    "mobHp": 0.87,
    "mobAtk": 0.9,
    "mobDmg": 0.82
  },
  "c5_anthell": {
    "map": "anthell02",
    "bgm": "c5_anthell",
    "waves": [
      {
        "from": 0,
        "to": 86,
        "pool": [
          "expedition_andre",
          "expedition_deniro"
        ],
        "perSecond": 1.75,
        "maxAlive": 75
      },
      {
        "from": 86,
        "to": 194,
        "pool": [
          "expedition_andre",
          "expedition_deniro",
          "expedition_ant_egg"
        ],
        "perSecond": 1.84,
        "maxAlive": 79
      },
      {
        "from": 194,
        "to": 302,
        "pool": [
          "expedition_deniro",
          "expedition_vitata",
          "expedition_ant_egg",
          "expedition_andre"
        ],
        "perSecond": 1.91,
        "maxAlive": 82
      },
      {
        "from": 302,
        "to": 410,
        "pool": [
          "expedition_vitata",
          "expedition_giearth",
          "expedition_ant_egg"
        ],
        "perSecond": 2,
        "maxAlive": 87
      },
      {
        "from": 410,
        "to": 562,
        "pool": [
          "expedition_giearth",
          "expedition_vitata",
          "expedition_andre",
          "expedition_deniro",
          "expedition_ant_egg"
        ],
        "perSecond": 2.12,
        "maxAlive": 92
      },
      {
        "from": 562,
        "to": 670,
        "pool": [
          "expedition_giearth",
          "expedition_vitata",
          "expedition_deniro",
          "expedition_andre"
        ],
        "perSecond": 2.29,
        "maxAlive": 98
      }
    ],
    "bosses": [
      {
        "id": "expedition_maya_purple",
        "t": 86
      },
      {
        "id": "expedition_soldier_ant_captain",
        "t": 194
      },
      {
        "id": "expedition_ant_egg_nest",
        "t": 302
      },
      {
        "id": "expedition_maya",
        "t": 562
      }
    ],
    "bossHp": {
      "expedition_maya_purple": 908687,
      "expedition_soldier_ant_captain": 1316030,
      "expedition_ant_egg_nest": 1723372,
      "expedition_maya": 16920379
    },
    "runLength": 670,
    "mvpTime": 108,
    "jobCap": 50,
    "jobExp": 3.8,
    "gemExp": 1.15,
    "ramp": {
      "hp": 0.13,
      "damage": 0.35,
      "gems": 0.28,
      "full": 420,
      "early": {
        "hp": 0.27,
        "until": 60
      }
    },
    "climb": 2.05,
    "hpClimb": 2.08,
    "mobHp": 0.87,
    "mobAtk": 0.9,
    "mobDmg": 0.82
  },
  "c5_sphinx": {
    "map": "in_sphinx5",
    "bgm": "c5_sphinx",
    "waves": [
      {
        "from": 0,
        "to": 108,
        "pool": [
          "expedition_zerom",
          "expedition_requiem"
        ],
        "perSecond": 1.77,
        "maxAlive": 77
      },
      {
        "from": 108,
        "to": 238,
        "pool": [
          "expedition_zerom",
          "expedition_requiem",
          "expedition_marduk",
          "expedition_pasana"
        ],
        "perSecond": 1.86,
        "maxAlive": 81
      },
      {
        "from": 238,
        "to": 389,
        "pool": [
          "expedition_marduk",
          "expedition_pasana",
          "expedition_c5_isis",
          "expedition_requiem"
        ],
        "perSecond": 1.94,
        "maxAlive": 84
      },
      {
        "from": 389,
        "to": 490,
        "pool": [
          "expedition_pasana",
          "expedition_c5_isis",
          "expedition_c5_minorous",
          "expedition_zerom"
        ],
        "perSecond": 2.03,
        "maxAlive": 89
      },
      {
        "from": 490,
        "to": 583,
        "pool": [
          "expedition_c5_minorous",
          "expedition_c5_isis",
          "expedition_pasana",
          "expedition_marduk",
          "expedition_requiem"
        ],
        "perSecond": 2.14,
        "maxAlive": 94
      },
      {
        "from": 583,
        "to": 691,
        "pool": [
          "expedition_c5_minorous",
          "expedition_c5_isis",
          "expedition_pasana",
          "expedition_marduk",
          "expedition_zerom"
        ],
        "perSecond": 2.31,
        "maxAlive": 99
      }
    ],
    "bosses": [
      {
        "id": "expedition_anubis",
        "t": 108
      },
      {
        "id": "expedition_c5_ancient_mummy",
        "t": 238
      },
      {
        "id": "expedition_c5_mimic",
        "t": 389
      },
      {
        "id": "expedition_pharaoh",
        "t": 583
      },
      {
        "id": "expedition_amon_ra",
        "t": 583
      }
    ],
    "bossHp": {
      "expedition_anubis": 985925,
      "expedition_c5_ancient_mummy": 1427892,
      "expedition_c5_mimic": 1869859,
      "expedition_pharaoh": 13598972,
      "expedition_amon_ra": 18358612
    },
    "runLength": 691,
    "mvpTime": 108,
    "jobCap": 50,
    "jobExp": 3.8,
    "gemExp": 1.15,
    "ramp": {
      "hp": 0.13,
      "damage": 0.35,
      "gems": 0.28,
      "full": 420,
      "early": {
        "hp": 0.27,
        "until": 60
      }
    },
    "climb": 2.05,
    "hpClimb": 2.08,
    "mobHp": 0.87,
    "mobAtk": 0.9,
    "mobDmg": 0.82
  },
  "c5_rift": {
    "map": "moc_fild22",
    "bgm": "c5_rift",
    "waves": [
      {
        "from": 0,
        "to": 108,
        "pool": [
          "expedition_c5_matyr",
          "expedition_c5_mummy"
        ],
        "perSecond": 1.8,
        "maxAlive": 79
      },
      {
        "from": 108,
        "to": 238,
        "pool": [
          "expedition_c5_matyr",
          "expedition_c5_mummy",
          "expedition_c5_verit"
        ],
        "perSecond": 1.89,
        "maxAlive": 82
      },
      {
        "from": 238,
        "to": 389,
        "pool": [
          "expedition_c5_mummy",
          "expedition_c5_verit",
          "expedition_arclouze"
        ],
        "perSecond": 1.96,
        "maxAlive": 86
      },
      {
        "from": 389,
        "to": 497,
        "pool": [
          "expedition_c5_verit",
          "expedition_arclouze",
          "expedition_c5_matyr"
        ],
        "perSecond": 2.05,
        "maxAlive": 90
      },
      {
        "from": 497,
        "to": 605,
        "pool": [
          "expedition_arclouze",
          "expedition_c5_verit",
          "expedition_c5_mummy",
          "expedition_c5_matyr"
        ],
        "perSecond": 2.17,
        "maxAlive": 96
      },
      {
        "from": 605,
        "to": 713,
        "pool": [
          "expedition_arclouze",
          "expedition_c5_verit",
          "expedition_c5_mummy",
          "expedition_c5_matyr"
        ],
        "perSecond": 2.34,
        "maxAlive": 101
      }
    ],
    "bosses": [
      {
        "id": "expedition_mutant_dragonoid",
        "t": 108
      },
      {
        "id": "expedition_morocc_incarnation_1",
        "t": 238
      },
      {
        "id": "expedition_satan_morocc",
        "t": 346
      },
      {
        "id": "expedition_morocc_incarnation_2",
        "t": 389
      },
      {
        "id": "expedition_morocc_incarnation_3",
        "t": 497
      },
      {
        "id": "expedition_wounded_morocc",
        "t": 605
      },
      {
        "id": "expedition_morocc_incarnation_true",
        "t": 605
      }
    ],
    "bossHp": {
      "expedition_mutant_dragonoid": 1069729,
      "expedition_morocc_incarnation_1": 1549263,
      "expedition_satan_morocc": 9221803,
      "expedition_morocc_incarnation_2": 2508330,
      "expedition_morocc_incarnation_3": 2987864,
      "expedition_wounded_morocc": 14754884,
      "expedition_morocc_incarnation_true": 19919094
    },
    "runLength": 713,
    "mvpTime": 108,
    "jobCap": 50,
    "jobExp": 3.8,
    "gemExp": 1.15,
    "ramp": {
      "hp": 0.13,
      "damage": 0.35,
      "gems": 0.28,
      "full": 420,
      "early": {
        "hp": 0.27,
        "until": 60
      }
    },
    "climb": 2.05,
    "hpClimb": 2.08,
    "mobHp": 0.87,
    "mobAtk": 0.9,
    "mobDmg": 0.82
  }
};
export const expeditionMonsters = [
  {
    "id": "expedition_jakk",
    "name": "南瓜先生",
    "level": 61,
    "hp": 11600,
    "speed": 110,
    "damage": 41,
    "exp": 32,
    "radius": 16
  },
  {
    "id": "expedition_drainliar",
    "name": "紅蝙蝠",
    "level": 61,
    "hp": 11600,
    "speed": 110,
    "damage": 41,
    "exp": 32,
    "radius": 14
  },
  {
    "id": "expedition_ghoul",
    "name": "腐屍",
    "level": 61,
    "hp": 11600,
    "speed": 95,
    "damage": 41,
    "exp": 32,
    "radius": 16,
    "undead": true
  },
  {
    "id": "expedition_marionette",
    "name": "傀儡娃娃",
    "level": 61,
    "hp": 11600,
    "speed": 80,
    "damage": 41,
    "exp": 32,
    "radius": 14
  },
  {
    "id": "expedition_whisper",
    "name": "白幽靈",
    "level": 61,
    "hp": 11600,
    "speed": 105,
    "damage": 41,
    "exp": 32,
    "radius": 15,
    "undead": true
  },
  {
    "id": "expedition_deviruchi",
    "name": "小惡魔",
    "level": 61,
    "hp": 11600,
    "speed": 125,
    "damage": 41,
    "exp": 32,
    "radius": 14
  },
  {
    "id": "expedition_nightmare",
    "name": "夢魘",
    "level": 61,
    "hp": 11600,
    "speed": 125,
    "damage": 41,
    "exp": 32,
    "radius": 20
  },
  {
    "id": "expedition_giant_whisper",
    "name": "巨大白幽靈",
    "level": 64,
    "hp": 290000,
    "speed": 95,
    "damage": 83,
    "exp": 175,
    "radius": 24,
    "scale": 1.35,
    "boss": "mini"
  },
  {
    "id": "expedition_ogretooth",
    "name": "弒神者",
    "level": 64,
    "hp": 420000,
    "speed": 125,
    "damage": 83,
    "exp": 175,
    "radius": 24,
    "scale": 1.35,
    "boss": "mini"
  },
  {
    "id": "expedition_doppelganger",
    "name": "死靈",
    "level": 64,
    "hp": 550000,
    "speed": 125,
    "damage": 83,
    "exp": 175,
    "radius": 24,
    "scale": 1.35,
    "boss": "mini"
  },
  {
    "id": "expedition_dracula",
    "name": "德古拉男爵",
    "level": 64,
    "hp": 5400000,
    "speed": 125,
    "damage": 83,
    "exp": 1000,
    "radius": 41,
    "scale": 1.5,
    "boss": "mvp"
  },
  {
    "id": "expedition_punk",
    "name": "Punk",
    "level": 63,
    "hp": 12586,
    "speed": 80,
    "damage": 43,
    "exp": 35,
    "radius": 14
  },
  {
    "id": "expedition_clock",
    "name": "Clock",
    "level": 63,
    "hp": 12586,
    "speed": 110,
    "damage": 43,
    "exp": 35,
    "radius": 16
  },
  {
    "id": "expedition_alarm",
    "name": "Alarm",
    "level": 63,
    "hp": 12586,
    "speed": 80,
    "damage": 43,
    "exp": 35,
    "radius": 16
  },
  {
    "id": "expedition_rideword",
    "name": "Rideword",
    "level": 63,
    "hp": 12586,
    "speed": 125,
    "damage": 43,
    "exp": 35,
    "radius": 14
  },
  {
    "id": "expedition_bathory",
    "name": "Bathory",
    "level": 63,
    "hp": 12586,
    "speed": 125,
    "damage": 43,
    "exp": 35,
    "radius": 16
  },
  {
    "id": "expedition_mimic",
    "name": "Mimic",
    "level": 63,
    "hp": 12586,
    "speed": 125,
    "damage": 43,
    "exp": 35,
    "radius": 16
  },
  {
    "id": "expedition_joker",
    "name": "Joker",
    "level": 63,
    "hp": 12586,
    "speed": 125,
    "damage": 43,
    "exp": 35,
    "radius": 20
  },
  {
    "id": "expedition_dark_frame",
    "name": "Dark Frame",
    "level": 63,
    "hp": 12586,
    "speed": 110,
    "damage": 43,
    "exp": 35,
    "radius": 16
  },
  {
    "id": "expedition_clock_tower_manager",
    "name": "Clock Tower Manager",
    "level": 66,
    "hp": 314650,
    "speed": 110,
    "damage": 86,
    "exp": 187,
    "radius": 28,
    "scale": 1.3,
    "boss": "mini"
  },
  {
    "id": "expedition_owl_duke",
    "name": "Owl Duke",
    "level": 66,
    "hp": 455700,
    "speed": 112,
    "damage": 86,
    "exp": 187,
    "radius": 28,
    "scale": 1.3,
    "boss": "mini"
  },
  {
    "id": "expedition_executioner",
    "name": "Executioner",
    "level": 66,
    "hp": 596750,
    "speed": 110,
    "damage": 86,
    "exp": 187,
    "radius": 28,
    "scale": 1.3,
    "boss": "mini"
  },
  {
    "id": "expedition_mysteltainn",
    "name": "Mysteltainn",
    "level": 66,
    "hp": 737800,
    "speed": 95,
    "damage": 86,
    "exp": 187,
    "radius": 28,
    "scale": 1.3,
    "boss": "mini"
  },
  {
    "id": "expedition_owl_baron",
    "name": "鴞裊男爵",
    "level": 66,
    "hp": 5859000,
    "speed": 118,
    "damage": 86,
    "exp": 1055,
    "radius": 41,
    "scale": 1.6,
    "boss": "mvp"
  },
  {
    "id": "expedition_novus",
    "name": "Red Novus",
    "level": 65,
    "hp": 13656,
    "speed": 125,
    "damage": 44,
    "exp": 38,
    "radius": 14
  },
  {
    "id": "expedition_novus_novus",
    "name": "Yellow Novus",
    "level": 65,
    "hp": 13656,
    "speed": 125,
    "damage": 44,
    "exp": 38,
    "radius": 14
  },
  {
    "id": "expedition_dragon_egg",
    "name": "Dragon Egg",
    "level": 65,
    "hp": 13656,
    "speed": 0,
    "damage": 44,
    "exp": 38,
    "radius": 16
  },
  {
    "id": "expedition_ferus_ferus",
    "name": "Green Ferus",
    "level": 65,
    "hp": 13656,
    "speed": 125,
    "damage": 44,
    "exp": 38,
    "radius": 20
  },
  {
    "id": "expedition_ancient_mimic",
    "name": "Ancient Mimic",
    "level": 65,
    "hp": 13656,
    "speed": 125,
    "damage": 44,
    "exp": 38,
    "radius": 20
  },
  {
    "id": "expedition_acidus_acidus",
    "name": "Blue Acidus",
    "level": 65,
    "hp": 13656,
    "speed": 116,
    "damage": 44,
    "exp": 38,
    "radius": 20
  },
  {
    "id": "expedition_ferus",
    "name": "Red Ferus",
    "level": 68,
    "hp": 341395,
    "speed": 125,
    "damage": 90,
    "exp": 199,
    "radius": 28,
    "scale": 1.35,
    "boss": "mini"
  },
  {
    "id": "expedition_acidus",
    "name": "Gold Acidus",
    "level": 68,
    "hp": 494435,
    "speed": 119,
    "damage": 90,
    "exp": 199,
    "radius": 28,
    "scale": 1.35,
    "boss": "mini"
  },
  {
    "id": "expedition_ktullanux",
    "name": "Ktullanux",
    "level": 68,
    "hp": 2943063,
    "speed": 60,
    "damage": 90,
    "exp": 199,
    "radius": 30,
    "scale": 1.3,
    "boss": "mini"
  },
  {
    "id": "expedition_hydrolancer",
    "name": "Hydrolancer",
    "level": 68,
    "hp": 800513,
    "speed": 122,
    "damage": 90,
    "exp": 199,
    "radius": 28,
    "scale": 1.25,
    "boss": "mini"
  },
  {
    "id": "expedition_detardeurus",
    "name": "迪塔勒泰晤勒斯",
    "level": 68,
    "hp": 6357015,
    "speed": 95,
    "damage": 90,
    "exp": 1110,
    "radius": 41,
    "scale": 1.3,
    "boss": "mvp"
  },
  {
    "id": "expedition_zombie_prisoner",
    "name": "Zombie Prisoner",
    "level": 67,
    "hp": 14817,
    "speed": 65,
    "damage": 46,
    "exp": 41,
    "radius": 16,
    "undead": true
  },
  {
    "id": "expedition_skeleton_prisoner",
    "name": "Skeleton Prisoner",
    "level": 67,
    "hp": 14817,
    "speed": 65,
    "damage": 46,
    "exp": 41,
    "radius": 16,
    "undead": true
  },
  {
    "id": "expedition_raydric",
    "name": "Raydric",
    "level": 67,
    "hp": 14817,
    "speed": 125,
    "damage": 46,
    "exp": 41,
    "radius": 20
  },
  {
    "id": "expedition_raydric_archer",
    "name": "Raydric Archer",
    "level": 67,
    "hp": 14817,
    "speed": 110,
    "damage": 46,
    "exp": 41,
    "radius": 16
  },
  {
    "id": "expedition_wraith",
    "name": "Wraith",
    "level": 67,
    "hp": 14817,
    "speed": 80,
    "damage": 46,
    "exp": 41,
    "radius": 20,
    "undead": true
  },
  {
    "id": "expedition_evil_druid",
    "name": "Evil Druid",
    "level": 67,
    "hp": 14817,
    "speed": 80,
    "damage": 46,
    "exp": 41,
    "radius": 20,
    "undead": true
  },
  {
    "id": "expedition_khalitzburg",
    "name": "Khalitzburg",
    "level": 67,
    "hp": 14817,
    "speed": 65,
    "damage": 46,
    "exp": 41,
    "radius": 20,
    "undead": true
  },
  {
    "id": "expedition_chimera",
    "name": "Chimera",
    "level": 70,
    "hp": 370414,
    "speed": 110,
    "damage": 94,
    "exp": 211,
    "radius": 28,
    "scale": 1.25,
    "boss": "mini"
  },
  {
    "id": "expedition_abysmal_knight",
    "name": "Abysmal Knight",
    "level": 70,
    "hp": 536461,
    "speed": 80,
    "damage": 94,
    "exp": 211,
    "radius": 28,
    "scale": 1.3,
    "boss": "mini"
  },
  {
    "id": "expedition_bloody_knight",
    "name": "Bloody Knight",
    "level": 70,
    "hp": 702509,
    "speed": 95,
    "damage": 94,
    "exp": 211,
    "radius": 28,
    "scale": 1.3,
    "boss": "mini"
  },
  {
    "id": "expedition_dark_illusion",
    "name": "Dark Illusion",
    "level": 70,
    "hp": 868557,
    "speed": 125,
    "damage": 94,
    "exp": 211,
    "radius": 28,
    "scale": 1.3,
    "undead": true,
    "boss": "mini"
  },
  {
    "id": "expedition_dark_lord",
    "name": "黑暗之王",
    "level": 70,
    "hp": 6897361,
    "speed": 125,
    "damage": 94,
    "exp": 1165,
    "radius": 41,
    "scale": 1.4,
    "undead": true,
    "boss": "mvp"
  },
  {
    "id": "expedition_lude",
    "name": "Lude",
    "level": 69,
    "hp": 16076,
    "speed": 125,
    "damage": 48,
    "exp": 44,
    "radius": 14,
    "undead": true
  },
  {
    "id": "expedition_quve",
    "name": "Quve",
    "level": 69,
    "hp": 16076,
    "speed": 125,
    "damage": 48,
    "exp": 44,
    "radius": 14,
    "undead": true
  },
  {
    "id": "expedition_heirozoist",
    "name": "Hylozoist",
    "level": 69,
    "hp": 16076,
    "speed": 124,
    "damage": 48,
    "exp": 44,
    "radius": 14
  },
  {
    "id": "expedition_gibbet",
    "name": "Gibbet",
    "level": 69,
    "hp": 16076,
    "speed": 116,
    "damage": 48,
    "exp": 44,
    "radius": 20
  },
  {
    "id": "expedition_disguise",
    "name": "Disguise",
    "level": 69,
    "hp": 16076,
    "speed": 125,
    "damage": 48,
    "exp": 44,
    "radius": 16
  },
  {
    "id": "expedition_bloody_murderer",
    "name": "Bloody Murderer",
    "level": 72,
    "hp": 401899,
    "speed": 118,
    "damage": 98,
    "exp": 223,
    "radius": 28,
    "scale": 1.3,
    "boss": "mini"
  },
  {
    "id": "expedition_fallen_bishop_hibram",
    "name": "Fallen Bishop Hibram",
    "level": 72,
    "hp": 3464647,
    "speed": 125,
    "damage": 98,
    "exp": 223,
    "radius": 30,
    "scale": 1.5,
    "boss": "mini"
  },
  {
    "id": "expedition_loli_ruri",
    "name": "Loli Ruri",
    "level": 72,
    "hp": 762222,
    "speed": 125,
    "damage": 98,
    "exp": 223,
    "radius": 28,
    "scale": 1.3,
    "boss": "mini"
  },
  {
    "id": "expedition_dullahan",
    "name": "Dullahan",
    "level": 72,
    "hp": 942384,
    "speed": 124,
    "damage": 98,
    "exp": 223,
    "radius": 24,
    "scale": 1.4,
    "undead": true,
    "boss": "mini"
  },
  {
    "id": "expedition_lord_of_the_dead",
    "name": "死靈騎士",
    "level": 72,
    "hp": 7483637,
    "speed": 116,
    "damage": 98,
    "exp": 1220,
    "radius": 41,
    "scale": 1.4,
    "boss": "mvp"
  },
  {
    "id": "expedition_miyabi_doll",
    "name": "Miyabi Doll",
    "level": 71,
    "hp": 17442,
    "speed": 95,
    "damage": 50,
    "exp": 47,
    "radius": 16
  },
  {
    "id": "expedition_poison_toad",
    "name": "Poison Toad",
    "level": 71,
    "hp": 17442,
    "speed": 122,
    "damage": 50,
    "exp": 47,
    "radius": 16
  },
  {
    "id": "expedition_jing_guai",
    "name": "Jing Guai",
    "level": 71,
    "hp": 17442,
    "speed": 121,
    "damage": 50,
    "exp": 47,
    "radius": 16
  },
  {
    "id": "expedition_karakasa",
    "name": "Karakasa",
    "level": 71,
    "hp": 17442,
    "speed": 124,
    "damage": 50,
    "exp": 47,
    "radius": 16
  },
  {
    "id": "expedition_firelock_soldier",
    "name": "Firelock Soldier",
    "level": 71,
    "hp": 17442,
    "speed": 119,
    "damage": 50,
    "exp": 47,
    "radius": 16
  },
  {
    "id": "expedition_bloody_butterfly",
    "name": "Bloody Butterfly",
    "level": 71,
    "hp": 17442,
    "speed": 125,
    "damage": 50,
    "exp": 47,
    "radius": 16
  },
  {
    "id": "expedition_shinobi",
    "name": "Shinobi",
    "level": 71,
    "hp": 17442,
    "speed": 125,
    "damage": 50,
    "exp": 47,
    "radius": 16
  },
  {
    "id": "expedition_mao_guai",
    "name": "Mao Guai",
    "level": 71,
    "hp": 17442,
    "speed": 110,
    "damage": 50,
    "exp": 47,
    "radius": 16
  },
  {
    "id": "expedition_evil_nymph",
    "name": "Evil Nymph",
    "level": 71,
    "hp": 17442,
    "speed": 110,
    "damage": 50,
    "exp": 47,
    "radius": 16
  },
  {
    "id": "expedition_tengu",
    "name": "Tengu",
    "level": 74,
    "hp": 436060,
    "speed": 110,
    "damage": 102,
    "exp": 235,
    "radius": 28,
    "scale": 1.3,
    "boss": "mini"
  },
  {
    "id": "expedition_taoist_hermit",
    "name": "Taoist Hermit",
    "level": 74,
    "hp": 631536,
    "speed": 113,
    "damage": 102,
    "exp": 235,
    "radius": 28,
    "scale": 1.3,
    "boss": "mini"
  },
  {
    "id": "expedition_tao_gunka",
    "name": "Tao Gunka",
    "level": 74,
    "hp": 827011,
    "speed": 125,
    "damage": 102,
    "exp": 235,
    "radius": 28,
    "scale": 1.25,
    "boss": "mini"
  },
  {
    "id": "expedition_sealed_cat_o_nine_tails",
    "name": "Sealed Cat o' Nine Tails",
    "level": 74,
    "hp": 3759142,
    "speed": 124,
    "damage": 102,
    "exp": 235,
    "radius": 30,
    "scale": 1.9,
    "boss": "mini"
  },
  {
    "id": "expedition_mao_guai_lord",
    "name": "Mao Guai Lord",
    "level": 74,
    "hp": 1217962,
    "speed": 110,
    "damage": 102,
    "exp": 235,
    "radius": 24,
    "scale": 1.6,
    "boss": "mini"
  },
  {
    "id": "expedition_evil_nymph_queen",
    "name": "Evil Nymph Queen",
    "level": 74,
    "hp": 1413437,
    "speed": 110,
    "damage": 102,
    "exp": 235,
    "radius": 24,
    "scale": 1.6,
    "boss": "mini"
  },
  {
    "id": "expedition_samurai_specter",
    "name": "武士亡靈",
    "level": 74,
    "hp": 8119746,
    "speed": 125,
    "damage": 102,
    "exp": 1275,
    "radius": 41,
    "scale": 1.4,
    "boss": "mvp"
  },
  {
    "id": "expedition_false_angel",
    "name": "False Angel",
    "level": 73,
    "hp": 18925,
    "speed": 122,
    "damage": 52,
    "exp": 50,
    "radius": 14
  },
  {
    "id": "expedition_diabolic",
    "name": "Diabolic",
    "level": 73,
    "hp": 18925,
    "speed": 125,
    "damage": 52,
    "exp": 50,
    "radius": 14
  },
  {
    "id": "expedition_deleter",
    "name": "Deleter",
    "level": 73,
    "hp": 18925,
    "speed": 118,
    "damage": 52,
    "exp": 50,
    "radius": 16
  },
  {
    "id": "expedition_alice",
    "name": "Alice",
    "level": 73,
    "hp": 18925,
    "speed": 110,
    "damage": 52,
    "exp": 50,
    "radius": 16
  },
  {
    "id": "expedition_violy",
    "name": "Violy",
    "level": 73,
    "hp": 18925,
    "speed": 119,
    "damage": 52,
    "exp": 50,
    "radius": 16
  },
  {
    "id": "expedition_medusa",
    "name": "Medusa",
    "level": 73,
    "hp": 18925,
    "speed": 116,
    "damage": 52,
    "exp": 50,
    "radius": 16
  },
  {
    "id": "expedition_incubus",
    "name": "Incubus",
    "level": 73,
    "hp": 18925,
    "speed": 121,
    "damage": 52,
    "exp": 50,
    "radius": 16
  },
  {
    "id": "expedition_succubus",
    "name": "Succubus",
    "level": 73,
    "hp": 18925,
    "speed": 124,
    "damage": 52,
    "exp": 50,
    "radius": 16
  },
  {
    "id": "expedition_mini_demon",
    "name": "Mini Demon",
    "level": 73,
    "hp": 18925,
    "speed": 125,
    "damage": 52,
    "exp": 50,
    "radius": 14
  },
  {
    "id": "expedition_nightmare_terror",
    "name": "Nightmare Terror",
    "level": 73,
    "hp": 18925,
    "speed": 121,
    "damage": 52,
    "exp": 50,
    "radius": 20
  },
  {
    "id": "expedition_banshee",
    "name": "Banshee",
    "level": 73,
    "hp": 18925,
    "speed": 125,
    "damage": 52,
    "exp": 50,
    "radius": 16,
    "undead": true
  },
  {
    "id": "expedition_dark_priest",
    "name": "Dark Priest",
    "level": 76,
    "hp": 473126,
    "speed": 110,
    "damage": 106,
    "exp": 247,
    "radius": 24,
    "scale": 1.35,
    "undead": true,
    "boss": "mini"
  },
  {
    "id": "expedition_medusa_queen",
    "name": "Medusa Queen",
    "level": 76,
    "hp": 685216,
    "speed": 116,
    "damage": 106,
    "exp": 247,
    "radius": 24,
    "scale": 1.6,
    "boss": "mini"
  },
  {
    "id": "expedition_necromancer",
    "name": "Necromancer",
    "level": 76,
    "hp": 897307,
    "speed": 125,
    "damage": 106,
    "exp": 247,
    "radius": 24,
    "scale": 1.35,
    "undead": true,
    "boss": "mini"
  },
  {
    "id": "expedition_sealed_gloom_under_night",
    "name": "Sealed Gloom Under Night",
    "level": 76,
    "hp": 4078669,
    "speed": 110,
    "damage": 106,
    "exp": 247,
    "radius": 30,
    "scale": 1.4,
    "boss": "mini"
  },
  {
    "id": "expedition_incubus_duke",
    "name": "Incubus Duke",
    "level": 76,
    "hp": 1321489,
    "speed": 121,
    "damage": 106,
    "exp": 247,
    "radius": 24,
    "scale": 1.6,
    "boss": "mini"
  },
  {
    "id": "expedition_succubus_duchess",
    "name": "Succubus Duchess",
    "level": 76,
    "hp": 1533579,
    "speed": 124,
    "damage": 106,
    "exp": 247,
    "radius": 24,
    "scale": 1.6,
    "boss": "mini"
  },
  {
    "id": "expedition_valkyrie_randgris",
    "name": "女武神蘭德里斯",
    "level": 76,
    "hp": 8809925,
    "speed": 125,
    "damage": 106,
    "exp": 1330,
    "radius": 41,
    "scale": 1.3,
    "boss": "mvp"
  },
  {
    "id": "expedition_magmaring",
    "name": "Magmaring",
    "level": 75,
    "hp": 20534,
    "speed": 80,
    "damage": 55,
    "exp": 53,
    "radius": 14
  },
  {
    "id": "expedition_golem",
    "name": "Golem",
    "level": 75,
    "hp": 20534,
    "speed": 80,
    "damage": 55,
    "exp": 53,
    "radius": 20
  },
  {
    "id": "expedition_knocker",
    "name": "Knocker",
    "level": 75,
    "hp": 20534,
    "speed": 110,
    "damage": 55,
    "exp": 53,
    "radius": 14
  },
  {
    "id": "expedition_bomb_poring",
    "name": "Bomb Poring",
    "level": 75,
    "hp": 20534,
    "speed": 80,
    "damage": 55,
    "exp": 53,
    "radius": 14
  },
  {
    "id": "expedition_explosion",
    "name": "Explosion",
    "level": 75,
    "hp": 20534,
    "speed": 121,
    "damage": 55,
    "exp": 53,
    "radius": 14
  },
  {
    "id": "expedition_kaho",
    "name": "Kaho",
    "level": 75,
    "hp": 20534,
    "speed": 125,
    "damage": 55,
    "exp": 53,
    "radius": 16
  },
  {
    "id": "expedition_fire_imp",
    "name": "Fire Imp",
    "level": 75,
    "hp": 20534,
    "speed": 125,
    "damage": 55,
    "exp": 53,
    "radius": 14
  },
  {
    "id": "expedition_lava_golem",
    "name": "Lava Golem",
    "level": 75,
    "hp": 20534,
    "speed": 60,
    "damage": 55,
    "exp": 53,
    "radius": 20
  },
  {
    "id": "expedition_byorgue",
    "name": "Byorgue",
    "level": 78,
    "hp": 513341,
    "speed": 119,
    "damage": 110,
    "exp": 259,
    "radius": 24,
    "scale": 1.35,
    "boss": "mini"
  },
  {
    "id": "expedition_kasa",
    "name": "Kasa",
    "level": 78,
    "hp": 743460,
    "speed": 125,
    "damage": 110,
    "exp": 259,
    "radius": 28,
    "scale": 1.25,
    "boss": "mini"
  },
  {
    "id": "expedition_salamander",
    "name": "Salamander",
    "level": 78,
    "hp": 973578,
    "speed": 122,
    "damage": 110,
    "exp": 259,
    "radius": 28,
    "scale": 1.25,
    "boss": "mini"
  },
  {
    "id": "expedition_sealed_ifrit",
    "name": "Sealed Ifrit",
    "level": 78,
    "hp": 4425356,
    "speed": 125,
    "damage": 110,
    "exp": 259,
    "radius": 30,
    "scale": 1.75,
    "boss": "mini"
  },
  {
    "id": "expedition_lava_golem_king",
    "name": "Lava Golem King",
    "level": 78,
    "hp": 1433815,
    "speed": 60,
    "damage": 110,
    "exp": 259,
    "radius": 28,
    "scale": 1.5,
    "boss": "mini"
  },
  {
    "id": "expedition_golem_king",
    "name": "Golem King",
    "level": 78,
    "hp": 1663934,
    "speed": 80,
    "damage": 110,
    "exp": 259,
    "radius": 28,
    "scale": 1.7,
    "boss": "mini"
  },
  {
    "id": "expedition_ifrit",
    "name": "伊夫利特",
    "level": 78,
    "hp": 9558768,
    "speed": 125,
    "damage": 110,
    "exp": 1385,
    "radius": 41,
    "scale": 1.3,
    "boss": "mvp"
  },
  {
    "id": "expedition_vanberk",
    "name": "Vanberk",
    "level": 77,
    "hp": 22279,
    "speed": 95,
    "damage": 57,
    "exp": 56,
    "radius": 16
  },
  {
    "id": "expedition_isilla",
    "name": "Isilla",
    "level": 77,
    "hp": 22279,
    "speed": 80,
    "damage": 57,
    "exp": 56,
    "radius": 16
  },
  {
    "id": "expedition_hodremlin",
    "name": "Hodremlin",
    "level": 77,
    "hp": 22279,
    "speed": 125,
    "damage": 57,
    "exp": 56,
    "radius": 16
  },
  {
    "id": "expedition_seeker",
    "name": "Seeker",
    "level": 77,
    "hp": 22279,
    "speed": 113,
    "damage": 57,
    "exp": 56,
    "radius": 14
  },
  {
    "id": "expedition_agav",
    "name": "Agav",
    "level": 77,
    "hp": 22279,
    "speed": 80,
    "damage": 57,
    "exp": 56,
    "radius": 16
  },
  {
    "id": "expedition_echio",
    "name": "Echio",
    "level": 77,
    "hp": 22279,
    "speed": 95,
    "damage": 57,
    "exp": 56,
    "radius": 16
  },
  {
    "id": "expedition_baroness_of_retribution",
    "name": "Baroness of Retribution",
    "level": 77,
    "hp": 22279,
    "speed": 125,
    "damage": 57,
    "exp": 56,
    "radius": 16
  },
  {
    "id": "expedition_mistress_of_shelter",
    "name": "Mistress of Shelter",
    "level": 77,
    "hp": 22279,
    "speed": 122,
    "damage": 57,
    "exp": 56,
    "radius": 16
  },
  {
    "id": "expedition_lady_solace",
    "name": "Lady Solace",
    "level": 80,
    "hp": 556975,
    "speed": 116,
    "damage": 115,
    "exp": 271,
    "radius": 24,
    "scale": 1.35,
    "boss": "mini"
  },
  {
    "id": "expedition_maero_of_thanatos",
    "name": "Maero of Thanatos",
    "level": 80,
    "hp": 806654,
    "speed": 125,
    "damage": 115,
    "exp": 271,
    "radius": 24,
    "scale": 1.35,
    "undead": true,
    "boss": "mini"
  },
  {
    "id": "expedition_dolor_of_thanatos",
    "name": "Dolor of Thanatos",
    "level": 80,
    "hp": 1056332,
    "speed": 125,
    "damage": 115,
    "exp": 271,
    "radius": 24,
    "scale": 1.5,
    "undead": true,
    "boss": "mini"
  },
  {
    "id": "expedition_sealed_dark_lord",
    "name": "Sealed Dark Lord",
    "level": 80,
    "hp": 4801511,
    "speed": 125,
    "damage": 115,
    "exp": 271,
    "radius": 30,
    "scale": 1.5,
    "boss": "mini"
  },
  {
    "id": "expedition_odium_of_thanatos",
    "name": "Odium of Thanatos",
    "level": 80,
    "hp": 1555690,
    "speed": 125,
    "damage": 115,
    "exp": 271,
    "radius": 28,
    "scale": 1.25,
    "undead": true,
    "boss": "mini"
  },
  {
    "id": "expedition_despero_of_thanatos",
    "name": "Despero of Thanatos",
    "level": 80,
    "hp": 1805368,
    "speed": 125,
    "damage": 115,
    "exp": 271,
    "radius": 28,
    "scale": 1.25,
    "undead": true,
    "boss": "mini"
  },
  {
    "id": "expedition_memory_of_thanatos",
    "name": "達納托斯的記憶",
    "level": 80,
    "hp": 10371263,
    "speed": 125,
    "damage": 115,
    "exp": 1440,
    "radius": 41,
    "scale": 1.35,
    "boss": "mvp"
  },
  {
    "id": "expedition_venatu",
    "name": "Venatu",
    "level": 79,
    "hp": 24173,
    "speed": 125,
    "damage": 59,
    "exp": 59,
    "radius": 16
  },
  {
    "id": "expedition_plasma",
    "name": "Plasma",
    "level": 79,
    "hp": 24173,
    "speed": 125,
    "damage": 59,
    "exp": 59,
    "radius": 14
  },
  {
    "id": "expedition_dimik",
    "name": "Dimik",
    "level": 79,
    "hp": 24173,
    "speed": 125,
    "damage": 59,
    "exp": 59,
    "radius": 16
  },
  {
    "id": "expedition_remover",
    "name": "Remover",
    "level": 79,
    "hp": 24173,
    "speed": 95,
    "damage": 59,
    "exp": 59,
    "radius": 16
  },
  {
    "id": "expedition_archdam",
    "name": "Archdam",
    "level": 79,
    "hp": 24173,
    "speed": 116,
    "damage": 59,
    "exp": 59,
    "radius": 20
  },
  {
    "id": "expedition_dame_of_sentinel",
    "name": "Dame of Sentinel",
    "level": 82,
    "hp": 604318,
    "speed": 125,
    "damage": 120,
    "exp": 283,
    "radius": 24,
    "scale": 1.3,
    "boss": "mini"
  },
  {
    "id": "expedition_gemini_s58",
    "name": "Gemini-S58",
    "level": 82,
    "hp": 875219,
    "speed": 110,
    "damage": 120,
    "exp": 283,
    "radius": 24,
    "scale": 1.3,
    "boss": "mini"
  },
  {
    "id": "expedition_monemus",
    "name": "Monemus",
    "level": 82,
    "hp": 1146121,
    "speed": 60,
    "damage": 120,
    "exp": 283,
    "radius": 28,
    "scale": 1.2,
    "boss": "mini"
  },
  {
    "id": "expedition_apocalipse",
    "name": "Apocalipse",
    "level": 82,
    "hp": 1417022,
    "speed": 60,
    "damage": 120,
    "exp": 283,
    "radius": 28,
    "scale": 1.3,
    "boss": "mini"
  },
  {
    "id": "expedition_vesper",
    "name": "貝思波",
    "level": 82,
    "hp": 11252821,
    "speed": 116,
    "damage": 120,
    "exp": 1495,
    "radius": 41,
    "scale": 1.3,
    "boss": "mvp"
  },
  {
    "id": "expedition_constant",
    "name": "Constant",
    "level": 81,
    "hp": 26227,
    "speed": 125,
    "damage": 62,
    "exp": 62,
    "radius": 14
  },
  {
    "id": "expedition_aliza",
    "name": "Aliza",
    "level": 81,
    "hp": 26227,
    "speed": 104,
    "damage": 62,
    "exp": 62,
    "radius": 16
  },
  {
    "id": "expedition_photon_cannon",
    "name": "Photon Cannon",
    "level": 81,
    "hp": 26227,
    "speed": 80,
    "damage": 62,
    "exp": 62,
    "radius": 16
  },
  {
    "id": "expedition_alicel",
    "name": "Alicel",
    "level": 81,
    "hp": 26227,
    "speed": 95,
    "damage": 62,
    "exp": 62,
    "radius": 16
  },
  {
    "id": "expedition_aliot",
    "name": "Aliot",
    "level": 81,
    "hp": 26227,
    "speed": 110,
    "damage": 62,
    "exp": 62,
    "radius": 16
  },
  {
    "id": "expedition_rsx_0806",
    "name": "RSX-0806",
    "level": 84,
    "hp": 655685,
    "speed": 104,
    "damage": 125,
    "exp": 295,
    "radius": 28,
    "scale": 1.2,
    "boss": "mini"
  },
  {
    "id": "expedition_alicel_prototype",
    "name": "Alicel Prototype",
    "level": 84,
    "hp": 949613,
    "speed": 95,
    "damage": 125,
    "exp": 295,
    "radius": 24,
    "scale": 1.6,
    "boss": "mini"
  },
  {
    "id": "expedition_aliot_guardian",
    "name": "Aliot Guardian",
    "level": 84,
    "hp": 1243541,
    "speed": 110,
    "damage": 125,
    "exp": 295,
    "radius": 24,
    "scale": 1.6,
    "boss": "mini"
  },
  {
    "id": "expedition_aliza_head_maid",
    "name": "Aliza Head Maid",
    "level": 84,
    "hp": 1537469,
    "speed": 104,
    "damage": 125,
    "exp": 295,
    "radius": 24,
    "scale": 1.6,
    "boss": "mini"
  },
  {
    "id": "expedition_kiel_d01",
    "name": "齊爾-D-01",
    "level": 84,
    "hp": 12209311,
    "speed": 125,
    "damage": 125,
    "exp": 1550,
    "radius": 41,
    "scale": 1.4,
    "boss": "mvp"
  },
  {
    "id": "expedition_egnigem_cenia",
    "name": "Egnigem Cenia",
    "level": 83,
    "hp": 28457,
    "speed": 125,
    "damage": 64,
    "exp": 65,
    "radius": 16
  },
  {
    "id": "expedition_wickebine_tres",
    "name": "Wickebine Tres",
    "level": 83,
    "hp": 28457,
    "speed": 125,
    "damage": 64,
    "exp": 65,
    "radius": 16
  },
  {
    "id": "expedition_armeyer_dinze",
    "name": "Armeyer Dinze",
    "level": 83,
    "hp": 28457,
    "speed": 125,
    "damage": 64,
    "exp": 65,
    "radius": 16
  },
  {
    "id": "expedition_laurell_weinder",
    "name": "Laurell Weinder",
    "level": 83,
    "hp": 28457,
    "speed": 125,
    "damage": 64,
    "exp": 65,
    "radius": 16
  },
  {
    "id": "expedition_errende_ebecee",
    "name": "Errende Ebecee",
    "level": 83,
    "hp": 28457,
    "speed": 125,
    "damage": 64,
    "exp": 65,
    "radius": 16
  },
  {
    "id": "expedition_kavach_icarus",
    "name": "Kavach Icarus",
    "level": 83,
    "hp": 28457,
    "speed": 125,
    "damage": 64,
    "exp": 65,
    "radius": 16
  },
  {
    "id": "expedition_seyren_windsor",
    "name": "Seyren Windsor",
    "level": 86,
    "hp": 711418,
    "speed": 119,
    "damage": 130,
    "exp": 307,
    "radius": 24,
    "scale": 1.35,
    "boss": "mini"
  },
  {
    "id": "expedition_eremes_guile",
    "name": "Eremes Guile",
    "level": 86,
    "hp": 1030330,
    "speed": 116,
    "damage": 130,
    "exp": 307,
    "radius": 24,
    "scale": 1.35,
    "boss": "mini"
  },
  {
    "id": "expedition_whitesmith_howard",
    "name": "Whitesmith Howard",
    "level": 86,
    "hp": 1349242,
    "speed": 125,
    "damage": 130,
    "exp": 307,
    "radius": 24,
    "scale": 1.35,
    "boss": "mini"
  },
  {
    "id": "expedition_lord_knight_seyren",
    "name": "Lord Knight Seyren",
    "level": 86,
    "hp": 9812668,
    "speed": 125,
    "damage": 130,
    "exp": 307,
    "radius": 41,
    "scale": 1.5,
    "boss": "mini"
  },
  {
    "id": "expedition_assassin_cross_eremes",
    "name": "Assassin Cross Eremes",
    "level": 86,
    "hp": 13247102,
    "speed": 125,
    "damage": 130,
    "exp": 1605,
    "radius": 41,
    "scale": 1.5,
    "boss": "mvp"
  },
  {
    "id": "expedition_howard_alt_eisen",
    "name": "Howard Alt-Eisen",
    "level": 85,
    "hp": 30876,
    "speed": 116,
    "damage": 67,
    "exp": 68,
    "radius": 16
  },
  {
    "id": "expedition_margaretha_sorin",
    "name": "Margaretha Sorin",
    "level": 85,
    "hp": 30876,
    "speed": 116,
    "damage": 67,
    "exp": 68,
    "radius": 16
  },
  {
    "id": "expedition_cecil_damon",
    "name": "Cecil Damon",
    "level": 85,
    "hp": 30876,
    "speed": 116,
    "damage": 67,
    "exp": 68,
    "radius": 16
  },
  {
    "id": "expedition_kathryne_keyron",
    "name": "Kathryne Keyron",
    "level": 85,
    "hp": 30876,
    "speed": 125,
    "damage": 67,
    "exp": 68,
    "radius": 16
  },
  {
    "id": "expedition_mutated_egnigem",
    "name": "Mutated Egnigem",
    "level": 88,
    "hp": 771889,
    "speed": 125,
    "damage": 135,
    "exp": 319,
    "radius": 24,
    "scale": 1.4,
    "boss": "mini"
  },
  {
    "id": "expedition_mutated_kavach",
    "name": "Mutated Kavach",
    "level": 88,
    "hp": 1117908,
    "speed": 125,
    "damage": 135,
    "exp": 319,
    "radius": 24,
    "scale": 1.5,
    "boss": "mini"
  },
  {
    "id": "expedition_sniper_cecil",
    "name": "Sniper Cecil",
    "level": 88,
    "hp": 6654216,
    "speed": 125,
    "damage": 135,
    "exp": 319,
    "radius": 30,
    "scale": 1.6,
    "boss": "mini"
  },
  {
    "id": "expedition_mutated_errende",
    "name": "Mutated Errende",
    "level": 88,
    "hp": 1809947,
    "speed": 125,
    "damage": 135,
    "exp": 319,
    "radius": 24,
    "scale": 1.5,
    "boss": "mini"
  },
  {
    "id": "expedition_high_priest_margaretha",
    "name": "High Priest Margaretha",
    "level": 88,
    "hp": 10646745,
    "speed": 125,
    "damage": 135,
    "exp": 319,
    "radius": 41,
    "scale": 1.5,
    "boss": "mini"
  },
  {
    "id": "expedition_high_wizard_kathryne",
    "name": "High Wizard Kathryne",
    "level": 88,
    "hp": 14373106,
    "speed": 125,
    "damage": 135,
    "exp": 1660,
    "radius": 41,
    "scale": 1.5,
    "boss": "mvp"
  },
  {
    "id": "expedition_scorpion",
    "name": "Scorpion",
    "level": 87,
    "hp": 33500,
    "speed": 110,
    "damage": 70,
    "exp": 71,
    "radius": 14
  },
  {
    "id": "expedition_desert_wolf",
    "name": "Desert Wolf",
    "level": 87,
    "hp": 33500,
    "speed": 110,
    "damage": 70,
    "exp": 71,
    "radius": 16
  },
  {
    "id": "expedition_anacondaq",
    "name": "Anacondaq",
    "level": 87,
    "hp": 33500,
    "speed": 110,
    "damage": 70,
    "exp": 71,
    "radius": 16
  },
  {
    "id": "expedition_frilldora",
    "name": "Frilldora",
    "level": 87,
    "hp": 33500,
    "speed": 80,
    "damage": 70,
    "exp": 71,
    "radius": 16
  },
  {
    "id": "expedition_hode",
    "name": "Hode",
    "level": 87,
    "hp": 33500,
    "speed": 110,
    "damage": 70,
    "exp": 71,
    "radius": 16
  },
  {
    "id": "expedition_sandman",
    "name": "Sandman",
    "level": 87,
    "hp": 33500,
    "speed": 95,
    "damage": 70,
    "exp": 71,
    "radius": 16
  },
  {
    "id": "expedition_desert_wolf_alpha",
    "name": "Desert Wolf Alpha",
    "level": 90,
    "hp": 837500,
    "speed": 110,
    "damage": 141,
    "exp": 331,
    "radius": 24,
    "scale": 1.6,
    "boss": "mini"
  },
  {
    "id": "expedition_frilldora_king",
    "name": "Frilldora King",
    "level": 90,
    "hp": 1212930,
    "speed": 80,
    "damage": 141,
    "exp": 331,
    "radius": 24,
    "scale": 1.6,
    "boss": "mini"
  },
  {
    "id": "expedition_sandman_colossus",
    "name": "Sandman Colossus",
    "level": 90,
    "hp": 1588361,
    "speed": 95,
    "damage": 141,
    "exp": 331,
    "radius": 24,
    "scale": 1.7,
    "boss": "mini"
  },
  {
    "id": "expedition_phreeoni",
    "name": "皮里恩",
    "level": 90,
    "hp": 15594820,
    "speed": 110,
    "damage": 141,
    "exp": 1715,
    "radius": 41,
    "scale": 1.4,
    "boss": "mvp"
  },
  {
    "id": "expedition_andre",
    "name": "Andre",
    "level": 89,
    "hp": 36347,
    "speed": 80,
    "damage": 73,
    "exp": 74,
    "radius": 14
  },
  {
    "id": "expedition_deniro",
    "name": "Deniro",
    "level": 89,
    "hp": 36347,
    "speed": 125,
    "damage": 73,
    "exp": 74,
    "radius": 14
  },
  {
    "id": "expedition_ant_egg",
    "name": "Ant Egg",
    "level": 89,
    "hp": 36347,
    "speed": 60,
    "damage": 73,
    "exp": 74,
    "radius": 14
  },
  {
    "id": "expedition_vitata",
    "name": "Vitata",
    "level": 89,
    "hp": 36347,
    "speed": 80,
    "damage": 73,
    "exp": 74,
    "radius": 14
  },
  {
    "id": "expedition_giearth",
    "name": "Giearth",
    "level": 89,
    "hp": 36347,
    "speed": 110,
    "damage": 73,
    "exp": 74,
    "radius": 14
  },
  {
    "id": "expedition_maya_purple",
    "name": "Maya Purple",
    "level": 92,
    "hp": 908687,
    "speed": 125,
    "damage": 147,
    "exp": 343,
    "radius": 28,
    "scale": 1.2,
    "boss": "mini"
  },
  {
    "id": "expedition_soldier_ant_captain",
    "name": "Soldier Ant Captain",
    "level": 92,
    "hp": 1316030,
    "speed": 125,
    "damage": 147,
    "exp": 343,
    "radius": 24,
    "scale": 2,
    "boss": "mini"
  },
  {
    "id": "expedition_ant_egg_nest",
    "name": "Giant Egg Nest",
    "level": 92,
    "hp": 1723372,
    "speed": 60,
    "damage": 147,
    "exp": 343,
    "radius": 24,
    "scale": 2.2,
    "boss": "mini"
  },
  {
    "id": "expedition_maya",
    "name": "蟻后",
    "level": 92,
    "hp": 16920379,
    "speed": 125,
    "damage": 147,
    "exp": 1770,
    "radius": 41,
    "scale": 1.3,
    "boss": "mvp"
  },
  {
    "id": "expedition_zerom",
    "name": "Zerom",
    "level": 91,
    "hp": 39437,
    "speed": 110,
    "damage": 76,
    "exp": 77,
    "radius": 16
  },
  {
    "id": "expedition_requiem",
    "name": "Requiem",
    "level": 91,
    "hp": 39437,
    "speed": 60,
    "damage": 76,
    "exp": 77,
    "radius": 16
  },
  {
    "id": "expedition_marduk",
    "name": "Marduk",
    "level": 91,
    "hp": 39437,
    "speed": 80,
    "damage": 76,
    "exp": 77,
    "radius": 20
  },
  {
    "id": "expedition_pasana",
    "name": "Pasana",
    "level": 91,
    "hp": 39437,
    "speed": 121,
    "damage": 76,
    "exp": 77,
    "radius": 16
  },
  {
    "id": "expedition_c5_isis",
    "name": "Isis",
    "level": 91,
    "hp": 39437,
    "speed": 110,
    "damage": 76,
    "exp": 77,
    "radius": 20
  },
  {
    "id": "expedition_c5_minorous",
    "name": "Minorous",
    "level": 91,
    "hp": 39437,
    "speed": 110,
    "damage": 76,
    "exp": 77,
    "radius": 20
  },
  {
    "id": "expedition_anubis",
    "name": "Anubis",
    "level": 94,
    "hp": 985925,
    "speed": 125,
    "damage": 153,
    "exp": 355,
    "radius": 28,
    "scale": 1.3,
    "boss": "mini"
  },
  {
    "id": "expedition_c5_ancient_mummy",
    "name": "Ancient Mummy",
    "level": 94,
    "hp": 1427892,
    "speed": 118,
    "damage": 153,
    "exp": 355,
    "radius": 24,
    "scale": 1.4,
    "boss": "mini"
  },
  {
    "id": "expedition_c5_mimic",
    "name": "Mimic",
    "level": 94,
    "hp": 1869859,
    "speed": 125,
    "damage": 153,
    "exp": 355,
    "radius": 24,
    "scale": 1.5,
    "boss": "mini"
  },
  {
    "id": "expedition_pharaoh",
    "name": "法老王",
    "level": 94,
    "hp": 13598972,
    "speed": 125,
    "damage": 153,
    "exp": 355,
    "radius": 41,
    "scale": 1.3,
    "boss": "mini"
  },
  {
    "id": "expedition_amon_ra",
    "name": "古埃及王",
    "level": 94,
    "hp": 18358612,
    "speed": 119,
    "damage": 153,
    "exp": 1825,
    "radius": 41,
    "scale": 1.3,
    "boss": "mvp"
  },
  {
    "id": "expedition_c5_matyr",
    "name": "Matyr",
    "level": 93,
    "hp": 42789,
    "speed": 125,
    "damage": 79,
    "exp": 80,
    "radius": 16
  },
  {
    "id": "expedition_c5_mummy",
    "name": "Mummy",
    "level": 93,
    "hp": 42789,
    "speed": 80,
    "damage": 79,
    "exp": 80,
    "radius": 16
  },
  {
    "id": "expedition_c5_verit",
    "name": "Verit",
    "level": 93,
    "hp": 42789,
    "speed": 95,
    "damage": 79,
    "exp": 80,
    "radius": 16
  },
  {
    "id": "expedition_arclouze",
    "name": "Arclouze",
    "level": 93,
    "hp": 42789,
    "speed": 125,
    "damage": 79,
    "exp": 80,
    "radius": 16
  },
  {
    "id": "expedition_mutant_dragonoid",
    "name": "Mutant Dragonoid",
    "level": 96,
    "hp": 1069729,
    "speed": 95,
    "damage": 159,
    "exp": 367,
    "radius": 28,
    "scale": 1.2,
    "boss": "mini"
  },
  {
    "id": "expedition_morocc_incarnation_1",
    "name": "Incarnation of Morocc (Wrath)",
    "level": 96,
    "hp": 1549263,
    "speed": 125,
    "damage": 159,
    "exp": 367,
    "radius": 28,
    "scale": 1.2,
    "boss": "mini"
  },
  {
    "id": "expedition_satan_morocc",
    "name": "魔王夢羅克",
    "level": 96,
    "hp": 9221803,
    "speed": 125,
    "damage": 159,
    "exp": 367,
    "radius": 30,
    "scale": 1.5,
    "boss": "mini"
  },
  {
    "id": "expedition_morocc_incarnation_2",
    "name": "Incarnation of Morocc (Shadow)",
    "level": 96,
    "hp": 2508330,
    "speed": 125,
    "damage": 159,
    "exp": 367,
    "radius": 24,
    "scale": 1.3,
    "boss": "mini"
  },
  {
    "id": "expedition_morocc_incarnation_3",
    "name": "Incarnation of Morocc (Undeath)",
    "level": 96,
    "hp": 2987864,
    "speed": 125,
    "damage": 159,
    "exp": 367,
    "radius": 24,
    "scale": 1.3,
    "boss": "mini"
  },
  {
    "id": "expedition_wounded_morocc",
    "name": "負傷的夢羅克",
    "level": 96,
    "hp": 14754884,
    "speed": 125,
    "damage": 159,
    "exp": 367,
    "radius": 41,
    "scale": 1.15,
    "boss": "mini"
  },
  {
    "id": "expedition_morocc_incarnation_true",
    "name": "夢羅克的化身",
    "level": 96,
    "hp": 19919094,
    "speed": 125,
    "damage": 159,
    "exp": 1880,
    "radius": 41,
    "scale": 1.5,
    "boss": "mvp"
  }
];
export const expeditionMetadata = [
  {
    "id": "c2_gef",
    "chapter": 2,
    "name": "吉芬地下城",
    "place": "第二章",
    "levels": "61–64",
    "tier": 3,
    "gsMin": 425
  },
  {
    "id": "c2_clock",
    "chapter": 2,
    "name": "時計塔",
    "place": "第二章",
    "levels": "63–66",
    "tier": 3,
    "gsMin": 460
  },
  {
    "id": "c2_abyss",
    "chapter": 2,
    "name": "深淵湖",
    "place": "第二章",
    "levels": "65–68",
    "tier": 3,
    "gsMin": 495
  },
  {
    "id": "c2_glast",
    "chapter": 2,
    "name": "格拉斯海姆",
    "place": "第二章",
    "levels": "67–70",
    "tier": 3,
    "gsMin": 530
  },
  {
    "id": "c2_nif",
    "chapter": 2,
    "name": "尼芙菲姆",
    "place": "第二章",
    "levels": "69–72",
    "tier": 3,
    "gsMin": 565
  },
  {
    "id": "c3_amatsu",
    "chapter": 3,
    "name": "天津",
    "place": "第三章",
    "levels": "71–74",
    "tier": 3,
    "gsMin": 600
  },
  {
    "id": "c3_gefenia",
    "chapter": 3,
    "name": "吉芬尼亞",
    "place": "第三章",
    "levels": "73–76",
    "tier": 3,
    "gsMin": 635
  },
  {
    "id": "c3_thor",
    "chapter": 3,
    "name": "雷神火山",
    "place": "第三章",
    "levels": "75–78",
    "tier": 3,
    "gsMin": 670
  },
  {
    "id": "c3_thanatos",
    "chapter": 3,
    "name": "達納托斯之塔",
    "place": "第三章",
    "levels": "77–80",
    "tier": 3,
    "gsMin": 705
  },
  {
    "id": "c4_juperos",
    "chapter": 4,
    "name": "朱諾遺跡",
    "place": "第四章",
    "levels": "79–82",
    "tier": 3,
    "gsMin": 740
  },
  {
    "id": "c4_kiel",
    "chapter": 4,
    "name": "齊爾的機械工廠",
    "place": "第四章",
    "levels": "81–84",
    "tier": 3,
    "gsMin": 775
  },
  {
    "id": "c4_biolab",
    "chapter": 4,
    "name": "生體工學研究所",
    "place": "第四章",
    "levels": "83–86",
    "tier": 3,
    "gsMin": 810
  },
  {
    "id": "c4_biolab3",
    "chapter": 4,
    "name": "研究所最深處",
    "place": "第四章",
    "levels": "85–88",
    "tier": 3,
    "gsMin": 845
  },
  {
    "id": "c5_sograt",
    "chapter": 5,
    "name": "索格拉特沙漠",
    "place": "第五章",
    "levels": "87–90",
    "tier": 3,
    "gsMin": 880
  },
  {
    "id": "c5_anthell",
    "chapter": 5,
    "name": "螞蟻地獄",
    "place": "第五章",
    "levels": "89–92",
    "tier": 3,
    "gsMin": 915
  },
  {
    "id": "c5_sphinx",
    "chapter": 5,
    "name": "人面獅身像",
    "place": "第五章",
    "levels": "91–94",
    "tier": 3,
    "gsMin": 950
  },
  {
    "id": "c5_rift",
    "chapter": 5,
    "name": "次元裂縫",
    "place": "第五章",
    "levels": "93–96",
    "tier": 3,
    "gsMin": 985
  }
];
