import { NextResponse } from "next/server";
import { sessionPublicView, getStoredSession } from "@/lib/server/session-store";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const found = getStoredSession(id);
  if (!found) return NextResponse.json({ code: "session_closed", message: "This classroom has closed." }, { status: 404 });
  return NextResponse.json({ session: sessionPublicView(found.session, found.pack) });
}
