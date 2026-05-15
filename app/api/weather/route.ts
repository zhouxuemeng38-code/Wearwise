import { getDefaultWeather } from "@/lib/weather";
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ weather: getDefaultWeather() });
}
