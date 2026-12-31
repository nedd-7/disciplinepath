/** Monthly plans, in dollars. Coaching starts at COACHING_MIN. */
export const PLANS = [
  { amount: 15, name: "Workouts", body: "Your training plan" },
  { amount: 30, name: "Workouts + Nutrition", body: "Training and food" },
  { amount: 45, name: "Coaching", body: "Adds check-ins and messages with your coach" },
  { amount: 179, name: "Full Access", body: "Adds 4 in-person sessions a month" },
  { amount: 299, name: "Full Access Plus", body: "Adds 8 in-person sessions a month" },
] as const;

export const PLAN_AMOUNTS = PLANS.map((plan) => plan.amount);

/** Meals and the food log. */
export const NUTRITION_MIN = 30;

/** The most a free week opens, whatever plan they picked. */
export const TRIAL_MAX = NUTRITION_MIN;

/**
 * The database enforces this same limit (see the has_coaching function in
 * supabase/migrations). Change both together.
 */
export const COACHING_MIN = 45;

/** In-person sessions. The database enforces it too (has_booking). */
export const BOOKING_MIN = 179;

/** In-person sessions included each month. The database enforces it too (enforce_booking_limit). */
export const sessionsPerMonth = (amount: number) => (amount >= 299 ? 8 : 4);
