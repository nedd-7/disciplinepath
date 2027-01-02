/** How each exercise is shown to people: a short name, plain numbers and one tip. */
import type { Exercise } from "./dp-workouts";

type Guide = {
  match: RegExp;
  tip: string;
};

/** First match wins, so the exact names come before the general ones. */
const GUIDES: Guide[] = [
  // For the sports.
  { match: /sprint to the net/i, tip: "Start at the back line. Run to the net, then walk back." },
  { match: /sprint starts/i, tip: "Start low. Push hard for the first steps." },
  { match: /court line/i, tip: "Run to a line, touch it and run back. Then the next line." },
  { match: /shuttle/i, tip: "Run 5 yards to one side, 10 to the other, then back to the middle." },
  { match: /zigzag/i, tip: "Put 6 cones in a zigzag. Slow down with short steps, then turn." },
  { match: /dribble/i, tip: "Keep the ball close. Use both feet." },
  { match: /side shuffle|defensive slide/i, tip: "Stay low. Do not let your feet touch." },
  { match: /jump rope/i, tip: "Small jumps. Turn the rope with your wrists." },
  { match: /skater/i, tip: "Jump to the side. Land softly on one foot." },
  { match: /bear crawl/i, tip: "Knees just off the floor. Move the opposite hand and foot." },
  { match: /single-leg balance/i, tip: "Stand on one foot with a soft knee. Look ahead." },
  { match: /side lunge/i, tip: "Step wide. Sit back on one leg and keep the other straight." },
  { match: /wrist curl/i, tip: "Rest your arm on your leg. Only your hand moves." },
  { match: /straight-arm/i, tip: "Keep your arms long. Push the bar down to your legs." },
  { match: /hollow/i, tip: "Lower back on the floor. Arms and legs long." },
  { match: /flutter/i, tip: "Small, quick kicks. Keep your lower back on the floor." },
  { match: /superman/i, tip: "Lift your arms and legs a little. Look at the floor." },
  { match: /glute bridge/i, tip: "Push through your heels. Squeeze at the top." },
  { match: /russian twist/i, tip: "Lean back a little. Turn your chest, not only your arms." },
  { match: /mountain climber/i, tip: "Hands under your shoulders. Bring your knees in fast." },
  { match: /step-up/i, tip: "Put your whole foot on the box. Push up with that leg." },
  { match: /kick with a board/i, tip: "Kick from your hips. Keep your legs long." },
  { match: /catch-up/i, tip: "One hand waits in front until the other one touches it." },
  { match: /pull buoy/i, tip: "Hold the float between your legs. Only your arms move you." },
  { match: /fast swim/i, tip: "Swim as fast as you can with long strokes." },
  { match: /backstroke/i, tip: "Look up. Keep your hips high." },
  { match: /swim/i, tip: "Long strokes. Breathe out under the water." },
  { match: /run and walk/i, tip: "Run for 2 minutes, then walk for 1. Repeat until time is up." },
  { match: /running intervals/i, tip: "Run fast, then jog or walk. That is one set." },
  { match: /\b(run|jog)\b/i, tip: "Slow enough to talk. Take short, light steps." },
  { match: /hill ride/i, tip: "Stay seated. Push hard, then ride easy. That is one set." },
  { match: /\bride\b/i, tip: "Keep a steady rhythm. You should be able to talk." },
  {
    match: /boxing footwork/i,
    tip: "Front foot moves first when you go forward. Never cross your feet.",
  },
  {
    match: /shadow boxing: jab/i,
    tip: "Jab with your front hand, cross with your back hand. Go slow.",
  },
  { match: /fast hands/i, tip: "Short, quick punches. Bring your hands back to your face." },
  { match: /shadow boxing/i, tip: "Punch the air. Hands go back to your face every time." },
  { match: /heavy bag: jab/i, tip: "Hit with your first two knuckles. Keep your wrist straight." },
  { match: /heavy bag/i, tip: "Two to four punches, then move. Keep your wrists straight." },
  {
    match: /split squat|walking lunge/i,
    tip: "Stay tall. Drop your back knee straight down.",
  },
  { match: /goblet/i, tip: "Hold the weight at your chest. Sit down between your knees." },
  {
    match: /squat/i,
    tip: "Chest up. Push your knees out over your toes.",
  },
  { match: /leg press/i, tip: "Keep your lower back on the pad. Do not lock your knees." },
  { match: /leg extension/i, tip: "Lift until your legs are straight. Lower slowly." },
  { match: /nordic/i, tip: "Lower yourself as slowly as you can. Catch with your hands." },
  { match: /leg curl/i, tip: "Pull your heels to you. Let them back slowly." },
  { match: /calf raise/i, tip: "Go all the way up. Hold for one second." },
  { match: /hip thrust/i, tip: "Push through your heels. Squeeze at the top." },
  { match: /back extension/i, tip: "Lift until your body is straight. No higher." },
  { match: /deadlift/i, tip: "Push your hips back. Keep your back flat." },
  { match: /kettlebell swing/i, tip: "Snap your hips. Your arms only guide the weight." },
  {
    match: /(bench|incline dumbbell) press/i,
    tip: "Feet flat on the floor. Lower the weight slowly.",
  },
  { match: /fly/i, tip: "Keep a small bend in your elbows. Bring your hands together." },
  {
    match: /push-up/i,
    tip: "Keep your body in one straight line.",
  },
  { match: /landmine press/i, tip: "Press up and forward. Keep your ribs down." },
  { match: /pallof/i, tip: "Press straight out. Do not let the cable turn you." },
  { match: /triceps extension/i, tip: "Keep your elbows still. Only your arms move." },
  {
    match: /overhead press|shoulder press/i,
    tip: "Tighten your stomach. Do not lean back.",
  },
  { match: /lateral raise/i, tip: "Lift to shoulder height. Lower slowly." },
  { match: /pushdown/i, tip: "Elbows by your sides. Push until your arms are straight." },
  { match: /external rotation/i, tip: "Elbow by your side. Turn your hand out slowly." },
  { match: /pulldown/i, tip: "Chest up. Pull your elbows to your sides." },
  { match: /pull-up/i, tip: "Start from a full hang. Get your chin over the bar." },
  { match: /face pull/i, tip: "Pull to your eyes. Elbows high." },
  { match: /incline curl|hammer curl/i, tip: "Keep your elbows still. Lower slowly." },
  { match: /rower/i, tip: "Push with your legs first. Then pull with your arms." },
  { match: /chest-supported/i, tip: "Chest on the bench. Pull your elbows back." },
  {
    match: /\brow\b/i,
    tip: "Back flat. Pull your elbow to your hip.",
  },
  { match: /copenhagen/i, tip: "Top foot on the bench. Keep your hips up." },
  { match: /plank/i, tip: "Straight line from head to heels. Keep breathing." },
  { match: /dead bug/i, tip: "Keep your lower back on the floor. Move slowly." },
  { match: /knee raise/i, tip: "Lift your knees without swinging." },
  { match: /chop/i, tip: "Turn from your hips. Keep your arms long." },
  { match: /mobility|stretch/i, tip: "Move slowly. Stretch, but it should not hurt." },
  { match: /carry/i, tip: "Stand tall. Take short, steady steps." },
  { match: /sled/i, tip: "Lean in. Push the floor away with each step." },
  { match: /tempo run/i, tip: "Hard but steady. You can say a few words, no more." },
  { match: /bike|zone 2/i, tip: "Keep a steady rhythm." },
  { match: /walk/i, tip: "Walk fast. You should still be able to talk." },
  { match: /sprint/i, tip: "Run as fast as you can. Rest fully after each one." },
  { match: /clean/i, tip: "Jump the bar up. Catch it on your shoulders." },
  { match: /jump|bound/i, tip: "Land softly with bent knees. Hold still." },
  { match: /slam|throw/i, tip: "Use your whole body, not only your arms." },
  { match: /neck/i, tip: "Push gently. Your head should not move." },
];

