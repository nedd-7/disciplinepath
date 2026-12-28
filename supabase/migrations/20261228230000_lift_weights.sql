-- The weight someone used for an exercise, one per day, so they can see themselves get stronger.
CREATE TABLE public.lift_weights (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exercise text NOT NULL CHECK (char_length(exercise) BETWEEN 1 AND 120),
  -- The day on the person's own clock.
  day date NOT NULL,
  -- In kilos, like every weight in the database.
  weight numeric NOT NULL CHECK (weight > 0 AND weight <= 1000),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, exercise, day)
);
REVOKE ALL ON public.lift_weights FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.lift_weights TO authenticated;
GRANT ALL ON public.lift_weights TO service_role;
ALTER TABLE public.lift_weights ENABLE ROW LEVEL SECURITY;
CREATE POLICY "View lift weights" ON public.lift_weights FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.is_my_client(user_id));
CREATE POLICY "Clients add own lift weights" ON public.lift_weights FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Clients update own lift weights" ON public.lift_weights FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- One line for each exercise: where they started, the best, and the last time.
-- security_invoker keeps the rules of the table above.
CREATE VIEW public.lift_progress WITH (security_invoker = true) AS
SELECT
  user_id,
  exercise,
  (array_agg(weight ORDER BY day))[1] AS first_weight,
  max(weight) AS best_weight,
  (array_agg(weight ORDER BY day DESC))[1] AS last_weight,
  max(day) AS last_day
FROM public.lift_weights
GROUP BY user_id, exercise;
REVOKE ALL ON public.lift_progress FROM anon, authenticated;
GRANT SELECT ON public.lift_progress TO authenticated;
GRANT ALL ON public.lift_progress TO service_role;
