export type PublicPackMeta = {
  id: string;
  version: string;
  title: string;
  subject: string;
  summary: string;
  estimatedMinutes: number;
  difficulty: "warm-up" | "steady climb" | "stretch";
  hook: string;
};

export const publicPackMeta: PublicPackMeta[] = [
  { id: "intro-probability", version: "2026.07.1", title: "Introductory probability", subject: "Mathematics", summary: "Probability is a language for uncertainty—not a promise that a short sequence will behave neatly.", estimatedMinutes: 8, difficulty: "warm-up", hook: "Can you get three probability minds through the Exit Ticket?" },
  { id: "forces-motion", version: "2026.07.1", title: "Forces and motion", subject: "Physics", summary: "A force changes motion; it is not a fuel that motion burns through.", estimatedMinutes: 8, difficulty: "steady climb", hook: "Three free-body diagrams are hiding in plain sight." },
  { id: "natural-selection", version: "2026.07.1", title: "Natural selection", subject: "Biology", summary: "Evolution is population change across generations, shaped by conditions—not a ladder toward perfection.", estimatedMinutes: 8, difficulty: "stretch", hook: "Follow the evidence from variation to surviving offspring." },
];
