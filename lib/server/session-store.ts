import { createSession, toPublicSession } from "@/lib/domain/engine";
import { getConceptPack } from "@/lib/domain/packs";
import type { ConceptPack, PublicSession, Session } from "@/lib/domain/types";

const sessions = new Map<string, Session>();

export function createStoredSession(packId: string): { session: Session; pack: ConceptPack; publicSession: PublicSession } {
  const pack = getConceptPack(packId);
  if (!pack || pack.status !== "validated") throw new Error("Unknown Concept Pack");
  const session = createSession(pack, crypto.randomUUID());
  sessions.set(session.id, session);
  return { session, pack, publicSession: toPublicSession(session, pack) };
}

export function getStoredSession(id: string): { session: Session; pack: ConceptPack } | undefined {
  const session = sessions.get(id);
  if (!session) return undefined;
  const pack = getConceptPack(session.packId);
  if (!pack) return undefined;
  if (new Date(session.expiresAt).getTime() <= Date.now()) {
    session.status = "expired";
    return { session, pack };
  }
  return { session, pack };
}

export function saveStoredSession(session: Session): void {
  sessions.set(session.id, session);
}

export function sessionPublicView(session: Session, pack: ConceptPack): PublicSession {
  return toPublicSession(session, pack);
}
