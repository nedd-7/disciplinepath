/** Adding food that is not in the plan: pick it from a list, or type your own numbers. */
import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Plus } from "lucide-react";
import { EditDialog } from "@/components/dp/plan-parts";
import { ChoiceRow, PlainField, Stepper } from "@/components/dp/plain";
import { apiClient } from "@/lib/api/client";
import type { FoodEntry, Onboarding } from "@/lib/dp-types";
import { amountOf, MIN_SEARCH, type FoundFood } from "@/lib/food-search";
import { foodCheck } from "@/lib/meal-plan";
import { QUICK_FOODS } from "@/lib/quick-foods";
import { inMyLanguage } from "@/lib/translate-text";

type NewFood = Pick<FoodEntry, "name" | "kcal" | "protein" | "carbs" | "fat">;

const digits = (text: string) => text.replace(/[^0-9]/g, "").slice(0, 4);
/** Milliseconds without typing before we search. */
const PAUSE = 450;
const ROW =
  "flex min-h-14 w-full items-center gap-3 border-b border-neutral-200 py-2 text-left hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-black";

function useFoodSearch(words: string) {
  const [search, setSearch] = React.useState("");
  React.useEffect(() => {
    const timer = window.setTimeout(() => setSearch(words), PAUSE);
    return () => window.clearTimeout(timer);
  }, [words]);
  const query = useQuery({
    queryKey: ["foods", search],
    enabled: search.length >= MIN_SEARCH,
    staleTime: Infinity,
    retry: false,
    queryFn: async () =>
      (await apiClient.get<{ data: { foods: FoundFood[] } }>("/v1/foods", { params: { search } }))
        .data.foods,
  });
  const waiting = words.length >= MIN_SEARCH && (search !== words || query.isFetching);
  return { foods: search === words ? (query.data ?? []) : [], waiting, failed: query.isError };
}

