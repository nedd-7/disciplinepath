import { Choice, PlainField } from "@/components/dp/plain";
import { inArea, isZip } from "@/lib/area";
import { BOOKING_MIN, PLANS } from "@/lib/plans";
import { cn } from "@/lib/utils";

/** The monthly plans. Plans with in-person sessions ask for a zip code first. */
export function PlanPicker({
  amount,
  onPick,
  zip,
  onZip,
  asksZip = amount >= BOOKING_MIN,
}: {
  amount: number;
  onPick: (amount: number) => void;
  zip: string;
  onZip: (zip: string) => void;
  /** False for someone who already trains in person. */
  asksZip?: boolean;
}) {
  return (
    <div className="grid gap-2.5">
      {PLANS.map((plan) => (
        <Choice
          key={plan.amount}
          active={plan.amount === amount}
          onClick={() => onPick(plan.amount)}
          className="grid grid-cols-[1fr_auto] gap-x-3 px-5 py-4 text-left"
        >
          <span className="text-lg">{plan.name}</span>
          <span className="text-lg">${plan.amount}</span>
          <span
            className={cn(
              "col-span-2 text-sm font-normal",
              plan.amount === amount ? "text-neutral-300" : "text-neutral-600",
            )}
          >
            {plan.body}
          </span>
        </Choice>
      ))}
      {asksZip && (
        <div className="mt-2">
          <PlainField
            id="zip"
            label="Your zip code"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={5}
            value={zip}
            onChange={(e) => onZip(e.target.value.replace(/\D/g, ""))}
          />
          <p className="mt-2 font-semibold" aria-live="polite">
            {!isZip(zip)
              ? "In-person training is only in some areas."
              : inArea(zip)
                ? "We train in your area."
                : "In-person training isn't in your area yet. Pick another plan and train anywhere."}
          </p>
        </div>
      )}
    </div>
  );
}
