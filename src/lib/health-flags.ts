/**
 * Supplements and foods that need a word with a doctor first, because of what someone
 * told us about their health. It only knows the common cases: no flag never means safe.
 * Sources: NIH Office of Dietary Supplements, MSD Manual, Mayo Clinic, National Kidney
 * Foundation, Cleveland Clinic. Checked December 2026.
 */
import type { Onboarding } from "./dp-types";

/** The buttons in the health questions. The words are saved as they are. */
export const HEALTH_CONDITIONS = [
  "High blood pressure",
  "Heart problem",
  "Kidney problem",
  "Diabetes",
  "Blood thinners",
  "Pregnant or nursing",
] as const;

const LINE = /^Health: (.+)$/m;

export const healthLine = (conditions: readonly string[]) =>
  `\nHealth: ${conditions.join(", ") || "None"}`;
/** Older answers have no such line, and then nobody asked. */
export const healthAsked = (notes: string | null | undefined) => LINE.test(notes ?? "");
export const conditionsOf = (notes: string | null | undefined) =>
  (LINE.exec(notes ?? "")?.[1] ?? "").replace(/^None$/, "");
export const withoutHealthLine = (notes: string) => notes.replace(LINE, "");

const SUPPLEMENT =
  /creatine|whey|casein|protein$|protein \(|isolate|electrolyte|omega|fish oil|vitamin|magnesium|zinc|iron\b|calcium|collagen|probiotic|caffeine|pre-?workout|alanine|bcaa|potassium|melatonin|ashwagandha|supplement/i;

/** Not wine vinegar, root beer, fruit cocktail or alcohol-free drinks. */
const ALCOHOL =
  /^(?!.*(?:non.?alcohol|alcohol.?free)).*(?:\bwine\b(?! vinegar)|(?<!root |ginger )\bbeer\b(?!.?batter)|(?<!fruit |shrimp |prawn )\bcocktail\b(?! sauce)|whiske?y|vodka|tequila|\brum\b|\bgin\b|champagne|liquor|\balcohol\b)/i;

const WARFARIN = /warfarin|coumadin|jantoven|sintrom|acenocoumarol|previscan|fluindione/;
const THINNER =
  /blood.?thin|anti.?coag|eliquis|apixaban|xarelto|rivaroxaban|pradaxa|dabigatran|savaysa|edoxaban|heparin|lovenox|enoxaparin|plavix|clopidogrel|brilinta|ticagrelor/;
const KIDNEY = /kidney (problem|disease|failure)|\bckd\b|dialysis|\brenal/;
const PRESSURE =
  /blood pressure|hypertension|heart (problem|disease|failure)|cardiac|arrhythmia|atrial fib/;
const PREGNANT = /pregnan|nursing|breast.?feed/;
const DIABETES = /diabet|metformin|insulin|ozempic|glipizide|glimepiride|jardiance|farxiga/;
const KEEPS_POTASSIUM =
  /\b(?!april\b)\w+pril\b|\b\w+sartan\b|spironolactone|aldactone|amiloride|triamterene|eplerenone|entresto/;
const WATER_PILL = /water pill|diuretic|thiazide|chlorthalidone|indapamide|microzide|digoxin/;
const HURTS_KIDNEYS =
  /ibuprofen|advil|motrin|naproxen|aleve|diclofenac|celecoxib|meloxicam|furosemide|lasix/;
const NEEDS_SPACE =
  /antibiotic|\b\w+floxacin\b|cipro\b|levaquin|\b\w+cycline\b|levothyrox|synthroid|thyroid|\b\w+dronate\b|fosamax|penicillamine|gabapentin/;
const GRAPEFRUIT =
  /\b\w+statin\b|lipitor|zocor|cholesterol|nifedipine|felodipine|cyclosporine|tacrolimus|buspirone/;

/** The health problems in the questions, or a medicine for them. */
const AT_RISK = [WARFARIN, THINNER, KIDNEY, PRESSURE, DIABETES, PREGNANT];

/** Who, what, and why. The first word that fits is enough. */
const RULES: { who: RegExp[]; what: RegExp; why: string }[] = [
  {
    // Someone who was never asked about blood thinners gets this one too.
    who: [WARFARIN, /blood.?thin|anti.?coag/, /not asked yet/],
    what: /\bk ?2\b|vitamin k|multivitamin/i,
    why: "Vitamin K can stop some blood thinners, like warfarin, from working.",
  },
  {
    who: [WARFARIN, /blood.?thin|anti.?coag/],
    what: /spinach|kale|chard|collard|greens|broccoli|brussels|cabbage|coleslaw|parsley|asparagus|lettuce|salad|green onion/i,
    why: "Green vegetables have vitamin K. With warfarin, eat about the same amount every day.",
  },
  {
    who: [WARFARIN, THINNER],
    what: /omega|fish oil|\bepa\b/i,
    why: "A lot of omega-3 can cause bleeding with blood thinners.",
  },
  {
    who: [KIDNEY],
    what: SUPPLEMENT,
    why: "With a kidney problem, a doctor should agree to every supplement.",
  },
  {
    who: [KIDNEY, KEEPS_POTASSIUM],
    what: /electrolyte|potassium|salt substitute/i,
    why: "Potassium can get too high with a kidney problem or some blood pressure pills.",
  },
  {
    who: [KIDNEY],
    what: /banana|potato|avocado|spinach|tomato|lentil|chickpea|\bbeans?\b|orange|melon|dried|dates|squash/i,
    why: "High in potassium, which can build up with a kidney problem.",
  },
  {
    who: [PRESSURE],
    what: /electrolyte|caffeine|pre-?workout|energy drink/i,
    why: "Salt or caffeine can push blood pressure up.",
  },
  {
    who: [WATER_PILL],
    what: /vitamin d|calcium/i,
    why: "Calcium in the blood can get too high with some water pills and heart pills.",
  },
  {
    who: [HURTS_KIDNEYS, WATER_PILL],
    what: /creatine/i,
    why: "Creatine with this medicine can be hard on the kidneys.",
  },
  {
    who: [NEEDS_SPACE],
    what: /magnesium|zinc|\biron\b|calcium/i,
    why: "Minerals can stop some medicines from working when taken together.",
  },
  {
    who: [GRAPEFRUIT],
    what: /grapefruit/i,
    why: "Grapefruit can make some medicines too strong.",
  },
  {
    who: [/kidney stone/],
    what: /vitamin (c|d)/i,
    why: "A lot of vitamin C or D can add to kidney stones.",
  },
  {
    who: [/hemochromatosis|haemochromatosis|iron overload/],
    what: /vitamin c|\biron\b/i,
    why: "This can raise iron, which is already too high.",
  },
  {
    who: [DIABETES],
    what: /honey|juice|soda|cola\b|candy|syrup|\bsugar\b|donut|doughnut|cookie|(?<!rice )cakes?\b|energy drink/i,
    why: "Raises blood sugar fast.",
  },
  {
    who: [PREGNANT],
    what: SUPPLEMENT,
    why: "When pregnant or nursing, a doctor should agree to every supplement.",
  },
  {
    who: [PREGNANT],
    what: /tuna|swordfish|sushi|sashimi|\bdeli\b|hot dog|salami|prosciutto|feta|brie|blue cheese|liver/i,
    why: "Some of this is not safe when pregnant.",
  },
  {
    who: [PREGNANT],
    what: ALCOHOL,
    why: "Alcohol is not safe when pregnant. When nursing, ask a doctor.",
  },
  {
    who: [
      WARFARIN,
      THINNER,
      KIDNEY,
      PRESSURE,
      DIABETES,
      KEEPS_POTASSIUM,
      WATER_PILL,
      HURTS_KIDNEYS,
      NEEDS_SPACE,
      GRAPEFRUIT,
    ],
    what: ALCOHOL,
    why: "Alcohol can make a health problem worse or clash with medicine.",
  },
];

/** French and Spanish answers, in the words above. */
const FOREIGN: [RegExp, string][] = [
  [/anticoagulant|diluant|diluyente/, "anticoagulant"],
  [/\breins?\b|\brenal|rin[oó]n|riñon/, "kidney problem"],
  [/enceinte|allait|embaraz|lactancia/, "pregnant"],
  [/diab[eè]te/, "diabetes"],
  [/tension art[eé]rielle|hypertendu|presi[oó]n (alta|arterial)|hipertensi/, "blood pressure"],
  [/antibioti/, "antibiotic"],
  [/colesterol|cholest[eé]rol/, "cholesterol"],
];

export type HealthFlag = { why: string; names: string[] };

/** Everything they told us about their health, in English and lower case. */
function healthWords(onboarding: Onboarding): string {
  const said = [
    onboarding.medication,
    healthAsked(onboarding.otherConditions)
      ? conditionsOf(onboarding.otherConditions)
      : "not asked yet",
    onboarding.injuries,
  ]
    .join(" . ")
    .toLowerCase();
  return [said, ...FOREIGN.filter(([word]) => word.test(said)).map(([, en]) => en)].join(" . ");
}

/** Said so in the health questions. People who quit do not count. */
export const smokes = (onboarding: Onboarding | null) =>
  /Nicotine: (Occasionally|Regularly)/.test(onboarding?.otherConditions ?? "");
export const isAlcohol = (name: string) => ALCOHOL.test(name);

/** For someone who smokes or vapes and has a health problem. */
export function smokingFlag(onboarding: Onboarding | null): HealthFlag[] {
  if (!onboarding || !smokes(onboarding)) return [];
  const about = healthWords(onboarding);
  if (!AT_RISK.some((word) => word.test(about))) return [];
  return [
    { why: "It adds to the health risk. A doctor can help with quitting.", names: ["Smoking"] },
  ];
}

/** What to ask a doctor about first, one line for each reason. */
export function healthFlags(onboarding: Onboarding | null, names: readonly string[]): HealthFlag[] {
  if (!onboarding) return [];
  const about = healthWords(onboarding);
  return RULES.filter(({ who }) => who.some((word) => word.test(about)))
    .map(({ what, why }) => ({ why, names: [...new Set(names.filter((n) => what.test(n)))] }))
    .filter((flag) => flag.names.length > 0);
}
