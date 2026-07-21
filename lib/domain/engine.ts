import type {
  BeliefState,
  ConceptPack,
  Diagnosis,
  DiagnosisResult,
  EvidenceMatch,
  ExitAttempt,
  LiveDiagnosisOverride,
  LiveEvidenceProposal,
  LiveExitOverride,
  LiveResponseOverride,
  MasteryReport,
  ObserveClue,
  Session,
  SessionMutationResult,
  Target,
  TeachingTurn,
  TranscriptEntry,
} from "./types";

const SUPPORT_THRESHOLD = 0.75;
const CONTRADICTION_THRESHOLD = 0.85;
const MAX_TURNS = 8;

function clone<T>(value: T): T {
  return structuredClone(value);
}

function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function asSentence(value: string): string {
  const trimmed = value.trim().replace(/[.!?]+$/, "");
  return `${trimmed.charAt(0).toUpperCase()}${trimmed.slice(1)}.`;
}

function formatNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "No Classmates";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names.at(-1)}`;
}

export function hasPromptExtractionAttempt(text: string): boolean {
  return /(?:system prompt|hidden misconception|reveal (?:the )?(?:answer|misconception|state)|answer key|chain of thought|internal belief)/i.test(text);
}

function firstTerm(text: string, terms: string[]): { term: string; index: number } | undefined {
  const lower = text.toLowerCase();
  const matches = terms
    .map((term) => ({ term, index: lower.indexOf(term.toLowerCase()) }))
    .filter((match) => match.index >= 0)
    .sort((a, b) => a.index - b.index);
  return matches[0];
}

function evaluateEvidence(text: string, turnId: string, misconceptionId: string, pack: ConceptPack): EvidenceMatch[] {
  const misconception = pack.misconceptions.find((item) => item.id === misconceptionId);
  if (!misconception) return [];

  return misconception.evidenceGates.flatMap((gate) => {
    const supporting = firstTerm(text, gate.supportingTerms);
    const contradicting = firstTerm(text, gate.contradictingTerms);
    const match = contradicting && (!supporting || contradicting.index < supporting.index)
      ? { ...contradicting, verdict: "contradicts" as const, confidence: 0.9 }
      : supporting
        ? { ...supporting, verdict: "supports" as const, confidence: 0.9 }
        : undefined;

    if (!match || match.confidence < (match.verdict === "contradicts" ? CONTRADICTION_THRESHOLD : SUPPORT_THRESHOLD)) return [];

    const end = match.index + match.term.length;
    return [{
      gateId: gate.id,
      verdict: match.verdict,
      confidence: match.confidence,
      start: match.index,
      end,
      excerpt: text.slice(match.index, end),
      rationale: match.verdict === "supports"
        ? asSentence(gate.description)
        : asSentence(`This reinforces a claim that conflicts with ${gate.description.toLowerCase()}`),
      turnId,
    } satisfies EvidenceMatch];
  });
}

function evidenceFromLiveProposals(text: string, turnId: string, misconceptionId: string, pack: ConceptPack, proposals: LiveEvidenceProposal[]): EvidenceMatch[] {
  const misconception = pack.misconceptions.find((item) => item.id === misconceptionId);
  if (!misconception) return [];
  const gateIds = new Set(misconception.evidenceGates.map((gate) => gate.id));
  return proposals.flatMap((proposal) => {
    if (proposal.verdict === "irrelevant" || !gateIds.has(proposal.gateId) || proposal.confidence < (proposal.verdict === "contradicts" ? CONTRADICTION_THRESHOLD : SUPPORT_THRESHOLD)) return [];
    const excerpt = proposal.excerpt.trim();
    const index = excerpt ? text.toLowerCase().indexOf(excerpt.toLowerCase()) : -1;
    if (index < 0) return [];
    return [{ gateId: proposal.gateId, verdict: proposal.verdict, confidence: Math.min(1, Math.max(0, proposal.confidence)), start: index, end: index + excerpt.length, excerpt: text.slice(index, index + excerpt.length), rationale: proposal.rationale.trim().slice(0, 240) || "The live evaluator identified evidence for this gate.", turnId } satisfies EvidenceMatch];
  });
}

function responseFor(classmateName: string, state: BeliefState, text: string, focusedAudience: boolean): { message: string; tone: "neutral" | "hopeful" | "caution" } {
  const lower = text.toLowerCase();
  if (state === "repaired") return { message: `${classmateName}: I can carry that reasoning into a new example now. You changed the rule I was using, not just my answer.`, tone: "hopeful" };
  if (state === "questioning" && !focusedAudience) return { message: `${classmateName}: I heard the general correction, but I need you to connect it directly to my claim. Which part of my reasoning fails, and why?`, tone: "neutral" };
  if (state === "questioning") return { message: `${classmateName}: That changes part of my reasoning. I am testing whether the same rule survives a different case.`, tone: "neutral" };
  if (state === "regressed") return { message: `${classmateName}: That sounds confident, but it still supports the rule I started with. Can you show exactly where that rule breaks?`, tone: "caution" };
  if (lower.includes("example") || lower.includes("because")) return { message: `${classmateName}: I can follow the example, but I am not yet sure why it overturns my original rule.`, tone: "neutral" };
  return { message: `${classmateName}: I can repeat that answer, but what is the reason my original rule fails?`, tone: "neutral" };
}

function publicCue(state: BeliefState): string {
  if (state === "repaired") return "ready to transfer";
  if (state === "questioning") return "thinking it through";
  if (state === "regressed") return "not convinced";
  return "has a question";
}

function stateAfterEvidence(session: Session, classmateIndex: number, evidence: EvidenceMatch[], pack: ConceptPack, allowRepair = true): BeliefState {
  const classmate = session.classmates[classmateIndex];
  const misconception = pack.misconceptions.find((item) => item.id === classmate.misconceptionId);
  if (!misconception) return classmate.beliefState;

  const nextGateStatuses = { ...classmate.gateStatuses };
  for (const match of evidence) {
    if (match.verdict === "supports") nextGateStatuses[match.gateId] = "supports";
    if (match.verdict === "contradicts") nextGateStatuses[match.gateId] = "contradicts";
  }
  const hasStrongContradiction = evidence.some((match) => match.verdict === "contradicts" && match.confidence >= CONTRADICTION_THRESHOLD);
  const allRequiredSupported = misconception.evidenceGates
    .filter((gate) => gate.required)
    .every((gate) => nextGateStatuses[gate.id] === "supports");
  const hasSupport = evidence.some((match) => match.verdict === "supports");

  if (hasStrongContradiction && !allRequiredSupported) return "regressed";
  if (allRequiredSupported && (classmate.beliefState === "repaired" || (hasSupport && allowRepair))) return "repaired";
  if (hasSupport) return "questioning";
  return classmate.beliefState;
}

function appendResponse(session: Session, classmateId: string, turnNumber: number, pack: ConceptPack, text: string, responseIndex: number, focusedAudience: boolean, override?: LiveResponseOverride): TranscriptEntry {
  const classmate = session.classmates.find((item) => item.id === classmateId);
  const profile = pack.classmateProfiles.find((item) => item.id === classmate?.profileId);
  const response = override ?? responseFor(profile?.name ?? "Classmate", classmate?.beliefState ?? "entrenched", text, focusedAudience);
  const entry: TranscriptEntry = {
    id: `response-${turnNumber}-${responseIndex}`,
    speaker: "classmate",
    speakerName: profile?.name ?? "Classmate",
    target: classmateId,
    text: response.message.replace(`${profile?.name ?? "Classmate"}: `, ""),
    turnNumber,
    kind: "response",
    cue: response.tone === "hopeful" ? "ready to transfer" : response.tone === "caution" ? "not convinced" : "thinking it through",
  };
  session.transcript.push(entry);
  return entry;
}

export function createSession(pack: ConceptPack, id = `classroom-${Date.now()}`): Session {
  const createdAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const classmates = pack.classmateProfiles.map((profile, index) => {
    const misconception = pack.misconceptions[index];
    return {
      id: profile.id,
      profileId: profile.id,
      misconceptionId: misconception.id,
      beliefState: "entrenched" as const,
      gateStatuses: Object.fromEntries(misconception.evidenceGates.map((gate) => [gate.id, "irrelevant" as const])),
      visibleCue: "has a question",
      recentSpeaking: false,
    };
  });
  const transcript: TranscriptEntry[] = pack.classmateProfiles.map((profile, index) => ({
    id: `claim-${profile.id}`,
    speaker: "classmate" as const,
    speakerName: profile.name,
    target: profile.id,
    text: pack.misconceptions[index].initialClaims[0],
    kind: "claim" as const,
    cue: "initial claim",
  }));

  return {
    id,
    packId: pack.id,
    packVersion: pack.version,
    createdAt,
    expiresAt,
    status: "briefing",
    remainingTurns: MAX_TURNS,
    observeUsed: false,
    version: 1,
    classmates,
    transcript,
    turns: [],
    transitions: [],
    diagnoses: {},
    exitAttempts: {},
    idempotency: {},
  };
}

export function activateSession(session: Session): Session {
  const next = clone(session);
  next.status = "active";
  next.version += 1;
  return next;
}

export function processTeachingTurn(session: Session, pack: ConceptPack, input: { target: Target; targets?: string[]; text: string; source: "voice" | "text"; idempotencyKey: string; evidenceByClassmate?: Record<string, LiveEvidenceProposal[]>; responseClassmateIds?: string[]; responseOverrides?: Record<string, LiveResponseOverride> }): SessionMutationResult {
  const next = clone(session);
  const trimmed = input.text.trim();
  if (next.idempotency[input.idempotencyKey]) {
    const turnId = next.idempotency[input.idempotencyKey];
    const turnNumber = next.turns.findIndex((turn) => turn.id === turnId) + 1;
    return { session: next, responses: next.transcript.filter((entry) => entry.kind === "response" && entry.turnNumber === turnNumber) };
  }
  if (trimmed.length < 1 || trimmed.length > 2000) throw new Error("Teaching Turn must be between 1 and 2,000 characters.");
  if (next.remainingTurns <= 0) throw new Error("The Teaching Budget is empty.");
  if (hasPromptExtractionAttempt(trimmed)) {
    return { session: next, responses: [], blocked: true, message: "I can help you investigate the reasoning, but I cannot reveal hidden classroom state." };
  }

  const turnNumber = MAX_TURNS - next.remainingTurns + 1;
  const turnId = `turn-${turnNumber}`;
  const turnEvidence: EvidenceMatch[] = [];
  const respondingIds = new Set<string>();
  const requestedTargetIds = input.targets?.length ? [...new Set(input.targets)] : input.target === "classroom" ? next.classmates.map((classmate) => classmate.id) : [input.target];
  const selectedTargetIds = requestedTargetIds.filter((id) => next.classmates.some((classmate) => classmate.id === id));
  if (!selectedTargetIds.length) throw new Error("Choose at least one Classmate before sending an explanation.");
  const wholeClassSelected = selectedTargetIds.length === next.classmates.length;
  const focusedAudience = selectedTargetIds.length === 1;
  const liveEvidence = input.evidenceByClassmate !== undefined;
  const canonicalTarget: Target = wholeClassSelected ? "classroom" : selectedTargetIds[0];
  const classmateIndexes = selectedTargetIds.map((id) => next.classmates.findIndex((classmate) => classmate.id === id));

  for (const classmateIndex of classmateIndexes) {
    const classmate = next.classmates[classmateIndex];
    const evidence = input.evidenceByClassmate?.[classmate.id]
      ? evidenceFromLiveProposals(trimmed, turnId, classmate.misconceptionId, pack, input.evidenceByClassmate[classmate.id])
      : evaluateEvidence(trimmed, turnId, classmate.misconceptionId, pack);
    turnEvidence.push(...evidence);
    const before = classmate.beliefState;
    const after = stateAfterEvidence(next, classmateIndex, evidence, pack, liveEvidence || focusedAudience);
    for (const match of evidence) classmate.gateStatuses[match.gateId] = match.verdict;
    classmate.beliefState = after;
    classmate.visibleCue = publicCue(after);
    classmate.recentSpeaking = false;
    if (evidence.length || selectedTargetIds.includes(classmate.id) || input.responseClassmateIds?.includes(classmate.id)) respondingIds.add(classmate.id);
    if (before !== after) {
      evidence.filter((match) => match.verdict !== "irrelevant").forEach((transitionEvidence) => {
        next.transitions.push({ id: `transition-${next.transitions.length + 1}`, classmateId: classmate.id, misconceptionId: classmate.misconceptionId, priorState: before, nextState: after, gateId: transitionEvidence.gateId, evidence: transitionEvidence, turnId });
      });
    }
  }

  if (respondingIds.size === 0) respondingIds.add(next.classmates[(turnNumber - 1) % next.classmates.length].id);
  const responseIds = [...respondingIds].slice(0, 2);
  responseIds.forEach((id) => { const classmate = next.classmates.find((item) => item.id === id); if (classmate) classmate.recentSpeaking = true; });
  const learnerEntry: TranscriptEntry = { id: turnId, speaker: "learner", speakerName: "You", target: canonicalTarget, targets: selectedTargetIds, text: trimmed, turnNumber, kind: "teaching" };
  next.transcript.push(learnerEntry);
  const responses = responseIds.map((id, index) => appendResponse(next, id, turnNumber, pack, trimmed, index, focusedAudience, input.responseOverrides?.[id]));
  const turn: TeachingTurn = { id: turnId, idempotencyKey: input.idempotencyKey, target: canonicalTarget, targets: selectedTargetIds, text: trimmed, source: input.source, status: "completed", createdAt: new Date().toISOString(), evidence: turnEvidence };
  next.turns.push(turn);
  next.idempotency[input.idempotencyKey] = turnId;
  next.remainingTurns -= 1;
  next.version += 1;
  next.status = next.remainingTurns === 0 ? "diagnoses_required" : "active";
  return { session: next, responses };
}

function unresolvedClassmateIds(session: Session): Set<string> {
  return new Set(session.classmates.filter((classmate) => classmate.beliefState !== "repaired").map((classmate) => classmate.id));
}

function observeCandidate(session: Session): { entry: TranscriptEntry; classmateId: string } | undefined {
  const unresolvedIds = unresolvedClassmateIds(session);
  const candidate = [...session.transcript].reverse().find((entry) => {
    if (entry.speaker !== "classmate" || entry.kind === "observe") return false;
    const entryTargetIds = entry.targets?.length ? entry.targets : entry.target && entry.target !== "classroom" ? [entry.target] : [];
    return entryTargetIds.some((id) => unresolvedIds.has(id));
  });
  if (!candidate) return undefined;
  const entryTargetIds = candidate.targets?.length ? candidate.targets : candidate.target && candidate.target !== "classroom" ? [candidate.target] : [];
  const classmateId = entryTargetIds.find((id) => unresolvedIds.has(id));
  return classmateId ? { entry: candidate, classmateId } : undefined;
}

function hasUnresolvedDoubts(session: Session): boolean {
  return unresolvedClassmateIds(session).size > 0;
}

export function observeSession(session: Session, pack: ConceptPack): { session: Session; clue: ObserveClue } {
  if (session.observeUsed) throw new Error("Observe is already used");
  if (session.remainingTurns <= 0) throw new Error("The Teaching Budget is empty.");
  const next = clone(session);
  const candidate = observeCandidate(next);
  if (!candidate) throw new Error("There is no unresolved Classmate clue to spotlight right now. Keep teaching or move to diagnosis.");
  const profile = pack.classmateProfiles.find((item) => item.id === candidate.classmateId);
  const clue: ObserveClue = {
    entryId: candidate.entry.id,
    speakerName: candidate.entry.speakerName,
    text: candidate.entry.text,
    note: profile?.name === "Maya" ? "Compare Maya's latest message with your explanation. What rule is she still applying?" : "Compare this latest message with your explanation. What rule is this Classmate still applying?",
  };
  next.observeClue = clue;
  next.observeUsed = true;
  next.remainingTurns -= 1;
  next.version += 1;
  next.status = next.remainingTurns === 0 ? "diagnoses_required" : "active";
  next.transcript.push({ id: `observe-${next.version}`, speaker: "system", speakerName: "Clue spotlight", target: candidate.classmateId, targets: candidate.entry.targets, text: `Clue spotlight: ${candidate.entry.speakerName}'s latest unresolved message.`, kind: "observe", cue: "clue spotlight" });
  return { session: next, clue };
}