const GENERAL_TIP = "Move slowly and with control. Stop if it hurts.";

const guideFor = (name: string) => GUIDES.find((g) => g.match.test(name));

const SHORT_NAMES: [RegExp, string][] = [
  [/^Zone 2 cardio.*/, "Easy bike or incline walk"],
  [/^Hip flexor \+ thoracic mobility flow/, "Hip and back stretches"],
  [/^Tempo run \/ ride 20 min/, "Steady run or bike"],
  [/^Competition squat — top single/, "Heavy squat"],
  [/^Lateral bound \+ stick/, "Side jump and hold"],
  [/^Assault bike.*/, "Bike sprints"],
  [/^Neck harness \/ isometrics/, "Neck holds"],
  [/^Low-impact sled \/ bike/, "Easy bike"],
  [/^Acceleration sprints 20 m/, "20 m sprints"],
];

const shorten = (name: string) => {
  const plain = name
    .replace(/^Finisher: (.)/, (_, first: string) => first.toUpperCase())
    // Only what the app adds itself. A coach can write "Squat (slow)".
    .replace(
      / \((knee-safe|shoulder-safe|neutral handles|lighter, higher reps|supported, neutral neck)\)$/,
      "",
    )
    .trim();
  return SHORT_NAMES.find(([match]) => match.test(plain))?.[1] ?? plain;
};

