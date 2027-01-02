import * as React from "react";
import { Pause, Play } from "lucide-react";
import basketball from "@/assets/opening/basketball.jpg";
import bike from "@/assets/opening/bike.jpg";
import cycling from "@/assets/opening/cycling.jpg";
import football from "@/assets/opening/football.jpg";
import lunge from "@/assets/opening/lunge.jpg";
import press from "@/assets/opening/press.jpg";
import pull from "@/assets/opening/pull.jpg";
import running from "@/assets/opening/running.jpg";
import soccer from "@/assets/opening/soccer.jpg";
import squat from "@/assets/opening/squat.jpg";
import swimming from "@/assets/opening/swimming.jpg";
import tennis from "@/assets/opening/tennis.jpg";
import { MoveFigure } from "@/components/dp/move-figure";
import type { JoinFocus } from "@/lib/join-choice";
import { cn } from "@/lib/utils";

/** `focus` is what a tap picks on the joining page. A sport without a photo has a drawing. */
type Sport = { name: string; focus: JoinFocus } & ({ photo: string } | { drawing: string });

/** Goals in the top row, sports under them. */
const ROWS: Sport[][] = [
  [
    { name: "Muscle", photo: pull, focus: "Build muscle" },
    { name: "Fitness", photo: squat, focus: "Get fit" },
    { name: "Cardio", photo: bike, focus: "Lose fat" },
    { name: "Strength", photo: press, focus: "Build muscle" },
    { name: "Mobility", photo: lunge, focus: "Get fit" },
  ],
  [
    { name: "Basketball", photo: basketball, focus: "Basketball" },
    { name: "Boxing", drawing: "Heavy bag", focus: "Boxing" },
    { name: "Soccer", photo: soccer, focus: "Soccer" },
    { name: "Tennis", photo: tennis, focus: "Tennis" },
    { name: "Football", photo: football, focus: "Football" },
    { name: "Swimming", photo: swimming, focus: "Swimming" },
    { name: "Volleyball", drawing: "Volleyball", focus: "Volleyball" },
    { name: "Running", photo: running, focus: "Running" },
    { name: "Cycling", photo: cycling, focus: "Cycling" },
  ],
];

const TILE =
  "@container relative mr-2 aspect-[3/4] h-full shrink-0 overflow-hidden rounded-2xl bg-black lg:mr-3 lg:rounded-3xl";

function SportPhoto({ sport }: { sport: Sport }) {
  return (
    <>
      {"photo" in sport ? (
        <img src={sport.photo} alt="" loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <MoveFigure name={sport.drawing} className="h-full w-full pb-[15%]" />
      )}
      <span className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black via-black/80 to-transparent lg:h-24" />
      <span className="dp-wide absolute bottom-[5%] left-[8%] text-[min(1.5rem,11cqw)] text-white">
        {sport.name}
      </span>
    </>
  );
}

/**
 * Rows of sports that glide past from right to left. People can pause them.
 * With `onPick` the photos are buttons. Without it they are decoration.
 */
export function SportsWall({
  className,
  onPick,
}: {
  className?: string;
  onPick?: ((focus: JoinFocus) => void) | undefined;
}) {
  const [paused, setPaused] = React.useState(false);

  return (
    <div className={cn("relative overflow-hidden bg-black pt-20 lg:pt-32", className)}>
      <div className="flex h-full flex-col gap-2 lg:gap-3" aria-hidden={!onPick}>
        {ROWS.map((row, r) => (
          <div
            key={r}
            // Stands still while someone moves through it with a keyboard.
            className="dp-glide flex min-h-0 w-max flex-1 has-[:focus-visible]:[animation-play-state:paused]!"
            style={{
              animationPlayState: paused ? "paused" : "running",
            }}
          >
            {[...row, ...row].map((sport, i) =>
              onPick ? (
                <button
                  key={i}
                  type="button"
                  // The second half repeats the first so the row never ends.
                  tabIndex={i < row.length ? undefined : -1}
                  aria-hidden={i >= row.length}
                  onClick={() => onPick(sport.focus)}
                  className={cn(
                    TILE,
                    "cursor-pointer text-left focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-gold",
                  )}
                >
                  <SportPhoto sport={sport} />
                </button>
              ) : (
                <div key={i} className={TILE}>
                  <SportPhoto sport={sport} />
                </div>
              ),
            )}
          </div>
        ))}
      </div>

      <p className="dp-wide absolute left-5 top-6 text-[2rem] uppercase text-gold lg:left-8 lg:top-9 lg:text-6xl">
        Discipline
      </p>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Play moving pictures" : "Pause moving pictures"}
        className="absolute right-4 top-[1.125rem] lg:right-6 lg:top-11 flex size-11 items-center justify-center rounded-full text-white focus-visible:outline-2 focus-visible:outline-gold motion-reduce:hidden"
      >
        {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
      </button>
    </div>
  );
}
