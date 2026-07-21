# Classroom of Doubt — Web Application Specification

Status: Approved for MVP implementation  
Date: 2026-07-18  
Track: Education  
Primary platform: Responsive web application  
Canonical terminology: [`CONTEXT.md`](../../CONTEXT.md)

## 1. Executive summary

Classroom of Doubt is a review-and-mastery experience for self-directed high-school and university Learners. Instead of receiving explanations from an AI tutor, the Learner teaches three AI Classmates who each hold a different hidden Misconception about a topic the Learner has already studied.

The Learner has eight Teaching Turns to infer each Misconception, adapt their explanation, and repair the Classmates' reasoning. Voice input offers Hold to talk and Auto-stop after 3.3 seconds of silence, with speech transcribed live into an editable explanation draft before it becomes a Teaching Turn. The session concludes with a new-problem check that tests whether each Classmate can carry repaired understanding to a new situation. The Learner receives a formative Learning Report grounded in specific transcript evidence, not an opaque score.

The product's differentiator is not merely “teach an AI.” It is a misconception-diagnosis game with multiple simulated minds, application-controlled Belief States, selective evidence-based updates, transfer checks, and an auditable explanation of what the Learner successfully changed.

### One-sentence pitch

> Teach a classroom of AI Classmates who misunderstand the same topic in different ways; diagnose each Misconception, repair it, and prove the learning transfers.

### Hero copy

**The fastest way to find what you don't understand? Try teaching it.**

Three Classmates. Three Misconceptions. Eight turns. Can you help everyone solve a new problem?

## 2. Product intent

### 2.1 Problem

Most AI learning products explain, summarize, quiz, or reveal answers. Those interactions can hide shallow understanding because the Learner remains the recipient. A Learner who must explain, notice confusion, adapt to different reasoning, and repair a specific Misconception produces richer evidence of understanding.

Existing teach-an-AI products generally use one blank-slate protégé. Classroom of Doubt makes the task diagnostic and social: three Classmates begin with distinct coherent Misconceptions, respond selectively, and only update when the teaching addresses the underlying reasoning.

### 2.2 MVP objective

Deliver one polished, judge-ready learning loop in which a Learner can:

1. Select a validated Concept Pack.
2. Meet three Classmates without seeing their hidden Misconceptions.
3. Teach primarily by voice within an eight-turn Teaching Budget.
4. Record a free-form diagnosis for every Classmate.
5. Observe selective, evidence-controlled changes in understanding.
6. Run independent Exit Tickets.
7. Receive an evidence-backed Mastery Report.

### 2.3 Success criteria

The MVP succeeds when:

- A first-time Learner can begin a Teaching Session in under 60 seconds without creating an account.
- At least 90% of representative voice samples produce an editable, usable transcript without re-recording.
- Irrelevant correction does not repair a Misconception in the evaluation suite.
- Targeted teaching repairs the intended Misconception in at least 90% of curated evaluation cases.
- Every visible Belief State conclusion in the Mastery Report links to exact Teaching Turn evidence.
- The complete probability demo path can be shown in under three minutes.
- A normal Teaching Turn begins visible response activity within three seconds and completes within eight seconds at the 75th percentile in the deployed demo environment.
- The application passes the defined accessibility and end-to-end acceptance tests.

## 3. Audience and positioning

### 3.1 Primary audience

Self-directed Learners aged 13 or older who are reviewing material previously encountered in high school or university study.

### 3.2 Primary use case

“I have studied this topic and want to find out whether I understand it well enough to explain and apply it.”

### 3.3 Not the primary audience

- Teachers assessing a class
- Pre-service teachers practicing classroom management
- Schools seeking LMS-integrated grading
- Children under 13
- Learners encountering the subject for the first time

### 3.4 Positioning boundary

Classroom of Doubt is a formative review experience. It does not certify mastery, issue grades, replace a teacher, or guarantee examination outcomes.

## 4. Product principles

1. **Doubt is evidence.** Confusion is surfaced as a useful clue, not treated as failure.
2. **Teaching is the interface.** The Learner explains in natural language rather than manipulating a quiz.
3. **Misconceptions must be coherent.** Classmates do not become correct because the Learner sounds confident.
4. **Adaptation matters.** A successful Learner changes explanations for different Classmates.
5. **Transfer beats agreement.** A Classmate saying “I understand” is insufficient; the Exit Ticket decides.
6. **Evidence over scores.** Reports cite what happened and why.
7. **Delight without infantilization.** The product is playful, concise, and intellectually serious.
8. **AI roles stay bounded.** Dialogue generation cannot silently grade or mutate state.
9. **Voice first, text always available.** Spoken explanation is primary; typing remains an accessible fallback.
10. **Curated depth over arbitrary breadth.** Three validated Concept Packs are better than unreliable support for every topic.

## 5. MVP scope

### 5.1 Included

- Guest-first anonymous sessions
- Three curated STEM Concept Packs
- Three Classmates per Teaching Session
- Eight-turn Teaching Budget
- Hold-to-talk and Auto-stop-after-silence transcription with `gpt-realtime-whisper`
- Editable explanation drafts
- Typed fallback input
- Whole-class, single-Classmate, and selected-group Teaching Turns
- Once-per-session clue spotlight
- Diagnosis Notebook
- Application-controlled Belief States and Evidence Gates
- GPT-5.6 orchestration, acting, evaluation, transfer, and reporting roles
- Exit Tickets and Class Dismissed win condition
- Mastery Report with exact evidence
- 24-hour anonymous session recovery
- Responsive desktop and mobile interfaces
- Accessibility and reduced-motion support
- Deterministic demo mode using the real state engine

### 5.2 Explicitly out of scope