/** "3 @ RPE 8" and "10 / side" in words anyone knows. */
function plainReps(reps: string) {
  return reps
    .replace(/ ?@ RPE 8/, ", heavy")
    .replace(/ ?@ conversational pace/, ", easy enough to talk")
    .replace(/ ?@ threshold/, ", hard but steady")
    .replace(/ \/ (side|leg)/, " each $1")
    .replace(" hard / ", " hard, ")
    .replace(/(\d) s\b/g, "$1 sec")
    .replace(/(\d)-(\d)/g, "$1 to $2");
}

function amount({ sets, reps }: Exercise) {
  if (reps === "1") return `${sets} times`;
  const each = plainReps(reps);
  if (sets === 1) return /^\d+,/.test(each) ? each.replace(/^(\d+),/, "$1 time,") : each;
  return `${sets} sets of ${each}`;
}

/** For the coach to pick from. */
export const EXERCISE_NAMES = [
  "Back squat",
  "Goblet squat",
  "Box squat",
  "Bulgarian split squat",
  "Walking lunge",
  "Leg press",
  "Leg extension",
  "Leg curl",
  "Nordic hamstring curl",
  "Hip thrust",
  "Back extension",
  "Romanian deadlift",
  "Trap-bar deadlift",
  "Kettlebell swing",
  "Standing calf raise",
  "Barbell bench press",
  "Dumbbell bench press",
  "Incline dumbbell press",
  "Push-up",
  "Cable fly",
  "Overhead press",
  "Seated dumbbell shoulder press",
  "Landmine press",
  "Cable lateral raise",
  "Lat pulldown",
  "Pull-up",
  "Barbell row",
  "Chest-supported row",
  "Face pull",
  "Incline curl",
  "Hammer curl",
  "Rope pushdown",
  "Overhead triceps extension",
  "Shoulder external rotation",
  "Plank",
  "Copenhagen plank",
  "Dead bug",
  "Pallof press",
  "Hanging knee raise",
  "Cable rotational chop",
  "Farmer carry",
  "Sled push",
  "Med-ball slam",
  "Box jump",
  "20 m sprints",
  "Jump rope",
  "Side shuffle",
  "Skater jump",
  "Zigzag cone run",
  "Court line runs",
  "Single-leg balance",
  "Side lunge",
  "Single-leg Romanian deadlift",
  "Straight-arm pulldown",
  "Easy swim",
  "Fast swim",
  "Kick with a board",
  "Easy run",
  "Running intervals",
  "Easy ride",
  "Shadow boxing",
  "Heavy bag: combinations",
  "Rower intervals",
  "Bike intervals",
  "Easy bike",
  "Brisk incline walk",
  "Hip and back stretches",
];

export type ShownExercise = {
  name: string;
  /** "3 sets of 10". */
  amount: string;
  reps: string;
  sets: number;
  rest: number;
  tip: string;
  /** What this replaces, when their answers ruled out the usual exercise. */
  insteadOf: string | undefined;
  note: string | undefined;
};

/** A workout as people see it. */
export function showExercises(exercises: Exercise[]): ShownExercise[] {
  return exercises.map((ex) => {
    const [usual = "", swapped] = ex.name.split(" → ");
    const name = shorten(swapped ?? usual);
    const guide = guideFor(name);
    return {
      name,
      amount: amount(ex),
      reps: ex.reps === "1" ? "1" : plainReps(ex.reps),
      sets: ex.sets,
      rest: ex.rest,
      tip: guide?.tip ?? GENERAL_TIP,
      insteadOf: swapped ? shorten(usual) : undefined,
      note: ex.note,
    };
  });
}
