import { ScoreboardGrid } from "@/components/scoreboard/ScoreboardGrid";
import { fetchSchedule } from "@/lib/mlb/schedule";
import { todayMlbDateString } from "@/lib/date";

export default async function Home() {
  const date = todayMlbDateString();
  const schedule = await fetchSchedule(date);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8">
      <ScoreboardGrid initialDate={date} initialSchedule={schedule} />
    </div>
  );
}