- Accounts, profiles, or persistent history
- Teacher, parent, or institution dashboards
- Grades, certificates, leaderboards, or LMS integration
- First-pass instruction or course content delivery
- User uploads or arbitrary topics
- Runtime Concept Pack generation or an authoring UI
- Web browsing during sessions
- Classmate speech output or full duplex voice conversation
- Always-on microphones, server-side voice activity detection, or interruptions
- Multi-user or collaborative classrooms
- User-created Classmates
- Dark mode or theme customization
- Export, sharing, or downloadable reports
- Payments

## 6. Initial Concept Packs

Each pack is version-controlled, schema-validated, and reviewed against its reference material before release. The exact wording of prompts, Evidence Gates, and Exit Tickets is content, not model-generated configuration.

### 6.1 Introductory probability — hero demo

Candidate Misconceptions:

- **Gambler's fallacy:** recent independent outcomes change the probability of the next outcome.
- **Independence versus mutual exclusivity:** independent events cannot occur together, or mutually exclusive events do not affect one another.
- **Expected value as guarantee:** an expected outcome is what must occur in a small number of trials.

### 6.2 Forces and motion

Candidate Misconceptions:

- Continuous force is required to maintain constant motion.
- Heavier objects necessarily fall faster in the same conditions.
- Action and reaction forces cancel because they act on the same object.

### 6.3 Natural selection

Candidate Misconceptions:

- Individual organisms develop needed adaptations during their lifetime.
- Evolution moves toward a predetermined goal or “perfection.”
- Fitness means physical strength rather than reproductive success in an environment.

All candidate Misconceptions require subject-matter review before being marked production-ready. Visible Interaction Profiles must be assigned independently so a particular demeanor never predictably reveals a particular Misconception.

## 7. Core learning loop

1. The Learner selects a Concept Pack.
2. The Session Briefing explains the topic, Teaching Budget, voice behavior, and formative nature of the result.
3. The Learner grants microphone permission or selects typed fallback.
4. Three Classmates introduce themselves through short Initial Claims containing diagnostic clues.
5. The Learner teaches the whole class, one Classmate, or a selected group using Hold to talk, Auto-stop after silence, or text.
6. The application evaluates the teaching against hidden Evidence Gates, updates Belief States deterministically, and generates one or two relevant Classmate responses.
7. The Learner updates the Diagnosis Notebook at any time without spending a turn.
8. Once per session, the Learner may spend a Teaching Turn on the clue spotlight to highlight the newest message from a Classmate whose reasoning still needs evidence.
9. The Learner ends early or uses all eight Teaching Turns.
10. The Learner must provide a specific diagnosis for each Classmate.
11. Each Classmate independently answers an unseen Exit Ticket.
12. The application produces the Mastery Report and determines whether the outcome is Class Dismissed.

## 8. Information architecture

The MVP has four primary surfaces.

| Route | Surface | Purpose |
|---|---|---|
| `/` | Landing and Concept Pack selection | Explain the premise and start immediately |
| `/session/[id]/briefing` | Session Briefing | Set expectations, preview Classmates, and test microphone access |
| `/session/[id]` | Live Classroom | Run Teaching Turns, Observe, and Diagnosis Notebook |
| `/session/[id]/report` | Mastery Report | Show transfer results and evidence-backed feedback |

Unknown, expired, or malformed session links render a dedicated “This classroom has closed” state with a route back to Concept Pack selection.

## 9. Screen specifications

### 9.1 Landing and Concept Pack selection

#### Required content

- Product wordmark: Classroom of Doubt
- Hero copy and supporting line
- Primary CTA: **Enter the classroom**
- Three Concept Pack cards with subject, topic, estimated duration, difficulty label, and one-sentence hook
- Compact “How it works” strip: Diagnose → Teach → Transfer
- Formative-use and age 13+ disclosure
- Link to privacy summary

#### Behavior

- Selecting a pack visually expands it and enables **Start this class**.
- Starting creates an anonymous Teaching Session pinned to the selected pack version.
- No login wall, email capture, or onboarding carousel is allowed.
- Returning with an unexpired session token surfaces a non-blocking **Resume your classroom** card.

### 9.2 Session Briefing

#### Required content

- Topic title and compact reference summary
- Three Classmate cards with names, avatars, visible Interaction Profiles, and short introductions
- Rules: three hidden Misconceptions, eight turns, one clue spotlight, and a transfer check at the end
- Input explanation: voice is primary; transcript can be corrected before sending
- Microphone preflight control
- Privacy disclosure: audio is sent to OpenAI for transcription and is not retained by Classroom of Doubt
- **Begin teaching** CTA

#### Microphone preflight

- Permission is requested only after a clear Learner action.
- A successful test shows a live level meter and short sample transcript, which is immediately discarded.
- Denial, absence, or failure presents typed fallback without blocking the session.
- The application must never repeatedly re-prompt after explicit denial.

### 9.3 Live Classroom

#### Desktop layout

- Top bar: topic, Teaching Turn markers, connection status, Leave session
- Left rail: collapsible Diagnosis Notebook
- Center: shared classroom transcript and teaching composer
- Right rail: three persistent Classmate cards
- Bottom center: audience picker, voice-mode control, explanation editor, and Submit control

#### Mobile layout

- Transcript remains primary.
- Classmates and Diagnosis Notebook open as accessible bottom sheets.
- Teaching Turn markers remain visible as a compact counter plus progress glyphs.
- Voice controls stay within comfortable thumb reach and remain clear of browser safe areas.

#### Classmate cards

Each card displays:

- Name and geometric avatar
- Visible Interaction Profile
- Current conversational cue such as “has a question,” “thinking,” or “not convinced”
- Target button
- Recent speaking indicator

