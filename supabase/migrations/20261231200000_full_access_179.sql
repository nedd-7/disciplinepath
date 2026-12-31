-- Full Access is now $179 a month with 4 in-person sessions (it was $125 with 20).
-- src/lib/plans.ts holds the same two numbers. Change both together.
CREATE OR REPLACE FUNCTION public.has_booking() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.member_plans
    WHERE user_id = auth.uid()
      AND monthly_amount >= 179
      AND (valid_until IS NULL OR valid_until > now())
  );
$$;

-- Four sessions a month, counted by the (UTC) month the session is in. Declined
-- and cancelled ones do not count.
CREATE OR REPLACE FUNCTION public.enforce_booking_limit() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  -- One request at a time per client, so two sent together cannot both pass.
  PERFORM pg_advisory_xact_lock(hashtextextended('session_bookings:' || NEW.client_id::text, 0));
  IF (
    SELECT count(*) FROM public.session_bookings
    WHERE client_id = NEW.client_id AND status IN ('requested', 'confirmed')
      AND date_trunc('month', starts_at, 'UTC') = date_trunc('month', NEW.starts_at, 'UTC')
  ) >= 4 THEN
    RAISE EXCEPTION 'monthly session limit reached' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END;
$$;
