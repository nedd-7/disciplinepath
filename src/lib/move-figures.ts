/**
 * Our own drawings of the exercises, for moves without a photo.
 *
 * A drawing is a few poses of a simple figure, on a 200 by 150 field with the
 * floor at 132. Elbows and knees are worked out from where hands and feet are.
 * Angles of arms and legs: 0 is straight down, 90 is to the front, 180 is up.
 */
type Point = readonly [number, number];
/** Where it ends, the angles of its two parts, or the joint and the end. */
type Limb = Point | { a: number; b: number } | { joint: Point; end: Point };

type Pose = {
  hip: Point;
  /** How far the back leans to the front, in degrees. */
  lean?: number;
  hand: Limb;
  /** The far hand and foot do the same as the near ones unless given. */
  hand2?: Limb;
  foot: Limb;
  foot2?: Limb;
  /** Which way the foot points: 0 is to the front, 90 is down. */
  toe?: number;
  toe2?: number;
  /** Elbow the other way. */
  elbowUp?: boolean;
};

type LoadKind = "bar" | "dumbbell" | "kettlebell" | "ball" | "pad" | "plate" | "grip";
type Fixed =
  | { line: readonly [number, number, number, number]; width?: number }
  | { box: readonly [number, number, number, number] }
  | { ring: readonly [number, number, number] };

export type Move = {
  poses: Pose[];
  /** Seen from the front, or from above when the person lies down. */
  front?: boolean;
  /** Goes round, like pedalling, instead of there and back. */
  round?: boolean;
  load?: { kind: LoadKind; at: "hand" | "hands" | "foot" | "hip" | "shoulder"; off?: Point };
  /** Cables or bars from a fixed point to the hand, or to each hand. */
  cable?: Point[];
  thick?: boolean;
  around?: Fixed[];
};

const STAND: Point = [100, 80];
const FEET: Point = [100, 129];
const HANG: Limb = { a: 2, b: 6 };
const seat = (x: number, y: number): Fixed[] => [
  { box: [x, y, 38, 6] },
  { line: [x + 19, y + 6, x + 19, 133], width: 4 },
];
const flatBench: Fixed[] = [
  { box: [48, 106, 68, 6] },
  { line: [58, 112, 58, 133], width: 4 },
  { line: [106, 112, 106, 133], width: 4 },
];
const inclineBench: Fixed[] = [
  { line: [62, 92, 102, 118], width: 6 },
  { line: [102, 116, 118, 116], width: 6 },
  { line: [94, 114, 94, 133], width: 4 },
];
const post = (x: number): Fixed => ({ line: [x, 6, x, 133], width: 5 });

const deadliftStart: Pose = { hip: [82, 102], lean: 58, hand: [107, 118], foot: FEET };
const standWithBar: Pose = { hip: STAND, lean: 0, hand: [103, 81], foot: FEET };
const lunge = (y: number, back: Point): Pose => ({
  hip: [98, y],
  lean: 4,
  hand: HANG,
  foot: [121, 129],
  foot2: back,
  toe2: 60,
});
const stride = (near: Limb, far: Limb, arm: Limb, arm2: Limb, lean: number, y: number): Pose => ({
  hip: [100, y],
  lean,
  hand: arm,
  hand2: arm2,
  foot: near,
  foot2: far,
});
/** Four moments of a step, so the legs go round. */
const steps = (reach: number, lift: number, lean: number, arms: "swing" | "hang"): Pose[] => {
  const legs: Limb[] = [
    { a: reach, b: reach * 0.3 },
    { a: 0, b: -6 },
    { a: -reach * 0.7, b: -reach * 0.7 - lift * 0.5 },
    { a: reach * 0.6, b: -lift },
  ];
  const swings: Limb[] = [
    { a: -reach * 0.9, b: -reach * 0.9 + lift },
    { a: 0, b: lift },
    { a: reach * 0.7, b: reach * 0.7 + lift },
    { a: 0, b: lift },
  ];
  return [0, 1, 2, 3].map((i) =>
    stride(
      legs[i]!,
      legs[(i + 2) % 4]!,
      arms === "hang" ? HANG : swings[i]!,
      arms === "hang" ? HANG : swings[(i + 2) % 4]!,
      lean,
      i % 2 ? 80 : 83,
    ),
  );
};
const pedal = (near: Point, far: Point): Pose => ({
  hip: [86, 80],
  lean: 38,
  hand: [131, 72],
  foot: near,
  foot2: far,
});
const sideways = (hip: Point, foot: Limb, foot2: Limb): Pose => ({
  hip,
  hand: { a: 35, b: 80 },
  foot,
  foot2,
});

