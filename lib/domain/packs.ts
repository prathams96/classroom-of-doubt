import type { ClassmateProfile, ConceptPack, ExitTicket, Misconception } from "./types";

const probabilityProfiles: ClassmateProfile[] = [
  {
    id: "maya",
    name: "Maya",
    avatarKey: "sun",
    visibleDescription: "Notices patterns quickly and says the quiet part out loud.",
    participationStyle: "Pattern-spotter",
  },
  {
    id: "jonah",
    name: "Jonah",
    avatarKey: "orbit",
    visibleDescription: "Wants a concrete example before he commits to an idea.",
    participationStyle: "Example-seeker",
  },
  {
    id: "leila",
    name: "Leila",
    avatarKey: "leaf",
    visibleDescription: "Thinks aloud, then checks whether the rule survives a twist.",
    participationStyle: "Careful challenger",
  },
];

const probabilityMisconceptions: Misconception[] = [
  {
    id: "gambler-fallacy",
    label: "Gambler's fallacy",
    faultyModel: "Recent independent outcomes change the probability of the next outcome.",
    canonicalCorrection: "Independent trials do not remember previous outcomes; each trial keeps the same probability.",
    initialClaims: [
      "A coin has landed heads four times, so tails is more likely next.",
      "After a long run of red on the spinner, blue is due to catch up.",
      "The next roll should balance out what the last few rolls did.",
    ],
    evidenceGates: [
      {
        id: "gf-independence",
        description: "Names that independent trials do not change one another.",
        required: true,
        supportingTerms: ["independent", "unaffected", "does not remember", "no memory", "previous result does not", "same chance"],
        contradictingTerms: ["due", "balance out", "more likely because", "less likely because"],
      },
      {
        id: "gf-same-probability",
        description: "Separates probability of the next trial from the history of the sequence.",
        required: true,
        supportingTerms: ["next flip", "next roll", "next trial", "still 50", "one half", "same probability", "each trial"],
        contradictingTerms: ["catch up", "must be", "guarantee", "has to happen"],
      },
    ],
    exitTicketIds: ["prob-gf-1", "prob-gf-2", "prob-gf-3"],
    nextReview: ["Contrast independent trials with a sequence that is actually dependent.", "Explain why a long run is surprising without making the next trial change."],
  },
  {
    id: "independence-exclusivity",
    label: "Independence versus mutual exclusivity",
    faultyModel: "Independent events cannot happen together, or mutually exclusive events do not affect one another.",
    canonicalCorrection: "Independence describes probability relationships; mutual exclusivity means events cannot occur together. They are different ideas.",
    initialClaims: [
      "If two events are independent, they cannot happen at the same time.",
      "Being mutually exclusive means the first event does not change the second event's chance.",
      "Independent and mutually exclusive are basically two names for no connection.",
    ],
    evidenceGates: [
      {
        id: "ie-definitions",
        description: "Defines independence as one event not changing the other's probability.",
        required: true,
        supportingTerms: ["independent means", "does not change", "unaffected", "probability stays", "no effect"],
        contradictingTerms: ["cannot happen together", "never together", "same thing as mutually", "no overlap means independent"],
      },
      {
        id: "ie-overlap",
        description: "Recognizes that independent events can overlap, while mutually exclusive events cannot.",
        required: true,
        supportingTerms: ["can happen together", "overlap", "both", "mutually exclusive means cannot", "disjoint", "cannot overlap"],
        contradictingTerms: ["independent cannot", "independent means disjoint", "mutually exclusive has no effect"],
      },
    ],
    exitTicketIds: ["prob-ie-1", "prob-ie-2", "prob-ie-3"],
    nextReview: ["Make a two-column comparison of independence and mutually exclusive events.", "Test each definition with a pair of events that can overlap."],
  },
  {
    id: "expected-value-guarantee",
    label: "Expected value as guarantee",
    faultyModel: "An expected outcome is what must occur in a small number of trials.",
    canonicalCorrection: "Expected value is a long-run average, not a promise about what happens next or in a small sample.",
    initialClaims: [
      "If the expected value is 3, the next few results should add up to 3.",
      "An expected value of 2.5 means you have to get 2.5 every time on average right away.",
      "Expected means the outcome we should expect to see in the next trial.",
    ],
    evidenceGates: [
      {
        id: "ev-long-run",
        description: "Connects expected value to a long-run average over many trials.",
        required: true,
        supportingTerms: ["long run", "many trials", "average over", "repeat", "large number", "sample grows"],
        contradictingTerms: ["next trial", "small number", "right away", "every time"],
      },
      {
        id: "ev-not-guarantee",
        description: "States that expected value does not guarantee an individual outcome.",
        required: true,
        supportingTerms: ["not a guarantee", "does not promise", "can be different", "individual outcome", "not necessarily", "might not"],
        contradictingTerms: ["must", "guaranteed", "will be", "has to equal"],
      },
    ],
    exitTicketIds: ["prob-ev-1", "prob-ev-2", "prob-ev-3"],
    nextReview: ["Calculate one expected value, then describe what happens as trials accumulate.", "Practice explaining why a fractional expected value can still be meaningful."],
  },
];

