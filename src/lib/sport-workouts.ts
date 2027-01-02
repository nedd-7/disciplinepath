/**
 * A training week for each sport. Every sport has four workouts of its own. The one marked
 * `extra` is left out when someone trains three days a week.
 */
import type { Exercise } from "./dp-workouts";

export type SplitDay = {
  day: string;
  title: string;
  focus: string;
  exercises: Exercise[];
  extra?: boolean;
};

type Level = {
  beginner: boolean;
  /** 0 to 3: the week in the 4-week block. The last one is easy. */
  week: number;
};

const ex = (name: string, sets: number, reps: string, rest: number, note?: string): Exercise => ({
  name,
  sets,
  reps,
  rest,
  ...(note && { note }),
});
const day = (title: string, focus: string, exercises: Exercise[], extra = false): SplitDay => ({
  day: "",
  title,
  focus,
  exercises,
  extra,
});

/** Long days get a little longer for three weeks, then shorter. */
const minutes = (weeks: readonly [number, number, number, number], { week }: Level) =>
  `${weeks[week] ?? weeks[0]} min easy`;

const stretches = ex("Hip flexor + thoracic mobility flow", 1, "5 min", 0);

const tennis = (): SplitDay[] => [
  day("Court legs", "Push off, stop and get low for the ball", [
    ex("Back squat", 4, "6", 120),
    ex("Side lunge", 3, "8 / side", 75),
    ex("Single-leg Romanian deadlift", 3, "8 / side", 75),
    ex("Single-leg calf raise", 3, "12 / side", 45),
    ex("Pallof press", 3, "10 / side", 45),
  ]),
  day(
    "Upper body and shoulder care",
    "Strong shoulders, elbows and grip",
    [
      ex("Dumbbell bench press", 3, "8", 90),
      ex("Dumbbell row", 3, "10 / side", 75),
      ex("Face pull", 3, "15", 60),
      ex("Shoulder external rotation", 3, "12 / side", 45),
      ex("Wrist curl", 3, "15", 45, "Helps your grip and your elbows."),
    ],
    true,
  ),
  day("Footwork and speed", "Reach more balls", [
    ex("Jump rope", 4, "45 s", 45),
    ex("Side shuffle", 6, "20 s", 40),
    ex("Sprint to the net", 8, "1", 45),
    ex("Skater jump", 3, "6 / side", 60),
    ex("Single-leg balance", 2, "30 s / side", 30),
  ]),
  day("Serve and swing power", "Hit harder with your whole body", [
    ex("Med-ball slam", 4, "6", 60),
    ex("Med-ball side throw", 4, "6 / side", 60),
    ex("Cable rotational chop", 3, "10 / side", 60),
    ex("Shoulder external rotation", 3, "12 / side", 45),
    ex("Court line runs", 5, "30 s", 60),
  ]),
];

const football = (): SplitDay[] => [
  day("Leg strength", "Drive and hold your ground", [
    ex("Trap-bar deadlift", 4, "5", 150),
    ex("Back squat", 4, "5", 150),
    ex("Nordic hamstring curl", 3, "5", 90, "Helps prevent pulled hamstrings."),
    ex("Sled push", 4, "20 m", 90),
    ex("Pallof press", 3, "10 / side", 45),
  ]),
  day("Upper body strength", "Block, push off and protect your neck", [
    ex("Bench press", 4, "5", 150),
    ex("Weighted pull-up", 4, "5", 120),
    ex("Overhead press", 3, "6", 90),
    ex("Neck harness / isometrics", 3, "20 s each way", 45),
    ex("Farmer carry", 3, "40 m", 60),
  ]),
  day("Explosive speed on the field", "Win the first steps", [
    ex("Hang power clean", 5, "3", 120),
    ex("Box jump", 4, "4", 90),
    ex("Sprint starts, 10 yards", 6, "1", 60),
    ex("Full sprints, 40 yards", 4, "1", 150),
    stretches,
  ]),
  day(
    "Quick feet and game fitness",
    "Change direction and last all four quarters",
    [
      ex("Side-to-side shuttle run", 6, "1", 75),
      ex("Side shuffle", 5, "15 s", 45),
      ex("Bear crawl", 3, "20 m", 60),
      ex("Med-ball slam", 4, "8", 60),
      ex("Copenhagen plank", 3, "20 s / side", 45),
    ],
    true,
  ),
];