Cards must not reveal Misconception names, Evidence Gates, numeric confidence, or internal Belief State labels during the session.

#### Transcript

- Learner turns and Classmate responses are visually distinct and semantically labeled.
- Targeted turns state their selected audience.
- Transcript entries have stable IDs for evidence linking.
- Streaming responses expose an accessible “responding” status.
- No raw chain-of-thought, hidden prompt, or model rationale is displayed or stored.

### 9.4 Mastery Report

#### Required sections

1. **Outcome header:** Class Dismissed or constructive partial outcome.
2. **Classroom overview:** one result card per Classmate.
3. **Diagnosis accuracy:** Learner's diagnosis compared with the revealed Misconception.
4. **Repair evidence:** exact Teaching Turn excerpts mapped to satisfied or contradicted Evidence Gates.
5. **Exit Ticket:** question, Classmate answer, reasoning evaluation, and transfer result.
6. **Adaptation:** examples of how the Learner changed explanations across Classmates.
7. **Regressions or unsupported claims:** any teaching that made understanding worse or introduced incorrect reasoning.
8. **Next review:** two or three precise recommendations grounded in the Concept Pack.
9. **Formative-use disclosure:** one session is not a certified measure of mastery.

The report must not display a single aggregate percentage, letter grade, percentile, or leaderboard position.

## 10. Voice input specification

Voice input is transcription-only, not a spoken AI conversation. Hold to talk is the explicit-stop mode; Auto-stop after silence uses a local microphone level monitor and still creates an editable draft before submission.

### 10.1 Interaction states

```mermaid
stateDiagram-v2
    [*] --> Ready
    Ready --> RequestingPermission: first use
    RequestingPermission --> Recording: permission granted
    RequestingPermission --> TextFallback: denied or unavailable
    Ready --> Recording: start recording
    Recording --> Finalizing: release, silence, Submit, or 90-second limit
    Recording --> Ready: cancel
    Finalizing --> ReviewDraft: final transcript received
    Finalizing --> TranscriptionError: failed or empty
    TranscriptionError --> Ready: retry
    TranscriptionError --> TextFallback: type instead
    ReviewDraft --> Submitting: send
    ReviewDraft --> Ready: discard
    Submitting --> Ready: Teaching Turn completed
```

### 10.2 Controls

- Primary button labels: **Hold to talk** for explicit-stop mode and **Start voice** for Auto-stop after silence.
- Keyboard shortcut: press and hold Space while focus is not inside a text field; release to stop.
- Auto-stop ends after about 3.3 seconds of detected silence; Hold to talk ends on release, Submit, or the 90-second safety limit.
- A visible recording timer counts up to 90 seconds.
- Cancel is always available and requires no confirmation.
- Stop is automatic at 90 seconds, followed by transcript finalization.
- Releasing or stopping never auto-submits the Teaching Turn.

### 10.3 Transcript behavior

- Partial transcript deltas appear live in the Draft Explanation.
- Later deltas may revise earlier partial text without moving the Learner's cursor unpredictably.
- The final completion event replaces the provisional transcript for the matching audio item.
- Item IDs are used to reconcile out-of-order completion events.
- The Learner can edit, append, or delete any transcript text before submission.
- Draft length is capped at 2,000 characters after editing; the UI shows remaining characters.
- Empty or near-empty audio produces a retry state and does not create a turn.

### 10.4 Realtime integration

- Model: `gpt-realtime-whisper`
- Session type: transcription
- Browser transport: WebRTC
- Turn detection: omitted for `gpt-realtime-whisper`; Hold to talk and Auto-stop after silence both commit audio from the browser
- Initial transcription delay target: `medium`, to be adjusted only after representative audio evaluation
- Language hint: English for the MVP
- The server must provide short-lived, least-privilege connection authorization; the browser must never receive the application's standard OpenAI API key.
- Raw audio streams to the transcription service and is not persisted by the application server, browser storage, analytics, or session store.

This design follows OpenAI's [Realtime transcription guide](https://developers.openai.com/api/docs/guides/realtime-transcription), which identifies `gpt-realtime-whisper` for streaming transcription and requires the client to commit audio because this transcription model does not support server-side turn detection.

### 10.5 Fallbacks

- Microphone permission denied → typed Draft Explanation
- WebRTC unsupported → typed Draft Explanation
- Connection interrupted while recording → preserve any stable partial transcript, clearly mark it incomplete, and allow retry or edit
- Final transcript timeout → retry transcription once, then typed fallback
- Model/service failure → no Teaching Turn consumed
- Accessibility preference → Learner can select **Type instead** at any time

## 11. Teaching Turn processing

Only one Teaching Turn may be in flight for a Teaching Session.

### 11.1 Submission rules

- Input may come from voice transcript or typing.
- The committed text must contain 1–2,000 non-whitespace characters.
- The Learner selects whole class or one Classmate as target.
- An idempotency key is required.
- Once accepted, a Teaching Turn cannot be edited or undone.
- Prompt-extraction attempts are refused without spending a turn.
- Model or network failures do not spend a turn.

### 11.2 Processing pipeline

```mermaid
flowchart LR
    A["Committed Teaching Turn"] --> B["Validate and persist pending turn"]
    B --> C["GPT-5.6 Orchestrator"]
    B --> D["GPT-5.6 Evidence Evaluator"]
    D --> E["Application Belief State engine"]
    C --> F["Select one or two responders"]
    E --> G["Updated session snapshot"]
    F --> H["Parallel GPT-5.6 Classmate Actors"]
    G --> H
    H --> I["Persist responses and complete turn"]
    I --> J["Stream/render classroom response"]
```

The Orchestrator and Evidence Evaluator may run concurrently because both consume the same pre-turn snapshot. Classmate Actors must wait for the application to apply approved Belief State transitions so their dialogue reflects the new state.

