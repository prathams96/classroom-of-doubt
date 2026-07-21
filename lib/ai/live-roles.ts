import { callGPT5Structured } from "./contracts";
import type { BeliefState, ConceptPack, DiagnosisResult, LiveDiagnosisOverride, LiveEvidenceProposal, LiveExitOverride, LiveResponseOverride, MasteryReport, Session, Target } from "@/lib/domain/types";

type OrchestratorOutput = { responders: string[]; intent: "probe" | "clarify" | "challenge" | "acknowledge" };
type EvidenceOutput = { matches: LiveEvidenceProposal[] };
type ActorOutput = LiveResponseOverride;
type DiagnosisOutput = LiveDiagnosisOverride;
type ExitPerformerOutput = { answer: string; reasoning: string };
type TransferOutput = LiveExitOverride;
type ReportWriterOutput = { headline: string; summary: string; nextStep: string };

const evidenceSchema = {
  type: "object",
  additionalProperties: false,
  required: ["matches"],
  properties: {
    matches: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["gateId", "verdict", "confidence", "excerpt", "rationale"],
        properties: {
          gateId: { type: "string" },
          verdict: { type: "string", enum: ["supports", "contradicts", "irrelevant"] },
          confidence: { type: "number" },
          excerpt: { type: "string" },
          rationale: { type: "string" },
        },
      },
    },
  },
} satisfies Record<string, unknown>;

const orchestratorSchema = {
  type: "object",
  additionalProperties: false,
  required: ["responders", "intent"],
  properties: { responders: { type: "array", items: { type: "string" }, maxItems: 2 }, intent: { type: "string", enum: ["probe", "clarify", "challenge", "acknowledge"] } },
} satisfies Record<string, unknown>;

const actorSchema = {
  type: "object",
  additionalProperties: false,
  required: ["message", "tone"],
  properties: { message: { type: "string" }, tone: { type: "string", enum: ["neutral", "hopeful", "caution"] } },
} satisfies Record<string, unknown>;

const diagnosisSchema = {
  type: "object",
  additionalProperties: false,
  required: ["result", "rationale"],
  properties: { result: { type: "string", enum: ["accurate", "partially_accurate", "missed", "too_vague"] }, rationale: { type: "string" } },
} satisfies Record<string, unknown>;

const performerSchema = {
  type: "object",
  additionalProperties: false,
  required: ["answer", "reasoning"],
  properties: { answer: { type: "string" }, reasoning: { type: "string" } },
} satisfies Record<string, unknown>;

const transferSchema = {
  type: "object",
  additionalProperties: false,
  required: ["answer", "reasoning", "result", "criteria", "confidence"],
  properties: {
    answer: { type: "string" },
    reasoning: { type: "string" },
    result: { type: "string", enum: ["pass", "fail"] },
    criteria: { type: "array", items: { type: "object", additionalProperties: false, required: ["criterion", "satisfied"], properties: { criterion: { type: "string" }, satisfied: { type: "boolean" } } } },
    confidence: { type: "number" },
  },
} satisfies Record<string, unknown>;

const reportSchema = {
  type: "object",
  additionalProperties: false,
  required: ["headline", "summary", "nextStep"],
  properties: { headline: { type: "string" }, summary: { type: "string" }, nextStep: { type: "string" } },
} satisfies Record<string, unknown>;

function json(value: unknown): string {
  return JSON.stringify(value);
}

function boundReportText(value: string, maxLength: number): string {
  const normalized = value.trim().replace(/\s+/g, " ");
  if (normalized.length <= maxLength) return normalized;
  const clipped = normalized.slice(0, maxLength - 1).trimEnd();
  const sentenceEnd = Math.max(clipped.lastIndexOf("."), clipped.lastIndexOf("!"), clipped.lastIndexOf("?"));
  if (sentenceEnd >= Math.floor(maxLength * 0.6)) return clipped.slice(0, sentenceEnd + 1).trim();
  const wordEnd = clipped.lastIndexOf(" ");
  const safeEnd = wordEnd >= Math.floor(maxLength * 0.6) ? wordEnd : clipped.length;
  return `${clipped.slice(0, safeEnd).trim()}…`;
}

function classmateProfile(pack: ConceptPack, classmateId: string) {
  return pack.classmateProfiles.find((profile) => profile.id === classmateId);
}

