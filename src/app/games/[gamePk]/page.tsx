import { GameDetailClient } from "@/components/GameDetailClient";

export default async function GamePage({ params }: { params: Promise<{ gamePk: string }> }) {
  const { gamePk } = await params;
  return <GameDetailClient gamePk={gamePk} />;
}
