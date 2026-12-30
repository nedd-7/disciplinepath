-- What people eat, saved with their account. Before, it lived on one phone only, and the coach
-- saw nothing but a number of calories.

-- Someone this coach takes care of, on a plan that includes coaching.
CREATE FUNCTION public.is_my_coaching_client(_client_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT public.is_my_client(_client_id) AND EXISTS (
    SELECT 1 FROM public.member_plans
    WHERE user_id = _client_id
      AND monthly_amount >= 45
      AND (valid_until IS NULL OR valid_until > now())
  )
$$;
REVOKE ALL ON FUNCTION public.is_my_coaching_client(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_my_coaching_client(uuid) TO authenticated, service_role;

CREATE TABLE public.food_log (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  -- Made on the phone, so saving the same food twice never counts it twice.
  id text NOT NULL CHECK (char_length(id) BETWEEN 1 AND 40),
  -- The day on the person's own clock.
  day date NOT NULL,
  meal text NOT NULL CHECK (char_length(meal) <= 24),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  kcal integer NOT NULL CHECK (kcal BETWEEN 0 AND 10000),
  protein integer NOT NULL CHECK (protein BETWEEN 0 AND 1000),
  carbs integer NOT NULL CHECK (carbs BETWEEN 0 AND 1000),
  fat integer NOT NULL CHECK (fat BETWEEN 0 AND 1000),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, id)
);
CREATE INDEX food_log_by_day ON public.food_log (user_id, day DESC, created_at DESC);
REVOKE ALL ON public.food_log FROM anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.food_log TO authenticated;
GRANT ALL ON public.food_log TO service_role;
ALTER TABLE public.food_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "View food" ON public.food_log FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.is_my_coaching_client(user_id));
CREATE POLICY "Add own food" ON public.food_log FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Remove own food" ON public.food_log FOR DELETE TO authenticated
  USING (auth.uid() = user_id);
