/** Foods from the big public list (USDA FoodData Central), found by our server. */
export type Portion = { label: string; grams: number };
export type FoundFood = {
  id: number;
  name: string;
  brand: string | null;
  /** On packaged food. Checked for allergies, together with the name. */
  ingredients: string | null;
  portions: Portion[];
  per100g: { kcal: number; protein: number; carbs: number; fat: number };
};

/** Shorter would match half of the list. */
export const MIN_SEARCH = 3;

export function amountOf(food: FoundFood, grams: number) {
  const of = (per100: number) => Math.round((per100 * grams) / 100);
  const { kcal, protein, carbs, fat } = food.per100g;
  return { kcal: of(kcal), protein: of(protein), carbs: of(carbs), fat: of(fat) };
}