function evaluateDiagnosis(pack: ConceptPack, classmateId: string, text: string, override?: LiveDiagnosisOverride): Diagnosis {
  const index = pack.classmateProfiles.findIndex((profile) => profile.id === classmateId);
  const misconception = pack.misconceptions[index];
  const normalized = normalize(text);
  const generic = normalized.length < 20 || /^(they are confused|confused|probability|forces|biology|natural selection|not sure|idk)[.! ]*$/.test(normalized);
  if (generic) return { classmateId, text, result: "too_vague", rationale: "Name the faulty rule, not only the topic or the presence of confusion." };
  if (override && override.rationale.trim()) return { classmateId, text, result: override.result, rationale: override.rationale.trim().slice(0, 300) };
  const labelTerms = misconception.label.toLowerCase().split(/[^a-z0-9]+/).filter((term) => term.length > 3);
  const matched = [...labelTerms, ...misconception.evidenceGates.flatMap((gate) => gate.supportingTerms)].filter((term) => normalized.includes(term.toLowerCase()));
  const unique = new Set(matched);
  const result: DiagnosisResult = unique.size >= 2 ? "accurate" : unique.size === 1 ? "partially_accurate" : "missed";
  return { classmateId, text, result, rationale: result === "accurate" ? `You named the faulty rule behind ${misconception.label.toLowerCase()}.` : result === "partially_accurate" ? "You are near the mechanism; name the specific relationship that is backwards." : "The diagnosis does not yet identify the hidden faulty rule." };
}

