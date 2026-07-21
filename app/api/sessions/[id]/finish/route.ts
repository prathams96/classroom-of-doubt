import { NextResponse } from "next/server";
import { runLiveExitEvaluation, runLiveReportWriter } from "@/lib/ai/live-roles";
import { finishSession } from "@/lib/domain/engine";
import { getOpenAIKey } from "@/lib/server/openai-key-store";
import { getStoredSession, saveStoredSession, sessionPublicView } from "@/lib/server/session-store";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const found = getStoredSession(id);
  if (!found) return NextResponse.json({ code: "session_closed", message: "This classroom has closed." }, { status: 404 });
  try {
    const body = await request.json() as { version?: number };
    if (typeof body.version === "number" && body.version !== found.session.version) return NextResponse.json({ code: "conflict", message: "This classroom changed. Refresh to use the latest state." }, { status: 409 });
    const apiKey = getOpenAIKey(request);
    const exitOverrides = apiKey
      ? Object.fromEntries(await Promise.all(found.session.classmates.map(async (classmate) => [classmate.id, await runLiveExitEvaluation({ pack: found.pack, classmateId: classmate.id, beliefState: classmate.beliefState, apiKey })])))
      : undefined;
    const initialReport = finishSession(found.session, found.pack, { exitOverrides });
    const narrative = apiKey ? await runLiveReportWriter(initialReport, apiKey) : undefined;
    const report = finishSession(found.session, found.pack, { exitOverrides, narrative });
    found.session.report = report;
    found.session.exitAttempts = Object.fromEntries(report.classmates.map((item) => [item.classmateId, item.exit]));
    found.session.status = "report_ready";
    found.session.version += 1;
    saveStoredSession(found.session);
    return NextResponse.json({ session: sessionPublicView(found.session, found.pack), report, live: Boolean(apiKey) });
  } catch (error) {
    return NextResponse.json({ code: "finish_failed", message: error instanceof Error ? error.message : "Add a specific diagnosis for every Classmate." }, { status: getOpenAIKey(request) ? 502 : 400 });
  }
}
