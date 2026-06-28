import type { OddityType } from "@/lib/oddities/detect";

export interface OdditySection {
  title: string;
  types: OddityType[];
}

export const ODDITY_SECTIONS: OdditySection[] = [
  { title: "Pitch Streaks", types: ["pitch_streak"] },
  { title: "Filthy Stuff", types: ["velocity", "spin_rate"] },
  { title: "Exit Velocity", types: ["exit_velocity"] },
  { title: "Marathon At-Bats", types: ["long_at_bat"] },
  { title: "Power & Speed", types: ["multi_k", "multi_hr", "stolen_base"] },
  { title: "Comebacks", types: ["comeback"] },
];
