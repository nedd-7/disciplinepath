-- Full Access Plus: $299 a month with 8 in-person sessions. Full Access keeps 4.
-- sessionsPerMonth in src/lib/plans.ts holds the same numbers. Change both together.
CREATE OR REPLACE FUNCTION public.enforce_booking_limit() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  allowed integer;
BEGIN
  -- One request at a time per client, so two sent together cannot both pass.
  PERFORM pg_advisory_xact_lock(hashtextextended('session_bookings:' || NEW.client_id::text, 0));
  SELECT CASE WHEN EXISTS (
    SELECT 1 FROM public.member_plans
    WHERE user_id = NEW.client_id
      AND monthly_amount >= 299
      AND (valid_until IS NULL OR valid_until > now())
  ) THEN 8 ELSE 4 END INTO allowed;
  -- Counted by the (UTC) month the session is in. Declined and cancelled ones do not count.
  IF (
    SELECT count(*) FROM public.session_bookings
    WHERE client_id = NEW.client_id AND status IN ('requested', 'confirmed')
      AND date_trunc('month', starts_at, 'UTC') = date_trunc('month', NEW.starts_at, 'UTC')
  ) >= allowed THEN
    RAISE EXCEPTION 'monthly session limit reached' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END;
$$;
