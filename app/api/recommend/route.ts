import { NextResponse } from "next/server";
import { buildAttireRecommendation } from "@/lib/attire";
import { sendFcmAttireNotification } from "@/lib/fcm";
import { getStoveStatus } from "@/lib/stove";
import { getWeatherForLocation } from "@/lib/weather";
import type { RecommendRequest, RecommendResponse } from "@/types/recommendation";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as RecommendRequest;

    if (!payload.location?.trim() && !payload.coordinates) {
      return NextResponse.json({ error: "Location is required." }, { status: 400 });
    }

    const weather = await getWeatherForLocation(payload.location, payload.coordinates);
    const recommendation = buildAttireRecommendation(weather);
    const stove = getStoveStatus();
    const notification = await sendFcmAttireNotification(payload.fcmToken, `${recommendation.message} ${stove.reminder}`);

    const response: RecommendResponse = {
      weather,
      recommendation,
      stove,
      notification
    };

    return NextResponse.json(response);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected recommendation error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