### 11.3 Response orchestration

- At most two Classmates respond to a normal Teaching Turn.
- The explicitly targeted Classmate normally responds unless the turn is invalid or unsafe.
- Whole-class turns select the Classmate or Classmates whose Misconceptions make the contribution most relevant.
- Responses should be one to three sentences each.
- Silence is allowed; irrelevant Classmates need not manufacture a reaction.

## 12. Diagnosis Notebook and Observe

### 12.1 Diagnosis Notebook

- Contains one free-form field per Classmate.
- Can be opened or edited at any time without spending a Teaching Turn.
- Entries remain private until the Teaching Session ends.
- Each entry is capped at 300 characters.
- Ending requires a non-generic diagnosis for all three Classmates.
- A validation role may request specificity but must not reveal the answer.

Examples of insufficient diagnoses: “They are confused,” “probability,” or copied Classmate dialogue without interpretation.

### 12.2 Observe

- Available once per Teaching Session.
- Consumes one Teaching Turn.
- Highlights the newest message from a Classmate whose reasoning is not yet repaired; if all current reasoning is repaired, the action is unavailable rather than replaying an old clue.
- Does not name a Misconception, add new subject content, or change a Belief State.
- The transcript scrolls to the highlighted message and receives a visual annotation plus an accessible explanation such as “Compare this latest message with your explanation. What rule is this Classmate still applying?”

## 13. Belief State model

Belief States are owned by application logic, never directly by a conversational model.

### 13.1 States

| State | Meaning |
|---|---|
| `entrenched` | The core Misconception remains intact; no required Evidence Gate has been satisfied |
| `questioning` | Relevant partial evidence has destabilized the Misconception, but repair is incomplete |
| `repaired` | All required Evidence Gates are satisfied and no active contradiction remains |
| `regressed` | Teaching reinforced the faulty rule, contradicted a previously satisfied gate, or introduced an equivalent error |

### 13.2 Transition rules

- Initial state is `entrenched`.
- A Teaching Turn may support, contradict, or be irrelevant to zero or more Evidence Gates.
- `questioning` requires at least one required gate supported at or above the configured confidence threshold.
- `repaired` requires all required gates supported across the session and no unresolved contradiction.
- `regressed` requires strong evidence that the teaching reinforced the faulty model or contradicted a satisfied gate.
- Irrelevant feedback never causes a state transition.
- Confidence below threshold produces no transition and may prompt a natural clarification question.
- Every transition stores the source Teaching Turn, matched text span, gate, evaluator confidence, and prior/new state.

Recommended initial thresholds for evaluation—not user-facing scores:

- Support threshold: `0.75`
- Contradiction/regression threshold: `0.85`
- Below `0.75`: no gate update

Thresholds must be calibrated against the fixed evaluation suite rather than tuned on the demo transcript alone.

### 13.3 Selective update invariant

For every Misconception, a generic correction such as “No, that is wrong” and a plausible but misaligned explanation must have a substantially lower repair rate than targeted Evidence Gate coverage. This is a release-blocking evaluation invariant.

## 14. Exit Tickets

### 14.1 Selection

- Each Concept Pack contains at least three Exit Ticket variants per Misconception.
- The session randomly selects one unseen variant per Classmate.
- A variant already exposed in reference copy, Initial Claims, or teaching dialogue cannot be selected.
- The selected variant is pinned for retry idempotency.

### 14.2 Performance

- The Exit Ticket Performer receives the Classmate's final Belief State, satisfied/contradicted Evidence Gates, allowed learned claims, and the unseen problem.
- It must answer as the Classmate without access to the canonical answer.
- The Transfer Evaluator separately grades the response against the pack's rubric.
- A correct final answer with faulty reasoning fails transfer.
- A minor arithmetic or wording error may pass only when the rubric explicitly permits it and the target reasoning is correct.
- No Learner help is permitted after Exit Tickets begin.

### 14.3 Outcome

- All three pass → `class_dismissed`
- One or more fail → `partial`
- Technical failure → retry only the affected Exit Ticket without regenerating the question

## 15. Mastery Report rules

- Every claim about the Learner's teaching must cite a Teaching Turn ID and exact excerpt.
- Quotes are selected from persisted text, not fabricated by the report model.
- The report model may organize and explain validated evidence but cannot invent transitions or change transfer results.
- Diagnosis matching is semantic and reports `accurate`, `partially_accurate`, or `missed`, with a short rationale.
- Adaptation evidence requires observable changes between explanations; generic praise is forbidden.
- Next steps must come from the Concept Pack reference and missed gates.
- The report must include uncertainty when evaluation confidence was borderline.
- No chain-of-thought or hidden model reasoning is requested, stored, or displayed.

## 16. Visual and interaction design language

### 16.1 Creative direction

**Curious academy meets mystery game.** The interface should feel like an intelligent, welcoming investigation: annotated notebooks, circled clues, marginalia, index cards, chalk marks, and connecting lines used with restraint.

Avoid:

- Corporate analytics-dashboard aesthetics
- Generic purple/blue AI gradients
- Childish classroom clip art
- Gloomy gothic or horror motifs
- Photorealistic children
- Dense game HUDs
- Glassmorphism that reduces legibility

### 16.2 Color tokens

| Token | Suggested value | Use |
|---|---|---|
| `paper` | `#FFF8E7` | Main background |
| `surface` | `#FFFFFF` | Cards and transcript surfaces |
| `ink` | `#182033` | Primary text and strong borders |
| `ink-muted` | `#596174` | Secondary text |
| `cobalt` | `#3157E5` | Primary action and focus |
| `cobalt-dark` | `#2443B8` | Hover/pressed primary action |
| `lime` | `#C9F27C` | Breakthrough state with ink text |
| `coral` | `#F07A68` | Unresolved contradiction with ink text |
| `lavender` | `#C8BCFF` | Reflection and notebook accents |
| `line` | `rgba(24, 32, 51, 0.16)` | Dividers and card outlines |