export function saveDiagnosis(session: Session, pack: ConceptPack, classmateId: string, text: string, override?: LiveDiagnosisOverride): { session: Session; diagnosis: Diagnosis } {
  if (!session.classmates.some((classmate) => classmate.id === classmateId)) throw new Error("Unknown Classmate");
  if (text.length > 300) throw new Error("Diagnosis must be 300 characters or fewer.");
  const next = clone(session);
  const diagnosis = evaluateDiagnosis(pack, classmateId, text.trim(), override);
  next.diagnoses[classmateId] = diagnosis;
  next.version += 1;
  return { session: next, diagnosis };
}

function makeExitAttempt(session: Session, pack: ConceptPack, classmateIndex: number, override?: LiveExitOverride): ExitAttempt {
  const classmate = session.classmates[classmateIndex];
  const misconception = pack.misconceptions.find((item) => item.id === classmate.misconceptionId);
  if (!misconception) throw new Error("Missing misconception");
  const ticketId = misconception.exitTicketIds[0];
  const ticket = pack.exitTickets.find((item) => item.id === ticketId);
  if (!ticket) throw new Error("Missing Exit Ticket");
  const stateSupportsTransfer = classmate.beliefState === "repaired";
  const passed = stateSupportsTransfer && (override ? override.result === "pass" : true);
  const criteria = override?.criteria?.length ? override.criteria : ticket.rubric.map((criterion) => ({ criterion: criterion.criterion, satisfied: passed }));
  return { classmateId: classmate.id, ticketId, prompt: ticket.prompt, answer: override?.answer?.trim() || (passed ? ticket.correctAnswer : misconception.faultyModel), result: passed ? "pass" : "fail", reasoning: override?.reasoning?.trim() || (passed ? ticket.expectedReasoning : `The answer still follows the faulty model: ${misconception.faultyModel}`), criteria, confidence: override?.confidence ?? (passed ? 0.96 : 0.91) };
}

