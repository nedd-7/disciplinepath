/** Supplements the client takes, with one tap a day. */
import * as React from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { EditDialog } from "@/components/dp/plan-parts";
import { PlainField, SOFT_BUTTON } from "@/components/dp/plain";
import { HealthFlags } from "@/components/dp/health-flags";
import { DEFAULT_SUPPLEMENTS } from "@/lib/dp-demo";
import { todayKey, uid, useDP } from "@/lib/dp-store";
import type { Onboarding } from "@/lib/dp-types";
import { healthFlags } from "@/lib/health-flags";
import { foodCheck } from "@/lib/meal-plan";
import { inMyLanguage } from "@/lib/translate-text";
import { cn } from "@/lib/utils";

export function FoodSupplements() {
  const { state, toggleSupplement, addSupplement, removeSupplement } = useDP();
  const [adding, setAdding] = React.useState(false);
  const { supplements, onboarding } = state.client;
  const today = todayKey();
  const takesMedication = !/^\s*(no(ne)?)?\s*$/i.test(onboarding?.medication ?? "");

  return (
    <div>
      <p
        className={cn(
          takesMedication
            ? "rounded-2xl bg-black p-4 font-semibold text-gold"
            : "text-muted-foreground",
        )}
      >
        {takesMedication
          ? "You take medication. Ask your doctor or pharmacist before you take any of these."
          : "You don't need these to make progress. Ask your doctor before you start one."}
      </p>

      <HealthFlags
        className="mt-3"
        flags={healthFlags(
          onboarding,
          supplements.map((s) => s.name),
        )}
      />

      <ul className="mt-2">
        {supplements.map((s) => {
          const taken = s.takenDates.includes(today);
          return (
            <li key={s.id} className="flex items-center gap-3 border-b border-border py-4">
              <div className="min-w-0 flex-1">
                <p className="text-lg font-bold leading-tight">{s.name}</p>
                <p className="mt-0.5 text-muted-foreground">
                  {s.dose}, {s.time.charAt(0).toLowerCase() + s.time.slice(1)}
                </p>
                {s.note && <p className="mt-0.5 text-muted-foreground">{s.note}</p>}
              </div>
              <button
                type="button"
                aria-label={`Remove ${s.name}`}
                onClick={() => removeSupplement(s.id)}
                className="flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-muted"
              >
                <Trash2 className="size-5" />
              </button>
              <button
                type="button"
                aria-pressed={taken}
                aria-label={`${s.name} taken today`}
                onClick={() => toggleSupplement(s.id, today)}
                className={cn(
                  "flex size-14 shrink-0 items-center justify-center rounded-2xl",
                  taken ? "bg-black text-gold" : "bg-muted text-muted-foreground",
                )}
              >
                <Check className="size-6" />
              </button>
            </li>
          );
        })}
      </ul>

      <button type="button" className={cn(SOFT_BUTTON, "mt-5")} onClick={() => setAdding(true)}>
        Add one
      </button>

      {adding && (
        <AddSupplement
          onboarding={onboarding}
          takesMedication={takesMedication}
          has={supplements.map((s) => s.name)}
          onClose={() => setAdding(false)}
          onAdd={(s) => {
            addSupplement({ id: uid(), custom: true, ...s });
            setAdding(false);
          }}
        />
      )}
    </div>
  );
}

type NewSupplement = { name: string; dose: string; time: string; note: string };

const ON_THE_LABEL = "As on the label";
const COMMON: NewSupplement[] = [
  ...DEFAULT_SUPPLEMENTS.map(({ name, dose, time }) => ({ name, dose, time, note: "" })),
  ...[
    ["Casein protein", "Before sleep"],
    ["Plant protein (pea, rice or soy)", "After training"],
    ["Electrolytes", "While you train"],
    ["Vitamin B12", "Morning"],
    ["Zinc", "With food"],
    ["Iron", "Only if a blood test says so"],
    ["Calcium", "With food"],
    ["Fiber (psyllium)", "With a big glass of water"],
    ["Probiotic (can contain milk)", "Morning"],
    ["Collagen (from beef or fish)", "Any time"],
    ["Beta-alanine", "Any time"],
    ["Caffeine", "Before training, not at night"],
  ].map(([name = "", time = ""]) => ({ name, dose: ON_THE_LABEL, time, note: "" })),
];

/** The common ones to pick from. Anything else can be typed. */
function AddSupplement({
  onboarding,
  takesMedication,
  has,
  onAdd,
  onClose,
}: {
  onboarding: Onboarding | null;
  takesMedication: boolean;
  /** What is on the list already. */
  has: string[];
  onAdd: (s: NewSupplement) => void;
  onClose: () => void;
}) {
  const [name, setName] = React.useState("");
  const [dose, setDose] = React.useState("");
  const [time, setTime] = React.useState("");
  const { allergies, eats } = React.useMemo(() => foodCheck(onboarding), [onboarding]);

  const search = name.trim().toLowerCase();
  const found = COMMON.filter(
    (s) =>
      !has.includes(s.name) &&
      eats(s.name) &&
      [s.name, inMyLanguage(s.name)].some((n) => n.toLowerCase().includes(search)),
  );
  const allergic = allergies.names.join(", ");
  const warning = [
    takesMedication && "You take medication.",
    allergies.unclear
      ? "We can't check these for your allergies."
      : search.length > 2 && allergies.blocks(name)
        ? `Careful: you said you are allergic to ${allergic}.`
        : allergic && `Read the label: you are allergic to ${allergic}.`,
    "Ask your doctor before you start one.",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <EditDialog
      title="Add a supplement"
      description="Tap one, or type your own."
      canSave={Boolean(name.trim())}
      onClose={onClose}
      onSave={() =>
        onAdd({
          name: name.trim(),
          dose: dose.trim() || ON_THE_LABEL,
          time: time.trim() || "Any time",
          note: "",
        })
      }
    >
      <p className="rounded-2xl bg-black p-4 font-semibold text-gold">{warning}</p>
      <PlainField
        id="supplement-name"
        label="Name"
        autoComplete="off"
        maxLength={80}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <HealthFlags flags={healthFlags(onboarding, [name])} />
      {found.length > 0 && (
        <ul className="max-h-80 overflow-y-auto" aria-label="Common supplements">
          {found.map((s) => (
            <li key={s.name}>
              <button
                type="button"
                onClick={() => onAdd(s)}
                className="flex min-h-14 w-full items-center gap-3 border-b border-neutral-200 py-2 text-left hover:bg-neutral-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-black"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{s.name}</span>
                  <span className="block text-sm text-neutral-600">{s.dose}</span>
                  {healthFlags(onboarding, [s.name]).length > 0 && (
                    <span className="block text-sm font-semibold">Ask a doctor first</span>
                  )}
                </span>
                <Plus className="size-5 shrink-0" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      {search && (
        <>
          <PlainField
            id="supplement-dose"
            label="How much (optional)"
            maxLength={40}
            value={dose}
            onChange={(e) => setDose(e.target.value)}
          />
          <PlainField
            id="supplement-time"
            label="When (optional)"
            placeholder="Morning"
            maxLength={40}
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </>
      )}
    </EditDialog>
  );
}
