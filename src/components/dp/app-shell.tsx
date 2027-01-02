import * as React from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Apple,
  CalendarCheck,
  CalendarPlus,
  Dumbbell,
  Home,
  LogOut,
  Menu,
  Settings,
  MessageSquare,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useDP } from "@/lib/dp-store";
import { hasAccess } from "@/lib/dp-access";
import { cn } from "@/lib/utils";
import { SUPPORT_EMAIL } from "@/lib/support";
import { DPMark, MotivationSplash } from "./motivation";
import { DPErrorBoundary } from "./error-boundary";
import { BackButton } from "./plain";

const CLIENT_TABS = [
  { to: "/dashboard", label: "Home", icon: Home },
  { to: "/workouts", label: "Workout", icon: Dumbbell },
  { to: "/nutrition", label: "Food", icon: Apple },
  { to: "/messages", label: "Chat", icon: MessageSquare },
] as const;

const COACH_TABS = [
  { to: "/coach", label: "Home", icon: Home },
  { to: "/clients", label: "Clients", icon: Users },
  { to: "/bookings", label: "Bookings", icon: CalendarPlus },
  { to: "/messages", label: "Chat", icon: MessageSquare },
] as const;

const CLIENT_NAV = [
  ...CLIENT_TABS,
  { to: "/checkins", label: "Check-in", icon: CalendarCheck },
  { to: "/bookings", label: "Book", icon: CalendarPlus },
  { to: "/privacy", label: "Privacy & data", icon: ShieldCheck },
] as const;

const COACH_NAV = [
  ...COACH_TABS,
  { to: "/privacy", label: "Privacy & data", icon: ShieldCheck },
] as const;

