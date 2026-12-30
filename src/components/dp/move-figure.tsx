/** A drawing of an exercise: gold is what you move, grey stands still. */
import * as React from "react";
import { bodiesOf, moveFor, stillsOf, type Body, type Move } from "@/lib/move-figures";
import { cn } from "@/lib/utils";

const GOLD = "#e0b84f";
const NEAR = "#ffffff";
const FAR = "#8f8f8f";
const FIXED = "#565656";
/** Seconds between two poses. */
const PACE = { round: 0.32, there: 1.3 };

const n = (value: number) => Math.round(value * 10) / 10;
const path = (points: readonly (readonly [number, number])[]) =>
  points.map(([x, y], i) => `${i ? "L" : "M"}${n(x)} ${n(y)}`).join("");

/** One part of the picture, moving through all its positions when there is more than one. */
function Line({
  at,
  color,
  width,
  seconds,
}: {
  at: string[];
  color: string;
  width: number;
  seconds: number;
}) {
  return (
    <path
      d={at[0]}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {at.length > 1 && (
        <animate
          attributeName="d"
          values={at.join(";")}
          dur={`${seconds}s`}
          repeatCount="indefinite"
        />
      )}
    </path>
  );
}

function Load({ kind }: { kind: NonNullable<Move["load"]>["kind"] }) {
  switch (kind) {
    case "bar":
      return (
        <>
          <circle r={12} fill={GOLD} />
          <circle r={8.5} fill="none" stroke="#000" strokeWidth={1.2} />
          <circle r={2.4} fill="#000" />
        </>
      );
    case "dumbbell":
      return (
        <>
          <rect x={-9} y={-1.5} width={18} height={3} fill={GOLD} />
          <rect x={-10} y={-5} width={5} height={10} rx={1.5} fill={GOLD} />
          <rect x={5} y={-5} width={5} height={10} rx={1.5} fill={GOLD} />
        </>
      );
    case "kettlebell":
      return (
        <>
          <circle cy={2.5} r={4.5} fill="none" stroke={GOLD} strokeWidth={2.4} />
          <circle cy={11} r={7.5} fill={GOLD} />
        </>
      );
    case "ball":
      return <circle r={8} fill={GOLD} />;
    case "pad":
      return <circle r={5} fill={GOLD} />;
    case "grip":
      return <circle r={3.6} fill={GOLD} />;
    case "plate":
      return (
        <path
          d="M-8 -12L8 12"
          transform="rotate(4)"
          stroke={GOLD}
          strokeWidth={6}
          strokeLinecap="round"
        />
      );
  }
}

