-- A client who cancels a confirmed session less than 24 hours before it starts
-- still uses it up. A session the coach cancels never counts.
ALTER TABLE public.session_bookings ADD COLUMN late_cancel boolean NOT NULL DEFAULT false;

CREATE FUNCTION public.mark_late_cancel() RETURNS trigger
LANGUAGE plpgsql SET search_path = public
AS $$
BEGIN
  NEW.late_cancel := OLD.late_cancel OR (
    OLD.status = 'confirmed' AND NEW.status = 'cancelled'
    AND auth.uid() = OLD.client_id
    AND OLD.starts_at < now() + interval '24 hours'
  );
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.mark_late_cancel() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER session_bookings_late_cancel BEFORE UPDATE ON public.session_bookings
  FOR EACH ROW EXECUTE FUNCTION public.mark_late_cancel();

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
  -- Counted by the (UTC) month the session is in. Declined ones do not count, nor
  -- cancelled ones unless it was too late.
  IF (
    SELECT count(*) FROM public.session_bookings
    WHERE client_id = NEW.client_id AND (status IN ('requested', 'confirmed') OR late_cancel)
      AND date_trunc('month', starts_at, 'UTC') = date_trunc('month', NEW.starts_at, 'UTC')
  ) >= allowed THEN
    RAISE EXCEPTION 'monthly session limit reached' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END;
$$;
