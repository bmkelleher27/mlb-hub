import type { BaseState } from "@/lib/mlb/types";

interface DiamondProps {
  bases: BaseState;
  outs: number;
  size?: "sm" | "lg";
}

const BASE_POSITIONS = {
  second: { cx: 20, cy: 6 },
  first: { cx: 34, cy: 20 },
  third: { cx: 6, cy: 20 },
} as const;

export function Diamond({ bases, outs, size = "sm" }: DiamondProps) {
  const dims = size === "sm" ? 46 : 88;
  const radius = size === "sm" ? 5 : 7.5;

  return (
    <div className="flex items-center gap-2">
      <svg
        width={dims}
        height={dims * 0.65}
        viewBox="0 0 40 28"
        className="shrink-0"
        aria-hidden
      >
        <path
          d="M20 6 L34 20 L20 27 L6 20 Z"
          fill="none"
          stroke="var(--outline)"
          strokeWidth={1.75}
        />
        {(["second", "first", "third"] as const).map((base) => {
          const pos = BASE_POSITIONS[base];
          const occupied = bases[base];
          return (
            <circle
              key={base}
              cx={pos.cx}
              cy={pos.cy}
              r={radius}
              fill={occupied ? "var(--accent-base)" : "var(--surface)"}
              stroke={occupied ? "var(--accent-base)" : "var(--outline)"}
              strokeWidth={1.5}
              className="transition-all duration-300"
            />
          );
        })}
      </svg>
      <div className="flex gap-1" aria-label={`${outs} outs`}>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`rounded-full ${size === "sm" ? "h-1.5 w-1.5" : "h-2.5 w-2.5"} ${
              i < outs ? "bg-accent-strike" : "bg-outline"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
