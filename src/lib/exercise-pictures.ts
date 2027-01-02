/**
 * Pictures of how to do each exercise: the start and the finish, by the same illustrator.
 *
 * They come from RepDB (repdb.co), free to use inside an app with a visible link, which is in the
 * footer. We changed only the colors. Their license does not allow
 * handing the pictures on as a collection, or using them with image generators.
 */
import { moveFor } from "./move-figures";

const FILES = import.meta.glob<string>("../assets/moves/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

/** First match wins, so the exact names come before the general ones. */
const PICTURES: [RegExp, string][] = [
  // Drawn by us, in move-figures.ts.
  [/swim|catch-up|backstroke|kick with a board|boxing|heavy bag|shuffle|defensive slide/i, ""],
  [/jump rope/i, "jump-rope"],
  [/bear crawl/i, "bear-crawl"],
  [/single-leg balance/i, "supported-single-leg-stand"],
  [/side lunge/i, "side-lunge"],
  [/single-leg romanian/i, "single-leg-romanian-deadlift"],
  [/straight-arm/i, "straight-arm-pulldown"],
  [/hollow/i, "hollow-body-hold"],
  [/flutter/i, "flutter-kicks"],
  [/superman/i, "superman"],
  [/glute bridge/i, "glute-bridge"],
  [/russian twist/i, "russian-twist"],
  [/wrist curl/i, "wrist-curl"],
  [/warm-up ride|easy ride|long ride|hill ride|cool-down ride/i, "cycling"],
  [/\b(run|runs|jog|cones)\b/i, "running"],
  [/goblet/i, "goblet-squat"],
  [/bulgarian/i, "bulgarian-split-squat"],
  [/split squat/i, "split-squat"],
  [/walking lunge/i, "walking-lunge"],
  [/reverse lunge/i, "reverse-lunge"],
  [/lunge/i, "lunge"],
  [/front squat/i, "front-squat"],
  [/box squat/i, "barbell-box-squat"],
  [/(bodyweight|air) squat/i, "bodyweight-squat"],
  [/jump squat/i, "jump-squat"],
  [/band squat/i, "banded-squat"],
  [/thruster/i, "thruster"],
  [/squat/i, "squat"],
  [/leg press/i, "leg-press"],
  [/leg extension/i, "leg-extension"],
  [/nordic/i, "nordic-hamstring-curl"],
  [/leg curl/i, "seated-leg-curl"],
  [/single-leg calf/i, "single-leg-calf-raise"],
  [/calf/i, "standing-calf-raise"],
  [/band hip thrust/i, "banded-hip-thrust"],
  [/hip thrust/i, "hip-thrust"],
  [/back extension/i, "back-extension"],
  [/dumbbell romanian/i, "dumbbell-romanian-deadlift"],
  [/romanian/i, "romanian-deadlift"],
  [/trap-bar|hex-bar/i, "hex-bar-deadlift"],
  [/deficit/i, "deficit-deadlift"],
  [/deadlift/i, "deadlift"],
  [/kettlebell swing/i, "kettlebell-swing"],
  [/incline dumbbell fly/i, "incline-dumbbell-fly"],
  [/dumbbell fly/i, "db-fly"],
  [/fly/i, "cable-fly"],
  [/incline dumbbell press/i, "incline-db-press"],
  [/dumbbell bench/i, "db-bench-press"],
  [/bench press/i, "bench-press"],
  [/diamond push-?up/i, "diamond-push-ups"],
  [/pike push-?up/i, "pike-push-ups"],
  [/push-?up/i, "push-up"],
  [/landmine/i, "landmine-press"],
  [/pallof/i, "cable-pallof-press"],
  [/overhead triceps|triceps extension/i, "overhead-tricep-extension"],
  [/dumbbell shoulder press/i, "seated-db-press"],
  [/overhead press|shoulder press/i, "ohp"],
  [/cable lateral/i, "cable-lateral-raise"],
  [/lateral raise/i, "lateral-raise"],
  [/pushdown/i, "tricep-pushdown"],
  [/external rotation/i, "cable-external-rotation"],
  [/pulldown/i, "lat-pulldown"],
  [/weighted pull-?up/i, "weighted-pull-up"],
  [/pull-?up/i, "pull-up"],
  [/face pull/i, "face-pull"],
  [/incline curl/i, "incline-db-curl"],
  [/hammer curl/i, "hammer-curl"],
  [/dumbbell curl/i, "bicep-curl"],
  [/rower|rowing/i, "rowing-machine"],
  [/chest-supported/i, "chest-supported-db-row"],
  [/inverted row/i, "inverted-row"],
  [/dumbbell row/i, "single-arm-db-row"],
  [/\brow\b/i, "barbell-row"],
  [/copenhagen/i, "copenhagen-plank"],
  [/side plank/i, "side-plank"],
  [/plank/i, "plank"],
  [/dead bug/i, "dead-bug"],
  [/knee raise/i, "hanging-knee-raise"],
  [/mobility|stretch/i, "worlds-greatest-stretch"],
  [/suitcase/i, "suitcase-carry"],
  [/carry/i, "dumbbell-farmers-walk"],
  [/sled/i, "sled-push"],
  [/slam/i, "medicine-ball-slam"],
  [/throw/i, "medicine-ball-side-throw"],
  [/box jump|depth jump/i, "box-jump"],
  [/bike sprints|assault/i, "air-bike"],
  [/bike|zone 2/i, "stationary-bike"],
  [/incline walk/i, "incline-treadmill-walk"],
  [/walk/i, "walking"],
  [/sprint|\brun/i, "running"],
  [/clean/i, "hang-power-clean"],
  [/neck/i, "isometric-neck-side"],
  [/burpee/i, "burpees"],
  [/mountain climber/i, "mountain-climbers"],
  [/dips?\b/i, "dips"],
  [/step-?up/i, "step-ups"],
];

const file = (name: string) => FILES[`../assets/moves/${name}.webp`];

/** The start and the finish, or one picture when the move looks the same all the time. */
export function picturesFor(name: string): string[] {
  const id = PICTURES.find(([match]) => match.test(name))?.[1];
  if (!id) return [];
  return [file(`${id}-main`), file(`${id}-start`), file(`${id}-peak`)].filter(
    (f) => f !== undefined,
  );
}

/** True when there is a picture or a drawing of this exercise. */
export const hasPicture = (name: string) => picturesFor(name).length > 0 || Boolean(moveFor(name));
