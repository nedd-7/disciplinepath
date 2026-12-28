/** What someone lifts now, and how far they have come. */
import type { Lift } from "@/lib/lifts";

export function LiftList({ lifts }: { lifts: Lift[] }) {
  return (
    <ul className="divide-y divide-border">
      {lifts.map(({ exercise, first, last }) => {
        const more = Math.round((last - first) * 10) / 10;
        return (
          <li key={exercise} className="flex items-center gap-3 py-3">
            <span className="min-w-0 flex-1">
              <span className="block font-semibold leading-tight">{exercise}</span>
              {more !== 0 && (
                <span className="block text-sm text-muted-foreground">Started at {first} lb</span>
              )}
            </span>
            {more > 0 && (
              <span className="rounded-full bg-black px-3 py-1 text-sm font-semibold text-gold">
                +{more} lb
              </span>
            )}
            <span className="dp-wide shrink-0 text-lg">{last} lb</span>
          </li>
        );
      })}
    </ul>
  );
}