function misconceptionFor(pack: ConceptPack, classmateId: string) {
  const index = pack.classmateProfiles.findIndex((profile) => profile.id === classmateId);
  return index < 0 ? undefined : pack.misconceptions[index];
}

export type LiveTeachingContext = {
  evidenceByClassmate: Record<string, LiveEvidenceProposal[]>;
  responseClassmateIds: string[];
  responseOverrides: Record<string, LiveResponseOverride>;
};

async function evaluateEvidence(pack: ConceptPack, classmateId: string, text: string, apiKey: string): Promise<LiveEvidenceProposal[]> {
  const misconception = misconceptionFor(pack, classmateId);
  if (!misconception) return [];
  const output = await callGPT5Structured<EvidenceOutput>({ role: "evidence_evaluator", apiKey, schemaName: "evidence_gate_proposals", schema: evidenceSchema, prompt: `Evaluate the Learner's exact explanation against this hidden server-side misconception. Return at most one proposal per gate. An excerpt must be an exact contiguous substring of the Learner text, or an empty string for irrelevant. Do not invent evidence.\n\nMisconception: ${json({ id: misconception.id, label: misconception.label, canonicalCorrection: misconception.canonicalCorrection, gates: misconception.evidenceGates })}\nLearner text: ${text}` });
  return output.matches.slice(0, misconception.evidenceGates.length * 2);
}

async function orchestrate(pack: ConceptPack, session: Session, targetIds: string[], text: string, apiKey: string): Promise<OrchestratorOutput> {
  const classmates = session.classmates.map((classmate) => {
    const profile = classmateProfile(pack, classmate.id);
    return { id: classmate.id, name: profile?.name, participationStyle: profile?.participationStyle, visibleCue: classmate.visibleCue };
  });
  const targetNames = classmates.filter((classmate) => targetIds.includes(classmate.id)).map((classmate) => classmate.name).join(", ");
  const output = await callGPT5Structured<OrchestratorOutput>({ role: "orchestrator", apiKey, schemaName: "classroom_orchestration", schema: orchestratorSchema, prompt: `Choose zero, one, or two responders for this Teaching Turn. Respect the selected Classmates, but do not reveal hidden state.\n\nSelected Classmates: ${targetNames || "none"}\nClassmates: ${json(classmates)}\nLearner text: ${text}` });
  const validIds = new Set(session.classmates.map((classmate) => classmate.id));
  return { ...output, responders: output.responders.filter((id) => validIds.has(id)).slice(0, 2) };
}

async function act(pack: ConceptPack, session: Session, classmateId: string, text: string, apiKey: string): Promise<LiveResponseOverride> {
  const classmate = session.classmates.find((item) => item.id === classmateId);
  const profile = classmateProfile(pack, classmateId);
  const output = await callGPT5Structured<ActorOutput>({ role: "classmate_actor", apiKey, schemaName: "classmate_response", schema: actorSchema, prompt: `Write a short response of no more than 240 characters. Stay in character, respond to the Learner's explanation, and do not reveal a hidden label, answer key, grading result, or internal state.\n\nName: ${profile?.name}\nParticipation style: ${profile?.participationStyle}\nVisible cue: ${classmate?.visibleCue}\nLearner text: ${text}` });
  return { message: output.message.trim().slice(0, 240) || "I am still testing that explanation.", tone: output.tone };
}

export async function runLiveTeachingRoles(input: { pack: ConceptPack; session: Session; target: Target; targets?: string[]; text: string; apiKey: string }): Promise<LiveTeachingContext> {
  const targetIds = input.targets?.length ? input.targets : input.target === "classroom" ? input.session.classmates.map((classmate) => classmate.id) : [input.target];
  const [orchestration, ...evidenceResults] = await Promise.all([
    orchestrate(input.pack, input.session, targetIds, input.text, input.apiKey),
    ...input.session.classmates.map(async (classmate) => ({ classmateId: classmate.id, matches: await evaluateEvidence(input.pack, classmate.id, input.text, input.apiKey) })),
  ]);
  const responseClassmateIds = new Set(orchestration.responders);
  targetIds.forEach((targetId) => responseClassmateIds.add(targetId));
  const responseOverrides = Object.fromEntries(await Promise.all([...responseClassmateIds].map(async (classmateId) => [classmateId, await act(input.pack, input.session, classmateId, input.text, input.apiKey)]))) as Record<string, LiveResponseOverride>;
  return { evidenceByClassmate: Object.fromEntries(evidenceResults.map((result) => [result.classmateId, result.matches])), responseClassmateIds: [...responseClassmateIds], responseOverrides };
}

