import { NextRequest, NextResponse } from "next/server";
import { fetchSchedule } from "@/lib/mlb/schedule";
import { todayMlbDateString } from "@/lib/date";

export async function GET(request: NextRequest) {
  const dateParam = request.nextUrl.searchParams.get("date");
  const date = dateParam ?? todayMlbDateString();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Invalid date format, expected YYYY-MM-DD" }, { status: 400 });
  }

  try {
    const schedule = await fetchSchedule(date);
    return NextResponse.json(schedule);
  } catch (error) {
    console.error("Failed to fetch schedule", error);
    return NextResponse.json({ error: "Failed to fetch schedule" }, { status: 502 });
  }
}
