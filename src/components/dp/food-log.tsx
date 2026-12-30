/** Adding food that is not in the plan: pick it from a list, or type your own numbers. */
import * as React from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { ChevronRight, Mic, Plus, Square } from "lucide-react";
import { EditDialog } from "@/components/dp/plan-parts";
import { ChoiceRow, MAIN_BUTTON, PlainField, SOFT_BUTTON, Stepper } from "@/components/dp/plain";
import { apiClient } from "@/lib/api/client";
import type { FoodEntry, Onboarding } from "@/lib/dp-types";
import { amountOf, MIN_SEARCH, type FoundFood } from "@/lib/food-search";
import {
  asMuch,
  closestFood,
  COMMON,
  isTreat,
  matches,
  pictureOf,
  readFoods,
  type Said,
} from "@/lib/food-words";
import { foodCheck } from "@/lib/meal-plan";
import { QUICK_FOODS } from "@/lib/quick-foods";
import { useSpeech } from "@/lib/use-speech";
import { cn } from "@/lib/utils";

type NewFood = Pick<FoodEntry, "name" | "kcal" | "protein" | "carbs" | "fat">;

const digits = (text: string) => text.replace(/[^0-9]/g, "").slice(0, 4);
/** Milliseconds without typing before we search. */
const PAUSE = 450;
const ROW =
  "flex min-h-14 w-full items-center gap-3 border-b border-neutral-200 py-2 text-left hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-black";

const foodSearch = (search: string) => ({
  queryKey: ["foods", search],
  enabled: search.length >= MIN_SEARCH,
  staleTime: Infinity,
  retry: false,
  queryFn: async () =>
    (await apiClient.get<{ data: { foods: FoundFood[] } }>("/v1/foods", { params: { search } }))
      .data.foods,
});

/** What is in it counts too: "chocolate bar" does not say peanuts, its ingredients do. */
const everythingAbout = (food: FoundFood) =>
  [food.name, food.brand, food.ingredients].filter(Boolean).join(", ");
/** Good choices first. The rest keeps its order. */
const treatsLast = <T extends { name: string }>(foods: T[]) =>
  [...foods].sort((a, b) => Number(isTreat(a.name)) - Number(isTreat(b.name)));

/** The text, once they stopped typing or talking for a moment. */
function useSettled(text: string) {
  const [settled, setSettled] = React.useState(text);
  React.useEffect(() => {
    const timer = window.setTimeout(() => setSettled(text), PAUSE);
    return () => window.clearTimeout(timer);
  }, [text]);
  return settled;
}

function useFoodSearch(words: string) {
  const search = useSettled(words);
  const query = useQuery(foodSearch(search));
  const waiting = words.length >= MIN_SEARCH && (search !== words || query.isFetching);
  return { foods: search === words ? (query.data ?? []) : [], waiting, failed: query.isError };
}

export function AddFood({
  onboarding,
  eaten,
  onAdd,
  onClose,
}: {
  onboarding: Onboarding | null;
  /** What they logged before, the newest first. */
  eaten: FoodEntry[];
  onAdd: (foods: NewFood[]) => void;
  onClose: () => void;
}) {
  const [name, setName] = React.useState("");
  const [byHand, setByHand] = React.useState(false);
  const [kcal, setKcal] = React.useState("");
  const [grams, setGrams] = React.useState({ protein: "", carbs: "", fat: "" });
  const [picked, setPicked] = React.useState<FoundFood | null>(null);
  const speech = useSpeech(setName);

  const { allergies, eats } = React.useMemo(() => foodCheck(onboarding), [onboarding]);
  const said = React.useMemo(() => readFoods(name), [name]);
  const several = said.length > 1 || Boolean(said[0]?.grams) || (said[0]?.count ?? 1) !== 1;
  const words = said[0]?.words.toLowerCase() ?? "";
  const risky = words.length > 2 && allergies.blocks(name);
  const allergic = allergies.names.join(", ");

  if (picked) {
    return (
      <HowMuch
        food={picked}
        allergic={allergic}
        unclear={allergies.unclear}
        onAdd={(food) => onAdd([food])}
        onClose={() => setPicked(null)}
      />
    );
  }

  return (
    <EditDialog
      title="What did you eat?"
      description="Say it, tap it or type it."
      problem={
        allergies.unclear ? "We can't check foods for your allergies. Read the label first." : null
      }
      canSave={byHand && Boolean(name.trim() && Number(kcal) > 0)}
      hideSave={!byHand}
      onClose={onClose}
      onSave={() =>
        onAdd([
          {
            name: name.trim(),
            kcal: Number(kcal),
            protein: Number(grams.protein),
            carbs: Number(grams.carbs),
            fat: Number(grams.fat),
          },
        ])
      }
    >
      {speech.supported && (
        <button
          type="button"
          aria-pressed={speech.listening}
          onClick={speech.listening ? speech.stop : speech.start}
          className={cn(MAIN_BUTTON, "gap-3", speech.listening && "animate-pulse")}
        >
          {speech.listening ? (
            <Square className="size-5" fill="currentColor" aria-hidden />
          ) : (
            <Mic className="size-6" aria-hidden />
          )}
          {speech.listening ? "Listening… tap to stop" : "Say what you ate"}
        </button>
      )}
      <PlainField
        id="food-name"
        label="Food"
        autoComplete="off"
        maxLength={200}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      {risky && (
        <p role="alert" className="rounded-2xl bg-black p-4 font-semibold text-gold">
          Careful: you said you are allergic to {allergic}. So we hide foods with it. If you did eat
          it, type the calories yourself.
        </p>
      )}
      {!name.trim() && (
        <>
          <p className="text-neutral-600">
            {speech.supported
              ? "Like this: two eggs, toast and a coffee with caramel."
              : "No need to type. Tap the microphone on your keyboard and say it, like: two eggs, toast and a coffee with caramel."}
          </p>
          <Favorites eaten={eaten} eats={eats} onPick={(food) => onAdd([food])} />
        </>
      )}
      {name.trim() &&
        !byHand &&
        (several ? (
          <SaidFoods said={said} eats={eats} onAdd={onAdd} />
        ) : (
          <FoodList
            words={words}
            eats={eats}
            quiet={risky}
            onPick={(food) => onAdd([food])}
            onOpen={setPicked}
          />
        ))}
      {!byHand ? (
        name.trim() && (
          <button type="button" className={SOFT_BUTTON} onClick={() => setByHand(true)}>
            Type the calories myself
          </button>
        )
      ) : (
        <>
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
        </>
      )}
    </EditDialog>
  );
}

