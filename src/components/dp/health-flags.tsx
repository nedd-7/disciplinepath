import { AlertTriangle } from "lucide-react";
import type { HealthFlag } from "@/lib/health-flags";
import { cn } from "@/lib/utils";

/** Black box with what to ask a doctor about first. Nothing when nothing was found. */
export function HealthFlags({ flags, className }: { flags: HealthFlag[]; className?: string }) {
  if (flags.length === 0) return null;
  return (
    <section className={cn("rounded-2xl bg-black p-4 text-white", className)}>
      <h3 className="flex items-center gap-2 font-bold text-gold">
        <AlertTriangle className="size-5 shrink-0" aria-hidden />
        <span>Ask a doctor first</span>
      </h3>
      <ul className="mt-2 space-y-3">
        {flags.map(({ why, names }) => (
          <li key={why}>
            <p className="font-semibold">
              {names.map((name, i) => (
                <span key={name}>
                  {i > 0 && <span>, </span>}
                  <span>{name}</span>
                </span>
              ))}
            </p>
            <p className="text-neutral-300">{why}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-neutral-300">
        This only knows the common problems. No warning does not mean it is safe.
      </p>
    </section>
  );
}

/** For everyone who smokes or logs a drink, with or without a health problem. */
export function SlowsYouDown({ habit }: { habit: "smoking" | "drinking" }) {
  return (
    <div className="mt-3 rounded-2xl bg-black p-4 text-white">
      <p className="font-semibold text-gold">
        {habit === "smoking" ? "Smoking slows your results." : "Alcohol slows your results."}
      </p>
      <p className="mt-1 text-sm">It's like pouring water on sand.</p>
    </div>
  );
}