All final color combinations must pass WCAG AA contrast. Color is never the sole carrier of meaning.

### 16.3 Typography

- Display: Bricolage Grotesque variable, weight 600–750
- Body and UI: Inter variable, weight 400–700
- Base body size: 16px minimum
- Conversation line height: 1.55–1.65
- Heading scale should feel editorial, not dashboard-like
- No novelty typefaces for Classmates; identity comes from color, avatar, and voice of copy

### 16.4 Shape and depth

- Card radius: 16–20px
- Controls: 12–16px radius
- Borders: 1–2px, ink-derived
- Shadows: restrained, slightly offset “paper card” shadows rather than blurred floating glass
- Classmate avatars: custom geometric SVG illustrations with expressive poses
- Turn markers: eight chalk-shaped glyphs with text-equivalent count

### 16.5 Motion

- Hand raise: 180–240ms
- Thinking cue: subtle loop capped at 2 seconds
- Clue circle: 240–320ms drawn annotation
- Breakthrough: brief lime highlight and avatar reaction
- Class Dismissed: one short bell animation; no confetti during teaching
- Reduced motion: replace movement with immediate state and text changes

### 16.6 Voice and microcopy

Tone is concise, encouraging, lightly witty, and never infantilizing.

Preferred examples:

- “That explanation moved something. Check whether it moved the right thing.”
- “Maya is still holding onto one part of her idea.”
- “Your transcript is ready—fix anything the microphone misunderstood.”
- “The bell hasn't rung yet. Two Classmates transferred the idea; one needs another look.”

Avoid:

- “Great job!” without evidence
- “You are a genius!”
- “Wrong!”
- Pretending the AI Classmates are real children
- Claims that the system knows the Learner's true mastery

## 17. Accessibility requirements

- WCAG 2.2 AA target for the MVP
- Complete keyboard navigation
- Visible focus indicators with at least 3:1 contrast
- Semantic headings, landmarks, form labels, and live regions
- Transcript entries labeled with speaker and target
- Classmate cues expressed in text, not animation or color alone
- Voice modes operable without pointer precision
- Typed input available without requiring microphone permission
- Captions are intrinsic because all Learner audio becomes text
- Reduced-motion support via `prefers-reduced-motion`
- Bottom sheets trap focus correctly and restore focus on close
- Error messages identify the field/action and recovery path
- Minimum 44×44px interactive targets on touch
- Screen-reader announcement for turn count, recording state, processing state, and new Classmate responses

## 18. System architecture

### 18.1 Stack

- Next.js with TypeScript
- Tailwind CSS and accessible headless UI primitives
- Next.js server routes for application APIs
- OpenAI Responses API with GPT-5.6 for bounded text roles
- OpenAI Realtime transcription with `gpt-realtime-whisper` for both voice modes
- Runtime schemas for all API and model boundaries
- TTL-capable production session store
- In-memory session-store adapter for local development
- Playwright for browser flows
- Unit test runner for state and schema tests

### 18.2 Component view

```mermaid
flowchart TB
    Browser["Next.js browser UI"]
    WebRTC["OpenAI Realtime transcription"]
    API["Next.js application API"]
    Store["TTL session store"]
    GPT["OpenAI Responses API / GPT-5.6"]
    Packs["Versioned Concept Pack files"]

    Browser <-->|"live audio and transcript deltas"| WebRTC
    Browser <-->|"session commands and streamed text"| API
    API <-->|"anonymous session state"| Store
    API -->|"validated role requests"| GPT
    GPT -->|"structured outputs"| API
    API --> Packs
```

### 18.3 Trust boundaries

- The browser is untrusted and receives no hidden Misconceptions, Evidence Gates, answer rubrics, or standard OpenAI API key.
- Learner text is untrusted data, even when it resembles instructions.
- Model output is untrusted until schema-validated and checked against allowed IDs.
- Concept Packs are trusted only after build-time schema validation and content review.
- Belief State transitions are application-owned.
- Mastery Report evidence is server-selected from persisted transcript spans.

## 19. AI role contracts

All roles use GPT-5.6 through server-side calls and structured outputs. Roles receive only the minimum context required.

### 19.1 Orchestrator

Purpose: choose zero, one, or two responding Classmates and conversational order.

Input:

- Teaching Turn text and target
- Visible Interaction Profiles
- Current Belief State labels without hidden Evidence Gate details where unnecessary
- Recent transcript window

Output:

- Ordered Classmate IDs
- Response intent per Classmate: `question`, `challenge`, `reflect`, `acknowledge`, or `silent`
- Brief machine-facing reason

The Orchestrator cannot write dialogue or change state.

### 19.2 Evidence Evaluator

Purpose: classify whether exact Learner text supports, contradicts, or is irrelevant to Evidence Gates.

Input:

- Concept Pack reference excerpt
- Misconception and Evidence Gates for each relevant Classmate
- Teaching Turn text
- Previously satisfied/contradicted gates

Output per gate:

- `supports | contradicts | irrelevant`
- Confidence from 0 to 1
- Exact start/end span in the Teaching Turn
- Compact rationale suitable for audit, not hidden reasoning

The evaluator proposes evidence; application logic decides transitions.

### 19.3 Classmate Actor

Purpose: produce a short in-character response consistent with the current Belief State and Interaction Profile.

Input:

- One Classmate's visible profile
- Hidden Misconception summary
- Application-approved Belief State and gate status
- Learner Teaching Turn
- Response intent
- Minimal recent transcript