/** First match wins, so the exact names come before the general ones. */
const MOVES: [RegExp, Move][] = [
  [
    /bulgarian|split squat/i,
    {
      poses: [lunge(83, [64, 107]), lunge(104, [64, 107])],
      load: { kind: "dumbbell", at: "hand" },
      around: [{ box: [42, 113, 30, 6] }, { line: [57, 119, 57, 133], width: 4 }],
    },
  ],
  [
    /lunge/i,
    {
      poses: [lunge(83, [70, 124]), lunge(103, [66, 124])],
      load: { kind: "dumbbell", at: "hand" },
    },
  ],
  [
    /goblet/i,
    {
      poses: [
        { hip: STAND, lean: 0, hand: [112, 54], foot: FEET },
        { hip: [80, 108], lean: 24, hand: [106, 85], foot: FEET },
      ],
      load: { kind: "kettlebell", at: "hand" },
    },
  ],
  [
    /squat/i,
    {
      poses: [
        { hip: STAND, lean: 3, hand: [101, 52], foot: FEET },
        { hip: [79, 108], lean: 34, hand: [97, 86], foot: FEET },
      ],
      load: { kind: "bar", at: "shoulder", off: [-3, -3] },
    },
  ],
  [
    /leg press/i,
    {
      poses: [
        { hip: [70, 112], lean: -50, hand: [74, 114], foot: [94, 90], toe: -124 },
        { hip: [70, 112], lean: -50, hand: [74, 114], foot: [111, 83], toe: -124 },
      ],
      load: { kind: "plate", at: "foot", off: [3, -4] },
      around: [
        { line: [66, 122, 34, 95], width: 6 },
        { line: [66, 122, 84, 122], width: 6 },
        { line: [84, 122, 150, 78], width: 3 },
        { line: [70, 122, 70, 133], width: 4 },
        { line: [140, 85, 140, 133], width: 4 },
      ],
    },
  ],
  [
    /leg extension/i,
    {
      poses: [
        { hip: [82, 94], lean: -8, hand: [84, 98], foot: { a: 88, b: 2 } },
        { hip: [82, 94], lean: -8, hand: [84, 98], foot: { a: 88, b: 86 }, toe: -70 },
      ],
      load: { kind: "pad", at: "foot", off: [5, -5] },
      around: [...seat(68, 101), { line: [68, 104, 63, 62], width: 6 }],
    },
  ],
  [
    /nordic/i,
    {
      poses: [
        { hip: [80, 103], lean: 0, hand: [92, 74], foot: [55, 128], toe: 180 },
        { hip: [100, 113], lean: 54, hand: [142, 112], foot: [55, 128], toe: 180 },
      ],
      around: [{ box: [46, 118, 14, 6] }, { line: [53, 118, 53, 108], width: 4 }],
    },
  ],
  [
    /leg curl/i,
    {
      poses: [
        { hip: [82, 94], lean: -8, hand: [84, 98], foot: { a: 88, b: 78 }, toe: -70 },
        { hip: [82, 94], lean: -8, hand: [84, 98], foot: { a: 88, b: -22 } },
      ],
      load: { kind: "pad", at: "foot", off: [-5, 5] },
      around: [...seat(68, 101), { line: [68, 104, 63, 62], width: 6 }],
    },
  ],
  [
    /single-leg calf/i,
    {
      poses: [
        { hip: STAND, hand: HANG, foot: FEET, foot2: { a: 14, b: -60 }, toe2: 40 },
        {
          hip: [103, 71],
          hand: HANG,
          foot: [103, 120],
          toe: 62,
          foot2: { a: 14, b: -60 },
          toe2: 40,
        },
      ],
      load: { kind: "dumbbell", at: "hand" },
    },
  ],
  [
    /calf/i,
    {
      poses: [
        { hip: STAND, hand: HANG, foot: FEET },
        { hip: [103, 71], hand: HANG, foot: [103, 120], toe: 62 },
      ],
      load: { kind: "dumbbell", at: "hand" },
    },
  ],
  [
    /hip thrust|glute bridge/i,
    {
      poses: [
        { hip: [86, 124], lean: -40, hand: [90, 114], foot: [122, 129] },
        { hip: [98, 101], lean: -90, hand: [98, 92], foot: [122, 129] },
      ],
      load: { kind: "bar", at: "hip", off: [2, -9] },
      around: [{ box: [34, 106, 30, 27] }],
    },
  ],
  [
    /back extension/i,
    {
      poses: [
        { hip: [96, 86], lean: 128, hand: { a: 60, b: -100 }, foot: [58, 118] },
        { hip: [96, 86], lean: 50, hand: { a: 0, b: 150 }, foot: [58, 118] },
      ],
      around: [
        { line: [82, 112, 100, 97], width: 9 },
        { line: [92, 106, 92, 133], width: 4 },
        { line: [50, 128, 92, 128], width: 4 },
      ],
    },
  ],
  [
    /romanian|stiff/i,
    {
      poses: [standWithBar, { hip: [82, 85], lean: 68, hand: [108, 106], foot: FEET }],
      load: { kind: "bar", at: "hand" },
    },
  ],
  [/deadlift/i, { poses: [deadliftStart, standWithBar], load: { kind: "bar", at: "hand" } }],
  [
    /kettlebell swing/i,
    {
      poses: [
        { hip: [82, 89], lean: 62, hand: { a: -44, b: -44 }, foot: FEET },
        { hip: STAND, lean: -3, hand: { a: 88, b: 88 }, foot: FEET },
      ],
      load: { kind: "kettlebell", at: "hand", off: [2, 4] },
    },
  ],
  [
    /incline.*fly|dumbbell fly/i,
    {
      front: true,
      poses: [
        { hip: STAND, hand: { a: 88, b: 100 }, foot: [118, 126] },
        { hip: STAND, hand: { joint: [120, 58], end: [105, 48] }, foot: [118, 126] },
      ],
      load: { kind: "dumbbell", at: "hands" },
      around: [{ box: [86, 24, 28, 74] }],
    },
  ],
  [
    /fly/i,
    {
      front: true,
      poses: [
        { hip: STAND, hand: { a: 88, b: 100 }, foot: [112, 129] },
        { hip: STAND, hand: { joint: [120, 60], end: [104, 64] }, foot: [112, 129] },
      ],
      load: { kind: "grip", at: "hands" },
      cable: [
        [176, 22],
        [24, 22],
      ],
      around: [post(178), post(22)],
    },
  ],
  [
    /incline dumbbell press|incline.*press/i,
    {
      poses: [
        { hip: [101, 106], lean: -55, hand: [84, 78], foot: [126, 129] },
        { hip: [101, 106], lean: -55, hand: [77, 53], foot: [126, 129] },
      ],
      load: { kind: "dumbbell", at: "hand" },
      around: inclineBench,
    },
  ],
  [
    /dumbbell bench/i,
    {
      poses: [
        { hip: [104, 98], lean: -90, hand: [79, 88], foot: [124, 129] },
        { hip: [104, 98], lean: -90, hand: [72, 64], foot: [124, 129] },
      ],
      load: { kind: "dumbbell", at: "hand" },
      around: flatBench,
    },
  ],
  [
    /bench press|chest press/i,
    {
      poses: [
        { hip: [104, 98], lean: -90, hand: [79, 86], foot: [124, 129] },
        { hip: [104, 98], lean: -90, hand: [72, 64], foot: [124, 129] },
      ],
      load: { kind: "bar", at: "hand" },
      around: flatBench,
    },
  ],
  [
    /push-?\s?up/i,
    {
      poses: [
        { hip: [102, 106], lean: 71, hand: [133, 129], foot: [52, 122], toe: 85 },
        { hip: [104, 120], lean: 86, hand: [130, 129], foot: [52, 123], toe: 85 },
      ],
    },
  ],
  [
    /landmine/i,
    {
      poses: [
        { hip: [96, 80], lean: 8, hand: [115, 56], foot: [108, 129], foot2: [84, 129] },
        { hip: [98, 80], lean: 14, hand: [131, 29], foot: [108, 129], foot2: [84, 129] },
      ],
      cable: [[182, 130]],
      thick: true,
      load: { kind: "pad", at: "hand" },
    },
  ],
  [
    /pallof/i,
    {
      front: true,
      poses: [
        { hip: STAND, hand: { joint: [119, 62], end: [103, 56] }, foot: [114, 129] },
        { hip: STAND, hand: { joint: [109, 56], end: [102, 62] }, foot: [114, 129] },
      ],
      cable: [[24, 58]],
      load: { kind: "ball", at: "hand" },
      around: [post(22)],
    },
  ],
  [
    /triceps extension|skull/i,
    {
      poses: [
        { hip: STAND, hand: { a: 168, b: 300 }, foot: FEET },
        { hip: STAND, hand: { a: 172, b: 182 }, foot: FEET },
      ],
      load: { kind: "dumbbell", at: "hand" },
    },
  ],
  [
    /seated.*(shoulder|overhead)|shoulder press/i,
    {
      poses: [
        { hip: [92, 101], hand: [101, 66], foot: { a: 88, b: 2 } },
        { hip: [92, 101], hand: [93, 34], foot: { a: 88, b: 2 } },
      ],
      load: { kind: "dumbbell", at: "hand" },
      around: [...seat(76, 108), { line: [78, 110, 78, 68], width: 6 }],
    },
  ],
  [
    /overhead press|military|push press/i,
    {
      poses: [
        { hip: STAND, lean: -2, hand: [109, 47], foot: FEET },
        { hip: STAND, lean: 0, hand: [101, 13], foot: FEET },
      ],
      load: { kind: "bar", at: "hand" },
    },
  ],
  [
    /cable lateral/i,
    {
      front: true,
      poses: [
        { hip: STAND, hand: { a: -14, b: -14 }, hand2: { a: 30, b: -40 }, foot: [110, 129] },
        { hip: STAND, hand: { a: 86, b: 92 }, hand2: { a: 30, b: -40 }, foot: [110, 129] },
      ],
      cable: [[34, 124]],
      load: { kind: "grip", at: "hand" },
      around: [post(32)],
    },
  ],
  [
    /lateral raise|side raise/i,
    {
      front: true,
      poses: [
        { hip: STAND, hand: { a: 8, b: 6 }, foot: [110, 129] },
        { hip: STAND, hand: { a: 86, b: 92 }, foot: [110, 129] },
      ],
      load: { kind: "dumbbell", at: "hands" },
    },
  ],
  [
    /pushdown/i,
    {
      poses: [
        { hip: STAND, lean: 8, hand: { a: 4, b: 112 }, foot: FEET },
        { hip: STAND, lean: 8, hand: { a: 0, b: 10 }, foot: FEET },
      ],
      cable: [[126, 14]],
      load: { kind: "grip", at: "hand" },
      around: [post(142), { line: [142, 12, 124, 12], width: 5 }],
    },
  ],
  [
    /external rotation/i,
    {
      front: true,
      poses: [
        {
          hip: STAND,
          hand: { joint: [114, 64], end: [98, 62] },
          hand2: { a: 30, b: -40 },
          foot: [110, 129],
        },
        {
          hip: STAND,
          hand: { joint: [114, 64], end: [132, 62] },
          hand2: { a: 30, b: -40 },
          foot: [110, 129],
        },
      ],
      cable: [[34, 62]],
      load: { kind: "grip", at: "hand" },
      around: [post(32)],
    },
  ],
  [
    /pulldown/i,
    {
      poses: [
        { hip: [90, 101], lean: -4, hand: [100, 36], foot: { a: 88, b: 2 } },
        { hip: [90, 101], lean: -14, hand: [98, 66], foot: { a: 88, b: 2 } },
      ],
      cable: [[104, 8]],
      load: { kind: "pad", at: "hand" },
      around: [
        ...seat(74, 108),
        post(150),
        { line: [150, 8, 102, 8], width: 5 },
        { line: [112, 92, 128, 92], width: 7 },
        { line: [150, 92, 124, 92], width: 4 },
      ],
    },
  ],
  [
    /(pull|chin)-?\s?up/i,
    {
      front: true,
      poses: [
        { hip: [100, 82], hand: [130, 18], foot: { a: 2, b: -4 } },
        { hip: [100, 59], hand: [130, 18], foot: { a: 6, b: -8 } },
      ],
      around: [
        { line: [44, 18, 156, 18], width: 5 },
        { line: [44, 16, 44, 133], width: 5 },
        { line: [156, 16, 156, 133], width: 5 },
      ],
    },
  ],
  [
    /face pull/i,
    {
      poses: [
        {
          hip: STAND,
          lean: -4,
          hand: [130, 44],
          foot: [108, 129],
          foot2: [90, 129],
          elbowUp: true,
        },
        {
          hip: STAND,
          lean: -8,
          hand: [110, 36],
          foot: [108, 129],
          foot2: [90, 129],
          elbowUp: true,
        },
      ],
      cable: [[164, 40]],
      load: { kind: "grip", at: "hand" },
      around: [post(166)],
    },
  ],
  [
    /incline curl/i,
    {
      poses: [
        { hip: [101, 106], lean: -48, hand: { a: 0, b: 4 }, foot: [126, 129] },
        { hip: [101, 106], lean: -48, hand: { a: 6, b: 142 }, foot: [126, 129] },
      ],
      load: { kind: "dumbbell", at: "hand" },
      around: inclineBench,
    },
  ],
  [
    /hammer|\bcurl/i,
    {
      poses: [
        { hip: STAND, hand: { a: 0, b: 6 }, foot: FEET },
        { hip: STAND, hand: { a: 6, b: 138 }, foot: FEET },
      ],
      load: { kind: "dumbbell", at: "hand" },
    },
  ],
  [
    /rower|rowing/i,
    {
      poses: [
        { hip: [112, 106], lean: 26, hand: [154, 92], foot: [142, 112], toe: -60 },
        { hip: [92, 106], lean: -20, hand: [94, 90], foot: [142, 112], toe: -60 },
      ],
      cable: [[168, 94]],
      load: { kind: "pad", at: "hand" },
      around: [
        { line: [54, 118, 172, 118], width: 5 },
        { line: [60, 118, 60, 133], width: 4 },
        { line: [168, 118, 168, 133], width: 4 },
        { ring: [172, 102, 13] },
      ],
    },
  ],
  [
    /chest-supported/i,
    {
      poses: [
        { hip: [76, 98], lean: 56, hand: [106, 112], foot: [52, 127], toe: 40 },
        { hip: [76, 98], lean: 56, hand: [95, 95], foot: [52, 127], toe: 40 },
      ],
      load: { kind: "dumbbell", at: "hand" },
      around: [
        { line: [80, 110, 116, 86], width: 6 },
        { line: [90, 104, 90, 133], width: 4 },
      ],
    },
  ],
  [
    /\brow\b/i,
    {
      poses: [
        { hip: [84, 86], lean: 64, hand: [113, 106], foot: FEET },
        { hip: [84, 86], lean: 64, hand: [102, 90], foot: FEET },
      ],
      load: { kind: "bar", at: "hand" },
    },
  ],
  [
    /copenhagen/i,
    {
      poses: [
        {
          hip: [95, 121],
          lean: -76,
          hand: { joint: [62, 130], end: [76, 131] },
          hand2: [92, 116],
          foot: [143, 107],
          foot2: [140, 126],
        },
        {
          hip: [94, 107],
          lean: -100,
          hand: { joint: [62, 130], end: [76, 131] },
          hand2: [92, 102],
          foot: [143, 107],
          foot2: [141, 118],
        },
      ],
      around: [{ box: [130, 113, 34, 6] }, { line: [152, 119, 152, 133], width: 4 }],
    },
  ],
  [
    /plank/i,
    {
      poses: [
        {
          hip: [95, 116],
          lean: 84,
          hand: { joint: [128, 130], end: [145, 131] },
          foot: [44, 122],
          toe: 85,
        },
      ],
    },
  ],
  [
    /dead bug/i,
    {
      poses: [
        { hip: [108, 124], lean: -90, hand: { a: 180, b: 180 }, foot: { a: 178, b: 90 }, toe: -80 },
        {
          hip: [108, 124],
          lean: -90,
          hand: { a: 258, b: 262 },
          hand2: { a: 180, b: 180 },
          foot: { a: 178, b: 90 },
          foot2: { a: 98, b: 96 },
          toe: -80,
          toe2: -80,
        },
      ],
    },
  ],
  [
    /knee raise|leg raise/i,
    {
      poses: [
        { hip: [100, 76], hand: [101, 9], foot: { a: 0, b: -6 }, toe: 30 },
        { hip: [98, 77], lean: -6, hand: [101, 9], foot: { a: 108, b: 6 }, toe: 20 },
      ],
      around: [
        { line: [84, 9, 146, 9], width: 5 },
        { line: [146, 7, 146, 133], width: 5 },
      ],
    },
  ],
  [
    /chop|woodchop/i,
    {
      front: true,
      poses: [
        { hip: STAND, hand: [79, 34], hand2: [79, 34], foot: [116, 129] },
        { hip: STAND, hand: [119, 72], hand2: [119, 72], foot: [116, 129] },
      ],
      cable: [[26, 14]],
      load: { kind: "grip", at: "hand" },
      around: [post(22)],
    },
  ],
  [
    /mobility|stretch/i,
    {
      poses: [
        { hip: [94, 104], hand: HANG, foot: [124, 129], foot2: [54, 128], toe2: 180 },
        {
          hip: [104, 107],
          lean: -8,
          hand: { a: 172, b: 176 },
          foot: [124, 129],
          foot2: [58, 128],
          toe2: 180,
        },
      ],
    },
  ],
  [
    /carry/i,
    { round: true, poses: steps(24, 26, 0, "hang"), load: { kind: "kettlebell", at: "hand" } },
  ],
  [
    /sled/i,
    {
      round: true,
      poses: [
        [
          { a: 62, b: 0 },
          { a: -36, b: -44 },
        ],
        [
          { a: 14, b: -14 },
          { a: 10, b: -70 },
        ],
        [
          { a: -36, b: -44 },
          { a: 62, b: 0 },
        ],
        [
          { a: 10, b: -70 },
          { a: 14, b: -14 },
        ],
      ].map(([foot, foot2]) => ({
        hip: [84, 86] as Point,
        lean: 58,
        hand: [144, 78] as Point,
        foot: foot!,
        foot2: foot2!,
        toe: 30,
        toe2: 30,
      })),
      load: { kind: "plate", at: "hand", off: [3, 0] },
      around: [
        { line: [148, 60, 148, 128], width: 5 },
        { line: [142, 130, 188, 130], width: 6 },
        { line: [170, 128, 170, 96], width: 4 },
        { ring: [170, 112, 12] },
      ],
    },
  ],
  [
    /bike|cycl|zone 2/i,
    {
      round: true,
      poses: [
        pedal([104, 122], [104, 102]),
        pedal([94, 112], [114, 112]),
        pedal([104, 102], [104, 122]),
        pedal([114, 112], [94, 112]),
      ],
      around: [
        { ring: [148, 114, 18] },
        { line: [78, 88, 96, 88], width: 7 },
        { line: [86, 88, 100, 114], width: 4 },
        { line: [100, 114, 148, 114], width: 4 },
        { line: [136, 114, 132, 74], width: 4 },
        { line: [84, 133, 160, 133], width: 4 },
        { line: [100, 114, 100, 133], width: 4 },
        { ring: [104, 113, 8] },
      ],
    },
  ],
  [
    /walk/i,
    {
      round: true,
      poses: steps(26, 30, 6, "swing"),
      around: [
        { line: [56, 134, 146, 134], width: 5 },
        { line: [142, 134, 150, 78], width: 4 },
        { line: [150, 78, 138, 78], width: 5 },
      ],
    },
  ],
  [/sprint/i, { round: true, poses: steps(58, 84, 16, "swing") }],
  [/\brun/i, { round: true, poses: steps(40, 66, 8, "swing") }],
  [
    /clean|snatch/i,
    {
      poses: [
        { hip: [86, 90], lean: 44, hand: [109, 100], foot: FEET },
        { hip: [98, 74], lean: -4, hand: [108, 62], foot: [100, 122], toe: 55 },
        { hip: [94, 87], lean: 10, hand: [109, 58], foot: FEET },
      ],
      load: { kind: "bar", at: "hand" },
    },
  ],
  [
    /side jump|lateral bound|skater/i,
    {
      front: true,
      poses: [
        sideways([64, 86], { a: 52, b: -24 }, [62, 129]),
        sideways([100, 72], { a: 34, b: 10 }, { a: 34, b: 10 }),
        sideways([136, 86], [138, 129], { a: 52, b: -24 }),
      ],
    },
  ],
  [
    /jump|bound/i,
    {
      poses: [
        { hip: [48, 104], lean: 42, hand: { a: -52, b: -40 }, foot: [62, 129] },
        { hip: [92, 62], lean: 16, hand: { a: 120, b: 140 }, foot: { a: 74, b: -10 }, toe: 20 },
        { hip: [126, 66], lean: 28, hand: { a: 60, b: 84 }, foot: [140, 101] },
      ],
      around: [{ box: [118, 105, 50, 28] }],
    },
  ],
  [
    /slam/i,
    {
      poses: [
        { hip: [100, 79], lean: -4, hand: { a: 170, b: 178 }, foot: FEET },
        { hip: [82, 98], lean: 56, hand: [124, 108], foot: FEET },
      ],
      load: { kind: "ball", at: "hand", off: [3, 3] },
    },
  ],
  [
    /throw/i,
    {
      front: true,
      poses: [
        { hip: [98, 82], hand: [80, 66], hand2: [80, 66], foot: [118, 129], foot2: [82, 129] },
        { hip: [103, 80], hand: [122, 50], hand2: [122, 50], foot: [118, 129], foot2: [82, 129] },
      ],
      load: { kind: "ball", at: "hand" },
    },
  ],
  [
    /neck/i,
    {
      poses: [{ hip: STAND, hand: [111, 32], hand2: HANG, foot: FEET }],
    },
  ],
];