const TILES = 9;

/** One tap: what they have most often, then foods most people have. */
function Favorites({
  eaten,
  eats,
  onPick,
}: {
  eaten: FoodEntry[];
  eats: (food: string) => boolean;
  onPick: (food: NewFood) => void;
}) {
  const often = new Map<string, { food: NewFood; count: number }>();
  for (const { name, kcal, protein, carbs, fat, meal } of eaten) {
    // Meals of the plan have their own button.
    if (meal !== "Other") continue;
    const count = (often.get(name)?.count ?? 0) + 1;
    often.set(name, { food: { name, kcal, protein, carbs, fat }, count });
  }
  const own = [...often.values()].sort((a, b) => b.count - a.count).map(({ food }) => food);
  const common = QUICK_FOODS.filter((f) => COMMON.includes(f.name) && !often.has(f.name)).sort(
    (a, b) => COMMON.indexOf(a.name) - COMMON.indexOf(b.name),
  );
  const tiles = [...own, ...common].filter((food) => eats(food.name)).slice(0, TILES);
  return (
    <ul className="grid grid-cols-3 gap-2" aria-label="Quick add">
      {tiles.map((food) => (
        <li key={food.name}>
          <button
            type="button"
            onClick={() => onPick(food)}
            className="flex h-full min-h-28 w-full flex-col items-center justify-center gap-0.5 rounded-2xl bg-neutral-100 p-2 text-center hover:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black"
          >
            <span className="text-3xl" aria-hidden>
              {pictureOf(food.name)}
            </span>
            <span className="line-clamp-2 text-sm font-semibold leading-tight">{food.name}</span>
            <span className="text-xs text-neutral-600">{food.kcal} cal</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

const Treat = () => (
  <span className="ml-2 inline-block rounded-full bg-neutral-200 px-2 py-0.5 text-xs font-semibold">
    Treat
  </span>
);

/** Our own foods first, then the big list. */
function FoodList({
  words,
  eats,
  quiet = false,
  onPick,
  onOpen,
}: {
  words: string;
  eats: (food: string) => boolean;
  /** Leaves out "not in our list", when a warning says why nothing is there. */
  quiet?: boolean;
  onPick: (food: NewFood) => void;
  onOpen: (food: FoundFood) => void;
}) {
  const found = treatsLast(
    QUICK_FOODS.filter((food) => matches(food.name, words) && eats(food.name)),
  ).slice(0, 8);
  const { foods, waiting, failed } = useFoodSearch(words);
  const more = treatsLast(foods.filter((food) => eats(everythingAbout(food))));

  return (
    <>
      {(found.length > 0 || more.length > 0) && (
        <ul className="max-h-96 overflow-y-auto" aria-label="Foods">
          {found.map((food) => (
            <li key={food.name}>
              <button type="button" onClick={() => onPick(food)} className={ROW}>
                <span className="min-w-0 flex-1 font-semibold">
                  <span>{food.name}</span>
                  {isTreat(food.name) && <Treat />}
                </span>
                <span className="text-neutral-600">{food.kcal} cal</span>
                <Plus className="size-5 shrink-0" aria-hidden />
              </button>
            </li>
          ))}
          {more.map((food) => {
            const portion = food.portions[0]!;
            return (
              <li key={food.id}>
                <button type="button" onClick={() => onOpen(food)} className={ROW}>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">
                      <span translate="no">{food.name}</span>
                      {isTreat(food.name) && <Treat />}
                    </span>
                    <span className="block text-sm text-neutral-600" translate="no">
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
      ) : failed && words.length >= MIN_SEARCH ? (
        <p className="text-neutral-600">
          The big food list is not answering. You can add the calories yourself.
        </p>
      ) : (
        words.length >= MIN_SEARCH &&
        found.length + more.length === 0 &&
        !quiet && (
          <p className="text-neutral-600">Not in our list. Add the calories from the label.</p>
        )
      )}
    </>
  );
}

/** A whole sentence: every food in it with our best guess. Tap one that is wrong. */
function SaidFoods({
  said,
  eats,
  onAdd,
}: {
  said: Said[];
  eats: (food: string) => boolean;
  onAdd: (foods: NewFood[]) => void;
}) {
  const [chosen, setChosen] = React.useState<Record<string, NewFood | null>>({});
  const [changing, setChanging] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState<FoundFood | null>(null);

  // The big list only for what ours does not have, and only once the sentence stands still.
  const settled = useSettled(JSON.stringify(said)) === JSON.stringify(said);
  const own = said.map((one) => closestFood(one, eats));
  const searches = useQueries({
    queries: said.map(({ words }, i) => {
      const search = foodSearch(words.toLowerCase().replace(/\b(with|of|some|and|the)\b\s*/g, ""));
      return { ...search, enabled: search.enabled && settled && !own[i] };
    }),
  });

  const rows = said.map((one, i) => {
    const { words, count, grams } = one;
    const key = `${count} ${grams} ${words.toLowerCase()}`;
    const ours = own[i];
    const theirs = searches[i]?.data?.find((food) => eats(everythingAbout(food)));
    let food: NewFood | null = null;
    if (key in chosen) food = chosen[key] ?? null;
    else if (ours) food = asMuch(ours, one);
    else if (theirs) {
      const portion = theirs.portions[0]!;
      const many = count ?? 1;
      const amount = grams
        ? `${Math.round(grams)}g`
        : `${many === 1 ? "" : `${many} × `}${portion.label}`;
      food = {
        name: `${theirs.name}, ${amount}`,
        ...amountOf(theirs, grams ?? portion.grams * many),
      };
    }
    return {
      key,
      one,
      words,
      food,
      waiting: !food && (!settled || Boolean(searches[i]?.isFetching)),
    };
  });
  const foods = rows.flatMap(({ food }) => food ?? []);
  const total = foods.reduce((sum, food) => sum + food.kcal, 0);
  const row = rows.find(({ key }) => key === changing);
  const choose = (food: NewFood | null) => {
    if (changing) setChosen((all) => ({ ...all, [changing]: food }));
    setChanging(null);
    setOpen(null);
  };

  if (row && open) {
    return (
      <HowMuch
        food={open}
        allergic=""
        unclear={false}
        onAdd={choose}
        onClose={() => setOpen(null)}
      />
    );
  }
  if (row) {
    return (
      <div className="space-y-3 rounded-3xl bg-neutral-50 p-4">
        <p className="font-semibold">Pick the right one</p>
        <FoodList
          words={row.words.toLowerCase()}
          eats={eats}
          onPick={(food) => choose(asMuch(food, row.one))}
          onOpen={setOpen}
        />
        <button type="button" className={SOFT_BUTTON} onClick={() => choose(null)}>
          Leave it out
        </button>
      </div>
    );
  }
  return (
    <div>
      <p className="font-semibold">Is this right? Tap one to change it.</p>
      <ul className="mt-1" aria-label="What you said">
        {rows.map(({ key, words, food, waiting }, i) => (
          <li key={`${i} ${key}`}>
            <button type="button" onClick={() => setChanging(key)} className={ROW}>
              <span className="text-2xl" aria-hidden>
                {pictureOf(food?.name ?? words)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">
                  <span>{food?.name ?? words}</span>
                  {food && isTreat(food.name) && <Treat />}
                </span>
                {!food && (
                  <span className="block text-sm text-neutral-600">
                    {waiting ? "Looking…" : "Not added. Tap to find it."}
                  </span>
                )}
              </span>
              {food && <span className="shrink-0 text-neutral-600">{food.kcal} cal</span>}
              <ChevronRight className="size-5 shrink-0" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className={cn(MAIN_BUTTON, "mt-4")}
        disabled={foods.length === 0 || rows.some(({ waiting }) => waiting)}
        onClick={() => onAdd(foods)}
      >
        Add all, {total} cal
      </button>
    </div>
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
