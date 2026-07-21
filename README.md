# Classroom of Doubt

> You can repeat the right answer and still misunderstand the idea.

Most study tools respond by explaining the material again. Classroom of Doubt turns the relationship around: the Learner must teach three simulated Classmates, each reasoning from a different hidden misconception.

One Classmate may think a streak changes the next coin flip. Another may confuse independence with events that cannot overlap. A third may treat an expected value as a promise. They do not accept a correction merely because it sounds confident. The Learner has to find the faulty rule, adapt the explanation, and then watch each Classmate apply the repaired reasoning to a new problem.

The result is not a score. It is an evidence-linked learning report showing what the Learner diagnosed, which explanation changed the reasoning, where doubt remained, and whether the repair transferred.

**Classroom of Doubt is a misconception-diagnosis game for self-directed high-school and university Learners reviewing STEM material.**

## Why learn by teaching?

Classroom of Doubt builds on the learning-by-teaching effect: preparing an explanation forces a Learner to organize knowledge, retrieve the relevant reasoning, and notice gaps that can remain hidden during passive review.

Kobayashi's meta-analysis, [*Learning by Preparing-to-Teach and Teaching*](https://onlinelibrary.wiley.com/doi/full/10.1111/jpr.12221), synthesized 28 studies comparing these activities with ordinary studying. It reported an estimated effect size of Hedges' *g* = 0.35 for preparing to teach and *g* = 0.56 when preparation was followed by teaching. The benefits appeared in both surface and deep learning and persisted on delayed measures.

Classroom of Doubt turns that broad principle into an interactive challenge. The Learner does not deliver a rehearsed monologue to a passive audience: three Classmates respond, preserve different faulty rules, and create pressure to diagnose, retrieve, and revise the explanation.

## The experience

1. **Meet three different minds.** Each Classmate begins with a plausible, curriculum-relevant misconception that remains hidden during teaching.
2. **Teach within eight turns.** Explain by voice or text, choose who should hear each explanation, and revise the approach when a Classmate remains uncertain.
3. **Diagnose the faulty rules.** Keep one private note per Classmate instead of merely recording whether an answer was right or wrong.
4. **Test the repair.** Each Classmate attempts an unseen problem using only the understanding the Learner helped establish.
5. **Review the evidence.** The final report connects belief changes and transfer outcomes to exact excerpts from the Learner's teaching.

This makes teaching the interface. The Learner cannot progress by passively consuming another generated lesson or by persuading an agreeable chatbot.

## Why this is more than three persona prompts

This is a documented failure mode, not just a product hunch. Do, Sonkar, and Sachan's 2026 paper, [*Simulating Students or Sycophantic Problem Solving?*](https://arxiv.org/abs/2605.12748), tested seven language models across multiple datasets and prompting strategies. The simulated students corrected themselves at similarly high rates after targeted, irrelevant, and generic feedback—behaving more like helpful problem-solvers than learners with coherent misconceptions.

That finding matters here because a teaching experience becomes meaningless if every Classmate accepts any confident correction.

Classroom of Doubt prevents that with an application-owned **Evidence Gate** controller:

```text
Learner explanation
        │
        ▼
GPT-5.6 Evidence Evaluator ── proposes cited evidence only
        │
        ▼
Application-owned belief engine ── validates gates and controls transitions
        │
        ▼
GPT-5.6 Classmate Actor ── responds from the approved belief state
        │
        ▼
Unseen transfer problem ── tests whether the reasoning holds
```

Each misconception defines the reasoning that must appear, the claims that contradict it, and a separate exit-ticket rubric. GPT-5.6 interprets natural-language teaching, but it cannot directly mutate hidden belief state, invent evidence, or decide that a Classmate has learned. That separation makes the central behavior testable rather than prompt-dependent.

## How GPT-5.6 is used

The live path uses seven bounded roles through the Responses API:

| Role | Responsibility | Authority boundary |
| --- | --- | --- |
| Orchestrator | Chooses which Classmates should respond | Cannot write dialogue or change belief state |
| Evidence Evaluator | Compares exact Learner text with Evidence Gates | Proposes evidence; the application validates it |
| Classmate Actor | Responds consistently with the approved state | Cannot reveal hidden labels or grade the Learner |
| Diagnosis Evaluator | Evaluates a private diagnosis | Cannot reveal the canonical misconception during teaching |
| Exit Ticket Performer | Attempts a new problem as the Classmate | Does not receive the answer or grading rubric |
| Transfer Evaluator | Checks the new answer against the rubric | Cannot rewrite the problem or change state |
| Report Writer | Turns validated evidence into useful feedback | Cannot invent quotes, transitions, or outcomes |

Work is routed across the GPT-5.6 family by role: Luna handles high-volume orchestration and dialogue, Terra evaluates evidence and diagnoses, and Sol performs the high-stakes transfer evaluation. Reasoning effort is also assigned per role. The contracts and routing live in [`lib/ai/contracts.ts`](lib/ai/contracts.ts), with live orchestration in [`lib/ai/live-roles.ts`](lib/ai/live-roles.ts).

