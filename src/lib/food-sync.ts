/** The food log in the database. The phone keeps a copy, so logging works without internet too. */
import { supabase } from "@/integrations/supabase/client";
import type { ClientState, FoodEntry } from "./dp-types";

/** As many as the phone keeps. */
export const MAX_FOOD = 500;

type FoodRow = Omit<FoodEntry, "date" | "saved"> & { day: string };
const COLUMNS = "id, day, meal, name, kcal, protein, carbs, fat";

const toEntry = ({ day, ...row }: FoodRow): FoodEntry => ({ ...row, date: day, saved: true });

/** Null when it could not be read. That is not the same as nothing eaten. */
export async function fetchFood(userId: string): Promise<FoodEntry[] | null> {
  const { data, error } = await supabase
    .from("food_log")
    .select(COLUMNS)
    .eq("user_id", userId)
    .order("day", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(MAX_FOOD);
  return error ? null : data.map(toEntry);
}

export type FoodPart = Pick<ClientState, "food" | "foodOwner" | "foodToDelete">;

/**
 * Puts the account's food together with what this phone could not send yet.
 * `lastUser` is who was logged in before: food without an owner is theirs.
 */
export function mergeFood(
  phone: FoodPart,
  account: FoodEntry[] | null,
  userId: string,
  lastUser: string | undefined,
): FoodPart {
  // Two people can share a phone. Nobody gets the food of the other one.
  const mine = (phone.foodOwner ?? lastUser) === userId;
  const kept = mine ? phone : { food: [], foodToDelete: [] };
  if (!account) return { ...kept, foodOwner: userId };
  const waiting = kept.food.filter((entry) => !entry.saved);
  const hidden = new Set([...kept.foodToDelete, ...waiting.map((entry) => entry.id)]);
  return {
    food: [...waiting, ...account.filter((entry) => !hidden.has(entry.id))].slice(0, MAX_FOOD),
    foodToDelete: kept.foodToDelete,
    foodOwner: userId,
  };
}

/** Sends what is waiting. Throws when it did not arrive, and then it stays waiting. */
export async function sendFood(userId: string, added: FoodEntry[], removed: string[]) {
  if (added.length > 0) {
    const { error } = await supabase.from("food_log").upsert(
      added.map(({ id, date, meal, name, kcal, protein, carbs, fat }) => ({
        user_id: userId,
        id,
        day: date.slice(0, 10),
        meal,
        name: name || "Food",
        kcal: Math.round(kcal),
        protein: Math.round(protein),
        carbs: Math.round(carbs),
        fat: Math.round(fat),
      })),
      { onConflict: "user_id,id", ignoreDuplicates: true },
    );
    if (error) throw error;
  }
  if (removed.length > 0) {
    const { error } = await supabase
      .from("food_log")
      .delete()
      .eq("user_id", userId)
      .in("id", removed);
    if (error) throw error;
  }
}

/** One client's food in a number of days, for their coach. */
export async function fetchClientFood(clientId: string, from: string, to: string) {
  const { data, error } = await supabase
    .from("food_log")
    .select(COLUMNS)
    .eq("user_id", clientId)
    .gte("day", from)
    .lte("day", to)
    .order("created_at");
  if (error) throw error;
  return data.map(toEntry);
}