const probabilityExitTickets: ExitTicket[] = [
  { id: "prob-gf-1", misconceptionId: "gambler-fallacy", prompt: "A fair die shows six three times in a row. What is the probability of a six on the next roll, and why?", correctAnswer: "One sixth; the rolls are independent.", expectedReasoning: "The prior rolls do not change the next roll's probability.", rubric: [{ id: "r1", criterion: "Keeps the next-roll probability at one sixth.", required: true }, { id: "r2", criterion: "Uses independence rather than a balancing or due argument.", required: true }] },
  { id: "prob-gf-2", misconceptionId: "gambler-fallacy", prompt: "A spinner has landed green five times. Is yellow now more likely on the next spin? Explain.", correctAnswer: "No; yellow keeps its original probability because spins are independent.", expectedReasoning: "A surprising streak does not create a correction on the next trial.", rubric: [{ id: "r1", criterion: "Says the yellow probability is unchanged.", required: true }, { id: "r2", criterion: "Explains that the spinner has no memory.", required: true }] },
  { id: "prob-gf-3", misconceptionId: "gambler-fallacy", prompt: "Two coins both land heads. Should the next coin toss be adjusted?", correctAnswer: "No; each toss is independent and keeps its own probability.", expectedReasoning: "The earlier outcomes do not influence a new toss.", rubric: [{ id: "r1", criterion: "Rejects an adjustment based on the earlier heads.", required: true }, { id: "r2", criterion: "References independent trials or the same probability.", required: true }] },
  { id: "prob-ie-1", misconceptionId: "independence-exclusivity", prompt: "Rolling an even number and rolling a number greater than three: can these events happen together, and are they automatically independent?", correctAnswer: "They can overlap, and overlap is separate from independence.", expectedReasoning: "Mutual exclusivity is about overlap; independence is about whether one changes probability.", rubric: [{ id: "r1", criterion: "Recognizes that both can happen on a roll such as four.", required: true }, { id: "r2", criterion: "Separates overlap from probability influence.", required: true }] },
  { id: "prob-ie-2", misconceptionId: "independence-exclusivity", prompt: "If event A and event B cannot happen together, what does that tell you about their relationship?", correctAnswer: "They are mutually exclusive; it does not by itself mean independent.", expectedReasoning: "Mutually exclusive means no shared outcomes, not no probability effect.", rubric: [{ id: "r1", criterion: "Names mutual exclusivity as no shared outcomes.", required: true }, { id: "r2", criterion: "Does not equate it with independence.", required: true }] },
  { id: "prob-ie-3", misconceptionId: "independence-exclusivity", prompt: "A card is red and a card is a heart. Can those events occur together? What concept is that testing?", correctAnswer: "Yes; a red heart shows overlap, so this tests exclusivity rather than independence.", expectedReasoning: "Two events can overlap even while we separately ask whether one changes the other's chance.", rubric: [{ id: "r1", criterion: "Gives an overlapping example such as a red heart.", required: true }, { id: "r2", criterion: "Identifies exclusivity and independence as distinct.", required: true }] },
  { id: "prob-ev-1", misconceptionId: "expected-value-guarantee", prompt: "A game has expected payout $3. What does that say about a single play?", correctAnswer: "Nothing guaranteed about a single play; $3 is the long-run average.", expectedReasoning: "Individual outcomes may vary even when repeated plays settle toward the average.", rubric: [{ id: "r1", criterion: "Rejects a guarantee for one play.", required: true }, { id: "r2", criterion: "Connects $3 to a long-run average.", required: true }] },
  { id: "prob-ev-2", misconceptionId: "expected-value-guarantee", prompt: "A six-sided game has expected value 2.5. Does one play produce 2.5?", correctAnswer: "Not necessarily; 2.5 summarizes the average over many plays.", expectedReasoning: "Expected value can be fractional and still describe repeated outcomes.", rubric: [{ id: "r1", criterion: "Says one play need not equal 2.5.", required: true }, { id: "r2", criterion: "Explains the repeated-trial average.", required: true }] },
  { id: "prob-ev-3", misconceptionId: "expected-value-guarantee", prompt: "Why can five short runs fail to look like their expected value?", correctAnswer: "Small samples vary; the expected value describes a long-run average, not a promise.", expectedReasoning: "Variation is normal before many trials smooth it out.", rubric: [{ id: "r1", criterion: "Identifies small-sample variation.", required: true }, { id: "r2", criterion: "Uses long-run average rather than a guaranteed result.", required: true }] },
];

