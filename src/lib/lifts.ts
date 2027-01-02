/** The weights people lift, saved once a day for each exercise. */
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { todayKey } from "./dp-store";
import { kgToLb, lbToKg } from "./units";

export type Lift = { exercise: string; first: number; best: number; last: number };

const NO_WEIGHT =
  /plank|push-?\s?up|pull-?\s?up|chin-?\s?up|\bdips?\b|nordic|dead bug|bird dog|knee raise|leg raise|sit-?\s?up|crunch|mobility|stretch|\bbike|cycl|\brun|walk|sprint|rower|\bjump|bound|skip|burpee|bodyweight|cardio|zone 2|neck|swim|kick with a board|catch-up|backstroke|boxing|heavy bag|shuffle|defensive slide|skater|balance|crawl|court line|cones|\bjog|\bride\b|hollow|flutter|superman|climber|bridge|yoga|foam/i;

/** Whether it makes sense to ask for a weight. */
export const usesWeight = (exercise: string) =>
  /weighted|walking lunge/i.test(exercise) || !NO_WEIGHT.test(exercise);

/** For two dumbbells people count one, so the app says so. */
export const isPerHand = (exercise: string) =>
  /dumbbell|hammer curl|incline curl|lunge|split squat|farmer|carry/i.test(exercise);

const key = (userId: string) => ["lifts", userId];

/** All in pounds. */
export function useLifts(userId: string | undefined) {
  return useQuery({
    queryKey: key(userId ?? ""),
    enabled: Boolean(userId),
    queryFn: async (): Promise<Lift[]> => {
      const { data, error } = await supabase
        .from("lift_progress")
        .select("exercise, first_weight, best_weight, last_weight")
        .eq("user_id", userId!)
        .order("last_day", { ascending: false });
      if (error) throw error;
      return data.map((row) => ({
        exercise: row.exercise,
        first: kgToLb(Number(row.first_weight)),
        best: kgToLb(Number(row.best_weight)),
        last: kgToLb(Number(row.last_weight)),
      }));
    },
  });
}

/** Saves what they lifted today. Again on the same day replaces it, so a typo can be fixed. */
export function useSaveLifts(userId: string) {
  const queryClient = useQueryClient();
  return async (weights: Record<string, number>) => {
    const day = todayKey();
    const rows = Object.entries(weights).map(([exercise, lb]) => ({
      user_id: userId,
      exercise,
      day,
      weight: lbToKg(lb),
    }));
    if (rows.length === 0) return;
    const { error } = await supabase
      .from("lift_weights")
      .upsert(rows, { onConflict: "user_id,exercise,day" });
    if (error) throw error;
    void queryClient.invalidateQueries({ queryKey: key(userId) });
  };
}