export const moveFor = (name: string): Move | undefined =>
  MOVES.find(([match]) => match.test(name))?.[1];

/* ---- From poses to points ---- */

const THIGH = 25;
const SHIN = 25;
const BACK = 33;
const UPPER_ARM = 17;
const FOREARM = 18;

const rad = (degrees: number) => (degrees * Math.PI) / 180;
const toward = ([x, y]: Point, angle: number, length: number): Point => [
  x + Math.sin(rad(angle)) * length,
  y + Math.cos(rad(angle)) * length,
];

/** The joint and the end of an arm or leg. `side` is which way it bends. */
function bend(from: Point, limb: Limb, long: number, short: number, side: number): [Point, Point] {
  if ("joint" in limb) return [limb.joint, limb.end];
  if ("a" in limb) {
    const joint = toward(from, limb.a, long);
    return [joint, toward(joint, limb.b, short)];
  }
  const [dx, dy] = [limb[0] - from[0], limb[1] - from[1]];
  const reach = Math.max(1.5, Math.hypot(dx, dy));
  const far = Math.min(reach, long + short - 0.3);
  const [ux, uy] = [dx / reach, dy / reach];
  const along = (long ** 2 - short ** 2 + far ** 2) / (2 * far);
  const out = Math.sqrt(Math.max(0, long ** 2 - along ** 2)) * side;
  return [
    [from[0] + ux * along + uy * out, from[1] + uy * along - ux * out],
    [from[0] + ux * far, from[1] + uy * far],
  ];
}

