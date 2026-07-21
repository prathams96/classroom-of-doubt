import { NextResponse } from "next/server";
import { runLiveTeachingRoles } from "@/lib/ai/live-roles";
import { hasPromptExtractionAttempt, processTeachingTurn } from "@/lib/domain/engine";
import { getOpenAIKey } from "@/lib/server/openai-key-store";
import { getStoredSession, saveStoredSession, sessionPublicView } from "@/lib/server/session-store";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const found = getStoredSession(id);
  if (!found) return NextResponse.json({ code: "session_closed", message: "This classroom has closed." }, { status: 404 });
  try {
    const body = await request.json() as { target?: string; targets?: string[]; text?: string; source?: "voice" | "text"; idempotencyKey?: string; version?: number };
    if (typeof body.version === "number" && body.version !== found.session.version) return NextResponse.json({ code: "conflict", message: "This classroom changed. Refresh to use the latest state." }, { status: 409 });
    if (!body.text || !body.idempotencyKey) return NextResponse.json({ code: "invalid_turn", message: "Choose at least one Classmate and add an explanation before sending." }, { status: 400 });
    const validTargetIds = new Set(found.session.classmates.map((classmate) => classmate.id));
    const requestedTargetIds = body.targets?.length ? [...new Set(body.targets)] : body.target === "classroom" ? [...validTargetIds] : body.target ? [body.target] : [];
    if (!requestedTargetIds.length || requestedTargetIds.some((targetId) => !validTargetIds.has(targetId))) return NextResponse.json({ code: "invalid_turn", message: "Choose at least one Classmate before sending an explanation." }, { status: 400 });
    const target = requestedTargetIds.length === validTargetIds.size ? "classroom" : requestedTargetIds[0];
    const apiKey = getOpenAIKey(request);
    const liveContext = apiKey && !found.session.idempotency[body.idempotencyKey] && !hasPromptExtractionAttempt(body.text)
      ? await runLiveTeachingRoles({ pack: found.pack, session: found.session, target, targets: requestedTargetIds, text: body.text, apiKey })
      : undefined;
    const result = processTeachingTurn(found.session, found.pack, { target, targets: requestedTargetIds, text: body.text, source: body.source ?? "text", idempotencyKey: body.idempotencyKey, ...liveContext });
    if (!result.blocked) saveStoredSession(result.session);
    return NextResponse.json({ session: sessionPublicView(result.session, found.pack), responses: result.responses, blocked: result.blocked, message: result.message, live: Boolean(apiKey) });
  } catch (error) {
    return NextResponse.json({ code: "turn_failed", message: error instanceof Error ? error.message : "We could not process that Teaching Turn." }, { status: getOpenAIKey(request) ? 502 : 400 });
  }
}