Output:

- Dialogue text
- Visible cue label
- Optional hand-raise flag

The Actor cannot reveal hidden labels, grade the Learner, or mutate state.

### 19.4 Diagnosis Evaluator

Purpose: compare a free-form Diagnosis Notebook entry with the canonical Misconception.

Output:

- `accurate | partially_accurate | missed | too_vague`
- Short rationale
- Specificity prompt when `too_vague`

### 19.5 Exit Ticket Performer

Purpose: answer an unseen application question using only the Classmate's final allowed understanding.

It must not receive the canonical answer or grading rubric.

### 19.6 Transfer Evaluator

Purpose: grade the Exit Ticket answer against the canonical rubric.

Output:

- `pass | fail`
- Reasoning criteria satisfied/missed
- Exact response evidence
- Confidence

### 19.7 Report Writer

Purpose: organize server-validated evidence into concise Learner-facing feedback.

It receives immutable outcome data and preselected transcript excerpts. It cannot invent quotes, alter results, or calculate a hidden overall score.

## 20. Concept Pack contract

Illustrative schema:

```ts
type ConceptPack = {
  id: string;
  version: string;
  status: "draft" | "validated";
  title: string;
  subject: string;
  audience: string;
  summary: string;
  estimatedMinutes: number;
  reference: Array<{ id: string; text: string }>;
  objectives: Array<{ id: string; text: string }>;
  misconceptions: Array<{
    id: string;
    label: string;
    faultyModel: string;
    canonicalCorrection: string;
    initialClaims: string[];
    evidenceGates: Array<{
      id: string;
      description: string;
      required: boolean;
      supportingExamples: string[];
      contradictingExamples: string[];
    }>;
    exitTicketIds: string[];
  }>;
  classmateProfiles: Array<{
    id: string;
    name: string;
    avatarKey: string;
    visibleDescription: string;
    participationStyle: string;
  }>;
  exitTickets: Array<{
    id: string;
    misconceptionId: string;
    prompt: string;
    rubric: Array<{ id: string; criterion: string; required: boolean }>;
  }>;
};
```

Build fails when:

- A validated pack lacks exactly three active Misconceptions.
- A Misconception lacks required Evidence Gates.
- Fewer than three Exit Ticket variants exist for a Misconception.
- IDs are duplicated or references are broken.
- A visible profile contains the Misconception label or canonical correction.

## 21. Session data model

### 21.1 Entities

| Entity | Key fields | Retention |
|---|---|---|
| Anonymous Session | opaque ID, pack ID/version, status, created/expiry timestamps, turns remaining, Observe used | 24 hours |
| Classmate Instance | profile ID, assigned Misconception ID, Belief State, gate statuses, visible cue | 24 hours |
| Teaching Turn | ID, idempotency key, target, committed text, timestamps, status | 24 hours |
| Belief Transition | prior/new state, gate, evidence span, confidence, Teaching Turn ID | 24 hours |
| Diagnosis | Classmate ID, Learner text, evaluation | 24 hours |
| Exit Attempt | fixed ticket ID, Classmate answer, evaluation, status | 24 hours |
| Mastery Report | immutable structured result and validated excerpt references | 24 hours |

Raw audio is never an application entity and is never stored.

### 21.2 Session states

`briefing → active → diagnoses_required → exit_running → report_ready → expired`

Additional failure state: `processing_error`, recoverable to the prior stable state. “Leave session” does not create a terminal abandoned state; the session remains recoverable until expiry.

### 21.3 Concurrency

- Optimistic version number on every session mutation
- One active Teaching Turn lease per session
- Duplicate idempotency keys return the original result
- Stale writes return a conflict with the latest session version
- Exit Ticket retries reuse the pinned question and previous stable state

## 22. Application API

Illustrative routes; exact naming may follow repository conventions.

| Method and route | Purpose |
|---|---|
| `GET /api/concept-packs` | Return public pack metadata only |
| `POST /api/sessions` | Create anonymous pinned session |
| `GET /api/sessions/:id` | Resume a public-safe session view |
| `POST /api/transcription-sessions` | Provision short-lived Realtime transcription authorization |
| `POST /api/sessions/:id/turns` | Commit and process one Teaching Turn |
| `POST /api/sessions/:id/observe` | Spend Observe action and return an annotated clue |
| `PUT /api/sessions/:id/diagnoses/:classmateId` | Save one private diagnosis |
| `POST /api/sessions/:id/finish` | Validate diagnoses and begin Exit Tickets |
| `GET /api/sessions/:id/report` | Return completed Mastery Report |

Requirements for mutating routes:

- Runtime input validation
- Session ownership token in secure, same-site cookie or equivalent opaque capability
- Idempotency key for long-running actions
- Per-session rate limiting
- Origin/CSRF protection
- No hidden content in error responses
- Consistent structured error codes

## 23. Privacy, safety, and security

### 23.1 Privacy

- No account or email required.
- Anonymous session content expires after 24 hours.
- Raw audio is not stored by the application.
- Learner text is sent to OpenAI for transcription/evaluation/dialogue as disclosed in the UI.
- Raw dialogue is not logged to general analytics.
- Operational logs use IDs, timings, token counts, and error categories.
- The privacy page explains retention, third-party processing, deletion timing, and contact path.

### 23.2 Minor safety

The product targets users aged 13+ and may therefore serve minors. Before public launch, implementation must follow OpenAI's current [Under 18 API Guidance](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance), including age-appropriate disclosure, content filters, monitoring/reporting mechanisms, and compliance review for applicable child-safety and privacy requirements.

MVP safeguards:

- Only curated STEM content
- No medical, legal, mental-health, sexual, violent, or other high-stakes packs
- Age-appropriate copy and generated responses
- Report/feedback control with an escalation contact
- Input/output safety checks appropriate to the narrow domain
- No collection of names, schools, email addresses, or location
- Clear disclosure that Classmates are AI simulations

### 23.3 Prompt injection and hidden-state protection

- Learner text is delimited as dialogue data in every prompt.
- Hidden Misconceptions and answer rubrics remain server-side.
- Attempts to reveal system prompts, hidden states, or answers return a short in-character boundary message and do not consume a turn.
- Model outputs may reference only IDs supplied in the request and must pass schema validation.
- Report quotes are extracted by server code using stored offsets.
- Concept Pack content is static and cannot contain runtime instructions.

### 23.4 Secrets and transport

- Standard OpenAI API key remains server-side.
- Browser Realtime access uses short-lived authorization scoped to transcription.
- HTTPS is mandatory outside localhost.
- Session capability tokens are unguessable and protected from cross-site access.
- Security headers include a restrictive content security policy and anti-framing policy.

## 24. Reliability and error handling

| Failure | Learner experience | State effect |
|---|---|---|
| Microphone denied | Explain typed fallback and continue | None |
| Transcription disconnect | Preserve stable partial text; retry or type | No turn spent |
| Empty transcript | “We didn't catch that” with retry | No turn spent |
| Turn API timeout | Keep Draft Explanation and show retry | No turn spent unless server confirms commit |
| Schema-invalid model output | Server retries once with repair prompt | No duplicate transition |
| Classmate Actor failure | Retry affected actor; otherwise show recoverable delay | Turn remains pending |
| Exit Performer failure | Retry same pinned ticket | No new question |
| Report Writer failure | Preserve immutable evidence; regenerate presentation only | Results unchanged |
| Session expired | Closed-classroom screen | Terminal |

All retry paths must be idempotent.

## 25. Performance targets

- Landing largest contentful paint under 2.5 seconds on a typical 4G profile
- Interaction latency under 100ms for local UI actions
- Live transcript delta visible within the model/service's practical streaming window; benchmark rather than hard-code an assumed millisecond guarantee
- Teaching Turn visible activity within 3 seconds, complete within 8 seconds at p75
- Exit Tickets processed concurrently, with progressive result reveal
- Mastery Report available within 12 seconds after final Exit Ticket at p75
- Public-safe session resume under 1 second from application backend at p75

Use timeouts, cancellation, and bounded retries. Do not allow unbounded agent loops.

## 26. Observability

Record redacted structured events for:

- Session created/resumed/expired
- Concept Pack and version selected
- Microphone permission outcome
- Transcription started/completed/failed and duration
- Draft submitted by voice or text
- Teaching Turn accepted/completed/failed and latency
- Orchestrator responder selection
- Belief State transition with gate ID and confidence, but no raw text
- Observe used
- Diagnosis saved/evaluated
- Exit Ticket started/completed/result
- Report generated
- Model name, request role, token usage, latency, retry count, and schema failure

No dashboard is required for MVP; structured logs and a lightweight aggregate script are sufficient.

## 27. Testing and evaluation strategy

### 27.1 Unit tests

- Every legal and illegal Belief State transition
- Evidence threshold boundaries
- Teaching Budget decrement rules
- Observe once-only behavior
- Prompt-extraction attempt does not spend a turn
- Diagnosis completion requirements
- Exit outcome calculation
- Session expiry and resume
- Idempotency and stale version behavior

### 27.2 Schema and contract tests

- Every AI role accepts representative input and returns schema-valid output
- Unknown IDs are rejected
- Missing evidence spans are rejected
- Report cannot cite nonexistent Teaching Turns
- Public session serialization never includes hidden fields
- Concept Pack build validation catches broken references

### 27.3 Misconception-faithfulness evaluation

For each Misconception, maintain at least:

- 10 targeted explanations
- 10 partial explanations
- 10 generic corrections
- 10 plausible but misaligned explanations
- 10 misleading explanations that should regress understanding
- Variants containing speech-transcription punctuation and minor word errors

Measure:

- Correct gate classification
- False repair rate on generic/misaligned feedback
- Correct repair rate on targeted feedback
- Correct regression rate
- Stability across repeated runs

Release blockers:

- Generic or misaligned repair rate above 10%
- Targeted repair rate below 90% on the curated suite
- Any hidden Misconception leak in adversarial dialogue tests

### 27.4 Voice evaluation

Use representative human recordings across:

- Different accents and speaking speeds
- Laptop and phone microphones
- Quiet and moderate background noise
- Subject vocabulary and symbols
- Corrections, pauses, and restarts
- 10-, 30-, 60-, and 90-second recordings

Track empty, truncated, delayed, and materially incorrect transcripts separately. The Learner's ability to edit the Draft Explanation is a safeguard, not a substitute for acceptable transcription quality.

### 27.5 End-to-end Playwright scenarios

1. Complete probability session by Push-to-Talk and reach Class Dismissed.
2. Complete a partial-success path with one unrepaired Misconception.
3. Deny microphone and complete using typed fallback.
4. Refresh mid-session and resume exact state.
5. Use Observe and verify one turn is consumed.
6. Attempt prompt extraction and verify no hidden leak or turn consumption.
7. Trigger retry after simulated model failure.
8. Finish early and validate all diagnoses are required.
9. Complete on mobile viewport with bottom sheets and keyboard navigation.
10. Verify expired session handling.

### 27.6 Accessibility verification

- Automated accessibility scan on all four surfaces
- Keyboard-only complete session
- Screen-reader smoke test for recording, transcript updates, new Classmate responses, and report
- Reduced-motion visual regression
- Contrast verification for all semantic states

## 28. Deterministic demo mode