const mirror = (limb: Limb, x: number): Limb => {
  if ("joint" in limb)
    return {
      joint: [2 * x - limb.joint[0], limb.joint[1]],
      end: [2 * x - limb.end[0], limb.end[1]],
    };
  if ("a" in limb) return { a: -limb.a, b: -limb.b };
  return [2 * x - limb[0], limb[1]];
};

export type Body = {
  head: Point;
  back: [Point, Point];
  arm: [Point, Point, Point];
  arm2: [Point, Point, Point];
  leg: [Point, Point, Point, Point];
  leg2: [Point, Point, Point, Point];
};

function bodyOf(pose: Pose, front: boolean): Body {
  const { hip, lean = 0 } = pose;
  const neck = toward(hip, 180 - lean, BACK);
  const wide = front ? 11 : 0;
  const hips = front ? 6 : 0;
  const elbow = front ? -1 : pose.elbowUp ? 1 : -1;
  const shoulder: Point = [neck[0] + wide, neck[1]];
  const shoulder2: Point = [neck[0] - wide, neck[1]];
  const side: Point = [hip[0] + hips, hip[1]];
  const side2: Point = [hip[0] - hips, hip[1]];
  // From the front the angles of the far side are given as if it were the near one.
  const other = (limb: Limb | undefined, near: Limb): Limb =>
    front ? (limb ? ("a" in limb ? mirror(limb, 0) : limb) : mirror(near, hip[0])) : (limb ?? near);

  const [elbow1, hand] = bend(shoulder, pose.hand, UPPER_ARM, FOREARM, elbow);
  const [elbow2, hand2] = bend(
    shoulder2,
    other(pose.hand2, pose.hand),
    UPPER_ARM,
    FOREARM,
    front ? 1 : elbow,
  );
  const [knee, ankle] = bend(side, pose.foot, THIGH, SHIN, 1);
  const [knee2, ankle2] = bend(side2, other(pose.foot2, pose.foot), THIGH, SHIN, front ? -1 : 1);
  const toeOf = (from: Point, angle: number, way: number): Point =>
    front
      ? [from[0] + 4 * way, from[1] + 2.5]
      : [from[0] + Math.cos(rad(angle)) * 10, from[1] + Math.sin(rad(angle)) * 10 + 1];
  return {
    head: toward(neck, 180 - lean, 14.5),
    back: [hip, neck],
    arm: [shoulder, elbow1, hand],
    arm2: [shoulder2, elbow2, hand2],
    leg: [side, knee, ankle, toeOf(ankle, pose.toe ?? 0, 1)],
    leg2: [side2, knee2, ankle2, toeOf(ankle2, pose.toe2 ?? pose.toe ?? 0, -1)],
  };
}