Voice input uses a short-lived, transcription-only `gpt-realtime-whisper` session over WebRTC. The browser never receives the standard OpenAI API key, and this application does not persist raw audio.

## How Codex shaped the project

Codex was used as an engineering collaborator across the complete build rather than as a one-shot code generator:

- translating the product specification into explicit domain types and authority boundaries;
- developing the belief-state engine test-first;
- separating hidden server state from safe browser payloads;
- implementing and refining the responsive teaching flow;
- exercising landing, briefing, teaching, diagnosis, and report paths in a real browser;
- tightening accessibility, error recovery, privacy language, and submission documentation.

The implementation trail, role boundaries, and Build Week proof are recorded in [`docs/codex-proof.md`](docs/codex-proof.md). Architectural decisions are captured in [`docs/adr`](docs/adr).

## Run it locally

Requirements: Node.js 20.9+ and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. No account or API key is required for the deterministic demo path.

To exercise the live GPT-5.6 path, expand **Bring your own OpenAI key** on the landing page before starting a session. The key is validated, held only in the local Node.js process for four hours, and associated with an HttpOnly session cookie. It is not written to browser storage, logs, or the repository. Use this local key-entry flow only on a deployment you control.

You can also configure `OPENAI_API_KEY` in `.env.local`. Leave `OPENAI_MODEL` and `OPENAI_REASONING_EFFORT` unset to use the role-specific defaults, or use role overrides such as:

```bash
OPENAI_MODEL_TRANSFER_EVALUATOR=gpt-5.6-sol
OPENAI_REASONING_EFFORT_TRANSFER_EVALUATOR=high
```

## A reliable demo path

Choose **Introductory probability** and begin teaching. For the clearest demonstration:

1. Target Maya and explain why earlier independent outcomes do not change the next trial's probability.
2. Target Jonah separately and contrast independence with mutual exclusivity.
3. Target Leila and explain why expected value is a long-run average rather than a guarantee.
4. Write a specific private diagnosis for each Classmate.
5. Start the final check and inspect the report's teaching excerpts, new-problem answers, and next steps.

Without a live key, the same flow runs through a deterministic evaluator and Classmate actors. This is a reproducible fallback—not a prerecorded click-through. It uses the real session API, Concept Packs, state engine, hidden-state-safe payloads, and report renderer. Live mode replaces the bounded evaluation, dialogue, transfer, and report roles with GPT-5.6.

## What is implemented

- Three validated Concept Packs: introductory probability, forces and motion, and natural selection
- Three persistent hidden misconceptions per pack
- Eight-turn teaching sessions with individual or group targeting
- Editable push-to-talk and silence-detection voice input
- Private diagnosis notes evaluated independently from teaching
- Application-controlled evidence gates, belief transitions, and regression handling
- Unseen exit tickets with separated performance and evaluation roles
- Evidence-linked learning reports without grades or mastery claims
- Keyboard-accessible controls, screen-reader status updates, reduced-motion support, and typed voice fallback
- Idempotent teaching turns and version-checked session updates
- Deterministic and live OpenAI execution paths behind the same domain seam

The hackathon session and API-key stores are intentionally in memory. A production deployment should add authenticated ownership, a TTL-capable persistent store, and a managed secret flow without changing the domain-engine boundary.

## Verification

```bash
npm run typecheck   # TypeScript validation
npm run lint        # ESLint
npm test            # Domain, schema, and OpenAI adapter tests
npm run build       # Production build
npm run test:e2e    # Browser flows; requires Playwright browsers
```

The tests cover generic corrections, hidden-state extraction attempts, Evidence Gate transitions, exact-evidence validation, group targeting, diagnosis quality, idempotency, exit-ticket requirements, live-role schemas, session APIs, and narrow-viewport typed input.

## Privacy and scope

This formative MVP targets Learners aged 13 and older, uses curated STEM content, creates no user account or profile, and makes no claim of grading or certified mastery. Raw audio is never stored by the application. See [`docs/privacy.md`](docs/privacy.md) for the full boundary.

## Repository guide

- [`lib/domain/engine.ts`](lib/domain/engine.ts) — belief-state controller and public-session boundary
- [`lib/domain/packs.ts`](lib/domain/packs.ts) — server-only misconceptions, Evidence Gates, and exit tickets
- [`lib/ai/contracts.ts`](lib/ai/contracts.ts) — GPT-5.6 role contracts and model routing
- [`lib/ai/live-roles.ts`](lib/ai/live-roles.ts) — structured live-role adapters
- [`components/ClassroomClient.tsx`](components/ClassroomClient.tsx) — teaching, targeting, voice, and diagnosis experience
- [`components/ReportClient.tsx`](components/ReportClient.tsx) — evidence-linked final report
- [`tests`](tests) — domain, contract, session, and browser verification
- [`research/teachback-arena-competitors.md`](research/teachback-arena-competitors.md) — competitor scan and differentiation

## License

MIT. See [`LICENSE`](LICENSE).