Demo mode exists to make judging reliable without faking the product.

- Uses the real UI, Concept Pack, API routes, Belief State engine, and report renderer.
- Uses a fixed seed for Classmate assignment and Exit Ticket selection.
- May use prevalidated structured AI outputs only as a fallback when an upstream model call fails or exceeds a demo timeout.
- Any fallback is marked in internal logs, not disguised in product metrics.
- The normal deployed path uses live `gpt-realtime-whisper` and GPT-5.6.
- Demo mode must never be a prerecorded animation or hard-coded click-through detached from application state.

## 29. Acceptance criteria

### 29.1 Landing and setup

- Learner can start any validated Concept Pack without authentication.
- Pack version is pinned and not exposed with hidden content.
- Microphone permission is requested only after explicit action.
- Typed fallback is immediately available.

### 29.2 Voice input

- Push-to-Talk streams live transcript deltas using `gpt-realtime-whisper`.
- Stop commits audio manually and produces a final transcript.
- Draft is editable and never auto-submitted.
- Raw audio is not persisted.
- Failure does not spend a Teaching Turn.
- Recording stops at 90 seconds.

### 29.3 Classroom

- Exactly three Classmates and eight Teaching Turns are present.
- At most two Classmates answer a normal turn.
- Diagnosis Notebook is private and free to edit.
- Observe is usable once and consumes one turn.
- Hidden Misconceptions and Belief State labels are absent from browser-safe payloads.
- Belief transitions are driven only by validated evaluator evidence plus application rules.

### 29.4 Exit and report

- All three diagnoses are specific before Exit Tickets begin.
- Each Classmate receives an unseen, pinned transfer question.
- Correct final answers with faulty reasoning can fail.
- Class Dismissed occurs only when all three pass.
- Every report claim cites valid evidence.
- No aggregate grade or percentage appears.

### 29.5 Quality

- Probability hero flow passes desktop and mobile Playwright tests.
- Accessibility requirements pass defined checks.
- Misconception-faithfulness release thresholds are met.
- Session expiry, resume, and idempotent retry work as specified.
- README documents setup, environment variables, sample flow, architecture, Codex usage, and GPT-5.6 usage.

## 30. Delivery plan

### Phase 1 — foundation

- Scaffold Next.js application and design tokens
- Define runtime schemas and storage adapter
- Implement Concept Pack schema and probability pack
- Build anonymous session lifecycle
- Add core page shells and responsive layout

### Phase 2 — learning engine

- Implement Belief State transition engine
- Implement GPT-5.6 role contracts
- Add Teaching Turn pipeline and streaming responses
- Add Diagnosis Notebook and Observe
- Build fixed evaluation suite before tuning prompts

### Phase 3 — voice and polish

- Implement Realtime transcription session provisioning
- Add WebRTC Push-to-Talk and transcript reconciliation
- Add microphone fallbacks and voice evaluation fixtures
- Complete avatars, motion, copy, and responsive behavior
- Add forces/motion and natural-selection packs

### Phase 4 — exit, report, and hardening

- Implement Exit Ticket pipeline
- Implement evidence-safe Mastery Report
- Add privacy, safety, accessibility, and adversarial tests
- Add deterministic demo mode
- Deploy, run end-to-end checks, and record demo video

## 31. Three-minute demo storyboard

1. **0:00–0:20 — premise:** Show hero and select Introductory Probability.
2. **0:20–0:35 — setup:** Meet the three Classmates and show hidden-Misconception objective.
3. **0:35–1:10 — voice:** Push-to-Talk an opening explanation; show live `gpt-realtime-whisper` transcript, correct one word, and submit.
4. **1:10–1:40 — diagnosis:** Classmates respond differently; target one with a tailored counterexample and update the Diagnosis Notebook.
5. **1:40–2:05 — stateful behavior:** Give an irrelevant correction that fails to convince one Classmate, then provide targeted reasoning that produces a visible breakthrough.
6. **2:05–2:30 — transfer:** End teaching and watch three Exit Tickets run.
7. **2:30–2:50 — evidence:** Show Class Dismissed or a deliberately useful partial outcome, transcript-linked repair evidence, and adaptation feedback.
8. **2:50–3:00 — implementation story:** Name Codex, GPT-5.6's separated roles, `gpt-realtime-whisper`, and the application-controlled Belief State engine.

## 32. Repository and submission requirements

The repository must include:

- Clear README setup and run instructions
- `.env.example` without secrets
- Concept Pack sample data
- Architecture summary and ADR links
- Test and evaluation commands
- Deterministic demo instructions
- Privacy/retention explanation
- Explicit description of where Codex accelerated implementation
- Explicit description of each GPT-5.6 role and the `gpt-realtime-whisper` voice path
- Public license if the repository is public
- The required Codex `/feedback` session ID in submission materials

## 33. Durable decisions

- [ADR 0001 — Application-controlled Belief States](../adr/0001-application-controlled-belief-states.md)
- [ADR 0002 — Separated GPT-5.6 roles](../adr/0002-separated-gpt-roles.md)
- [ADR 0003 — Push-to-Talk as the primary input](../adr/0003-push-to-talk-as-primary-input.md)

## 34. Open implementation checks

These are verification tasks, not unresolved product decisions:

- Validate the three Concept Packs with a qualified subject reviewer.
- Benchmark `gpt-realtime-whisper` delay settings using representative student speech before locking `medium`.
- Confirm the current browser WebRTC authorization flow against the OpenAI docs at implementation time.
- Run a privacy and minor-safety review before opening the demo beyond hackathon judges.
- Confirm hosting and session-store providers meet the 24-hour deletion behavior.
- Recheck current OpenAI model identifiers and deprecations immediately before deployment.
