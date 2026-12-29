/** For the coach: what a client ate, day by day, next to the button that changes their meals. */
import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Salad } from "lucide-react";
import { Folder } from "@/components/dp/folder";
import { Choice, MAIN_BUTTON } from "@/components/dp/plain";
import { dateLocale } from "@/lib/i18n";
import { fetchClientFood } from "@/lib/food-sync";
import { pictureOf } from "@/lib/food-words";
import { dateKey } from "@/lib/training-week";
import { cn } from "@/lib/utils";

const WEEK = 7;

const daysBack = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

function useFoodOf(clientId: string, weeksBack: number) {
  const days = Array.from({ length: WEEK }, (_, i) => daysBack(weeksBack * WEEK + WEEK - 1 - i));
  const [from, to] = [dateKey(days[0]!), dateKey(days[WEEK - 1]!)];
  const query = useQuery({
    queryKey: ["coach", "food", clientId, from],
    queryFn: () => fetchClientFood(clientId, from, to),
    refetchInterval: 60_000,
  });
  return { days, query };
}

export function ClientFood({ clientId, name }: { clientId: string; name: string }) {
  const { query } = useFoodOf(clientId, 0);
  const today = (query.data ?? []).filter((food) => food.date === dateKey(new Date()));
  const total = today.reduce((sum, food) => sum + food.kcal, 0);
  return (
    <Folder
      icon={Salad}
      name="What they eat"
      detail={today.length > 0 ? `Today: ${total} calories` : "Nothing yet today"}
    >
      <FoodDays clientId={clientId} name={name} />
    </Folder>
  );
}

function FoodDays({ clientId, name }: { clientId: string; name: string }) {
  const [weeksBack, setWeeksBack] = React.useState(0);
  const [picked, setPicked] = React.useState(() => dateKey(new Date()));
  const { days, query } = useFoodOf(clientId, weeksBack);
  const foods = (query.data ?? []).filter((food) => food.date === picked);
  const sum = (key: "kcal" | "protein" | "carbs" | "fat") =>
    foods.reduce((all, food) => all + food[key], 0);
  const go = (weeks: number) => {
    setWeeksBack(weeks);
    setPicked(dateKey(daysBack(weeks * WEEK)));
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="The week before"
          onClick={() => go(weeksBack + 1)}
          className="flex size-11 items-center justify-center rounded-full hover:bg-background"
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <p className="font-semibold">
          {new Date(`${picked}T12:00`).toLocaleDateString(dateLocale(), {
            weekday: "long",
            month: "short",
            day: "numeric",
          })}
        </p>
        <button
          type="button"
          aria-label="The week after"
          disabled={weeksBack === 0}
          onClick={() => go(weeksBack - 1)}
          className="flex size-11 items-center justify-center rounded-full hover:bg-background disabled:opacity-25"
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1" role="group" aria-label="Day">
        {days.map((date) => {
          const key = dateKey(date);
          const active = key === picked;
          const ate = (query.data ?? []).some((food) => food.date === key);
          return (
            <Choice
              key={key}
              active={active}
              aria-label={date.toLocaleDateString(dateLocale(), {
                weekday: "long",
                day: "numeric",
              })}
              className={cn(
                "min-h-14 flex-col rounded-xl px-0 text-sm",
                !active && "bg-background",
                !active && !ate && "text-muted-foreground",
              )}
              onClick={() => setPicked(key)}
            >
              <span className="block text-xs font-normal">
                {date.toLocaleDateString(dateLocale(), { weekday: "short" })}
              </span>
              <span className="block">{date.getDate()}</span>
            </Choice>
          );
        })}
      </div>

      {query.isLoading ? (
        <p className="mt-4 text-muted-foreground">Loading…</p>
      ) : query.isError ? (
        <p className="mt-4">It could not load. Check your internet and refresh.</p>
      ) : foods.length === 0 ? (
        <p className="mt-4">{name} wrote nothing down this day.</p>
      ) : (
        <>
          <div className="mt-4 rounded-2xl bg-black p-4 text-white">
            <p className="dp-wide text-2xl text-gold">{sum("kcal")} calories</p>
            <p className="mt-1">
              Protein {sum("protein")} g, carbs {sum("carbs")} g, fat {sum("fat")} g
            </p>
          </div>
          <ul className="mt-2 divide-y divide-border">
            {foods.map((food) => (
              <li key={food.id} className="flex items-center gap-3 py-3">
                <span className="text-2xl" aria-hidden>
                  {pictureOf(food.name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold leading-tight">{food.name}</span>
                  <span className="block text-sm text-muted-foreground">
                    <span>{food.meal === "Other" ? "Not in the plan" : food.meal}</span>
                    <span>, {food.protein} g protein</span>
                  </span>
                </span>
                <span className="shrink-0">{food.kcal} cal</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <Link
        to="/plan"
        search={{ client: clientId, show: "meals" }}
        className={cn(MAIN_BUTTON, "mt-4")}
      >
        Change their meals
      </Link>
    </div>
  );
}