function Person({ move, bodies, seconds }: { move: Move; bodies: Body[]; seconds: number }) {
  const { load, cable, front } = move;
  const line = (points: (body: Body) => readonly (readonly [number, number])[]) =>
    bodies.map((body) => path(points(body)));
  const shared = { seconds };
  const far = front ? NEAR : FAR;

  const places: ((body: Body) => readonly [number, number])[] = !load
    ? []
    : load.at === "hands"
      ? [(b) => b.arm[2], (b) => b.arm2[2]]
      : [
          (b) =>
            load.at === "hand"
              ? b.arm[2]
              : load.at === "foot"
                ? b.leg[2]
                : load.at === "hip"
                  ? b.back[0]
                  : b.back[1],
        ];
  const [offX, offY] = load?.off ?? [0, 0];

  return (
    <>
      <Line {...shared} at={line((b) => b.arm2)} color={far} width={7} />
      <Line {...shared} at={line((b) => b.leg2)} color={far} width={8} />
      {front && (
        <>
          <Line {...shared} at={line((b) => [b.arm2[0], b.arm[0]])} color={NEAR} width={9} />
          <Line {...shared} at={line((b) => [b.leg2[0], b.leg[0]])} color={NEAR} width={11} />
        </>
      )}
      <Line {...shared} at={line((b) => b.back)} color={NEAR} width={front ? 20 : 13} />
      <circle cx={n(bodies[0]!.head[0])} cy={n(bodies[0]!.head[1])} r={8} fill={NEAR}>
        {bodies.length > 1 &&
          (["cx", "cy"] as const).map((key, i) => (
            <animate
              key={key}
              attributeName={key}
              values={bodies.map((b) => n(b.head[i]!)).join(";")}
              dur={`${seconds}s`}
              repeatCount="indefinite"
            />
          ))}
      </circle>
      <Line {...shared} at={line((b) => b.leg)} color={NEAR} width={8.5} />
      {cable?.map((from, i) => (
        <Line
          key={i}
          {...shared}
          at={line((b) => [from, i ? b.arm2[2] : b.arm[2]])}
          color={GOLD}
          width={move.thick ? 4 : 1.6}
        />
      ))}
      {/* The arm shows against the body, also when it hangs in front of it. */}
      <Line {...shared} at={line((b) => b.arm)} color="#000" width={9.5} />
      <Line {...shared} at={line((b) => b.arm)} color={NEAR} width={7} />
      {places.map((place, i) => {
        const at = bodies.map((b) => {
          const [x, y] = place(b);
          return `${n(x + offX)} ${n(y + offY)}`;
        });
        return (
          <g key={i} transform={`translate(${at[0]})`}>
            {at.length > 1 && (
              <animateTransform
                attributeName="transform"
                type="translate"
                values={at.join(";")}
                dur={`${seconds}s`}
                repeatCount="indefinite"
              />
            )}
            <Load kind={load!.kind} />
          </g>
        );
      })}
    </>
  );
}

const noMotion = "(prefers-reduced-motion: reduce)";
const useNoMotion = () =>
  React.useSyncExternalStore(
    (changed) => {
      const query = window.matchMedia(noMotion);
      query.addEventListener("change", changed);
      return () => query.removeEventListener("change", changed);
    },
    () => window.matchMedia(noMotion).matches,
    () => true,
  );

export function MoveFigure({
  name,
  moving = false,
  className,
}: {
  name: string;
  /** Shows the whole move. Otherwise a still picture: the start is faint. */
  moving?: boolean;
  className?: string | undefined;
}) {
  const still = useNoMotion() || !moving;
  const move = moveFor(name);
  if (!move) return null;

  const bodies = bodiesOf(move);
  const seconds = move.round
    ? move.poses.length * PACE.round
    : (move.poses.length - 1) * 2 * PACE.there;
  const [start, end] = stillsOf(move);

  return (
    <svg
      viewBox="0 0 200 150"
      className={cn("bg-black", className)}
      {...(moving
        ? { role: "img", "aria-label": `How to do it: ${name}` }
        : { "aria-hidden": true })}
    >
      <path d="M12 137H188" stroke="#333" strokeWidth={2} strokeLinecap="round" />
      {move.around?.map((item, i) =>
        "line" in item ? (
          <path
            key={i}
            d={path([
              [item.line[0], item.line[1]],
              [item.line[2], item.line[3]],
            ])}
            stroke={FIXED}
            strokeWidth={item.width ?? 4}
            strokeLinecap="round"
          />
        ) : "box" in item ? (
          <rect
            key={i}
            x={item.box[0]}
            y={item.box[1]}
            width={item.box[2]}
            height={item.box[3]}
            rx={2}
            fill={FIXED}
          />
        ) : (
          <circle
            key={i}
            cx={item.ring[0]}
            cy={item.ring[1]}
            r={item.ring[2]}
            fill="none"
            stroke={FIXED}
            strokeWidth={3.5}
          />
        ),
      )}
      {still ? (
        <>
          {end && (
            <g opacity={0.32}>
              <Person move={move} bodies={[start!]} seconds={0} />
            </g>
          )}
          <Person move={move} bodies={[end ?? start!]} seconds={0} />
        </>
      ) : (
        <Person move={move} bodies={bodies} seconds={seconds} />
      )}
    </svg>
  );
}
