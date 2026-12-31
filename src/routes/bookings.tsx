import * as React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Clock, X } from "lucide-react";
import { toast } from "sonner";
import { AppShell, LoadingScreen, useDPGate } from "@/components/dp/app-shell";
import {
  CoachCalendar,
  CoachHoursForm,
  CoachRequests,
  Place,
} from "@/components/dp/coach-sessions";
import { CoachingLocked, SampleRows } from "@/components/dp/coaching-locked";
import {
  BigCheck,
  Choice,
  ChoiceRow,
  MAIN_BUTTON,
  PlainField,
  SOFT_BUTTON,
} from "@/components/dp/plain";
import { Calendar } from "@/components/ui/calendar";
import { useAuth } from "@/lib/auth-context";
import {
  atTime,
  downloadCalendarFile,
  formatDay,
  formatTime,
  isLateToCancel,
  isOpen,
  PLACES,
  sessionsInMonth,
  useBookings,
  useCancelBooking,
  useCoachHours,
  useFullSessions,
  useRequestBooking,
  type Booking,
} from "@/lib/bookings";
import { usePlanAccess } from "@/lib/coaching";
import { useDP } from "@/lib/dp-store";
import { useBilling } from "@/hooks/use-billing";
import { BOOKING_MIN, sessionsPerMonth } from "@/lib/plans";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/bookings")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Book a session — DP" },
      { name: "description", content: "Book an in-person session with your DP coach." },
    ],
  }),
  component: BookingsPage,
});

const STATUS_LABEL: Record<string, string> = {
  requested: "Waiting",
  confirmed: "Confirmed",
  declined: "Cancelled",
  cancelled: "Cancelled",
};

function BookingsPage() {
  const { ready, allowed } = useDPGate();
  const { state } = useDP();
  const { user } = useAuth();
  if (!ready || !allowed) return <LoadingScreen />;
  const isCoach = state.user?.role === "coach";

  return (
    <AppShell>
      <h1 className="dp-wide text-3xl">{isCoach ? "Bookings" : "Book"}</h1>
      <div className="mt-6">
        {isCoach ? <CoachBookings userId={user?.id} /> : <ClientBookings userId={user?.id} />}
      </div>
    </AppShell>
  );
}

function ClientBookings({ userId }: { userId: string | undefined }) {
  const access = usePlanAccess(BOOKING_MIN);
  const plan = useBilling().data?.access ?? 0;
  const bookings = useBookings(userId);

  return (
    <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
      <MySessions query={bookings} />
      {userId && access.isLoading ? (
        <p className="text-muted-foreground">Checking your plan…</p>
      ) : access.isError ? (
        <p className="text-muted-foreground">
          Your plan could not be checked. Refresh the page to try again.
        </p>
      ) : access.data ? (
        <RequestForm
          userId={userId!}
          bookings={bookings.data ?? []}
          limit={sessionsPerMonth(plan)}
        />
      ) : (
        <CoachingLocked feature="In-person sessions" from={BOOKING_MIN}>
          <SampleRows rows={["Saturday, 10 AM", "City Gym", "Confirmed", "Add to calendar"]} />
        </CoachingLocked>
      )}
    </div>
  );
}

/** The new sessions appear above "Sent", which would push it off a phone screen. */
const bringIntoView = (element: HTMLElement | null) => element?.scrollIntoView({ block: "center" });