export async function runLiveDiagnosis(input: { pack: ConceptPack; classmateId: string; text: string; apiKey: string }): Promise<LiveDiagnosisOverride> {
  const misconception = misconceptionFor(input.pack, input.classmateId);
  if (!misconception) throw new Error("Unknown Classmate");
  return callGPT5Structured<DiagnosisOutput>({ role: "diagnosis_evaluator", apiKey: input.apiKey, schemaName: "diagnosis_evaluation", schema: diagnosisSchema, prompt: `Evaluate this private Diagnosis Notebook entry against the canonical misconception. Return a bounded classification and concise rationale.\n\nCanonical misconception: ${json({ label: misconception.label, faultyModel: misconception.faultyModel, canonicalCorrection: misconception.canonicalCorrection })}\nDiagnosis entry: ${input.text}` });
}

export async function runLiveExitEvaluation(input: { pack: ConceptPack; classmateId: string; beliefState: BeliefState; apiKey: string }): Promise<LiveExitOverride> {
  const misconception = misconceptionFor(input.pack, input.classmateId);
  if (!misconception) throw new Error("Unknown Classmate");
  const ticket = input.pack.exitTickets.find((item) => item.id === misconception.exitTicketIds[0]);
  if (!ticket) throw new Error("Missing Exit Ticket");
  const performer = await callGPT5Structured<ExitPerformerOutput>({ role: "exit_ticket_performer", apiKey: input.apiKey, schemaName: "exit_ticket_answer", schema: performerSchema, prompt: `Answer this unseen Exit Ticket as the Classmate. You may use only the understanding available after the teaching interaction. Do not use a canonical answer or grading rubric.\n\nApproved understanding status: ${input.beliefState === "repaired" ? "The corrected rule is available to you." : "The original uncertainty is still influencing your answer."}\nPrompt: ${ticket.prompt}` });
  const evaluated = await callGPT5Structured<TransferOutput>({ role: "transfer_evaluator", apiKey: input.apiKey, schemaName: "transfer_evaluation", schema: transferSchema, prompt: `Evaluate the Classmate answer against the unseen Exit Ticket rubric. Return the exact answer and reasoning you evaluated, a pass/fail result, one criterion result per rubric item, and confidence.\n\nPrompt: ${ticket.prompt}\nCanonical answer: ${ticket.correctAnswer}\nExpected reasoning: ${ticket.expectedReasoning}\nRubric: ${json(ticket.rubric)}\nClassmate answer: ${performer.answer}\nClassmate reasoning: ${performer.reasoning}` });
  return { ...evaluated, answer: performer.answer.trim().slice(0, 600), reasoning: performer.reasoning.trim().slice(0, 800), confidence: Math.min(1, Math.max(0, evaluated.confidence)) };
}

export async function runLiveReportWriter(report: MasteryReport, apiKey: string): Promise<MasteryReport["narrative"]> {
  const output = await callGPT5Structured<ReportWriterOutput>({ role: "report_writer", apiKey, schemaName: "mastery_report_narrative", schema: reportSchema, prompt: `Organize this already server-validated evidence into clear, learner-facing feedback. Return only the requested JSON fields and follow these limits exactly: headline is one complete sentence of no more than 90 characters; summary is two complete sentences of no more than 420 characters; nextStep is one concrete action of no more than 220 characters. Do not end mid-word or mid-sentence. Use plain language for a high-school learner. Do not mention model names, GPT, internal roles, hidden state, or grading jargon. Do not invent quotes, transitions, outcomes, or claims.\n\nValidated report: ${json(report)}` });
  return { headline: boundReportText(output.headline, 90) || "Your evidence trail", summary: boundReportText(output.summary, 420) || "This feedback is grounded in what happened during teaching.", nextStep: boundReportText(output.nextStep, 220) || "Revisit the next review suggestion." };
}