const motionProfiles: ClassmateProfile[] = [
  { id: "niko", name: "Niko", avatarKey: "sun", visibleDescription: "Draws invisible diagrams and asks where the force goes.", participationStyle: "Diagram thinker" },
  { id: "rhea", name: "Rhea", avatarKey: "orbit", visibleDescription: "Trusts a vivid everyday example until the example breaks.", participationStyle: "Example tester" },
  { id: "samir", name: "Samir", avatarKey: "leaf", visibleDescription: "Asks careful follow-ups about what is acting on what.", participationStyle: "Boundary checker" },
];

const motionMisconceptions: Misconception[] = [
  { id: "continuous-force", label: "Continuous force for motion", faultyModel: "An object needs a continuing force to keep moving at constant speed.", canonicalCorrection: "A net force changes motion; constant velocity can continue when net force is zero.", initialClaims: ["If the push stops, the object must stop soon because motion needs force.", "A moving cart is using up the force that started it.", "Something must keep pushing an object for it to keep sliding."], evidenceGates: [{ id: "cf-net-force", description: "Separates net force from motion itself.", required: true, supportingTerms: ["net force", "zero net", "no force needed", "force changes", "constant velocity"], contradictingTerms: ["force keeps moving", "uses up force", "must push"] }, { id: "cf-friction", description: "Uses friction as a force that changes motion rather than proof that motion needs force.", required: true, supportingTerms: ["friction", "surface", "resistance", "slows", "ideal"], contradictingTerms: ["friction is motion", "no friction means no motion"] }], exitTicketIds: ["motion-cf-1", "motion-cf-2", "motion-cf-3"], nextReview: ["Draw force diagrams for constant velocity and changing velocity.", "Compare an ideal frictionless case with a real surface."] },
  { id: "heavier-falls-faster", label: "Heavier objects fall faster", faultyModel: "Mass alone makes an object fall faster in the same conditions.", canonicalCorrection: "Ignoring air resistance, objects fall with the same gravitational acceleration regardless of mass.", initialClaims: ["A bowling ball has to reach the ground before a tennis ball.", "Heavier things fall faster because gravity pulls harder on them.", "Mass gives a falling object extra speed."], evidenceGates: [{ id: "hf-force-mass", description: "Connects greater gravitational force with proportionally greater inertia.", required: true, supportingTerms: ["force and mass", "inertia", "proportional", "same acceleration", "mass cancels"], contradictingTerms: ["heavier accelerates more", "mass gives speed"] }, { id: "hf-air", description: "Identifies air resistance as the reason real objects may differ.", required: true, supportingTerms: ["air resistance", "air drag", "vacuum", "same conditions", "ignoring air"], contradictingTerms: ["always heavier", "mass alone"] }], exitTicketIds: ["motion-hf-1", "motion-hf-2", "motion-hf-3"], nextReview: ["Use a vacuum thought experiment before comparing real objects.", "Separate gravitational force from acceleration in your diagrams."] },
  { id: "action-reaction-same-object", label: "Action and reaction cancel on one object", faultyModel: "Action and reaction forces cancel because they act on the same object.", canonicalCorrection: "The pair acts on two different objects, so it cannot cancel on either single free-body diagram.", initialClaims: ["The wall pushes back on your hand, so the forces cancel on your hand.", "Action and reaction make the net force zero on the same thing.", "If forces are equal and opposite, the object cannot accelerate."], evidenceGates: [{ id: "ar-different-objects", description: "Names the two different objects in a force pair.", required: true, supportingTerms: ["different objects", "on the wall", "on your hand", "separate object", "pair acts"], contradictingTerms: ["same object", "on one object", "cancel on"] }, { id: "ar-net-force", description: "Keeps force-pair reasoning separate from the net force on one object.", required: true, supportingTerms: ["free-body", "net force", "not cancel", "object diagram", "accelerate"], contradictingTerms: ["equal means no acceleration", "always cancels"] }], exitTicketIds: ["motion-ar-1", "motion-ar-2", "motion-ar-3"], nextReview: ["Draw one free-body diagram per object in an interaction.", "Label the force pair before calculating net force."] },
];

