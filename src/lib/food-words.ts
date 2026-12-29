/**
 * Understands a sentence like "I had two eggs, toast and a coffee with caramel".
 * All of it happens on the phone, without AI.
 */
import { QUICK_FOODS } from "./quick-foods";
import { inMyLanguage } from "./translate-text";

export type Said = {
  /** Null when they did not say how many. */
  count: number | null;
  /** When they said a weight: "200 grams of chicken". */
  grams: number | null;
  words: string;
};
type QuickFood = (typeof QUICK_FOODS)[number];

const NUMBERS: Record<string, number> = {
  half: 0.5,
  a: 1,
  an: 1,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  dozen: 12,
  couple: 2,
  un: 1,
  une: 1,
  deux: 2,
  trois: 3,
  quatre: 4,
  cinq: 5,
  sept: 7,
  huit: 8,
  neuf: 9,
  dix: 10,
  una: 1,
  uno: 1,
  dos: 2,
  tres: 3,
  cuatro: 4,
  cinco: 5,
  seis: 6,
  siete: 7,
  ocho: 8,
  nueve: 9,
  diez: 10,
};

/** How people start such a sentence. It says nothing about the food. */
const START =
  /^(?:(?:so|today|ok|okay|um+|uh+|well|hey|and|then|also|this morning|for (?:breakfast|lunch|dinner|a snack)|i (?:just )?(?:had|ate|drank|have|got|can)|i've had|we had|j'ai (?:mangé|bu|pris)|aujourd'hui|ce matin|he comido|comí|tomé|desayuné|hoy|esta mañana)[\s,]+)+/i;
const SMALL = new Set(
  "of the some with my little small big large medium plain fresh de du des la le les el los las con avec al d l".split(
    " ",
  ),
);
const SPLIT = /\s*(?:[,;.\n+]|\b(?:and|plus|then|also|et|puis|y|e|in(?= an? ))\b)\s*/i;
/** "Egg and cheese sandwich" is one thing, though "and" is in it. */
const ONE_DISH =
  /\b(sandwich|wrap|burrito|omelet|omelette|bagel|roll|toast|salad|pizza|taco|bowl|soup|croissant|muffin|pasta|quesadilla)s?$/i;
const WITH_AND = [
  ...QUICK_FOODS.map((food) => food.name.replace(/, [^,]*\d.*$/, "")),
  "peanut butter and jelly",
  "macaroni and cheese",
  "salt and pepper",
  "cookies and cream",
].filter((name) => / and /i.test(name));

const JOIN = "\u0001";

const WEIGHTS: [RegExp, number][] = [
  [/^(?:g|grams?|grammes?|gramos?|ml)$/, 1],
  [/^(?:oz|ounces?|onzas?)$/, 28.35],
  [/^(?:lbs?|pounds?|libras?)$/, 453.6],
  [/^(?:kg|kilos?)$/, 1000],
];
const UNIT =
  /^(?:slices?|pieces?|cups?|glass(?:es)?|bowls?|cans?|bottles?|plates?|servings?|scoops?|tablespoons?|handfuls?|tranches?|tasses?|verres?|bols?|tazas?|vasos?|rebanadas?|platos?)$/;
const OF = /^(?:of|de|d'|du)$/;

function amountIn(text: string): Said {
  // "200g" is two words.
  const words = text
    .trim()
    .replace(/^(\d+(?:\.\d+)?)(g|oz|ml|lbs?|kg)\b/i, "$1 $2")
    .split(/\s+/);
  let count: number | null = null;
  let grams: number | null = null;
  while (words.length > 1) {
    const word = words[0]!.toLowerCase();
    const weight = WEIGHTS.find(([match]) => match.test(word))?.[1];
    const number = /^\d+(?:\.\d+)?$/.test(word) ? Number(word) : NUMBERS[word];
    if (weight && count !== null) {
      grams = Math.min(5000, count * weight);
      count = null;
    } else if (number !== undefined && grams === null) {
      // "Half a", "a couple", "a dozen": the one that is not 1 counts.
      count = count === null || count === 1 ? number : number === 1 ? count : count * number;
    } else if (!UNIT.test(word) && !OF.test(word)) break;
    words.shift();
  }
  return { count: count && Math.min(50, count), grams, words: words.join(" ") };
}

const anything = () => true;
/** "Chicken with rice" is two foods, unless our list has it as one. */
function splitWith(said: Said): Said[] {
  const [first, ...rest] = said.words.split(/\s+(?:with|avec|con)\s+/i);
  if (!first || rest.length === 0 || closestFood(said, anything)) return [said];
  const parts = [{ ...said, words: first }, ...rest.map(amountIn)];
  return parts.every((part) => closestFood(part, anything)) ? parts : [said];
}

export function readFoods(sentence: string): Said[] {
  let text = sentence
    .trim()
    .replace(START, "")
    // The New York breakfast. Nobody says the word sandwich.
    .replace(/\bbacon,? egg,? and cheese\b(?! sandwich)/gi, "bacon egg and cheese sandwich")
    .replace(/\bbacon,? egg/gi, "bacon egg");
  for (const dish of WITH_AND) {
    text = text.replace(new RegExp(dish.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), (found) =>
      found.replace(/,/g, "").replace(/\sand\s/gi, ` ${JOIN} `),
    );
  }
  const parts: string[] = [];
  for (const part of text.split(SPLIT)) {
    const now = part.replaceAll(JOIN, "and").trim();
    if (!now) continue;
    const last = parts.at(-1);
    const isNew = now.split(/\s+/)[0]!.toLowerCase() in NUMBERS || /^\d/.test(now);
    if (
      last &&
      !isNew &&
      ONE_DISH.test(now) &&
      now.includes(" ") &&
      last.split(/\s+/).length <= 2
    ) {
      parts[parts.length - 1] = `${last} and ${now}`;
    } else parts.push(now);
  }
  return parts
    .map(amountIn)
    .filter(({ words }) => /\p{L}/u.test(words))
    .flatMap(splitWith)
    .slice(0, 12);
}

const single = (word: string) =>
  word.length > 3
    ? word
        .replace(/ies$/, "y")
        .replace(/(ch|sh|o)es$/, "$1")
        .replace(/([^s])s$/, "$1")
    : word;
const wordsOf = (text: string) =>
  text
    .toLowerCase()
    .replace(/\b\d+\s?(?:g|ml)?\b|×\d+|[^\p{L}\s]/gu, " ")
    .split(/\s+/)
    .filter((word) => word && !SMALL.has(word) && word !== "and")
    .map(single);
/** Sizes on our own list. They are not what the food is. */
const SIZE = /, (?:\d|half|medium).*$|\s\d+g.*$|\s×\d+.*$/;

/** For words that fit many foods, the one most people mean. */
const USUAL: Record<string, string> = {
  cheese: "Cheddar cheese 30g",
  chicken: "Chicken breast 200g",
  turkey: "Turkey breast 150g",
  steak: "Sirloin steak 200g",
  beef: "Lean beef 5% 170g",
  rice: "White rice, 1 cup cooked",
  bread: "White bread, 2 slices",
  milk: "Milk, 1 cup",
  coffee: "Black coffee, 1 cup",
  yogurt: "Greek yogurt 0% 250g",
  oatmeal: "Oats, 80g dry",
  burger: "Cheeseburger",
  hamburger: "Cheeseburger",
  fry: "French fries, medium",
  salad: "Mixed greens salad",
  potato: "Boiled potatoes 300g",
  coke: "Soda, 1 can",
  cookie: "Chocolate chip cookies ×2",
  cooky: "Chocolate chip cookies ×2",
  bean: "Black beans, 1 cup cooked",
  whey: "Whey protein powder, 1 scoop",
  "whey protein": "Whey protein powder, 1 scoop",
  "whey shake": "Whey protein powder, 1 scoop",
  "protein powder": "Whey protein powder, 1 scoop",
  "protein shake": "Whey protein powder, 1 scoop",
  casein: "Casein protein powder, 1 scoop",
  tuna: "Tuna in water, 1 can",
};

/** The food from our own list that they most likely mean. */
export function closestFood(
  { words, grams }: Pick<Said, "words" | "grams">,
  eats: (food: string) => boolean,
): QuickFood | null {
  const wanted = wordsOf(words);
  const usual = USUAL[wanted.join(" ")];
  if (usual && eats(usual) && (!grams || gramsIn(usual)))
    return QUICK_FOODS.find(({ name }) => name === usual) ?? null;
  if (wanted.length === 0) return null;
  let best: { food: QuickFood; extra: number } | null = null;
  for (const food of QUICK_FOODS) {
    if (grams && !gramsIn(food.name)) continue;
    for (const name of new Set([food.name, inMyLanguage(food.name)])) {
      const has = wordsOf(name.replace(SIZE, ""));
      if (!wanted.every((word) => has.includes(word))) continue;
      const extra = has.length - wanted.length;
      // "Chicken" could be ten things. Two words more is a guess, and they get to choose.
      if (extra > 1 || (best && best.extra <= extra) || !eats(food.name)) continue;
      best = { food, extra };
    }
  }
  return best?.food ?? null;
}

const gramsIn = (name: string) => Number(/ (\d+)g\b/.exec(name)?.[1] ?? 0);
/** "Whole eggs ×3" is for three. */
const PIECES = / ×(\d+)|, (\d+) (?:slices|pieces|eggs)$|, half$/;

/** The food for as much as they said. */
export function asMuch(food: QuickFood, { count, grams, words }: Said): QuickFood {
  const scaled = (by: number, name: string): QuickFood => {
    const of = (value: number) => Math.round(value * by);
    return {
      name,
      kcal: of(food.kcal),
      protein: of(food.protein),
      carbs: of(food.carbs),
      fat: of(food.fat),
    };
  };
  const { name } = food;
  if (grams && gramsIn(name))
    return scaled(grams / gramsIn(name), name.replace(/ \d+g\b/, ` ${Math.round(grams)}g`));

  const found = PIECES.exec(name);
  const pieces = found ? Number(found[1] ?? found[2] ?? 0.5) : 1;
  // "Egg" is one egg. "Eggs" is as many as our list has.
  const one =
    found?.[1] && name.toLowerCase().includes(`${words.toLowerCase().split(" ").at(-1)}s `);
  const many = count ?? (one ? 1 : pieces);
  if (many === pieces) return food;
  return scaled(
    many / pieces,
    found ? `${name.replace(PIECES, "")} ×${many}` : `${many} × ${name}`,
  );
}

const TREAT =
  /croissant|do(?:ugh)?nut|cookie|brownie|(?<!(?:rice|fish|crab|tuna|salmon) )\bcakes?\b(?! or patty)|cheesecake|muffin|pastr|danish|ice cream|milkshake|candy|candies|caramel|milk chocolate|chocolate bar|\bsugar,|syrup|fudge|\bpie\b|\bchips?\b(?!.*banana)|french fries|fried chicken|nugget|cheeseburger|hamburger|hot dog|\bpizza|\bsoda\b|\bcola\b|lemonade|\bbeer\b|\bwine\b|liquor|vodka|whiske?y|\brum\b|cocktail|frappuccino|energy drink|whipped cream|marshmallow|waffle|funnel/i;
/** Fine to eat now and then. Shown after the other foods, with a small label. */
export const isTreat = (name: string) => TREAT.test(name);

const PICTURES: [RegExp, string][] = [
  [/\beggs?\b/i, "🥚"],
  [/eggplant/i, "🍆"],
  [/bean|lentil|chickpea/i, "🫘"],
  [/mango/i, "🥭"],
  [/pear\b/i, "🍐"],
  [/peach/i, "🍑"],
  [/kiwi/i, "🥝"],
  [/spinach/i, "🥬"],
  [/mushroom/i, "🍄"],
  [/olives/i, "🫒"],
  [/coffee|latte|cappuccino/i, "☕"],
  [/\btea\b/i, "🍵"],
  [/sandwich/i, "🥪"],
  [/pizza/i, "🍕"],
  [/burger/i, "🍔"],
  [/hot dog/i, "🌭"],
  [/taco/i, "🌮"],
  [/burrito|wrap|gyro/i, "🌯"],
  [/sushi/i, "🍣"],
  [/ramen|soup|pad thai/i, "🍜"],
  [/pasta|spaghetti|lasagna|mac/i, "🍝"],
  [/curry/i, "🍛"],
  [/salad|greens|lettuce/i, "🥗"],
  [/chicken|turkey|duck/i, "🍗"],
  [/beef|steak|lamb|veal|goat/i, "🥩"],
  [/bacon/i, "🥓"],
  [/pork|ham|sausage/i, "🍖"],
  [/shrimp/i, "🍤"],
  [/fish|salmon|tuna|trout|tilapia|sardine|mackerel/i, "🐟"],
  [/rice/i, "🍚"],
  [/oat|cereal|granola/i, "🥣"],
  [/croissant/i, "🥐"],
  [/bagel/i, "🥯"],
  [/pancake/i, "🥞"],
  [/bread|toast|baguette/i, "🍞"],
  [/fries/i, "🍟"],
  [/potato/i, "🥔"],
  [/cheese/i, "🧀"],
  [/yogurt|milk|kefir|shake/i, "🥛"],
  [/banana/i, "🍌"],
  [/honey|caramel|jam\b/i, "🍯"],
  [/apple/i, "🍎"],
  [/orange/i, "🍊"],
  [/strawberr/i, "🍓"],
  [/berr/i, "🫐"],
  [/grape/i, "🍇"],
  [/avocado/i, "🥑"],
  [/broccoli/i, "🥦"],
  [/carrot/i, "🥕"],
  [/corn/i, "🌽"],
  [/almond|nut|cashew|pistachio/i, "🥜"],
  [/cookie/i, "🍪"],
  [/donut/i, "🍩"],
  [/chocolate/i, "🍫"],
  [/ice cream/i, "🍦"],
  [/cake|muffin/i, "🧁"],
  [/water|soda|juice/i, "🥤"],
  [/beer/i, "🍺"],
  [/wine/i, "🍷"],
];
export const pictureOf = (name: string) =>
  PICTURES.find(([match]) => match.test(name))?.[1] ?? "🍽️";

/** Offered as picture buttons, until people have favorites of their own. */
export const COMMON = [
  "Whole eggs ×3",
  "Black coffee, 1 cup",
  "Banana",
  "Oats, 80g dry",
  "Chicken breast 200g",
  "White rice, 1 cup cooked",
  "Greek yogurt 0% 250g",
  "Apple",
  "Mixed greens salad",
];

/** For the list while typing: every word counts, in any order, also half a word. */
export const matches = (name: string, words: string) => {
  const names = `${name} ${inMyLanguage(name)}`.toLowerCase();
  return words
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .every((word) => names.includes(word) || names.includes(single(word)));
};