export function AppShell({
  back = true,
  children,
}: {
  /** False when the page has its own way back. */
  back?: boolean;
  children: React.ReactNode;
}) {
  const { state, signOut } = useDP();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isCoach = state.user?.role === "coach";
  // Navigation unlocks once the client has paid or started the trial.
  const funnelComplete = isCoach || hasAccess(state.client.payment);
  const nav = isCoach ? COACH_NAV : funnelComplete ? CLIENT_NAV : [];
  const tabs = isCoach ? COACH_TABS : CLIENT_TABS;
  const home = isCoach ? "/coach" : "/dashboard";

  const links = (onClick?: () => void) =>
    nav.map((n) => (
      <Link
        key={n.to}
        to={n.to}
        onClick={onClick}
        className={cn(
          "flex min-h-11 items-center px-3 py-2 text-sm font-medium transition-colors",
          pathname === n.to
            ? "border-b-2 border-gold text-gold"
            : "border-b-2 border-transparent text-neutral-300 hover:text-white",
        )}
      >
        {n.label}
      </Link>
    ));

  const drawerLinks = (onClick?: () => void) =>
    nav.map((n) => {
      const Icon = n.icon;
      const active = pathname === n.to;
      return (
        <Link
          key={n.to}
          to={n.to}
          onClick={onClick}
          className={cn(
            "flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
            active
              ? "bg-muted text-foreground"
              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
          )}
        >
          <Icon className="h-4 w-4 shrink-0" />
          {n.label}
        </Link>
      );
    });

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 bg-black text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-4">
          <Link to={home} className="flex items-center gap-2">
            <span className="dp-wide text-2xl uppercase text-gold">Discipline</span>
            {isCoach && <span className="text-sm text-white">Coach</span>}
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">{links()}</nav>

          <div className="flex items-center sm:gap-2">
            <span translate="no" className="hidden text-xs text-neutral-300 lg:inline">
              {state.user?.name}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-11 w-11 hover:bg-white/10 hover:text-white"
              aria-label="Settings"
              onClick={() => navigate({ to: "/settings" })}
            >
              <Settings className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="min-h-11 px-2.5 hover:bg-white/10 hover:text-white sm:px-3"
              aria-label="Log out"
              onClick={() => {
                signOut();
                navigate({ to: "/auth" });
              }}
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Log out</span>
            </Button>
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11 hover:bg-white/10 hover:text-white lg:hidden"
                  aria-label="Open menu"
                >
                  <Menu className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72">
                <SheetTitle className="px-4 pt-4 text-base font-semibold">DP Navigation</SheetTitle>
                <div className="mt-4 flex flex-col gap-1 px-3">{drawerLinks()}</div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main id="dp-main" className="mx-auto max-w-6xl px-4 py-6 pb-28 lg:pb-6">
        {back && pathname !== home && <BackButton home={home} />}
        <DPErrorBoundary>{children}</DPErrorBoundary>
      </main>

      <footer className="mt-12 bg-black py-8 pb-24 text-neutral-300 lg:pb-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 text-xs">
          <Link
            to={home}
            // Already on the home page, so go to the top of it.
            onClick={() => window.scrollTo({ top: 0 })}
            className="dp-wide mb-2 block w-fit text-[2.5rem] uppercase leading-none text-gold lg:text-6xl"
          >
            Discipline
          </Link>
          <p className="w-fit rounded-full border border-gold px-3 py-1.5 font-semibold text-gold">
            Food data from USDA
          </p>
          <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
            <span>©2026 DP</span>
            <Link to="/terms" className="underline underline-offset-2 hover:text-white">
              Terms
            </Link>
            <Link to="/privacy-policy" className="underline underline-offset-2 hover:text-white">
              Privacy
            </Link>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="underline underline-offset-2 hover:text-white"
            >
              Help
            </a>
          </p>
          {/* The license of the exercise pictures needs this link, in these words. */}
          <a
            href="https://repdb.co"
            target="_blank"
            rel="noopener nofollow"
            className="mt-4 w-fit text-[11px] text-neutral-400"
          >
            Exercise data by RepDB (repdb.co)
          </a>
        </div>
      </footer>

      {nav.length > 0 && (
        <nav
          aria-label="Primary"
          className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 backdrop-blur lg:hidden"
          style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        >
          <div className="mx-auto grid max-w-md grid-cols-4">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = pathname === tab.to;
              return (
                <Link
                  key={tab.to}
                  to={tab.to}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition-colors",
                    active ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}

/** Client-side gate: sends users to the right step of the funnel. */
export function useDPGate(
  opts: { requireRole?: "client" | "coach"; requireFunnel?: boolean } = {},
) {
  const { ready, authReady, state } = useDP();
  const navigate = useNavigate();
  const { requireRole, requireFunnel = true } = opts;
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // authReady: the signed-in session and the account's stored assessment have
  // finished loading. Without it, a returning user on a fresh device is
  // bounced to /auth before hydration completes.
  const settled = ready && authReady;

  React.useEffect(() => {
    if (!settled) return;
    if (!state.user) {
      navigate({ to: "/auth" });
      return;
    }
    if (requireRole && state.user.role !== requireRole) {
      navigate({ to: state.user.role === "coach" ? "/coach" : "/dashboard" });
      return;
    }
    if (requireFunnel && state.user.role === "client") {
      const c = state.client;
      // Payment (or the trial) unlocks the app; unpaid clients go to subscribe.
      if (!hasAccess(c.payment)) navigate({ to: "/subscribe" });
      // Nobody trains before they answer the health questions and sign. Their
      // own data and settings stay open.
      else if (pathname !== "/settings" && pathname !== "/privacy") {
        if (!c.onboarding) navigate({ to: "/onboarding" });
        else if (!c.waiver) navigate({ to: "/waiver" });
      }
    }
  }, [settled, state, navigate, requireRole, requireFunnel, pathname]);

  return { ready: settled, state, allowed: settled && !!state.user };
}

export function LoadingScreen({ label = "Loading DP…" }: { label?: string }) {
  return <MotivationSplash label={label} />;
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-border bg-card/50 px-6 py-12 text-center">
      <DPMark />
      <h3 className="dp-display mt-3 text-base font-bold">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