const motionExitTickets: ExitTicket[] = [
  ...["A hockey puck glides on nearly frictionless ice after a push. What keeps it moving?", "A spacecraft coasts after its engines stop. Does it need continuous force?", "A cart rolls at constant velocity on an ideal track. What is its net force?"].map((prompt, index) => ({ id: `motion-cf-${index + 1}`, misconceptionId: "continuous-force", prompt, correctAnswer: "It can keep moving at constant velocity with zero net force; force is needed to change motion.", expectedReasoning: "The absence of a net force preserves constant velocity in an ideal case.", rubric: [{ id: "r1", criterion: "Does not require a continuing push.", required: true }, { id: "r2", criterion: "Connects zero net force with constant velocity.", required: true }] })),
  ...["Why do a coin and a feather fall differently in air?", "In a vacuum, which reaches the ground first: a heavy ball or a light ball?", "A heavy and light object are dropped in the same air. What variable should you check first?"].map((prompt, index) => ({ id: `motion-hf-${index + 1}`, misconceptionId: "heavier-falls-faster", prompt, correctAnswer: "In the same conditions without air resistance, mass does not change gravitational acceleration; air drag can create the visible difference.", expectedReasoning: "Mass changes force and inertia together, while air resistance depends on shape and speed.", rubric: [{ id: "r1", criterion: "Rejects mass alone as the cause of different acceleration.", required: true }, { id: "r2", criterion: "Mentions air resistance or the vacuum case.", required: true }] })),
  ...["You push a wall and it pushes your hand. Where does each force act?", "A swimmer pushes water backward and accelerates forward. Why do the forces not cancel on the swimmer?", "A book rests on a table. Which forces belong to separate interaction pairs?"].map((prompt, index) => ({ id: `motion-ar-${index + 1}`, misconceptionId: "action-reaction-same-object", prompt, correctAnswer: "The paired forces act on different objects; only forces on the same object are combined for net force.", expectedReasoning: "Equal and opposite does not mean cancellation when the forces belong to different free-body diagrams.", rubric: [{ id: "r1", criterion: "Identifies different objects for the pair.", required: true }, { id: "r2", criterion: "Separates force-pair reasoning from net force.", required: true }] })),
];

