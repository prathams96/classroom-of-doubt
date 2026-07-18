import { NextResponse } from "next/server";
import { createStoredSession } from "@/lib/server/session-store";

export async function POST(request: Request) {
  try {
    const body = await request.json() as { packId?: string };
    if (!body.packId) return NextResponse.json({ code: "invalid_pack", message: "Choose a Concept Pack first." }, { status: 400 });
    const created = createStoredSession(body.packId);
    return NextResponse.json({ session: created.publicSession }, { status: 201 });
  } catch {
    return NextResponse.json({ code: "invalid_pack", message: "That Concept Pack is not available." }, { status: 400 });
  }
}
