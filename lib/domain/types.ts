export type BeliefState = "entrenched" | "questioning" | "repaired" | "regressed";

export type Target = "classroom" | string;

export type GateVerdict = "supports" | "contradicts" | "irrelevant";

export type DiagnosisResult = "accurate" | "partially_accurate" | "missed" | "too_vague";

export type ExitResult = "pass" | "fail";

export type SessionStatus =
  | "briefing"
  | "active"
  | "diagnoses_required"
  | "exit_running"
  | "report_ready"
  | "expired";

export type EvidenceGate = {
  id: string;
  description: string;
  required: boolean;
  supportingTerms: string[];
  contradictingTerms: string[];
};

export type Misconception = {
  id: string;
  label: string;
  faultyModel: string;
  canonicalCorrection: string;
  initialClaims: string[];
  evidenceGates: EvidenceGate[];
  exitTicketIds: string[];
  nextReview: string[];
};

export type ClassmateProfile = {
  id: string;
  name: string;
  avatarKey: "sun" | "orbit" | "leaf";
  visibleDescription: string;
  participationStyle: string;
};

export type ExitTicket = {
  id: string;
  misconceptionId: string;
  prompt: string;
  correctAnswer: string;
  expectedReasoning: string;
  rubric: Array<{ id: string; criterion: string; required: boolean }>;
};

export type ConceptPack = {
  id: string;
  version: string;
  status: "draft" | "validated";
  title: string;
  subject: string;
  audience: string;
  summary: string;
  estimatedMinutes: number;
  difficulty: "warm-up" | "steady climb" | "stretch";
  hook: string;
  reference: Array<{ id: string; text: string }>;
  objectives: Array<{ id: string; text: string }>;
  misconceptions: Misconception[];
  classmateProfiles: ClassmateProfile[];
  exitTickets: ExitTicket[];
};

export type TranscriptEntry = {
  id: string;
  speaker: "learner" | "classmate" | "system";
  speakerName: string;
  target?: Target;
  targets?: string[];
  text: string;
  turnNumber?: number;
  kind?: "claim" | "teaching" | "response" | "observe" | "system";
  cue?: string;
};

export type ObserveClue = {
  entryId: string;
  speakerName: string;
  text: string;
  note: string;
};

export type EvidenceMatch = {
  gateId: string;
  verdict: GateVerdict;
  confidence: number;
  start: number;
  end: number;
  excerpt: string;
  rationale: string;
  turnId: string;
};

export type LiveEvidenceProposal = {
  gateId: string;
  verdict: GateVerdict;
  confidence: number;
  excerpt: string;
  rationale: string;
};

export type LiveResponseOverride = {
  message: string;
  tone: "neutral" | "hopeful" | "caution";
};

export type LiveDiagnosisOverride = {
  result: DiagnosisResult;
  rationale: string;
};

export type LiveExitOverride = {
  answer: string;
  reasoning: string;
  result: ExitResult;
  criteria: Array<{ criterion: string; satisfied: boolean }>;
  confidence: number;
};

export type ReportNarrative = {
  headline: string;
  summary: string;
  nextStep: string;
};

export type BeliefTransition = {
  id: string;
  classmateId: string;
  misconceptionId: string;
  priorState: BeliefState;
  nextState: BeliefState;
  gateId?: string;
  evidence: EvidenceMatch;
  turnId: string;
};

export type ClassmateInstance = {
  id: string;
  profileId: string;
  misconceptionId: string;
  beliefState: BeliefState;
  gateStatuses: Record<string, GateVerdict>;
  visibleCue: string;
  recentSpeaking: boolean;
};

export type TeachingTurn = {
  id: string;
  idempotencyKey: string;
  target: Target;
  targets?: string[];
  text: string;
  source: "voice" | "text";
  status: "completed" | "blocked";
  createdAt: string;
  evidence: EvidenceMatch[];
};

export type Diagnosis = {
  classmateId: string;
  text: string;
  result?: DiagnosisResult;
  rationale?: string;
};

export type ExitAttempt = {
  classmateId: string;
  ticketId: string;
  prompt: string;
  answer: string;
  result: ExitResult;
  reasoning: string;
  criteria: Array<{ criterion: string; satisfied: boolean }>;
  confidence: number;
};

export type MasteryReport = {
  status: "class_dismissed" | "partial";
  createdAt: string;
  classmates: Array<{
    classmateId: string;
    name: string;
    misconception: string;
    diagnosis: Diagnosis;
    finalBeliefState: BeliefState;
    transitions: BeliefTransition[];
    exit: ExitAttempt;
    nextReview: string[];
  }>;
  adaptation: Array<{ title: string; detail: string; turnIds: string[] }>;
  regressions: Array<{ detail: string; turnId: string }>;
  narrative?: ReportNarrative;
};

export type Session = {
  id: string;
  packId: string;
  packVersion: string;
  createdAt: string;
  expiresAt: string;
  status: SessionStatus;
  remainingTurns: number;
  observeUsed: boolean;
  observeClue?: ObserveClue;
  version: number;
  classmates: ClassmateInstance[];
  transcript: TranscriptEntry[];
  turns: TeachingTurn[];
  transitions: BeliefTransition[];
  diagnoses: Record<string, Diagnosis>;
  exitAttempts: Record<string, ExitAttempt>;
  report?: MasteryReport;
  idempotency: Record<string, string>;
};

export type PublicClassmate = Pick<
  ClassmateInstance,
  "id" | "profileId" | "visibleCue" | "recentSpeaking"
> & {
  name: string;
  avatarKey: ClassmateProfile["avatarKey"];
  visibleDescription: string;
  participationStyle: string;
  initialClaim: string;
  diagnosisSaved: boolean;
};

export type PublicSession = {
  id: string;
  pack: Pick<ConceptPack, "id" | "version" | "title" | "subject" | "summary" | "estimatedMinutes" | "reference" | "objectives">;
  status: SessionStatus;
  remainingTurns: number;
  observeUsed: boolean;
  observeAvailable: boolean;
  version: number;
  classmates: PublicClassmate[];
  transcript: TranscriptEntry[];
  lastResponse?: { message: string; tone: "neutral" | "hopeful" | "caution" };
  observeClue?: ObserveClue;
};

export type SessionMutationResult = {
  session: Session;
  responses: TranscriptEntry[];
  blocked?: boolean;
  message?: string;
};
