import { NextResponse } from "next/server";
import { saveDiagnosis } from "@/lib/domain/engine";
import { getStoredSession, saveStoredSession, sessionPublicView } from "@/lib/server/session-store";

export async function PUT(request: Request, context: { params: Promise<{ id: string; classmateId: string }> }) {
  const { id, classmateId } = await context.params;
  const found = getStoredSession(id);
  if (!found) return NextResponse.json({ code: "session_closed", message: "This classroom has closed." }, { status: 404 });
  try {
    const body = await request.json() as { text?: string; version?: number };
    if (typeof body.version === "number" && body.version !== found.session.version) return NextResponse.json({ code: "conflict", message: "This classroom changed. Refresh to use the latest state." }, { status: 409 });
    if (typeof body.text !== "string") return NextResponse.json({ code: "invalid_diagnosis", message: "Write a diagnosis before saving." }, { status: 400 });
    const result = saveDiagnosis(found.session, found.pack, classmateId, body.text);
    saveStoredSession(result.session);
    return NextResponse.json({ session: sessionPublicView(result.session, found.pack), diagnosis: result.diagnosis });
  } catch (error) {
    return NextResponse.json({ code: "diagnosis_failed", message: error instanceof Error ? error.message : "We could not save that diagnosis." }, { status: 400 });
  }
}
