/** In-person sessions between a client and their coach. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { dateLocale } from "@/lib/i18n";

export type Booking = Database["public"]["Tables"]["session_bookings"]["Row"];
export type BookingAnswer = "confirmed" | "declined" | "cancelled";

export type CoachHours = {
  /** Days with sessions. 0 is Sunday. */
  days: number[];
  /** Start times, in 24-hour time. */
  times: string[];
};
/** Suggested until the coach sets their own on the bookings page. */
export const DEFAULT_HOURS: CoachHours = {
  days: [1, 2, 3, 4, 5, 6],
  times: ["07:00", "08:00", "09:00", "20:00", "21:00", "22:00"],
};
export const SESSION_MINUTES = 60;
export const PLACES = ["Gym", "Court", "Home", "Building gym", "Park"] as const;

/** The coach already has a different session that overlaps this one. */
const OVERLAP = "23P01";
/** This person already asked for the same time. */
const ALREADY_ASKED = "23505";
/** A limit was reached: sessions this month, or people in one session. */
const LIMIT_REACHED = "P0001";

export const formatDay = (at: string | Date) =>
  new Date(at).toLocaleDateString(dateLocale(), {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
export const formatTime = (at: string | Date) =>
  new Date(at)
    .toLocaleTimeString(dateLocale(), { hour: "numeric", minute: "2-digit" })
    .replace(/:00(?= ?[AP]M)/, "");

export const isOpen = (b: Booking) => b.status === "requested" || b.status === "confirmed";

/** Cancelling a confirmed session later than this still uses it up. The database decides. */
const CANCEL_HOURS = 24;
export const isLateToCancel = (b: Booking) =>
  b.status === "confirmed" && Date.parse(b.starts_at) - Date.now() < CANCEL_HOURS * 3_600_000;

/** A client this late has missed the session: the coach can cancel it and it counts as used. */
const MAX_LATE_MINUTES = 15;
export const hasStarted = (b: Booking) => Date.parse(b.starts_at) <= Date.now();
export const isTooLate = (b: Booking) =>
  b.is_late && Date.now() - Date.parse(b.starts_at) >= MAX_LATE_MINUTES * 60_000;

/** Sessions used in the same (UTC) month as `date`: requested, confirmed or cancelled too late. */
export function sessionsInMonth(bookings: Booking[], date: Date): number {
  const month = date.toISOString().slice(0, 7);
  return bookings.filter(
    (b) =>
      (isOpen(b) || b.late_cancel) && new Date(b.starts_at).toISOString().slice(0, 7) === month,
  ).length;
}

/**
 * Sessions from the start of this month on, soonest first. Clients get their
 * own and coaches get everyone's: the database decides.
 */
export function useBookings(userId: string | null | undefined) {
  return useQuery({
    queryKey: ["bookings", userId],
    enabled: Boolean(userId),
    refetchInterval: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("session_bookings")
        .select("*")
        .gte("starts_at", `${new Date().toISOString().slice(0, 7)}-01T00:00:00Z`)
        .order("starts_at")
        .limit(1000);
      if (error) throw error;
      return data;
    },
  });
}

/** When the coach trains people. Clients get their own coach's hours: the database decides. */
export function useCoachHours(userId: string | null | undefined) {
  return useQuery({
    queryKey: ["bookings", "hours", userId],
    enabled: Boolean(userId),
    staleTime: 60_000,
    queryFn: async (): Promise<CoachHours> => {
      const { data, error } = await supabase
        .from("coach_hours")
        .select("days, times")
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data ?? DEFAULT_HOURS;
    },
  });
}

export function useSaveCoachHours(coachId: string | null | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (hours: CoachHours) => {
      if (!coachId) throw new Error("Sign in again to change your hours.");
      const { error } = await supabase
        .from("coach_hours")
        .upsert({ coach_id: coachId, days: hours.days, times: hours.times });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["bookings", "hours"] }),
  });
}

/** A day at a start time such as "07:00". */
export function atTime(day: Date, time: string) {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  const at = new Date(day);
  at.setHours(hours, minutes, 0, 0);
  return at;
}

/** Times that already have two people, as timestamps. Never says who. */
export function useFullSessions(userId: string | null | undefined) {
  return useQuery({
    queryKey: ["bookings", "full", userId],
    enabled: Boolean(userId),
    refetchInterval: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("full_sessions");
      if (error) throw error;
      return data.map((at) => new Date(at).getTime());
    },
  });
}

/** Best effort: the booking is saved either way, and both see it in the app. */
const tellTheOther = (id: string) =>
  void apiClient.post("/v1/bookings/notify", { id }).catch(() => undefined);

export function useRequestBooking(userId: string | null | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    /** All of them or none, so nobody ends up with half of what they asked for. */
    mutationFn: async (input: { startsAt: Date[]; location: string; limit: number }) => {
      if (!userId) throw new Error("Sign in to book a session.");
      const { data, error } = await supabase
        .from("session_bookings")
        .insert(
          input.startsAt.map((at) => ({
            client_id: userId,
            starts_at: at.toISOString(),
            ends_at: new Date(at.getTime() + SESSION_MINUTES * 60_000).toISOString(),
            location: input.location,
          })),
        )
        .select("id");
      if (error?.code === ALREADY_ASKED) throw new Error("You already asked for that time.");
      if (error?.code === LIMIT_REACHED) {
        throw new Error(`You have used your ${input.limit} sessions for that month.`);
      }
      if (error) throw new Error("Your request was not sent. Please try again.");
      // One message to the coach, however many days it is.
      if (data[0]) tellTheOther(data[0].id);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["bookings"] }),
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("session_bookings")
        .update({ status: "cancelled" })
        .eq("id", id);
      if (error) throw error;
      tellTheOther(id);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["bookings"] }),
  });
}

export function useAnswerBooking(coachId: string | null | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; status: BookingAnswer; comment?: string }) => {
      if (!coachId) throw new Error("Sign in again to answer bookings.");
      const { error } = await supabase
        .from("session_bookings")
        .update({
          status: input.status,
          coach_id: coachId,
          ...(input.comment ? { coach_reply: input.comment } : {}),
        })
        .eq("id", input.id);
      if (error?.code === OVERLAP) {
        throw new Error("You already have another session at that time.");
      }
      if (error?.code === LIMIT_REACHED) throw new Error("That session already has two people.");
      if (error) throw new Error("That did not save. Please try again.");
      tellTheOther(input.id);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["bookings"] }),
  });
}

/** The coach marks a client as late, or takes it back. The client sees it. */
export function useMarkLate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; isLate: boolean }) => {
      const { error } = await supabase
        .from("session_bookings")
        .update({ is_late: input.isLate })
        .eq("id", input.id);
      if (error) throw new Error("That did not save. Please try again.");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["bookings"] }),
  });
}

/** Puts a confirmed session in the person's own calendar app. */
export function downloadCalendarFile(booking: Booking) {
  const stamp = (at: string | Date) => new Date(at).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const text = (value: string) =>
    value.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, "\\n");
  const file = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//DP//Sessions//EN",
    "BEGIN:VEVENT",
    `UID:${booking.id}@dp`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(booking.starts_at)}`,
    `DTEND:${stamp(booking.ends_at)}`,
    "SUMMARY:Training session",
    `LOCATION:${text(booking.location)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([file], { type: "text/calendar" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "training-session.ics";
  link.click();
  URL.revokeObjectURL(url);
}