const basketball = (): SplitDay[] => [
  day("Leg strength to jump higher", "Strong legs and safe knees", [
    ex("Trap-bar deadlift", 4, "5", 150),
    ex("Bulgarian split squat", 3, "8 / leg", 90),
    ex("Nordic hamstring curl", 3, "5", 90, "Helps prevent pulled hamstrings."),
    ex("Standing calf raise", 3, "15", 45),
    ex("Side plank", 3, "30 s / side", 30),
  ]),
  day(
    "Upper body and core",
    "Finish through contact",
    [
      ex("Dumbbell bench press", 3, "8", 90),
      ex("Pull-up", 3, "6-8", 90),
      ex("Overhead press", 3, "8", 90),
      ex("Face pull", 3, "15", 60),
      ex("Plank", 3, "40 s", 30),
    ],
    true,
  ),
  day("Jumps and quick feet", "Jump high, land safe, stay in front", [
    ex("Box jump", 4, "4", 90),
    ex("Skater jump", 3, "5 / side", 60),
    ex("Defensive slide", 6, "15 s", 45),
    ex("Acceleration sprints 20 m", 6, "1", 60),
    ex("Single-leg balance", 2, "30 s / side", 30),
  ]),
  day("Court fitness", "Run as hard in the last quarter as in the first", [
    ex("Jump rope", 4, "60 s", 45),
    ex("Court line runs", 6, "30 s", 75),
    ex("Med-ball slam", 3, "8", 60),
    ex("Copenhagen plank", 3, "20 s / side", 45),
    stretches,
  ]),
];

const soccer = (): SplitDay[] => [
  day("Leg strength for kicking and sprinting", "Strong hips, groin and hamstrings", [
    ex("Back squat", 4, "6", 120),
    ex("Single-leg Romanian deadlift", 3, "8 / side", 75),
    ex("Nordic hamstring curl", 3, "5", 90, "Helps prevent pulled hamstrings."),
    ex("Copenhagen plank", 3, "20 s / side", 45, "Helps prevent groin pain."),
    ex("Single-leg calf raise", 3, "12 / side", 45),
  ]),
  day(
    "Upper body and core",
    "Hold off other players",
    [
      ex("Push-up", 3, "10-15", 60),
      ex("Chest-supported row", 3, "10", 75),
      ex("Overhead press", 3, "8", 90),
      ex("Side plank", 3, "30 s / side", 30),
      ex("Dead bug", 3, "10 / side", 30),
    ],
    true,
  ),
  day("Sprints and turns on the field", "Beat people to the ball", [
    ex("Single-leg balance", 2, "30 s / side", 30),
    ex("Acceleration sprints 20 m", 6, "1", 75),
    ex("Zigzag cone run", 6, "1", 60),
    ex("Lateral bound + stick", 3, "5 / side", 60),
    ex("Jump squat", 3, "6", 75),
  ]),
  day("Match fitness with the ball", "Keep running for the whole match", [
    ex("Easy warm-up jog", 1, "8 min easy", 0),
    ex("Dribble through cones", 5, "30 s", 45),
    ex("Running intervals", 4, "3 min hard / 2 min easy", 0),
    stretches,
  ]),
];

