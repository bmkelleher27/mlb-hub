import type { GameDetail } from "@/lib/view-models";

export function Linescore({ detail }: { detail: GameDetail }) {
  const inningCount = Math.max(9, detail.innings.length);
  const columns = Array.from({ length: inningCount }, (_, i) => detail.innings.find((inn) => inn.num === i + 1));

  return (
    <div className="overflow-x-auto rounded-xl border border-surface-border">
      <table className="w-full text-sm tabular-nums">
        <thead>
          <tr className="text-white/40 text-xs">
            <th className="text-left font-medium px-3 py-2">Team</th>
            {columns.map((_, i) => (
              <th key={i} className="px-2 py-2 font-medium min-w-[24px]">
                {i + 1}
              </th>
            ))}
            <th className="px-2 py-2 font-bold">R</th>
            <th className="px-2 py-2 font-bold">H</th>
            <th className="px-2 py-2 font-bold">E</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-surface-border">
            <td className="text-left px-3 py-2 font-semibold" style={{ color: detail.away.colors.primary }}>
              {detail.away.abbr}
            </td>
            {columns.map((inning, i) => (
              <td key={i} className="px-2 py-2 text-center text-white/80">
                {inning?.away ?? ""}
              </td>
            ))}
            <td className="px-2 py-2 text-center font-bold">{detail.awayLine.runs}</td>
            <td className="px-2 py-2 text-center">{detail.awayLine.hits}</td>
            <td className="px-2 py-2 text-center">{detail.awayLine.errors}</td>
          </tr>
          <tr className="border-t border-surface-border">
            <td className="text-left px-3 py-2 font-semibold" style={{ color: detail.home.colors.primary }}>
              {detail.home.abbr}
            </td>
            {columns.map((inning, i) => (
              <td key={i} className="px-2 py-2 text-center text-white/80">
                {inning?.home ?? ""}
              </td>
            ))}
            <td className="px-2 py-2 text-center font-bold">{detail.homeLine.runs}</td>
            <td className="px-2 py-2 text-center">{detail.homeLine.hits}</td>
            <td className="px-2 py-2 text-center">{detail.homeLine.errors}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
