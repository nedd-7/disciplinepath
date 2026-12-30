/** What a coach adds to a client's shopping list, next to the food for the meals. */
import * as React from "react";
import { AlertTriangle, Plus, Trash2 } from "lucide-react";
import { PlainField, SOFT_BUTTON } from "@/components/dp/plain";
import { HealthFlags } from "@/components/dp/health-flags";
import { MAX_EXTRAS, type CoachExtra } from "@/lib/coach-plan";
import type { Onboarding } from "@/lib/dp-types";
import { healthFlags } from "@/lib/health-flags";
import { foodProblems } from "@/lib/meal-plan";

const COMMON = [
  "Creatine",
  "Hydrolyzed whey protein",
  "Whey isolate",
  "Casein protein",
  "Plant protein",
  "Electrolytes",
  "Omega-3 fish oil",
  "Vitamin D3 + K2",
  "Magnesium glycinate",
  "Vitamin C",
  "Zinc",
];

export function PlanExtras({
  clientName,
  onboarding,
  extras,
  onChange,
}: {
  clientName: string;
  onboarding: Onboarding;
  extras: CoachExtra[];
  onChange: (extras: CoachExtra[]) => void;
}) {
  const [name, setName] = React.useState("");
  const [amount, setAmount] = React.useState("");

  const has = (item: string) =>
    extras.some((extra) => extra.name.toLowerCase() === item.trim().toLowerCase());
  const problems = (item: string) => foodProblems(onboarding, [item]);
  const ready = COMMON.filter((item) => {
    const { allergic, notInDiet } = problems(item);
    return !has(item) && allergic.length + notInDiet.length === 0;
  });
  const typed = problems(name);
  const blocked = typed.allergic.length > 0;
  const full = extras.length >= MAX_EXTRAS;
  const takesMedication = !/^\s*(no(ne)?)?\s*$/i.test(onboarding.medication ?? "");

  const add = (extra: CoachExtra) => onChange([...extras, extra]);

  return (
    <section className="mt-8 rounded-3xl bg-muted p-5">
      <h2 className="text-lg font-bold">Shopping extras</h2>
      <p className="mt-1 text-muted-foreground">
        These go on {clientName}'s shopping list, every week.
      </p>
      {takesMedication && (
        <p className="mt-3 rounded-2xl bg-black p-4 font-semibold text-gold">
          {clientName} takes medication. A doctor should agree before any supplement.
        </p>
      )}

      {extras.length > 0 && (
        <ul className="mt-3">
          {extras.map((extra) => (
            <li
              key={extra.name}
              className="flex min-h-14 items-center gap-3 border-b border-neutral-300 py-1"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{extra.name}</span>
                {problems(extra.name).allergic.length > 0 && (
                  <span className="block font-semibold">
                    Hidden from {clientName}, because of an allergy.
                  </span>
                )}
              </span>
              <span className="text-muted-foreground">{extra.amount}</span>
              <button
                type="button"
                aria-label={`Remove ${extra.name}`}
                onClick={() => onChange(extras.filter((other) => other !== extra))}
                className="flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-background"
              >
                <Trash2 className="size-5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <HealthFlags
        className="mt-3"
        flags={healthFlags(onboarding, [...extras.map((extra) => extra.name), name])}
      />

      {!full && (
        <>
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Tap to add">
            {ready.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => add({ name: item, amount: "" })}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-background px-4 font-semibold hover:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-foreground"
              >
                {healthFlags(onboarding, [item]).length > 0 ? (
                  <AlertTriangle className="size-4" aria-label="Ask a doctor first" />
                ) : (
                  <Plus className="size-4" aria-hidden />
                )}{" "}
                <span>{item}</span>
              </button>
            ))}
          </div>
          <form
            className="mt-4 rounded-2xl bg-background p-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim() || blocked || has(name)) return;
              add({ name: name.trim(), amount: amount.trim() });
              setName("");
              setAmount("");
            }}
          >
            <div className="grid grid-cols-[1fr_7rem] gap-2">
              <PlainField
                id="extra-name"
                label="Something else"
                autoComplete="off"
                maxLength={60}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <PlainField
                id="extra-amount"
                label="How much"
                placeholder="1 bag"
                autoComplete="off"
                maxLength={30}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            {blocked ? (
              <p className="mt-2 font-semibold" role="alert">
                {clientName} is allergic to this.
              </p>
            ) : (
              typed.notInDiet.length > 0 && (
                <p className="mt-2 font-semibold">
                  {clientName} eats {typed.diet?.toLowerCase()}. Check this one.
                </p>
              )
            )}
            <button
              type="submit"
              className={`${SOFT_BUTTON} mt-3`}
              disabled={!name.trim() || blocked || has(name)}
            >
              Add to the list
            </button>
          </form>
        </>
      )}
    </section>
  );
}
