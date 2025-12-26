from pymongo import MongoClient
import json

# Connect to MongoDB
client = MongoClient("mongodb://localhost:27017/")  # replace if using Atlas
db = client["badminton_app"]
actions_collection = db["professional_actions"]

# Load your professional data (JSON)
pro_data = {
  "Block": {
    "ideal_ranges": {
      "elbow_angle": [70, 100],
      "knee_angle": [160, 180],
      "shoulder_angle": [80, 100]
    },
    "feedback": {
      "elbow_angle": "Keep your elbow slightly bent for better control.",
      "knee_angle": "Stay upright, knees should not bend too much.",
      "shoulder_angle": "Shoulder should align to face the shuttle."
    }
  },
  "Clear": {
    "ideal_ranges": {
      "elbow_angle": [160, 180],
      "knee_angle": [150, 170],
      "shoulder_angle": [140, 170]
    },
    "feedback": {
      "elbow_angle": "Fully extend your arm for maximum shuttle height.",
      "knee_angle": "Use leg power but avoid over-bending knees.",
      "shoulder_angle": "Rotate shoulders to generate power."
    }
  },
  "Defensive Clear": {
    "ideal_ranges": {
      "elbow_angle": [150, 170],
      "knee_angle": [140, 160],
      "shoulder_angle": [130, 160]
    },
    "feedback": {
      "elbow_angle": "Arm should be extended but slightly relaxed.",
      "knee_angle": "Stay low but not too crouched.",
      "shoulder_angle": "Shoulder rotation helps absorb smash force."
    }
  },
  "Defensive Drive": {
    "ideal_ranges": {
      "elbow_angle": [80, 110],
      "knee_angle": [150, 170],
      "shoulder_angle": [90, 110]
    },
    "feedback": {
      "elbow_angle": "Elbow should stay compact for quick reactions.",
      "knee_angle": "Slight bend in knees allows fast recovery.",
      "shoulder_angle": "Square shoulders for quick redirection."
    }
  },
  "Lift": {
    "ideal_ranges": {
      "elbow_angle": [150, 170],
      "knee_angle": [120, 150],
      "shoulder_angle": [130, 160]
    },
    "feedback": {
      "elbow_angle": "Extend fully to lift the shuttle high.",
      "knee_angle": "Bend knees slightly to push upwards.",
      "shoulder_angle": "Use shoulder rotation to lift effectively."
    }
  },
  "Long Serve": {
    "ideal_ranges": {
      "elbow_angle": [150, 180],
      "knee_angle": [160, 180],
      "shoulder_angle": [130, 160]
    },
    "feedback": {
      "elbow_angle": "Keep arm straight while serving high.",
      "knee_angle": "Avoid unnecessary knee bend.",
      "shoulder_angle": "Shoulder should swing fluidly upwards."
    }
  },
  "Push Shot": {
    "ideal_ranges": {
      "elbow_angle": [80, 110],
      "knee_angle": [150, 170],
      "shoulder_angle": [80, 100]
    },
    "feedback": {
      "elbow_angle": "Keep elbow bent to push shuttle forward.",
      "knee_angle": "Stand stable with minimal knee bend.",
      "shoulder_angle": "Align shoulder forward for accuracy."
    }
  },
  "Rear Court Flat Drive": {
    "ideal_ranges": {
      "elbow_angle": [90, 110],
      "knee_angle": [150, 170],
      "shoulder_angle": [100, 120]
    },
    "feedback": {
      "elbow_angle": "Keep elbow close to body for fast drives.",
      "knee_angle": "Knees slightly bent for recovery speed.",
      "shoulder_angle": "Rotate shoulder slightly forward."
    }
  },
  "Rush Shot": {
    "ideal_ranges": {
      "elbow_angle": [70, 100],
      "knee_angle": [140, 160],
      "shoulder_angle": [80, 100]
    },
    "feedback": {
      "elbow_angle": "Compact elbow helps in quick interception.",
      "knee_angle": "Stay low and balanced.",
      "shoulder_angle": "Shoulders should lean forward for speed."
    }
  },
  "Short Flat Shot": {
    "ideal_ranges": {
      "elbow_angle": [80, 110],
      "knee_angle": [150, 170],
      "shoulder_angle": [90, 110]
    },
    "feedback": {
      "elbow_angle": "Compact elbow for controlled short shots.",
      "knee_angle": "Slightly bent knees aid balance.",
      "shoulder_angle": "Face shuttle directly with shoulders."
    }
  },
  "Short Serve": {
    "ideal_ranges": {
      "elbow_angle": [100, 120],
      "knee_angle": [150, 170],
      "shoulder_angle": [80, 100]
    },
    "feedback": {
      "elbow_angle": "Slight elbow bend ensures shuttle control.",
      "knee_angle": "Stand tall with light knee flex.",
      "shoulder_angle": "Shoulder stays relaxed and neutral."
    }
  },
  "Smash": {
    "ideal_ranges": {
      "elbow_angle": [160, 180],
      "knee_angle": [140, 160],
      "shoulder_angle": [150, 180]
    },
    "feedback": {
      "elbow_angle": "Fully extend arm to maximize power.",
      "knee_angle": "Bend knees for explosive jump.",
      "shoulder_angle": "Rotate shoulder down for steep angle."
    }
  },
  "Tap Smash": {
    "ideal_ranges": {
      "elbow_angle": [120, 140],
      "knee_angle": [150, 170],
      "shoulder_angle": [120, 140]
    },
    "feedback": {
      "elbow_angle": "Slightly bent elbow for tapping motion.",
      "knee_angle": "Keep knees stable, avoid deep bend.",
      "shoulder_angle": "Shoulder rotation gives quick shuttle tap."
    }
  },
  "Transitional Slice": {
    "ideal_ranges": {
      "elbow_angle": [130, 150],
      "knee_angle": [150, 170],
      "shoulder_angle": [120, 150]
    },
    "feedback": {
      "elbow_angle": "Relax elbow during slicing motion.",
      "knee_angle": "Stable knees for controlled slicing.",
      "shoulder_angle": "Rotate shoulder slightly for deception."
    }
  },
  "backhand_drive": {
    "ideal_ranges": {
      "elbow_angle": [90, 110],
      "knee_angle": [150, 170],
      "shoulder_angle": [90, 110]
    },
    "feedback": {
      "elbow_angle": "Keep elbow close for backhand drive.",
      "knee_angle": "Slight knee bend for quick return.",
      "shoulder_angle": "Square shoulders for stability."
    }
  },
  "backhand_net_shot": {
    "ideal_ranges": {
      "elbow_angle": [80, 100],
      "knee_angle": [140, 160],
      "shoulder_angle": [80, 100]
    },
    "feedback": {
      "elbow_angle": "Relaxed elbow for soft net control.",
      "knee_angle": "Lower stance for net approach.",
      "shoulder_angle": "Shoulder should face the shuttle."
    }
  },
  "forehand_clear": {
    "ideal_ranges": {
      "elbow_angle": [160, 180],
      "knee_angle": [150, 170],
      "shoulder_angle": [140, 170]
    },
    "feedback": {
      "elbow_angle": "Fully extend arm for high shuttle arc.",
      "knee_angle": "Bend knees to push upwards.",
      "shoulder_angle": "Rotate shoulders for lift power."
    }
  },
  "forehand_drive": {
    "ideal_ranges": {
      "elbow_angle": [100, 120],
      "knee_angle": [150, 170],
      "shoulder_angle": [100, 120]
    },
    "feedback": {
      "elbow_angle": "Compact elbow keeps drive fast.",
      "knee_angle": "Knees stable for recovery.",
      "shoulder_angle": "Forward-facing shoulder for precision."
    }
  },
  "forehand_lift": {
    "ideal_ranges": {
      "elbow_angle": [140, 160],
      "knee_angle": [140, 160],
      "shoulder_angle": [120, 150]
    },
    "feedback": {
      "elbow_angle": "Extend elbow for height.",
      "knee_angle": "Push upward using knees.",
      "shoulder_angle": "Rotate shoulder upward smoothly."
    }
  },
  "forehand_net_shot": {
    "ideal_ranges": {
      "elbow_angle": [80, 100],
      "knee_angle": [140, 160],
      "shoulder_angle": [80, 100]
    },
    "feedback": {
      "elbow_angle": "Relax elbow to guide shuttle softly.",
      "knee_angle": "Slight bend in knees for balance.",
      "shoulder_angle": "Square shoulder to shuttle."
    }
  }
}


# Insert into MongoDB
for action_name, data in pro_data.items():
    doc = {
        "action_name": action_name,
        "ideal_ranges": data["ideal_ranges"],
        "feedback": data["feedback"]
    }
    actions_collection.update_one(
        {"action_name": action_name},  # update if exists
        {"$set": doc},
        upsert=True
    )

print("✅ Professional action data inserted into MongoDB successfully!")