const selectionProfiles: ClassmateProfile[] = [
  { id: "aisha", name: "Aisha", avatarKey: "sun", visibleDescription: "Connects examples across living systems and asks about patterns.", participationStyle: "Pattern mapper" },
  { id: "tomas", name: "Tomas", avatarKey: "orbit", visibleDescription: "Pushes on definitions and notices when a word hides a shortcut.", participationStyle: "Definition checker" },
  { id: "wen", name: "Wen", avatarKey: "leaf", visibleDescription: "Tries a claim against an edge case before accepting it.", participationStyle: "Edge-case tester" },
];

const selectionMisconceptions: Misconception[] = [
  { id: "acquired-adaptations", label: "Individuals develop needed adaptations", faultyModel: "An organism develops a needed trait during its lifetime and passes it on.", canonicalCorrection: "Heritable variation exists before selection; populations change across generations when traits affect reproduction.", initialClaims: ["A giraffe stretched its neck, so its babies inherited the longer neck.", "Animals adapt themselves when the environment changes.", "An organism can choose a useful trait and pass it down."], evidenceGates: [{ id: "aa-variation", description: "Places heritable variation before selection rather than after need.", required: true, supportingTerms: ["variation", "already present", "heritable", "before", "inherited difference"], contradictingTerms: ["develops needed", "chooses trait", "stretches and passes"] }, { id: "aa-population", description: "Describes population change across generations.", required: true, supportingTerms: ["population", "generations", "reproduce", "offspring", "frequency"], contradictingTerms: ["individual evolves", "during lifetime"] }], exitTicketIds: ["selection-aa-1", "selection-aa-2", "selection-aa-3"], nextReview: ["Trace a trait from variation to reproduction across generations.", "Use a population-level example instead of an individual transformation story."] },
  { id: "predetermined-evolution", label: "Evolution has a predetermined goal", faultyModel: "Evolution moves toward perfection or a planned endpoint.", canonicalCorrection: "Natural selection responds to local conditions; it has no fixed goal and can favor trade-offs.", initialClaims: ["Species evolve toward being better and more perfect.", "Evolution eventually makes every organism optimally designed.", "A species changes because it is trying to reach a goal."], evidenceGates: [{ id: "pe-no-goal", description: "Rejects a predetermined endpoint for evolution.", required: true, supportingTerms: ["no goal", "not predetermined", "no plan", "not perfect", "trade-off"], contradictingTerms: ["toward perfection", "trying to", "goal", "eventually optimal"] }, { id: "pe-environment", description: "Connects selection to a changing environment and local reproductive success.", required: true, supportingTerms: ["environment", "conditions", "survival", "reproduction", "local", "context"], contradictingTerms: ["always better", "universal best"] }], exitTicketIds: ["selection-pe-1", "selection-pe-2", "selection-pe-3"], nextReview: ["Compare a trait that helps in one environment and hurts in another.", "Ask ‘better for what conditions?’ before calling a trait advanced."] },
  { id: "fitness-strength", label: "Fitness means physical strength", faultyModel: "The physically strongest individual is always the most fit.", canonicalCorrection: "Fitness is relative reproductive success in an environment, not raw strength.", initialClaims: ["The strongest animal is the fittest one.", "Fitness is basically who can win a fight.", "A physically powerful organism must leave the most offspring."], evidenceGates: [{ id: "fs-reproduction", description: "Defines fitness through reproductive success and surviving offspring.", required: true, supportingTerms: ["reproduce", "offspring", "leaves genes", "surviving young", "reproductive success"], contradictingTerms: ["strongest means fit", "wins fight", "physical power"] }, { id: "fs-relative", description: "Makes fitness relative to the environment and comparison group.", required: true, supportingTerms: ["environment", "relative", "conditions", "compared", "better suited"], contradictingTerms: ["always", "in every environment", "universal"] }], exitTicketIds: ["selection-fs-1", "selection-fs-2", "selection-fs-3"], nextReview: ["Measure fitness by surviving offspring in a stated environment.", "Find a case where camouflage beats strength for reproduction."] },
];