function RequestForm({
  userId,
  bookings,
  limit,
}: {
  userId: string;
  bookings: Booking[];
  limit: number;
}) {
  const request = useRequestBooking(userId);
  const fullSessions = useFullSessions(userId);
  const hours = useCoachHours(userId);
  const daysOff = [0, 1, 2, 3, 4, 5, 6].filter((d) => !hours.data?.days.includes(d));
  const [days, setDays] = React.useState<Date[]>([]);
  const [time, setTime] = React.useState("");
  const [place, setPlace] = React.useState<(typeof PLACES)[number] | null>(null);
  const [address, setAddress] = React.useState("");
  const [sent, setSent] = React.useState<{ at: Date[]; location: string } | null>(null);

  const mine = new Set(bookings.filter(isOpen).map((b) => new Date(b.starts_at).getTime()));
  const isTaken = (at: Date) =>
    at.getTime() <= Date.now() ||
    mine.has(at.getTime()) ||
    Boolean(fullSessions.data?.includes(at.getTime()));

  const startsAt = time
    ? days.map((day) => atTime(day, time)).sort((a, b) => a.getTime() - b.getTime())
    : [];
  // Two months can be picked at once, and each has its own limit.
  const months = (days.length > 0 ? days : [new Date()]).map((day) => atTime(day, time || "12:00"));
  const picked = (at: Date) =>
    days.length === 0
      ? 0
      : months.filter((m) => m.toISOString().slice(0, 7) === at.toISOString().slice(0, 7)).length;
  const full = months.some((at) => sessionsInMonth(bookings, at) + picked(at) > limit);
  const used = sessionsInMonth(bookings, months[0]!);
  const takenAt = (option: string) => days.filter((day) => isTaken(atTime(day, option)));

  // The gym in their building is at their own address too.
  const atAddress = place === "Home" || place === "Building gym";

  const pickPlace = (next: (typeof PLACES)[number]) => {
    setPlace(next);
    // The same place as last time, so it is typed once.
    const last = [...bookings].reverse().find((b) => b.location.startsWith(`${next}: `));
    setAddress(last ? last.location.slice(next.length + 2) : "");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (startsAt.length === 0 || !place) return;
    if (startsAt.some(isTaken)) {
      toast.error("That time is taken. Pick another one.");
      return;
    }
    const location = `${place}: ${address.trim()}`;
    request.mutate(
      { startsAt, location, limit },
      {
        onSuccess: () => {
          setSent({ at: startsAt, location });
          setDays([]);
          setTime("");
        },
        onError: (error) => toast.error(error.message),
      },
    );
  };

  if (sent) {
    return (
      <div ref={bringIntoView} className="flex flex-col gap-4 py-8 text-center" role="status">
        <BigCheck />
        <h2 className="dp-wide mt-2 text-3xl">Sent</h2>
        <p className="text-lg text-muted-foreground">
          {sent.at.map((at) => (
            <span key={at.getTime()} className="block">
              {formatDay(at)}, {formatTime(at)}
            </span>
          ))}
          {sent.location}
        </p>
        <p>Your coach answers next.</p>
        <button type="button" className={cn(MAIN_BUTTON, "mt-4")} onClick={() => setSent(null)}>
          Done
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <Calendar
        mode="multiple"
        selected={days}
        onSelect={(next = []) => {
          setDays(next);
          if (time && next.some((day) => isTaken(atTime(day, time)))) setTime("");
        }}
        disabled={[{ before: new Date() }, { dayOfWeek: daysOff }]}
        showOutsideDays={false}
        className="w-full p-0 text-base [--cell-size:2.9rem] [&_button[data-selected-single=true]]:rounded-full! [&_button[data-selected-single=true]]:font-bold"
        classNames={{ root: "w-full", today: "font-bold underline underline-offset-4" }}
      />

      <div role="group" aria-label="Time" className="grid grid-cols-3 gap-2">
        {(hours.data?.times ?? []).map((option) => {
          const taken = takenAt(option).length > 0;
          return (
            <Choice
              key={option}
              active={time === option}
              disabled={taken}
              className={cn(taken && "text-neutral-400 line-through hover:bg-neutral-100")}
              onClick={() => setTime(option)}
            >
              {formatTime(atTime(new Date(), option))}
            </Choice>
          );
        })}
      </div>

      <ChoiceRow
        label="Where"
        options={PLACES.map((value) => ({ value, label: value === "Home" ? "At home" : value }))}
        value={place}
        onPick={pickPlace}
      />
      {place && (
        <PlainField
          id="booking-location"
          label={atAddress ? "Your address" : `Which ${place.toLowerCase()}?`}
          required
          maxLength={200}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          autoComplete={atAddress ? "street-address" : "off"}
        />
      )}

      <div>
        <button
          type="submit"
          className={MAIN_BUTTON}
          disabled={startsAt.length === 0 || !place || !address.trim() || full || request.isPending}
        >
          {request.isPending
            ? "Sending…"
            : startsAt.length > 1
              ? `Book ${startsAt.length} sessions`
              : "Book"}
        </button>
        <p className="mt-3 text-center text-sm text-muted-foreground" aria-live="polite">
          {full
            ? `That is more than your ${limit} sessions for the month.`
            : `${used} of ${limit} sessions used`}
        </p>
        <ul className="mt-5 space-y-1 text-center text-sm text-muted-foreground">
          <li>Be on time. Over 15 minutes late counts as used.</li>
          <li>Cancel at least 24 hours before, or it counts as used.</li>
          <li>Unused sessions don't move to next month.</li>
        </ul>
      </div>
    </form>
  );
}

/** The answer of the coach, easy to see from far away. */
function Answer({ status, late }: { status: string; late: boolean }) {
  const yes = status === "confirmed";
  if (yes && late) {
    return (
      <p className="flex shrink-0 items-center gap-1.5 rounded-full bg-orange-400 px-4 py-2 font-semibold text-black">
        <Clock className="size-4" aria-hidden />
        Late
      </p>
    );
  }
  const Icon = yes ? Check : status === "requested" ? Clock : X;
  return (
    <p
      className={cn(
        "flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 font-semibold",
        yes ? "bg-black text-gold" : "bg-neutral-100 text-black",
      )}
    >
      <Icon className="size-4" aria-hidden />
      {STATUS_LABEL[status] ?? status}
    </p>
  );
}

const SHOWN_AT_FIRST = 3;

/** Yes first, then waiting, then no. The latest answer comes first in each. */
const placeOf = ({ status }: Booking) =>
  status === "confirmed" ? 0 : status === "requested" ? 1 : 2;
const byAnswer = (a: Booking, b: Booking) =>
  placeOf(a) - placeOf(b) ||
  (a.status === "requested" ? 0 : Date.parse(b.updated_at) - Date.parse(a.updated_at));

/** First on the page, so people see at once if their coach said yes. */
function MySessions({ query }: { query: ReturnType<typeof useBookings> }) {
  const cancel = useCancelBooking();
  const [all, setAll] = React.useState(false);
  const now = Date.now();
  const upcoming = (query.data ?? [])
    .filter((b) => new Date(b.ends_at).getTime() > now)
    .sort(byAnswer);
  const shown = all ? upcoming : upcoming.slice(0, SHOWN_AT_FIRST);

  return (
    <section
      className={cn("lg:order-last", !query.isError && upcoming.length === 0 && "max-lg:hidden")}
    >
      <h2 className="dp-wide text-xl">Your sessions</h2>
      {query.isError ? (
        <p className="mt-3 text-muted-foreground">
          Sessions could not load. Refresh the page to try again.
        </p>
      ) : upcoming.length === 0 ? (
        <p className="mt-3 text-muted-foreground">{query.isLoading ? "Loading…" : "None yet."}</p>
      ) : (
        <ul className="mt-2 divide-y divide-border">
          {shown.map((booking) => (
            <li key={booking.id} className="py-5">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <p className="text-lg font-semibold">
                  {formatDay(booking.starts_at)}, {formatTime(booking.starts_at)}
                </p>
                <Answer status={booking.status} late={booking.is_late} />
              </div>
              <Place location={booking.location} />
              {booking.late_cancel && (
                <p className="text-muted-foreground">
                  {booking.is_late
                    ? "More than 15 minutes late. It counts as used."
                    : "Cancelled too late. It counts as used."}
                </p>
              )}
              {booking.coach_reply && (
                <p translate="no" className="mt-1 rounded-2xl bg-muted p-3">
                  {booking.coach_reply}
                </p>
              )}
              {isOpen(booking) && (
                <div className="mt-3 flex gap-2">
                  {booking.status === "confirmed" && (
                    <button
                      type="button"
                      className={cn(SOFT_BUTTON, "min-h-12")}
                      onClick={() => downloadCalendarFile(booking)}
                    >
                      Add to calendar
                    </button>
                  )}
                  <button
                    type="button"
                    className={cn(SOFT_BUTTON, "min-h-12")}
                    disabled={cancel.isPending}
                    onClick={() => {
                      const question = isLateToCancel(booking)
                        ? "It starts in less than 24 hours, so it still counts as one of your sessions. Cancel it?"
                        : "Cancel this session?";
                      if (!window.confirm(question)) return;
                      cancel.mutate(booking.id, {
                        onSuccess: () => toast.success("Session cancelled."),
                        onError: () => toast.error("It was not cancelled. Please try again."),
                      });
                    }}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {upcoming.length > SHOWN_AT_FIRST && (
        <button
          type="button"
          className="mt-1 min-h-12 w-full font-semibold underline underline-offset-4"
          onClick={() => setAll(!all)}
        >
          {all ? "Show less" : `Show all ${upcoming.length}`}
        </button>
      )}
    </section>
  );
}

function CoachBookings({ userId }: { userId: string | undefined }) {
  return (
    <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
      <div className="space-y-12">
        <CoachRequests userId={userId} />
        <CoachHoursForm userId={userId} />
      </div>
      <CoachCalendar userId={userId} />
    </div>
  );
}