const swimming = ({ beginner }: Level): SplitDay[] => [
  day("Pool: better technique", "Glide further with every stroke", [
    ex(
      "Easy swim",
      1,
      beginner ? "5 min easy" : "10 min easy",
      30,
      "Swim only where there is a lifeguard.",
    ),
    ex("Kick with a board", 4, beginner ? "1 length" : "2 lengths", 30),
    ex("Catch-up drill", 4, beginner ? "1 length" : "2 lengths", 30),
    ex("Swim with a pull buoy", 4, beginner ? "1 length" : "2 lengths", 30),
    ex("Steady swim", 4, beginner ? "2 lengths" : "4 lengths", 30),
  ]),
  day("Pulling strength and shoulder care", "A stronger pull and healthy shoulders", [
    ex("Lat pulldown", 4, "8", 90),
    ex("Straight-arm pulldown", 3, "12", 60),
    ex("Dumbbell bench press", 3, "10", 75),
    ex("Shoulder external rotation", 3, "12 / side", 45),
    ex("Hollow body hold", 3, "20 s", 30, "The long, flat shape you need in the water."),
  ]),
  day("Pool: speed and endurance", "Swim faster, and for longer", [
    ex(
      "Easy swim",
      1,
      beginner ? "5 min easy" : "10 min easy",
      30,
      "Swim only where there is a lifeguard.",
    ),
    ex("Fast swim", 6, "1 length", 45),
    ex("Steady swim", beginner ? 3 : 5, beginner ? "2 lengths" : "4 lengths", 20),
    ex("Easy backstroke", 1, "4 lengths", 0),
  ]),
  day(
    "Legs and core for starts and turns",
    "Push off the wall and kick harder",
    [
      ex("Jump squat", 4, "5", 75),
      ex("Back squat", 3, "6", 120),
      ex("Romanian deadlift", 3, "8", 90),
      ex("Flutter kicks", 3, "30 s", 30),
      ex("Superman", 3, "12", 30),
    ],
    true,
  ),
];

const running = (level: Level): SplitDay[] => [
  day("Leg strength for runners", "Run with less pain and more power", [
    ex("Bulgarian split squat", 3, "8 / leg", 75),
    ex("Romanian deadlift", 3, "8", 90),
    ex("Hip thrust", 3, "10", 75),
    ex("Single-leg calf raise", 3, "12 / side", 45),
    ex("Side plank", 3, "30 s / side", 30),
  ]),
  day(
    "Easy run",
    "Build your base without getting tired",
    [
      level.beginner
        ? ex("Run and walk", 1, "20 min easy", 0)
        : ex("Easy run", 1, "30 min easy", 0),
      ex("Single-leg balance", 2, "30 s / side", 30),
      stretches,
    ],
    true,
  ),
  day("Fast run", "Get faster", [
    ex("Easy warm-up jog", 1, level.beginner ? "5 min easy" : "10 min easy", 0),
    ex(
      "Running intervals",
      level.beginner ? 3 : 6,
      level.beginner ? "1 min hard / 2 min easy" : "2 min hard / 2 min easy",
      0,
    ),
    ex("Cool-down walk", 1, "5 min easy", 0),
  ]),
  day("Long run", "Go further", [
    level.beginner
      ? ex("Run and walk", 1, minutes([24, 27, 30, 20], level), 0)
      : ex("Long run", 1, minutes([40, 45, 50, 30], level), 0),
    stretches,
  ]),
];

const boxing = ({ beginner }: Level): SplitDay[] => {
  const round = beginner ? "1 min" : "2 min";
  return [
    day("Boxing basics", "Stance, footwork and straight punches", [
      ex("Jump rope", 3, beginner ? "30 s" : "60 s", 45),
      ex("Boxing footwork", 3, round, 60),
      ex("Shadow boxing: jab and cross", 4, round, 60),
      ex("Heavy bag: jab and cross", 4, round, 60, "Wear wraps and gloves."),
      ex("Plank", 3, "30 s", 30),
    ]),
    day("Strength for punching", "Power from your legs to your fists", [
      ex("Trap-bar deadlift", 4, "5", 120),
      ex("Push-up", 3, "10-15", 60),
      ex("Dumbbell row", 3, "10 / side", 75),
      ex("Landmine press", 3, "8 / side", 75),
      ex("Neck harness / isometrics", 3, "15 s each way", 45),
    ]),
    day("Bag work: combinations", "Put punches together and last all the rounds", [
      ex("Jump rope", 3, beginner ? "30 s" : "60 s", 45),
      ex("Shadow boxing: all punches", 3, round, 60),
      ex("Heavy bag: combinations", beginner ? 3 : 6, round, 60, "Wear wraps and gloves."),
      ex("Mountain climbers", 3, "30 s", 45),
      stretches,
    ]),
    day(
      "Punching speed and core",
      "Fast hands and a strong middle",
      [
        ex("Med-ball side throw", 4, "5 / side", 60),
        ex("Med-ball slam", 4, "6", 60),
        ex("Shadow boxing: fast hands", 6, "15 s", 45),
        ex("Russian twist", 3, "10 / side", 45),
        ex("Dead bug", 3, "10 / side", 30),
      ],
      true,
    ),
  ];
};