const selectionExitTickets: ExitTicket[] = [
  ...["A population has short- and long-beaked birds before a drought. What could happen over generations?", "Why is it inaccurate to say an individual bird grew a needed beak?", "A new food source appears and some birds already have a useful variation. Explain the change."].map((prompt, index) => ({ id: `selection-aa-${index + 1}`, misconceptionId: "acquired-adaptations", prompt, correctAnswer: "Existing heritable variation can become more common across generations when it improves reproduction; individuals do not choose and pass on a needed trait.", expectedReasoning: "Selection acts on inherited differences in populations over generations.", rubric: [{ id: "r1", criterion: "Starts with existing heritable variation.", required: true }, { id: "r2", criterion: "Describes population change across generations.", required: true }] })),
  ...["A trait helps in a cold climate but hurts in a hot climate. Does evolution have a goal?", "Why can a trait be useful without being perfect?", "What does a changing environment show about the direction of selection?"].map((prompt, index) => ({ id: `selection-pe-${index + 1}`, misconceptionId: "predetermined-evolution", prompt, correctAnswer: "Selection depends on local environmental conditions and has no fixed endpoint; a trade-off can be useful in one context.", expectedReasoning: "There is no universal best form, only relative reproductive outcomes in conditions.", rubric: [{ id: "r1", criterion: "Rejects a fixed goal or perfection.", required: true }, { id: "r2", criterion: "Connects outcomes to environmental conditions.", required: true }] })),
  ...["A small, camouflaged animal leaves more surviving offspring than a stronger, visible animal. Which is fitter?", "How should you compare the fitness of two organisms?", "Why is physical strength not enough to define fitness?"].map((prompt, index) => ({ id: `selection-fs-${index + 1}`, misconceptionId: "fitness-strength", prompt, correctAnswer: "Fitness is the relative number of surviving offspring in that environment, so the camouflaged animal can be fitter.", expectedReasoning: "Fitness is reproductive success relative to conditions, not a strength contest.", rubric: [{ id: "r1", criterion: "Uses surviving offspring or reproductive success.", required: true }, { id: "r2", criterion: "Makes the comparison relative to the environment.", required: true }] })),
];

