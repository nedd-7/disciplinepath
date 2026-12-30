/**
 * Our own drawings, for the few moves that have no picture in exercise-pictures.ts.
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
const post = (x: number): Fixed => ({ line: [x, 6, x, 133], width: 5 });
const sideways = (hip: Point, foot: Limb, foot2: Limb): Pose => ({
  hip,
  hand: { a: 35, b: 80 },
  foot,
  foot2,
});

const MOVES: [RegExp, Move][] = [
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
