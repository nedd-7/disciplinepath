/** How to do an exercise: the picture goes back and forth between the start and the finish. */
import * as React from "react";
import { MoveFigure } from "@/components/dp/move-figure";
import { picturesFor } from "@/lib/exercise-pictures";
import { cn } from "@/lib/utils";

/** Milliseconds for each picture: long enough to look at it well. */
const PACE = 1400;

/** Small, in a list. It shows the finish, where people recognize the move. */
export function MoveThumb({ name, className }: { name: string; className?: string }) {
  const picture = picturesFor(name).at(-1);
  if (!picture) return <MoveFigure name={name} className={className} />;
  return (
    <img
      src={picture}
      alt=""
      loading="lazy"
      className={cn("bg-neutral-100 object-contain", className)}
    />
  );
}

export function MovePicture({ name, className }: { name: string; className?: string }) {
  const pictures = picturesFor(name);
  const [shown, setShown] = React.useState(0);
  const [held, setHeld] = React.useState(false);
  const two = pictures.length > 1;

  React.useEffect(() => {
    if (!two || held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setShown((now) => 1 - now), PACE);
    return () => window.clearInterval(timer);
  }, [two, held]);

  if (pictures.length === 0) return <MoveFigure name={name} moving className={className} />;
  return (
    <div className={cn("relative overflow-hidden bg-neutral-100", className)}>
      {pictures.map((src, i) => (
        <img
          key={src}
          src={src}
          alt={i === 0 ? `How to do it: ${name}` : ""}
          className={cn(
            "absolute inset-x-0 top-0 w-full object-contain transition-opacity duration-150",
            two ? "h-[calc(100%-3.25rem)]" : "h-full",
            i !== shown && "opacity-0",
          )}
        />
      ))}
      {two && (
        <div className="absolute inset-x-0 bottom-2.5 flex justify-center gap-2">
          {["Start position", "End position"].map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={i === shown}
              onClick={() => {
                setShown(i);
                // They want to look at this one, so it stays.
                setHeld(true);
              }}
              className={cn(
                "min-h-9 rounded-full px-4 text-sm font-semibold transition-colors",
                i === shown ? "bg-black text-gold" : "bg-white text-neutral-600",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