export const conceptPacks: ConceptPack[] = [
  {
    id: "intro-probability",
    version: "2026.07.1",
    status: "validated",
    title: "Introductory probability",
    subject: "Mathematics",
    audience: "High-school and university review",
    summary: "Probability is a language for uncertainty—not a promise that a short sequence will behave neatly.",
    estimatedMinutes: 8,
    difficulty: "warm-up",
    hook: "Can you get three probability minds through the Exit Ticket?",
    reference: [{ id: "prob-ref-1", text: "Independent trials do not change one another's probabilities." }, { id: "prob-ref-2", text: "Mutual exclusivity means events cannot occur together; independence asks whether one changes the other's probability." }, { id: "prob-ref-3", text: "Expected value describes a long-run average, not a guaranteed individual outcome." }],
    objectives: [{ id: "prob-obj-1", text: "Distinguish independent trials from the gambler's fallacy." }, { id: "prob-obj-2", text: "Separate independence from mutual exclusivity." }, { id: "prob-obj-3", text: "Interpret expected value as a long-run average." }],
    misconceptions: probabilityMisconceptions,
    classmateProfiles: probabilityProfiles,
    exitTickets: probabilityExitTickets,
  },
  {
    id: "forces-motion",
    version: "2026.07.1",
    status: "validated",
    title: "Forces and motion",
    subject: "Physics",
    audience: "High-school and university review",
    summary: "A force changes motion; it is not a fuel that motion burns through.",
    estimatedMinutes: 8,
    difficulty: "steady climb",
    hook: "Three free-body diagrams are hiding in plain sight.",
    reference: [{ id: "motion-ref-1", text: "Net force changes velocity; zero net force permits constant velocity." }, { id: "motion-ref-2", text: "Without air resistance, mass does not change gravitational acceleration." }, { id: "motion-ref-3", text: "Newton's third-law pair acts on two different objects." }],
    objectives: [{ id: "motion-obj-1", text: "Relate net force to changes in motion." }, { id: "motion-obj-2", text: "Separate mass from air resistance in falling motion." }, { id: "motion-obj-3", text: "Track action-reaction pairs across objects." }],
    misconceptions: motionMisconceptions,
    classmateProfiles: motionProfiles,
    exitTickets: motionExitTickets,
  },
  {
    id: "natural-selection",
    version: "2026.07.1",
    status: "validated",
    title: "Natural selection",
    subject: "Biology",
    audience: "High-school and university review",
    summary: "Evolution is population change across generations, shaped by conditions—not a ladder toward perfection.",
    estimatedMinutes: 8,
    difficulty: "stretch",
    hook: "Follow the evidence from variation to surviving offspring.",
    reference: [{ id: "selection-ref-1", text: "Heritable variation exists before selection and populations change across generations." }, { id: "selection-ref-2", text: "Natural selection has no predetermined endpoint; advantage depends on conditions." }, { id: "selection-ref-3", text: "Fitness is relative reproductive success, not raw strength." }],
    objectives: [{ id: "selection-obj-1", text: "Place heritable variation before selection." }, { id: "selection-obj-2", text: "Explain why evolution has no fixed goal." }, { id: "selection-obj-3", text: "Define fitness through reproductive success in context." }],
    misconceptions: selectionMisconceptions,
    classmateProfiles: selectionProfiles,
    exitTickets: selectionExitTickets,
  },
];

export function getConceptPack(packId: string): ConceptPack | undefined {
  return conceptPacks.find((pack) => pack.id === packId);
}

export function validateConceptPack(pack: ConceptPack): string[] {
  const errors: string[] = [];
  if (pack.status === "validated" && pack.misconceptions.length !== 3) errors.push("validated packs need exactly three misconceptions");
  const ids = new Set<string>();
  const addId = (id: string, label: string) => {
    if (ids.has(id)) errors.push(`duplicate ${label} id: ${id}`);
    ids.add(id);
  };
  pack.misconceptions.forEach((misconception) => {
    addId(misconception.id, "misconception");
    if (!misconception.evidenceGates.length) errors.push(`${misconception.id} needs evidence gates`);
    if (misconception.exitTicketIds.length < 3) errors.push(`${misconception.id} needs three exit tickets`);
    misconception.evidenceGates.forEach((gate) => addId(gate.id, "evidence gate"));
    misconception.exitTicketIds.forEach((ticketId) => {
      if (!pack.exitTickets.some((ticket) => ticket.id === ticketId)) errors.push(`${misconception.id} references missing exit ticket ${ticketId}`);
    });
  });
  pack.classmateProfiles.forEach((profile) => {
    addId(profile.id, "profile");
    if (pack.misconceptions.some((misconception) => profile.visibleDescription.toLowerCase().includes(misconception.label.toLowerCase()))) errors.push(`profile ${profile.id} leaks a misconception label`);
  });
  pack.exitTickets.forEach((ticket) => {
    addId(ticket.id, "exit ticket");
    if (!pack.misconceptions.some((misconception) => misconception.id === ticket.misconceptionId)) errors.push(`exit ticket ${ticket.id} references missing misconception`);
  });
  return errors;
}

export function validateAllConceptPacks(): void {
  const errors = conceptPacks.flatMap((pack) => validateConceptPack(pack).map((error) => `${pack.id}: ${error}`));
  if (errors.length) throw new Error(errors.join("; "));
}

validateAllConceptPacks();
