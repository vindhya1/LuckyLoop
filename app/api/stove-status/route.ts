import { NextResponse } from "next/server";
import { getStoveStatus, reportStoveState } from "@/lib/stove";
import type { StoveState } from "@/types/recommendation";

const validStates: StoveState[] = ["on", "off", "unknown"];

export async function GET() {
  return NextResponse.json(getStoveStatus());
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as { state?: string };

    if (!payload.state || !validStates.includes(payload.state as StoveState)) {
      return NextResponse.json({ error: "State must be one of: on, off, unknown." }, { status: 400 });
    }

    return NextResponse.json(reportStoveState(payload.state as StoveState));
  } catch {
    return NextResponse.json({ error: "Invalid stove status payload." }, { status: 400 });
  }
}