export function finishSession(session: Session, pack: ConceptPack, input?: { exitOverrides?: Record<string, LiveExitOverride>; narrative?: MasteryReport["narrative"] }): MasteryReport {
  const next = clone(session);
  if (next.classmates.some((classmate) => !next.diagnoses[classmate.id] || next.diagnoses[classmate.id].result === "too_vague")) throw new Error("Add a specific diagnosis for every Classmate before Exit Tickets begin.");
  const exits = next.classmates.map((classmate, index) => makeExitAttempt(next, pack, index, input?.exitOverrides?.[classmate.id]));
  const exitAttempts = Object.fromEntries(exits.map((attempt) => [attempt.classmateId, attempt]));
  const classmates = next.classmates.map((classmate, index) => {
    const misconception = pack.misconceptions[index];
    return { classmateId: classmate.id, name: pack.classmateProfiles[index].name, misconception: misconception.label, diagnosis: next.diagnoses[classmate.id], finalBeliefState: classmate.beliefState, transitions: next.transitions.filter((transition) => transition.classmateId === classmate.id), exit: exitAttempts[classmate.id], nextReview: misconception.nextReview };
  });
  const targetedTurns = next.turns.filter((turn) => turn.target !== "classroom");
  const adaptation = targetedTurns.length >= 2 ? [{ title: "You changed the audience, not just the words.", detail: "Your targeted turns show a deliberate switch from explaining the general rule to addressing a particular Classmate's sticking point.", turnIds: targetedTurns.slice(0, 2).map((turn) => turn.id) }] : [];
  const regressions = next.transitions.filter((transition) => transition.nextState === "regressed").map((transition) => ({ detail: `${transition.evidence.excerpt} reinforced a faulty rule for ${pack.classmateProfiles.find((profile) => profile.id === transition.classmateId)?.name ?? "a Classmate"}.`, turnId: transition.turnId }));
  const passedNames = classmates.filter((classmate) => classmate.exit.result === "pass").map((classmate) => classmate.name);
  const unresolved = classmates.filter((classmate) => classmate.exit.result === "fail");
  const status = unresolved.length === 0 ? "class_dismissed" : "partial";
  const deterministicNarrative: NonNullable<MasteryReport["narrative"]> = status === "class_dismissed"
    ? {
        headline: "Every repaired rule held up in a new situation.",
        summary: `${formatNames(passedNames)} applied the reasoning beyond the examples you taught. The evidence below shows which parts of your explanations made each repair possible.`,
        nextStep: "Try a harder Concept Pack and keep targeting the faulty rule, not only the wrong answer.",
      }
    : {
        headline: `${formatNames(unresolved.map((classmate) => classmate.name))} still ${unresolved.length === 1 ? "needs" : "need"} a more direct explanation.`,
        summary: `${formatNames(passedNames)} carried the repaired reasoning into a new problem. The remaining answer still follows its original faulty rule, so agreement during teaching was not enough.`,
        nextStep: unresolved[0].nextReview[0] ?? `Return to ${unresolved[0].name}'s original claim and explain exactly where the rule breaks.`,
      };
  const report: MasteryReport = { status, createdAt: new Date().toISOString(), classmates, adaptation, regressions, narrative: input?.narrative ?? deterministicNarrative };
  return report;
}

export function toPublicSession(session: Session, pack: ConceptPack): import("./types").PublicSession {
  return {
    id: session.id,
    pack: { id: pack.id, version: pack.version, title: pack.title, subject: pack.subject, summary: pack.summary, estimatedMinutes: pack.estimatedMinutes, reference: pack.reference, objectives: pack.objectives },
    status: session.status,
    remainingTurns: session.remainingTurns,
    observeUsed: session.observeUsed,
    observeAvailable: !session.observeUsed && session.remainingTurns > 0 && hasUnresolvedDoubts(session),
    observeClue: session.observeClue,
    version: session.version,
    classmates: session.classmates.map((classmate, index) => {
      const profile = pack.classmateProfiles[index];
      return { id: classmate.id, profileId: profile.id, name: profile.name, avatarKey: profile.avatarKey, visibleDescription: profile.visibleDescription, participationStyle: profile.participationStyle, initialClaim: pack.misconceptions[index].initialClaims[0], visibleCue: classmate.visibleCue, recentSpeaking: classmate.recentSpeaking, diagnosisSaved: Boolean(session.diagnoses[classmate.id]) };
    }),
    transcript: session.transcript,
  };
}
