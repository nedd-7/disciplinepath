-- The coach marks a client as late once the session has started. Cancelled from
-- 15 minutes after the start, a late client's session counts as used.
ALTER TABLE public.session_bookings ADD COLUMN is_late boolean NOT NULL DEFAULT false;
GRANT UPDATE (is_late) ON public.session_bookings TO authenticated;

CREATE OR REPLACE FUNCTION public.mark_late_cancel() RETURNS trigger
LANGUAGE plpgsql SET search_path = public
AS $$
BEGIN
  -- Only the coach says who is late, and not before the session starts.
  IF auth.uid() = OLD.client_id THEN
    NEW.is_late := OLD.is_late;
  ELSIF OLD.starts_at > now() THEN
    NEW.is_late := false;
  END IF;
  NEW.late_cancel := OLD.late_cancel OR (
    OLD.status = 'confirmed' AND NEW.status = 'cancelled' AND (
      (auth.uid() = OLD.client_id AND OLD.starts_at < now() + interval '24 hours')
      OR (NEW.is_late AND OLD.starts_at <= now() - interval '15 minutes')
    )
  );
  RETURN NEW;
END;
$$;