export function AddFood({
  onboarding,
  onAdd,
  onClose,
}: {
  onboarding: Onboarding | null;
  onAdd: (food: NewFood) => void;
  onClose: () => void;
}) {
  const [name, setName] = React.useState("");
  const [kcal, setKcal] = React.useState("");
  const [grams, setGrams] = React.useState({ protein: "", carbs: "", fat: "" });
  const [picked, setPicked] = React.useState<FoundFood | null>(null);

  const { allergies, eats } = React.useMemo(() => foodCheck(onboarding), [onboarding]);
  const search = name.trim().toLowerCase();
  const found = QUICK_FOODS.filter(
    (food) =>
      [food.name, inMyLanguage(food.name)].some((n) => n.toLowerCase().includes(search)) &&
      eats(food.name),
  ).slice(0, 8);
  const risky = search.length > 2 && allergies.blocks(name);
  const allergic = allergies.names.join(", ");

  const { foods, waiting, failed } = useFoodSearch(search);
  // What is in it counts too: "chocolate bar" does not say peanuts, its ingredients do.
  const more = foods.filter((food) =>
    eats([food.name, food.brand, food.ingredients].filter(Boolean).join(", ")),
  );

  if (picked) {
    return (
      <HowMuch
        food={picked}
        allergic={allergic}
        unclear={allergies.unclear}
        onAdd={onAdd}
        onClose={() => setPicked(null)}
      />
    );
  }

  return (
    <EditDialog
      title="What did you eat?"
      description="Type it, then pick it from the list or add your own numbers."
      problem={
        risky
          ? `Careful: you said you are allergic to ${allergic}.`
          : allergies.unclear
            ? "We can't check foods for your allergies. Read the label first."
            : null
      }
      canSave={Boolean(name.trim() && Number(kcal) > 0)}
      onClose={onClose}
      onSave={() =>
        onAdd({
          name: name.trim(),
          kcal: Number(kcal),
          protein: Number(grams.protein),
          carbs: Number(grams.carbs),
          fat: Number(grams.fat),
        })
      }
    >
      <PlainField
        id="food-name"
        label="Food"
        autoComplete="off"
        maxLength={80}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      {(found.length > 0 || more.length > 0) && (
        <ul className="max-h-96 overflow-y-auto" aria-label="Foods">
          {found.map((food) => (
            <li key={food.name}>
              <button type="button" onClick={() => onAdd(food)} className={ROW}>
                <span className="min-w-0 flex-1 font-semibold">{food.name}</span>
                <span className="text-neutral-600">{food.kcal} cal</span>
                <Plus className="size-5 shrink-0" aria-hidden />
              </button>
            </li>
          ))}
          {more.map((food) => {
            const portion = food.portions[0]!;
            return (
              <li key={food.id}>
                <button type="button" onClick={() => setPicked(food)} className={ROW}>
                  <span className="min-w-0 flex-1" translate="no">
                    <span className="block font-semibold">{food.name}</span>
                    <span className="block text-sm text-neutral-600">
                      {[food.brand, portion.label].filter(Boolean).join(", ")}
                    </span>
                  </span>
                  <span className="shrink-0 text-neutral-600">
                    {amountOf(food, portion.grams).kcal} cal
                  </span>
                  <ChevronRight className="size-5 shrink-0" aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {waiting ? (
        <p className="text-neutral-600" role="status">
          Looking for more…
        </p>
      ) : failed && search.length >= MIN_SEARCH ? (
        <p className="text-neutral-600">
          The big food list is not answering. You can add the calories yourself.
        </p>
      ) : (
        search.length >= MIN_SEARCH &&
        found.length + more.length === 0 &&
        !risky && (
          <p className="text-neutral-600">Not in our list. Add the calories from the label.</p>
        )
      )}
      <PlainField
        id="food-calories"
        label="Calories"
        inputMode="numeric"
        autoComplete="off"
        value={kcal}
        onChange={(e) => setKcal(digits(e.target.value))}
      />
      <div className="grid grid-cols-3 gap-2">
        {(["protein", "carbs", "fat"] as const).map((key) => (
          <PlainField
            key={key}
            id={`food-${key}`}
            label={`${key.charAt(0).toUpperCase()}${key.slice(1)}, g`}
            inputMode="numeric"
            autoComplete="off"
            value={grams[key]}
            onChange={(e) => setGrams((g) => ({ ...g, [key]: digits(e.target.value) }))}
          />
        ))}
      </div>
    </EditDialog>
  );
}

/** A food from the big list: how much of it they had. */
function HowMuch({
  food,
  allergic,
  unclear,
  onAdd,
  onClose,
}: {
  food: FoundFood;
  /** Their allergies in words, or empty. */
  allergic: string;
  unclear: boolean;
  onAdd: (food: NewFood) => void;
  onClose: () => void;
}) {
  const [portion, setPortion] = React.useState(0);
  const [count, setCount] = React.useState("1");
  const { label, grams } = food.portions[portion]!;
  const total = amountOf(food, grams * Math.min(50, Number(count) || 0));

  return (
    <EditDialog
      title="How much?"
      description={food.brand ? `${food.name}, ${food.brand}` : food.name}
      problem={
        unclear
          ? "We can't check foods for your allergies. Read the label first."
          : allergic
            ? `Read the label: you are allergic to ${allergic}.`
            : null
      }
      canSave={total.kcal > 0 || (Number(count) > 0 && food.per100g.kcal === 0)}
      onClose={onClose}
      onSave={() =>
        onAdd({ name: `${food.name}, ${count === "1" ? "" : `${count} × `}${label}`, ...total })
      }
    >
      <ChoiceRow
        label="Size"
        columns={2}
        options={food.portions.map((p, value) => ({ value, label: p.label }))}
        value={portion}
        onPick={setPortion}
      />
      <Stepper id="food-count" label="How many" value={count} onChange={setCount} start={1} />
      <div className="rounded-3xl bg-black p-5 text-white">
        <p className="dp-wide text-3xl text-gold">{total.kcal} cal</p>
        <p className="mt-1">
          Protein {total.protein} g, carbs {total.carbs} g, fat {total.fat} g
        </p>
      </div>
    </EditDialog>
  );
}