const mix = (from: number, to: number, t: number) => from + (to - from) * t;
const mixPoint = (from: Point, to: Point, t: number): Point => [
  mix(from[0], to[0], t),
  mix(from[1], to[1], t),
];

/** Halfway between two limbs. Angles turn, so a leg swings in a curve. */
function mixLimb(from: Limb, to: Limb, t: number): Limb {
  if ("a" in from && "a" in to) return { a: mix(from.a, to.a, t), b: mix(from.b, to.b, t) };
  if ("joint" in from && "joint" in to)
    return { joint: mixPoint(from.joint, to.joint, t), end: mixPoint(from.end, to.end, t) };
  return mixPoint(from as Point, to as Point, t);
}

const sameKind = (from: Limb, to: Limb) =>
  "a" in from === "a" in to && "joint" in from === "joint" in to;

const PER_STEP = 8;

/** Every moment of the move, one after the other. It ends where it began. */
export function bodiesOf(move: Move): Body[] {
  const front = Boolean(move.front);
  const { poses } = move;
  if (poses.length === 1) return [bodyOf(poses[0]!, front)];
  const pairs = poses.slice(1).map((pose, i) => [poses[i]!, pose] as const);
  if (move.round) pairs.push([poses.at(-1)!, poses[0]!]);

  const bodies = pairs.flatMap(([from, to]) =>
    Array.from({ length: PER_STEP }, (_, i): Body => {
      const part = i / PER_STEP;
      const t = move.round ? part : (1 - Math.cos(part * Math.PI)) / 2;
      const [start, end] = [bodyOf(from, front), bodyOf(to, front)];
      // A foot can go from the floor (a place) to the air (angles): then only the points move.
      const limb = (key: "hand" | "foot", far: boolean): Limb => {
        const place = (key === "hand" ? "arm" : "leg") + (far ? "2" : "");
        const [a, b] = far
          ? [from[`${key}2`] ?? from[key], to[`${key}2`] ?? to[key]]
          : [from[key], to[key]];
        if (sameKind(a, b)) return mixLimb(a, b, t);
        const points = (body: Body) => body[place as "arm"];
        return {
          joint: mixPoint(points(start)[1], points(end)[1], t),
          end: mixPoint(points(start)[2], points(end)[2], t),
        };
      };
      const both = (key: "hand" | "foot") => from[`${key}2`] || to[`${key}2`];
      return bodyOf(
        {
          hip: mixPoint(from.hip, to.hip, t),
          lean: mix(from.lean ?? 0, to.lean ?? 0, t),
          hand: limb("hand", false),
          ...(both("hand") && { hand2: limb("hand", true) }),
          foot: limb("foot", false),
          ...(both("foot") && { foot2: limb("foot", true) }),
          toe: mix(from.toe ?? 0, to.toe ?? 0, t),
          toe2: mix(from.toe2 ?? from.toe ?? 0, to.toe2 ?? to.toe ?? 0, t),
          elbowUp: Boolean(from.elbowUp),
        },
        front,
      );
    }),
  );
  if (move.round) return [...bodies, bodies[0]!];
  const last = bodyOf(poses.at(-1)!, front);
  return [...bodies, last, ...[...bodies].reverse()];
}

/** The two moments a still picture shows. */
export function stillsOf(move: Move): Body[] {
  const front = Boolean(move.front);
  const shown = move.round ? [move.poses[0]!] : [move.poses[0]!, move.poses.at(-1)!];
  return [...new Set(shown)].map((pose) => bodyOf(pose, front));
}
