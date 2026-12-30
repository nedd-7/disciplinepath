/**
 * Searches USDA FoodData Central, a public list in the public domain (CC0).
 * https://fdc.nal.usda.gov/api-guide
 */
import { z } from "zod";
import type { FoundFood, Portion } from "@/lib/food-search";
import { AppError } from "./app-error";

const URL = "https://api.nal.usda.gov/fdc/v1/foods/search";
const PLAIN = ["Survey (FNDDS)", "Foundation", "SR Legacy"];
const BRANDED = ["Branded"];
const PER_LIST = 15;

const ENERGY = [1008, 2047, 2048];
const PROTEIN = 1003;
const FAT = 1004;
const CARBS = 1005;

const resultSchema = z.object({
  foods: z.array(
    z.object({
      fdcId: z.number(),
      description: z.string(),
      brandName: z.string().nullish(),
      brandOwner: z.string().nullish(),
      ingredients: z.string().nullish(),
      servingSize: z.number().nullish(),
      servingSizeUnit: z.string().nullish(),
      householdServingFullText: z.string().nullish(),
      foodMeasures: z
        .array(
          z.object({ disseminationText: z.string().nullish(), gramWeight: z.number().nullish() }),
        )
        .nullish(),
      foodNutrients: z.array(z.object({ nutrientId: z.number(), value: z.number().nullish() })),
    }),
  ),
});
type RawFood = z.infer<typeof resultSchema>["foods"][number];

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
const isShouting = (text: string) => text === text.toUpperCase();
const tidy = (text: string) =>
  (isShouting(text) ? sentence(text) : text)
    // "Not further specified" is only of use to researchers.
    .replace(/, (NFS|NS as to [^,]+)/g, "")
    .trim()
    .slice(0, 80);

function portionsOf(food: RawFood): Portion[] {
  const portions: Portion[] = [];
  const unit = food.servingSizeUnit?.toLowerCase();
  // Drinks come in milliliters. For those one milliliter is close to one gram.
  if (food.servingSize && unit && ["g", "grm", "ml", "mlt"].includes(unit)) {
    const label = food.householdServingFullText?.trim().toLowerCase();
    portions.push({ label: label?.slice(0, 40) || "1 serving", grams: food.servingSize });
  }
  for (const { disseminationText: label, gramWeight: grams } of food.foodMeasures ?? []) {
    if (!label || !grams) continue;
    portions.push({ label: label === "Quantity not specified" ? "1 serving" : tidy(label), grams });
  }
  // The usual serving first, and never the same amount twice.
  portions.sort((a, b) => Number(b.label === "1 serving") - Number(a.label === "1 serving"));
  const different = portions.filter((p, i) => portions.findIndex((q) => q.grams === p.grams) === i);
  return [
    ...different.slice(0, 4),
    { label: "1 oz", grams: 28.35 },
    { label: "100 g", grams: 100 },
  ];
}

function toFood(food: RawFood): FoundFood | null {
  const value = (...ids: number[]) =>
    ids
      .map((id) => food.foodNutrients.find((n) => n.nutrientId === id)?.value)
      .find((v) => v != null);
  const kcal = value(...ENERGY);
  // Without calories it is of no use here. More than pure fat is a mistake in the list.
  if (kcal == null || kcal > 910) return null;
  return {
    id: food.fdcId,
    name: tidy(food.description),
    brand: food.brandName || food.brandOwner ? tidy(food.brandName || food.brandOwner || "") : null,
    ingredients: food.ingredients?.slice(0, 3000) || null,
    portions: portionsOf(food),
    per100g: {
      kcal,
      protein: value(PROTEIN) ?? 0,
      carbs: value(CARBS) ?? 0,
      fat: value(FAT) ?? 0,
    },
  };
}

/** One request. Null when there was no reply at all. */
function ask(query: string, dataType: string[]) {
  return fetch(URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      // The shared key works, but only for a few searches an hour.
      "x-api-key": process.env["USDA_API_KEY"] || "DEMO_KEY",
    },
    body: JSON.stringify({ query, dataType, pageSize: PER_LIST, requireAllWords: true }),
    signal: AbortSignal.timeout(5000),
  }).catch(() => null);
}

async function search(query: string, dataType: string[]): Promise<FoundFood[]> {
  let response = await ask(query, dataType);
  // Their server is sometimes busy for a moment. The second time it nearly always answers.
  if (!response || response.status >= 500) response = await ask(query, dataType);
  if (!response?.ok) {
    // Never the answer itself: it can repeat the key.
    throw AppError.internal(`The food list did not answer (${response?.status ?? "no reply"})`);
  }
  const result = resultSchema.safeParse(await response.json());
  if (!result.success) throw AppError.internal("The food list changed its format");
  const seen = new Set<string>();
  return result.data.foods
    .map(toFood)
    .filter((food) => food !== null)
    .filter((food) => {
      const key = `${food.name}|${food.brand}`.toLowerCase();
      return !seen.has(key) && seen.add(key);
    });
}

/** The same words are looked up again and again, and the list hardly ever changes. */
const remembered = new Map<string, FoundFood[]>();
const REMEMBER = 500;

export async function findFoods(words: string): Promise<FoundFood[]> {
  const query = words.toLowerCase().replace(/\s+/g, " ").trim();
  const known = remembered.get(query);
  if (known) return known;
  // Plain food first: "banana" should not start with a banana flavored drink.
  const lists = await Promise.allSettled([search(query, PLAIN), search(query, BRANDED)]);
  const foods = lists.flatMap((list) => (list.status === "fulfilled" ? list.value : []));
  const failed = lists.find((list) => list.status === "rejected");
  // Half of the list is better than none, but it is not worth remembering.
  if (failed && foods.length === 0) throw failed.reason;
  if (failed) return foods;
  if (remembered.size >= REMEMBER) remembered.delete(remembered.keys().next().value!);
  remembered.set(query, foods);
  return foods;
}
