export function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export function inningLabel(inning: number, half: "Top" | "Bottom" | null): string {
  if (!half) return ordinal(inning);
  return `${half === "Top" ? "Top" : "Bot"} ${ordinal(inning)}`;
}

const PITCH_CALL_TONE: Record<string, "ball" | "strike" | "contact"> = {
  Ball: "ball",
  "Ball In Dirt": "ball",
  "Intent Ball": "ball",
  "Pitchout": "ball",
  "Called Strike": "strike",
  "Swinging Strike": "strike",
  "Swinging Strike (Blocked)": "strike",
  "Missed Bunt": "strike",
  "Foul": "contact",
  "Foul Bunt": "contact",
  "Foul Tip": "contact",
  "In play, no out": "contact",
  "In play, out(s)": "contact",
  "In play, run(s)": "contact",
};

export function pitchCallTone(call: string | null): "ball" | "strike" | "contact" | "neutral" {
  if (!call) return "neutral";
  return PITCH_CALL_TONE[call] ?? "neutral";
}

export function pitchTypeAbbreviation(type: string | null): string {
  if (!type) return "PITCH";
  const map: Record<string, string> = {
    "Four-Seam Fastball": "FF",
    "Two-Seam Fastball": "SI",
    Sinker: "SI",
    Cutter: "FC",
    Slider: "SL",
    Sweeper: "SW",
    Curveball: "CU",
    "Knuckle Curve": "KC",
    Changeup: "CH",
    Splitter: "FS",
    "Split-Finger": "FS",
    Knuckleball: "KN",
    Eephus: "EP",
  };
  return map[type] ?? type.slice(0, 3).toUpperCase();
}
