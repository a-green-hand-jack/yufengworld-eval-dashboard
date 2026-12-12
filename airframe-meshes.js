export const SIM_AIRFRAMES = {
  "quadrotor": {
    "category": "multirotor",
    "vtol_type": null,
    "mc_frame": null,
    "mass_kg": 1.22,
    "twr": 2.2,
    "max_tilt_deg": 35.0,
    "collision_radius_m": 0.36,
    "spawn_clearance_m": 0.3,
    "camera_origin": [
      0.25,
      0.0,
      -0.05
    ],
    "envelope": {},
    "payload": null,
    "rotors": [
      {
        "pos": [
          0.17678,
          0.17678,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": -1.0,
        "role": "lift",
        "radius_m": 0.12,
        "reversible": false
      },
      {
        "pos": [
          0.17678,
          -0.17678,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.12,
        "reversible": false
      },
      {
        "pos": [
          -0.17678,
          -0.17678,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": -1.0,
        "role": "lift",
        "radius_m": 0.12,
        "reversible": false
      },
      {
        "pos": [
          -0.17678,
          0.17678,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.12,
        "reversible": false
      }
    ],
    "parts": [
      {
        "shape": "box",
        "part": "hull",
        "pos": [
          0.0,
          0.0,
          0.0
        ],
        "half": [
          0.175,
          0.175,
          0.255
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          0.0884,
          0.0884,
          0.0
        ],
        "half": [
          0.125,
          0.015,
          0.015
        ],
        "yaw_deg": 45.0,
        "collide": false
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          0.0884,
          -0.0884,
          0.0
        ],
        "half": [
          0.125,
          0.015,
          0.015
        ],
        "yaw_deg": -45.0,
        "collide": false
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          -0.0884,
          -0.0884,
          0.0
        ],
        "half": [
          0.125,
          0.015,
          0.015
        ],
        "yaw_deg": -135.0,
        "collide": false
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          -0.0884,
          0.0884,
          0.0
        ],
        "half": [
          0.125,
          0.015,
          0.015
        ],
        "yaw_deg": 135.0,
        "collide": false
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.1768,
          0.1768,
          0.05
        ],
        "radius": 0.12,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 0
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.1768,
          -0.1768,
          0.05
        ],
        "radius": 0.12,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 1
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.1768,
          -0.1768,
          0.05
        ],
        "radius": 0.12,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 2
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.1768,
          0.1768,
          0.05
        ],
        "radius": 0.12,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 3
      }
    ],
    "payload_parts": []
  },
  "hexarotor": {
    "category": "multirotor",
    "vtol_type": null,
    "mc_frame": null,
    "mass_kg": 2.1,
    "twr": 2.2,
    "max_tilt_deg": 35.0,
    "collision_radius_m": 0.46,
    "spawn_clearance_m": 0.45,
    "camera_origin": [
      0.45,
      0.0,
      -0.05
    ],
    "envelope": {},
    "payload": null,
    "rotors": [
      {
        "pos": [
          0.27713,
          0.16,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": -1.0,
        "role": "lift",
        "radius_m": 0.14,
        "reversible": false
      },
      {
        "pos": [
          0.0,
          0.32,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.14,
        "reversible": false
      },
      {
        "pos": [
          -0.27713,
          0.16,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": -1.0,
        "role": "lift",
        "radius_m": 0.14,
        "reversible": false
      },
      {
        "pos": [
          -0.27713,
          -0.16,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.14,
        "reversible": false
      },
      {
        "pos": [
          -0.0,
          -0.32,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": -1.0,
        "role": "lift",
        "radius_m": 0.14,
        "reversible": false
      },
      {
        "pos": [
          0.27713,
          -0.16,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.14,
        "reversible": false
      }
    ],
    "parts": [
      {
        "shape": "box",
        "part": "hull",
        "pos": [
          0.0,
          0.0,
          0.0
        ],
        "half": [
          0.224,
          0.224,
          0.3825
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          0.1386,
          0.08,
          0.0
        ],
        "half": [
          0.16,
          0.015,
          0.015
        ],
        "yaw_deg": 30.0,
        "collide": false
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          0.0,
          0.16,
          0.0
        ],
        "half": [
          0.16,
          0.015,
          0.015
        ],
        "yaw_deg": 90.0,
        "collide": false
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          -0.1386,
          0.08,
          0.0
        ],
        "half": [
          0.16,
          0.015,
          0.015
        ],
        "yaw_deg": 150.0,
        "collide": false
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          -0.1386,
          -0.08,
          0.0
        ],
        "half": [
          0.16,
          0.015,
          0.015
        ],
        "yaw_deg": -150.0,
        "collide": false
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          -0.0,
          -0.16,
          0.0
        ],
        "half": [
          0.16,
          0.015,
          0.015
        ],
        "yaw_deg": -90.0,
        "collide": false
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          0.1386,
          -0.08,
          0.0
        ],
        "half": [
          0.16,
          0.015,
          0.015
        ],
        "yaw_deg": -30.0,
        "collide": false
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.2771,
          0.16,
          0.05
        ],
        "radius": 0.14,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 0
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.0,
          0.32,
          0.05
        ],
        "radius": 0.14,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 1
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.2771,
          0.16,
          0.05
        ],
        "radius": 0.14,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 2
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.2771,
          -0.16,
          0.05
        ],
        "radius": 0.14,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 3
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.0,
          -0.32,
          0.05
        ],
        "radius": 0.14,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 4
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.2771,
          -0.16,
          0.05
        ],
        "radius": 0.14,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 5
      }
    ],
    "payload_parts": []
  },
  "micro_quad": {
    "category": "multirotor",
    "vtol_type": null,
    "mc_frame": null,
    "mass_kg": 0.25,
    "twr": 2.4,
    "max_tilt_deg": 30.0,
    "collision_radius_m": 0.1,
    "spawn_clearance_m": 0.05,
    "camera_origin": [
      0.06,
      0.0,
      -0.01
    ],
    "envelope": {},
    "payload": null,
    "rotors": [
      {
        "pos": [
          0.04596,
          0.04596,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": -1.0,
        "role": "lift",
        "radius_m": 0.032,
        "reversible": false
      },
      {
        "pos": [
          0.04596,
          -0.04596,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.032,
        "reversible": false
      },
      {
        "pos": [
          -0.04596,
          -0.04596,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": -1.0,
        "role": "lift",
        "radius_m": 0.032,
        "reversible": false
      },
      {
        "pos": [
          -0.04596,
          0.04596,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.032,
        "reversible": false
      }
    ],
    "parts": [
      {
        "shape": "box",
        "part": "hull",
        "pos": [
          0.0,
          0.0,
          0.0
        ],
        "half": [
          0.05,
          0.05,
          0.02
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          0.023,
          0.023,
          0.0
        ],
        "half": [
          0.0325,
          0.007,
          0.007
        ],
        "yaw_deg": 45.0,
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          0.023,
          -0.023,
          0.0
        ],
        "half": [
          0.0325,
          0.007,
          0.007
        ],
        "yaw_deg": -45.0,
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          -0.023,
          -0.023,
          0.0
        ],
        "half": [
          0.0325,
          0.007,
          0.007
        ],
        "yaw_deg": -135.0,
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          -0.023,
          0.023,
          0.0
        ],
        "half": [
          0.0325,
          0.007,
          0.007
        ],
        "yaw_deg": 135.0,
        "collide": true
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.046,
          0.046,
          0.024
        ],
        "radius": 0.032,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 0
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.046,
          -0.046,
          0.024
        ],
        "radius": 0.032,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 1
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.046,
          -0.046,
          0.024
        ],
        "radius": 0.032,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 2
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.046,
          0.046,
          0.024
        ],
        "radius": 0.032,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 3
      },
      {
        "shape": "box",
        "part": "leg",
        "pos": [
          0.04,
          0.04,
          -0.035
        ],
        "half": [
          0.0075,
          0.0075,
          0.015
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "leg",
        "pos": [
          0.04,
          -0.04,
          -0.035
        ],
        "half": [
          0.0075,
          0.0075,
          0.015
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "leg",
        "pos": [
          -0.04,
          -0.04,
          -0.035
        ],
        "half": [
          0.0075,
          0.0075,
          0.015
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "leg",
        "pos": [
          -0.04,
          0.04,
          -0.035
        ],
        "half": [
          0.0075,
          0.0075,
          0.015
        ],
        "collide": true
      }
    ],
    "payload_parts": []
  },
  "racing_quad": {
    "category": "multirotor",
    "vtol_type": null,
    "mc_frame": null,
    "mass_kg": 0.65,
    "twr": 5.0,
    "max_tilt_deg": 60.0,
    "collision_radius_m": 0.16,
    "spawn_clearance_m": 0.05,
    "camera_origin": [
      0.08,
      0.0,
      -0.02
    ],
    "envelope": {},
    "payload": null,
    "rotors": [
      {
        "pos": [
          0.07778,
          0.07778,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": -1.0,
        "role": "lift",
        "radius_m": 0.0635,
        "reversible": false
      },
      {
        "pos": [
          0.07778,
          -0.07778,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.0635,
        "reversible": false
      },
      {
        "pos": [
          -0.07778,
          -0.07778,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": -1.0,
        "role": "lift",
        "radius_m": 0.0635,
        "reversible": false
      },
      {
        "pos": [
          -0.07778,
          0.07778,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.0635,
        "reversible": false
      }
    ],
    "parts": [
      {
        "shape": "box",
        "part": "hull",
        "pos": [
          0.0,
          0.0,
          0.0
        ],
        "half": [
          0.08,
          0.04,
          0.025
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          0.0389,
          0.0389,
          0.0
        ],
        "half": [
          0.055,
          0.0087,
          0.0087
        ],
        "yaw_deg": 45.0,
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          0.0389,
          -0.0389,
          0.0
        ],
        "half": [
          0.055,
          0.0087,
          0.0087
        ],
        "yaw_deg": -45.0,
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          -0.0389,
          -0.0389,
          0.0
        ],
        "half": [
          0.055,
          0.0087,
          0.0087
        ],
        "yaw_deg": -135.0,
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          -0.0389,
          0.0389,
          0.0
        ],
        "half": [
          0.055,
          0.0087,
          0.0087
        ],
        "yaw_deg": 135.0,
        "collide": true
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.0778,
          0.0778,
          0.03
        ],
        "radius": 0.0635,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 0
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.0778,
          -0.0778,
          0.03
        ],
        "radius": 0.0635,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 1
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.0778,
          -0.0778,
          0.03
        ],
        "radius": 0.0635,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 2
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.0778,
          0.0778,
          0.03
        ],
        "radius": 0.0635,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 3
      },
      {
        "shape": "box",
        "part": "leg",
        "pos": [
          0.064,
          0.064,
          -0.0375
        ],
        "half": [
          0.0075,
          0.0075,
          0.0125
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "leg",
        "pos": [
          0.064,
          -0.064,
          -0.0375
        ],
        "half": [
          0.0075,
          0.0075,
          0.0125
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "leg",
        "pos": [
          -0.064,
          -0.064,
          -0.0375
        ],
        "half": [
          0.0075,
          0.0075,
          0.0125
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "leg",
        "pos": [
          -0.064,
          0.064,
          -0.0375
        ],
        "half": [
          0.0075,
          0.0075,
          0.0125
        ],
        "collide": true
      }
    ],
    "payload_parts": []
  },
  "octorotor": {
    "category": "multirotor",
    "vtol_type": null,
    "mc_frame": null,
    "mass_kg": 9.5,
    "twr": 2.0,
    "max_tilt_deg": 25.0,
    "collision_radius_m": 0.85,
    "spawn_clearance_m": 0.45,
    "camera_origin": [
      0.3,
      0.0,
      -0.2
    ],
    "envelope": {},
    "payload": null,
    "rotors": [
      {
        "pos": [
          0.55433,
          0.22961,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": -1.0,
        "role": "lift",
        "radius_m": 0.2286,
        "reversible": false
      },
      {
        "pos": [
          0.22961,
          0.55433,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.2286,
        "reversible": false
      },
      {
        "pos": [
          -0.22961,
          0.55433,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": -1.0,
        "role": "lift",
        "radius_m": 0.2286,
        "reversible": false
      },
      {
        "pos": [
          -0.55433,
          0.22961,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.2286,
        "reversible": false
      },
      {
        "pos": [
          -0.55433,
          -0.22961,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": -1.0,
        "role": "lift",
        "radius_m": 0.2286,
        "reversible": false
      },
      {
        "pos": [
          -0.22961,
          -0.55433,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.2286,
        "reversible": false
      },
      {
        "pos": [
          0.22961,
          -0.55433,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": -1.0,
        "role": "lift",
        "radius_m": 0.2286,
        "reversible": false
      },
      {
        "pos": [
          0.55433,
          -0.22961,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.2286,
        "reversible": false
      }
    ],
    "parts": [
      {
        "shape": "box",
        "part": "hull",
        "pos": [
          0.0,
          0.0,
          0.0
        ],
        "half": [
          0.25,
          0.25,
          0.2
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          0.2772,
          0.1148,
          0.0
        ],
        "half": [
          0.3,
          0.07,
          0.07
        ],
        "yaw_deg": 22.5,
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          0.1148,
          0.2772,
          0.0
        ],
        "half": [
          0.3,
          0.07,
          0.07
        ],
        "yaw_deg": 67.5,
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          -0.1148,
          0.2772,
          0.0
        ],
        "half": [
          0.3,
          0.07,
          0.07
        ],
        "yaw_deg": 112.5,
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          -0.2772,
          0.1148,
          0.0
        ],
        "half": [
          0.3,
          0.07,
          0.07
        ],
        "yaw_deg": 157.5,
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          -0.2772,
          -0.1148,
          0.0
        ],
        "half": [
          0.3,
          0.07,
          0.07
        ],
        "yaw_deg": -157.5,
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          -0.1148,
          -0.2772,
          0.0
        ],
        "half": [
          0.3,
          0.07,
          0.07
        ],
        "yaw_deg": -112.5,
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          0.1148,
          -0.2772,
          0.0
        ],
        "half": [
          0.3,
          0.07,
          0.07
        ],
        "yaw_deg": -67.5,
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          0.2772,
          -0.1148,
          0.0
        ],
        "half": [
          0.3,
          0.07,
          0.07
        ],
        "yaw_deg": -22.5,
        "collide": true
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.5543,
          0.2296,
          0.24
        ],
        "radius": 0.2286,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 0
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.2296,
          0.5543,
          0.24
        ],
        "radius": 0.2286,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 1
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.2296,
          0.5543,
          0.24
        ],
        "radius": 0.2286,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 2
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.5543,
          0.2296,
          0.24
        ],
        "radius": 0.2286,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 3
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.5543,
          -0.2296,
          0.24
        ],
        "radius": 0.2286,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 4
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.2296,
          -0.5543,
          0.24
        ],
        "radius": 0.2286,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 5
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.2296,
          -0.5543,
          0.24
        ],
        "radius": 0.2286,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 6
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.5543,
          -0.2296,
          0.24
        ],
        "radius": 0.2286,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 7
      },
      {
        "shape": "box",
        "part": "leg",
        "pos": [
          0.2,
          0.2,
          -0.325
        ],
        "half": [
          0.0075,
          0.0075,
          0.125
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "leg",
        "pos": [
          0.2,
          -0.2,
          -0.325
        ],
        "half": [
          0.0075,
          0.0075,
          0.125
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "leg",
        "pos": [
          -0.2,
          -0.2,
          -0.325
        ],
        "half": [
          0.0075,
          0.0075,
          0.125
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "leg",
        "pos": [
          -0.2,
          0.2,
          -0.325
        ],
        "half": [
          0.0075,
          0.0075,
          0.125
        ],
        "collide": true
      }
    ],
    "payload_parts": []
  },
  "fixed_wing": {
    "category": "fixed_wing",
    "vtol_type": null,
    "mc_frame": null,
    "mass_kg": 1.5,
    "twr": 1.2,
    "max_tilt_deg": 35.0,
    "collision_radius_m": 0.75,
    "spawn_clearance_m": 0.16,
    "camera_origin": [
      0.45,
      0.0,
      -0.06
    ],
    "envelope": {
      "min_airspeed_m_s": 10.0,
      "cruise_speed_m_s": 15.0,
      "max_speed_m_s": 22.0,
      "max_bank_deg": 45.0,
      "max_pitch_deg": 25.0,
      "climb_rate_m_s": 3.0,
      "sink_rate_m_s": 2.5,
      "glide_slope_deg": 6.0,
      "rotate_speed_m_s": 9.5,
      "catapult_speed_m_s": 13.0
    },
    "payload": null,
    "rotors": [
      {
        "pos": [
          0.5,
          0.0,
          0.0
        ],
        "axis": [
          1.0,
          0.0,
          0.0
        ],
        "spin": 1.0,
        "role": "cruise",
        "radius_m": 0.114,
        "reversible": false
      }
    ],
    "parts": [
      {
        "shape": "box",
        "part": "hull",
        "pos": [
          0.05,
          0.0,
          0.0
        ],
        "half": [
          0.55,
          0.06,
          0.06
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "wing",
        "pos": [
          0.02,
          0.0,
          0.042
        ],
        "half": [
          0.11,
          0.745,
          0.015
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "tail",
        "pos": [
          -0.55,
          0.0,
          0.036
        ],
        "half": [
          0.0715,
          0.2459,
          0.01
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "fin",
        "pos": [
          -0.55,
          0.0,
          0.136
        ],
        "half": [
          0.0715,
          0.0075,
          0.1
        ],
        "collide": true
      },
      {
        "shape": "sphere",
        "part": "wheel",
        "pos": [
          0.35,
          0.0,
          -0.13
        ],
        "radius": 0.03,
        "collide": true
      },
      {
        "shape": "sphere",
        "part": "wheel",
        "pos": [
          -0.05,
          0.15,
          -0.13
        ],
        "radius": 0.03,
        "collide": true
      },
      {
        "shape": "sphere",
        "part": "wheel",
        "pos": [
          -0.05,
          -0.15,
          -0.13
        ],
        "radius": 0.03,
        "collide": true
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.5,
          0.0,
          0.0
        ],
        "radius": 0.114,
        "axis": [
          1.0,
          0.0,
          0.0
        ],
        "collide": false,
        "rotor": 0
      }
    ],
    "payload_parts": []
  },
  "standard_vtol": {
    "category": "vtol",
    "vtol_type": "standard",
    "mc_frame": null,
    "mass_kg": 5.0,
    "twr": 2.0,
    "max_tilt_deg": 25.0,
    "collision_radius_m": 1.05,
    "spawn_clearance_m": 0.25,
    "camera_origin": [
      0.6,
      0.0,
      -0.1
    ],
    "envelope": {
      "min_airspeed_m_s": 12.0,
      "cruise_speed_m_s": 18.0,
      "max_speed_m_s": 25.0,
      "max_bank_deg": 40.0,
      "max_pitch_deg": 20.0,
      "climb_rate_m_s": 3.0,
      "sink_rate_m_s": 2.5,
      "transition_airspeed_m_s": 13.0,
      "transition_timeout_s": 15.0,
      "back_transition_speed_m_s": 3.0
    },
    "payload": null,
    "rotors": [
      {
        "pos": [
          0.42,
          0.55,
          0.08
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": -1.0,
        "role": "lift",
        "radius_m": 0.19,
        "reversible": false
      },
      {
        "pos": [
          0.42,
          -0.55,
          0.08
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.19,
        "reversible": false
      },
      {
        "pos": [
          -0.42,
          -0.55,
          0.08
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": -1.0,
        "role": "lift",
        "radius_m": 0.19,
        "reversible": false
      },
      {
        "pos": [
          -0.42,
          0.55,
          0.08
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.19,
        "reversible": false
      },
      {
        "pos": [
          -0.75,
          0.0,
          0.0
        ],
        "axis": [
          1.0,
          0.0,
          0.0
        ],
        "spin": 1.0,
        "role": "cruise",
        "radius_m": 0.14,
        "reversible": false
      }
    ],
    "parts": [
      {
        "shape": "box",
        "part": "hull",
        "pos": [
          0.05,
          0.0,
          0.0
        ],
        "half": [
          0.65,
          0.09,
          0.09
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "wing",
        "pos": [
          0.02,
          0.0,
          0.063
        ],
        "half": [
          0.15,
          1.05,
          0.015
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "tail",
        "pos": [
          -0.75,
          0.0,
          0.054
        ],
        "half": [
          0.0975,
          0.3465,
          0.01
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "fin",
        "pos": [
          -0.75,
          0.0,
          0.154
        ],
        "half": [
          0.0975,
          0.0075,
          0.1
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "boom",
        "pos": [
          -0.1,
          -0.55,
          0.06
        ],
        "half": [
          0.65,
          0.02,
          0.02
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "boom",
        "pos": [
          -0.1,
          0.55,
          0.06
        ],
        "half": [
          0.65,
          0.02,
          0.02
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "skid",
        "pos": [
          0.0,
          -0.2,
          -0.235
        ],
        "half": [
          0.3,
          0.015,
          0.015
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "strut",
        "pos": [
          0.0,
          -0.2,
          -0.17
        ],
        "half": [
          0.015,
          0.015,
          0.08
        ],
        "collide": false
      },
      {
        "shape": "box",
        "part": "skid",
        "pos": [
          0.0,
          0.2,
          -0.235
        ],
        "half": [
          0.3,
          0.015,
          0.015
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "strut",
        "pos": [
          0.0,
          0.2,
          -0.17
        ],
        "half": [
          0.015,
          0.015,
          0.08
        ],
        "collide": false
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.42,
          0.55,
          0.12
        ],
        "radius": 0.19,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 0
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.42,
          -0.55,
          0.12
        ],
        "radius": 0.19,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 1
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.42,
          -0.55,
          0.12
        ],
        "radius": 0.19,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 2
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.42,
          0.55,
          0.12
        ],
        "radius": 0.19,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 3
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.75,
          0.0,
          0.0
        ],
        "radius": 0.14,
        "axis": [
          1.0,
          0.0,
          0.0
        ],
        "collide": false,
        "rotor": 4
      }
    ],
    "payload_parts": []
  },
  "tiltrotor": {
    "category": "vtol",
    "vtol_type": "tiltrotor",
    "mc_frame": null,
    "mass_kg": 5.0,
    "twr": 2.0,
    "max_tilt_deg": 25.0,
    "collision_radius_m": 1.05,
    "spawn_clearance_m": 0.25,
    "camera_origin": [
      0.6,
      0.0,
      -0.1
    ],
    "envelope": {
      "min_airspeed_m_s": 12.0,
      "cruise_speed_m_s": 18.0,
      "max_speed_m_s": 25.0,
      "max_bank_deg": 40.0,
      "max_pitch_deg": 20.0,
      "climb_rate_m_s": 3.0,
      "sink_rate_m_s": 2.5,
      "transition_airspeed_m_s": 13.0,
      "transition_timeout_s": 15.0,
      "back_transition_speed_m_s": 3.0
    },
    "payload": null,
    "rotors": [
      {
        "pos": [
          0.4,
          0.55,
          0.08
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": -1.0,
        "role": "tilt",
        "radius_m": 0.19,
        "reversible": false
      },
      {
        "pos": [
          0.4,
          -0.55,
          0.08
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": 1.0,
        "role": "tilt",
        "radius_m": 0.19,
        "reversible": false
      },
      {
        "pos": [
          -0.4,
          -0.55,
          0.08
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": -1.0,
        "role": "lift",
        "radius_m": 0.19,
        "reversible": false
      },
      {
        "pos": [
          -0.4,
          0.55,
          0.08
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.19,
        "reversible": false
      }
    ],
    "parts": [
      {
        "shape": "box",
        "part": "hull",
        "pos": [
          0.05,
          0.0,
          0.0
        ],
        "half": [
          0.65,
          0.09,
          0.09
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "wing",
        "pos": [
          0.02,
          0.0,
          0.063
        ],
        "half": [
          0.15,
          1.05,
          0.015
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "tail",
        "pos": [
          -0.75,
          0.0,
          0.054
        ],
        "half": [
          0.0975,
          0.3465,
          0.01
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "fin",
        "pos": [
          -0.75,
          0.0,
          0.154
        ],
        "half": [
          0.0975,
          0.0075,
          0.1
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "boom",
        "pos": [
          -0.1,
          -0.55,
          0.06
        ],
        "half": [
          0.65,
          0.02,
          0.02
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "boom",
        "pos": [
          -0.1,
          0.55,
          0.06
        ],
        "half": [
          0.65,
          0.02,
          0.02
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "skid",
        "pos": [
          0.0,
          -0.2,
          -0.235
        ],
        "half": [
          0.3,
          0.015,
          0.015
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "strut",
        "pos": [
          0.0,
          -0.2,
          -0.17
        ],
        "half": [
          0.015,
          0.015,
          0.08
        ],
        "collide": false
      },
      {
        "shape": "box",
        "part": "skid",
        "pos": [
          0.0,
          0.2,
          -0.235
        ],
        "half": [
          0.3,
          0.015,
          0.015
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "strut",
        "pos": [
          0.0,
          0.2,
          -0.17
        ],
        "half": [
          0.015,
          0.015,
          0.08
        ],
        "collide": false
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.4,
          0.55,
          0.12
        ],
        "radius": 0.19,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 0
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.4,
          -0.55,
          0.12
        ],
        "radius": 0.19,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 1
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.4,
          -0.55,
          0.12
        ],
        "radius": 0.19,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 2
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.4,
          0.55,
          0.12
        ],
        "radius": 0.19,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 3
      },
      {
        "shape": "box",
        "part": "nacelle",
        "pos": [
          0.4,
          0.55,
          0.08
        ],
        "half": [
          0.09,
          0.03,
          0.03
        ],
        "collide": false
      },
      {
        "shape": "box",
        "part": "nacelle",
        "pos": [
          0.4,
          -0.55,
          0.08
        ],
        "half": [
          0.09,
          0.03,
          0.03
        ],
        "collide": false
      }
    ],
    "payload_parts": []
  },
  "tailsitter": {
    "category": "vtol",
    "vtol_type": "tailsitter",
    "mc_frame": "nose_up",
    "mass_kg": 1.6,
    "twr": 2.0,
    "max_tilt_deg": 30.0,
    "collision_radius_m": 0.95,
    "spawn_clearance_m": 0.12,
    "camera_origin": [
      0.15,
      0.0,
      0.0
    ],
    "envelope": {
      "min_airspeed_m_s": 14.0,
      "cruise_speed_m_s": 18.0,
      "max_speed_m_s": 22.0,
      "max_bank_deg": 40.0,
      "max_pitch_deg": 20.0,
      "climb_rate_m_s": 3.0,
      "sink_rate_m_s": 2.5,
      "transition_airspeed_m_s": 15.0,
      "transition_timeout_s": 12.0,
      "back_transition_speed_m_s": 3.0
    },
    "payload": null,
    "rotors": [
      {
        "pos": [
          0.08,
          0.32,
          0.15
        ],
        "axis": [
          1.0,
          0.0,
          0.0
        ],
        "spin": -1.0,
        "role": "lift",
        "radius_m": 0.1143,
        "reversible": false
      },
      {
        "pos": [
          0.08,
          -0.32,
          0.15
        ],
        "axis": [
          1.0,
          0.0,
          0.0
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.1143,
        "reversible": false
      },
      {
        "pos": [
          0.08,
          -0.32,
          -0.15
        ],
        "axis": [
          1.0,
          0.0,
          0.0
        ],
        "spin": -1.0,
        "role": "lift",
        "radius_m": 0.1143,
        "reversible": false
      },
      {
        "pos": [
          0.08,
          0.32,
          -0.15
        ],
        "axis": [
          1.0,
          0.0,
          0.0
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.1143,
        "reversible": false
      }
    ],
    "parts": [
      {
        "shape": "box",
        "part": "hull",
        "pos": [
          0.02,
          0.0,
          0.0
        ],
        "half": [
          0.125,
          0.06,
          0.05
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "wing",
        "pos": [
          0.0,
          0.0,
          0.0
        ],
        "half": [
          0.1085,
          0.92,
          0.0125
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "fin",
        "pos": [
          -0.035,
          -0.6,
          0.0
        ],
        "half": [
          0.085,
          0.006,
          0.11
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "fin",
        "pos": [
          -0.035,
          0.6,
          0.0
        ],
        "half": [
          0.085,
          0.006,
          0.11
        ],
        "collide": true
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.08,
          0.32,
          0.15
        ],
        "radius": 0.1143,
        "axis": [
          1.0,
          0.0,
          0.0
        ],
        "collide": false,
        "rotor": 0
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.08,
          -0.32,
          0.15
        ],
        "radius": 0.1143,
        "axis": [
          1.0,
          0.0,
          0.0
        ],
        "collide": false,
        "rotor": 1
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.08,
          -0.32,
          -0.15
        ],
        "radius": 0.1143,
        "axis": [
          1.0,
          0.0,
          0.0
        ],
        "collide": false,
        "rotor": 2
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.08,
          0.32,
          -0.15
        ],
        "radius": 0.1143,
        "axis": [
          1.0,
          0.0,
          0.0
        ],
        "collide": false,
        "rotor": 3
      }
    ],
    "payload_parts": []
  },
  "omnicopter": {
    "category": "special",
    "vtol_type": null,
    "mc_frame": null,
    "mass_kg": 1.5,
    "twr": 1.2,
    "max_tilt_deg": 35.0,
    "collision_radius_m": 0.3,
    "spawn_clearance_m": 0.2,
    "camera_origin": [
      0.16,
      0.0,
      0.0
    ],
    "envelope": {},
    "payload": null,
    "rotors": [
      {
        "pos": [
          0.14435,
          0.14435,
          0.14435
        ],
        "axis": [
          -0.788675,
          0.211325,
          0.57735
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.076,
        "reversible": true
      },
      {
        "pos": [
          -0.14435,
          0.14435,
          0.14435
        ],
        "axis": [
          0.211325,
          0.788675,
          -0.57735
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.076,
        "reversible": true
      },
      {
        "pos": [
          0.14435,
          -0.14435,
          0.14435
        ],
        "axis": [
          -0.211325,
          -0.788675,
          -0.57735
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.076,
        "reversible": true
      },
      {
        "pos": [
          -0.14435,
          -0.14435,
          0.14435
        ],
        "axis": [
          0.788675,
          -0.211325,
          0.57735
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.076,
        "reversible": true
      },
      {
        "pos": [
          0.14435,
          0.14435,
          -0.14435
        ],
        "axis": [
          0.788675,
          -0.211325,
          0.57735
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.076,
        "reversible": true
      },
      {
        "pos": [
          -0.14435,
          0.14435,
          -0.14435
        ],
        "axis": [
          -0.211325,
          -0.788675,
          -0.57735
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.076,
        "reversible": true
      },
      {
        "pos": [
          0.14435,
          -0.14435,
          -0.14435
        ],
        "axis": [
          0.211325,
          0.788675,
          -0.57735
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.076,
        "reversible": true
      },
      {
        "pos": [
          -0.14435,
          -0.14435,
          -0.14435
        ],
        "axis": [
          -0.788675,
          0.211325,
          0.57735
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.076,
        "reversible": true
      }
    ],
    "parts": [
      {
        "shape": "box",
        "part": "hull",
        "pos": [
          0.0,
          0.0,
          0.0
        ],
        "half": [
          0.0653,
          0.0653,
          0.0653
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "frame",
        "pos": [
          0.0,
          -0.145,
          -0.145
        ],
        "half": [
          0.145,
          0.006,
          0.006
        ],
        "collide": false
      },
      {
        "shape": "box",
        "part": "frame",
        "pos": [
          0.0,
          -0.145,
          0.145
        ],
        "half": [
          0.145,
          0.006,
          0.006
        ],
        "collide": false
      },
      {
        "shape": "box",
        "part": "frame",
        "pos": [
          0.0,
          0.145,
          -0.145
        ],
        "half": [
          0.145,
          0.006,
          0.006
        ],
        "collide": false
      },
      {
        "shape": "box",
        "part": "frame",
        "pos": [
          0.0,
          0.145,
          0.145
        ],
        "half": [
          0.145,
          0.006,
          0.006
        ],
        "collide": false
      },
      {
        "shape": "box",
        "part": "frame",
        "pos": [
          -0.145,
          0.0,
          -0.145
        ],
        "half": [
          0.006,
          0.145,
          0.006
        ],
        "collide": false
      },
      {
        "shape": "box",
        "part": "frame",
        "pos": [
          -0.145,
          0.0,
          0.145
        ],
        "half": [
          0.006,
          0.145,
          0.006
        ],
        "collide": false
      },
      {
        "shape": "box",
        "part": "frame",
        "pos": [
          0.145,
          0.0,
          -0.145
        ],
        "half": [
          0.006,
          0.145,
          0.006
        ],
        "collide": false
      },
      {
        "shape": "box",
        "part": "frame",
        "pos": [
          0.145,
          0.0,
          0.145
        ],
        "half": [
          0.006,
          0.145,
          0.006
        ],
        "collide": false
      },
      {
        "shape": "box",
        "part": "frame",
        "pos": [
          -0.145,
          -0.145,
          0.0
        ],
        "half": [
          0.006,
          0.006,
          0.145
        ],
        "collide": false
      },
      {
        "shape": "box",
        "part": "frame",
        "pos": [
          -0.145,
          0.145,
          0.0
        ],
        "half": [
          0.006,
          0.006,
          0.145
        ],
        "collide": false
      },
      {
        "shape": "box",
        "part": "frame",
        "pos": [
          0.145,
          -0.145,
          0.0
        ],
        "half": [
          0.006,
          0.006,
          0.145
        ],
        "collide": false
      },
      {
        "shape": "box",
        "part": "frame",
        "pos": [
          0.145,
          0.145,
          0.0
        ],
        "half": [
          0.006,
          0.006,
          0.145
        ],
        "collide": false
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.1444,
          0.1444,
          0.1444
        ],
        "radius": 0.076,
        "axis": [
          -0.78868,
          0.21133,
          0.57735
        ],
        "collide": false,
        "rotor": 0
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.1444,
          0.1444,
          0.1444
        ],
        "radius": 0.076,
        "axis": [
          0.21133,
          0.78868,
          -0.57735
        ],
        "collide": false,
        "rotor": 1
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.1444,
          -0.1444,
          0.1444
        ],
        "radius": 0.076,
        "axis": [
          -0.21133,
          -0.78868,
          -0.57735
        ],
        "collide": false,
        "rotor": 2
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.1444,
          -0.1444,
          0.1444
        ],
        "radius": 0.076,
        "axis": [
          0.78868,
          -0.21133,
          0.57735
        ],
        "collide": false,
        "rotor": 3
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.1444,
          0.1444,
          -0.1444
        ],
        "radius": 0.076,
        "axis": [
          0.78868,
          -0.21133,
          0.57735
        ],
        "collide": false,
        "rotor": 4
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.1444,
          0.1444,
          -0.1444
        ],
        "radius": 0.076,
        "axis": [
          -0.21133,
          -0.78868,
          -0.57735
        ],
        "collide": false,
        "rotor": 5
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.1444,
          -0.1444,
          -0.1444
        ],
        "radius": 0.076,
        "axis": [
          0.21133,
          0.78868,
          -0.57735
        ],
        "collide": false,
        "rotor": 6
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.1444,
          -0.1444,
          -0.1444
        ],
        "radius": 0.076,
        "axis": [
          -0.78868,
          0.21133,
          0.57735
        ],
        "collide": false,
        "rotor": 7
      },
      {
        "shape": "sphere",
        "part": "leg",
        "pos": [
          0.145,
          0.145,
          -0.18
        ],
        "radius": 0.02,
        "collide": true
      },
      {
        "shape": "sphere",
        "part": "leg",
        "pos": [
          0.145,
          -0.145,
          -0.18
        ],
        "radius": 0.02,
        "collide": true
      },
      {
        "shape": "sphere",
        "part": "leg",
        "pos": [
          -0.145,
          -0.145,
          -0.18
        ],
        "radius": 0.02,
        "collide": true
      },
      {
        "shape": "sphere",
        "part": "leg",
        "pos": [
          -0.145,
          0.145,
          -0.18
        ],
        "radius": 0.02,
        "collide": true
      }
    ],
    "payload_parts": []
  },
  "slung_quad": {
    "category": "special",
    "vtol_type": null,
    "mc_frame": null,
    "mass_kg": 1.6,
    "twr": 2.2,
    "max_tilt_deg": 30.0,
    "collision_radius_m": 0.36,
    "spawn_clearance_m": 0.12,
    "camera_origin": [
      0.2,
      0.0,
      -0.05
    ],
    "envelope": {},
    "payload": {
      "mass_kg": 0.5,
      "radius_m": 0.08,
      "cable_m": 1.5,
      "attach": [
        0.0,
        0.0,
        -0.1
      ],
      "stiffness_n_m": 2000.0,
      "damping_n_s_m": 20.0,
      "drag_area_m2": 0.01,
      "rest": [
        -0.6,
        0.0
      ]
    },
    "rotors": [
      {
        "pos": [
          0.17678,
          0.17678,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": -1.0,
        "role": "lift",
        "radius_m": 0.12,
        "reversible": false
      },
      {
        "pos": [
          0.17678,
          -0.17678,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.12,
        "reversible": false
      },
      {
        "pos": [
          -0.17678,
          -0.17678,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": -1.0,
        "role": "lift",
        "radius_m": 0.12,
        "reversible": false
      },
      {
        "pos": [
          -0.17678,
          0.17678,
          0.0
        ],
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "spin": 1.0,
        "role": "lift",
        "radius_m": 0.12,
        "reversible": false
      }
    ],
    "parts": [
      {
        "shape": "box",
        "part": "hull",
        "pos": [
          0.0,
          0.0,
          0.0
        ],
        "half": [
          0.175,
          0.175,
          0.1
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          0.0884,
          0.0884,
          0.0
        ],
        "half": [
          0.125,
          0.035,
          0.035
        ],
        "yaw_deg": 45.0,
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          0.0884,
          -0.0884,
          0.0
        ],
        "half": [
          0.125,
          0.035,
          0.035
        ],
        "yaw_deg": -45.0,
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          -0.0884,
          -0.0884,
          0.0
        ],
        "half": [
          0.125,
          0.035,
          0.035
        ],
        "yaw_deg": -135.0,
        "collide": true
      },
      {
        "shape": "box",
        "part": "arm",
        "pos": [
          -0.0884,
          0.0884,
          0.0
        ],
        "half": [
          0.125,
          0.035,
          0.035
        ],
        "yaw_deg": 135.0,
        "collide": true
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.1768,
          0.1768,
          0.12
        ],
        "radius": 0.12,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 0
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          0.1768,
          -0.1768,
          0.12
        ],
        "radius": 0.12,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 1
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.1768,
          -0.1768,
          0.12
        ],
        "radius": 0.12,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 2
      },
      {
        "shape": "disk",
        "part": "rotor",
        "pos": [
          -0.1768,
          0.1768,
          0.12
        ],
        "radius": 0.12,
        "axis": [
          0.0,
          0.0,
          1.0
        ],
        "collide": false,
        "rotor": 3
      },
      {
        "shape": "box",
        "part": "leg",
        "pos": [
          0.14,
          0.14,
          -0.11
        ],
        "half": [
          0.0075,
          0.0075,
          0.01
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "leg",
        "pos": [
          0.14,
          -0.14,
          -0.11
        ],
        "half": [
          0.0075,
          0.0075,
          0.01
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "leg",
        "pos": [
          -0.14,
          -0.14,
          -0.11
        ],
        "half": [
          0.0075,
          0.0075,
          0.01
        ],
        "collide": true
      },
      {
        "shape": "box",
        "part": "leg",
        "pos": [
          -0.14,
          0.14,
          -0.11
        ],
        "half": [
          0.0075,
          0.0075,
          0.01
        ],
        "collide": true
      }
    ],
    "payload_parts": [
      {
        "shape": "sphere",
        "part": "payload",
        "pos": [
          0.0,
          0.0,
          0.0
        ],
        "radius": 0.08,
        "collide": true
      }
    ]
  }
};
