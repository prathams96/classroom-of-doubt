import { NextResponse } from "next/server";
import { getStoredSession } from "@/lib/server/session-store";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const found = getStoredSession(id);
  if (!found || !found.session.report) return NextResponse.json({ code: "report_pending", message: "The Mastery Report is not ready yet." }, { status: 404 });
  return NextResponse.json({ report: found.session.report });
}
