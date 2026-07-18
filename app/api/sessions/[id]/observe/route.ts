import { NextResponse } from "next/server";
import { observeSession } from "@/lib/domain/engine";
import { getStoredSession, saveStoredSession, sessionPublicView } from "@/lib/server/session-store";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const found = getStoredSession(id);
  if (!found) return NextResponse.json({ code: "session_closed", message: "This classroom has closed." }, { status: 404 });
  try {
    const body = await request.json() as { version?: number };
    if (typeof body.version === "number" && body.version !== found.session.version) return NextResponse.json({ code: "conflict", message: "This classroom changed. Refresh to use the latest state." }, { status: 409 });
    const result = observeSession(found.session, found.pack);
    saveStoredSession(result.session);
    return NextResponse.json({ session: sessionPublicView(result.session, found.pack), clue: result.clue });
  } catch (error) {
    return NextResponse.json({ code: "observe_failed", message: error instanceof Error ? error.message : "Observe is unavailable." }, { status: 400 });
  }
}