const cycling = (level: Level): SplitDay[] => [
  day("Leg strength for the bike", "Push harder on every turn", [
    ex("Back squat", 4, "6", 120),
    ex("Romanian deadlift", 3, "8", 90),
    ex("Step-up", 3, "10 / leg", 75),
    ex("Single-leg calf raise", 3, "12 / side", 45),
    ex("Plank", 3, "40 s", 30),
  ]),
  day(
    "Easy ride and back care",
    "Recover and look after your back",
    [
      ex("Easy ride", 1, level.beginner ? "25 min easy" : "40 min easy", 0),
      ex("Dumbbell row", 3, "10 / side", 60),
      ex("Superman", 3, "12", 30),
      stretches,
    ],
    true,
  ),
  day("Hill ride", "Climb stronger", [
    ex("Easy warm-up ride", 1, "10 min easy", 0),
    ex(
      "Hill ride intervals",
      level.beginner ? 3 : 5,
      level.beginner ? "2 min hard / 2 min easy" : "3 min hard / 3 min easy",
      0,
      "On a hill, or with the bike set heavier.",
    ),
    ex("Cool-down ride", 1, "5 min easy", 0),
  ]),
  day("Long ride", "Ride further", [
    ex(
      "Long ride",
      1,
      minutes(level.beginner ? [35, 40, 45, 30] : [60, 70, 80, 45], level),
      0,
      "Outside, wear a helmet.",
    ),
    stretches,
  ]),
];

const volleyball = (): SplitDay[] => [
  day("Leg strength to jump higher", "Strong legs and safe knees", [
    ex("Back squat", 4, "6", 120),
    ex("Romanian deadlift", 3, "8", 90),
    ex("Bulgarian split squat", 3, "8 / leg", 75),
    ex("Standing calf raise", 3, "15", 45),
    ex("Side plank", 3, "30 s / side", 30),
  ]),
  day(
    "Upper body and shoulder care",
    "Healthy shoulders for hitting and serving",
    [
      ex("Dumbbell bench press", 3, "8", 90),
      ex("Lat pulldown", 3, "10", 75),
      ex("Face pull", 3, "15", 60),
      ex("Shoulder external rotation", 3, "12 / side", 45),
      ex("Dead bug", 3, "10 / side", 30),
    ],
    true,
  ),
  day("Jumps for blocks and spikes", "Jump high and land softly", [
    ex("Box jump", 4, "4", 90),
    ex("Jump squat", 3, "5", 75),
    ex("Skater jump", 3, "5 / side", 60),
    ex("Single-leg balance", 2, "30 s / side", 30),
    stretches,
  ]),
  day("Hitting power and court speed", "Hit harder and get to every ball", [
    ex("Med-ball slam", 4, "6", 60),
    ex("Cable rotational chop", 3, "10 / side", 60),
    ex("Side shuffle", 6, "15 s", 45),
    ex("Court line runs", 5, "20 s", 60),
    ex("Shoulder external rotation", 3, "12 / side", 45),
  ]),
];

const WEEKS: Record<string, (level: Level) => SplitDay[]> = {
  tennis,
  football,
  basketball,
  soccer,
  swimming,
  running,
  boxing,
  cycling,
  volleyball,
};

/** Hard to do well without practice, so people start with these. */
const EASIER: Record<string, Exercise> = {
  "Hang power clean": ex("Kettlebell swing", 3, "12", 75),
  "Weighted pull-up": ex("Lat pulldown", 3, "10", 75),
  "Pull-up": ex("Lat pulldown", 3, "10", 75),
  "Trap-bar deadlift": ex("Trap-bar deadlift", 3, "8", 120),
  "Back squat": ex("Goblet squat", 3, "10", 90),
  "Bulgarian split squat": ex("Split squat", 3, "8 / leg", 75),
};

/** The week for one of our sports, or null for a sport we have no week for. */
export function sportWeek(sport: string, level: Level): SplitDay[] | null {
  const week = WEEKS[sport.trim().toLowerCase()]?.(level);
  if (!week) return null;
  if (!level.beginner) return week;
  return week.map((d) => ({ ...d, exercises: d.exercises.map((e) => EASIER[e.name] ?? e) }));
}
