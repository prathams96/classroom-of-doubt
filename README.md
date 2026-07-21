# Classroom of Doubt

Classroom of Doubt is an Education-track MVP where a Learner teaches three simulated Classmates who hold different hidden Misconceptions about a curated STEM topic. The Learner gets eight Teaching Turns, a private diagnosis notebook, one clue spotlight, and a new-problem check that tests whether the repaired reasoning holds up.

The product is intentionally formative: it does not produce a grade, leaderboard, certification, or claim of academic mastery.

## Run locally

Requirements: Node.js 20.9+ and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000> and choose Introductory probability for the hero demo. No account or API key is required for the deterministic demo mode.

## Commands

```bash
npm run typecheck   # TypeScript validation
npm test            # Domain and schema tests
npm run build       # Production build
npm run dev         # Local app
npm run test:e2e    # Playwright browser flows (requires installed browsers)
```

## Demo flow

1. Choose Introductory probability.
2. Begin teaching and optionally use the clue spotlight once.
3. Select Maya and explain that independent trials do not remember previous outcomes.
4. Edit the explanation draft if needed, then submit it as a Teaching Turn.
5. Write one specific diagnosis per Classmate in the private Diagnosis Notebook.
6. Start the final check and inspect the evidence-linked Learning Report.

The application starts in fallback mode only when no live key is configured. The Concept Pack, Evidence Gate controller, session API, and report renderer are real application paths; this is not a prerecorded animation or a hard-coded click-through.

## Test the live OpenAI path locally

On the landing page, use **Bring your own OpenAI key** before starting a classroom. The app validates the key, stores it only in the local Node.js process for four hours, and sets an HttpOnly session cookie. The raw key is not written to browser storage, logs, or the repository. Use this key-entry flow for local testing only; do not enter a key on a public deployment you do not control.

The live path then uses the role-specific GPT-5.6 family routing and reasoning effort:

- `gpt-5.6-luna` at low effort: orchestrator; medium effort: Classmate actor, new-problem performer, and report writer.
- `gpt-5.6-terra` at medium effort: Evidence Gate evaluator and Diagnosis evaluator.
- `gpt-5.6-sol` at high effort: transfer evaluator, where grading quality matters most.

- Text roles use the Responses API with `gpt-5.6`; see [`lib/ai/contracts.ts`](lib/ai/contracts.ts).
- The separated role contracts cover orchestration, Evidence Gate evaluation, Classmate acting, diagnosis, new-problem performance, transfer evaluation, and report writing. Live role outputs are validated by the application; the model cannot mutate hidden Belief State directly.
- The Realtime transcription authorization route provisions `gpt-realtime-whisper` in a transcription-only session: [`app/api/transcription-sessions/route.ts`](app/api/transcription-sessions/route.ts).
- The browser never receives the standard OpenAI API key. Raw audio is not persisted by this app.

If you prefer server-side configuration, set `OPENAI_API_KEY` in `.env.local`. Leave `OPENAI_MODEL` and `OPENAI_REASONING_EFFORT` blank to use the cost-aware per-role defaults; set them only when you intentionally want global overrides. Role-specific overrides are also supported with variables such as `OPENAI_MODEL_TRANSFER_EVALUATOR=gpt-5.6-sol` and `OPENAI_REASONING_EFFORT_TRANSFER_EVALUATOR=high`.

The browser establishes a WebRTC connection when the server returns a short-lived token. The classroom offers Hold to talk and Auto-stop after 3.3 seconds of silence; the latter uses a local microphone level monitor because `gpt-realtime-whisper` transcription sessions require the client to commit audio manually. Without an API key, the UI requests mic permission and uses a clearly disclosed deterministic demo transcript; typed explanation drafts remain available in both paths.

Current official references:

- [GPT-5.6 text generation and Responses API](https://developers.openai.com/api/docs/guides/text)
- [Realtime transcription with gpt-realtime-whisper](https://developers.openai.com/api/docs/guides/realtime-transcription)
- [Realtime WebRTC connections](https://developers.openai.com/api/docs/guides/realtime-webrtc)

## Architecture

```text
Browser UI
  ├── public Concept Pack metadata
  ├── Explanation draft + typed fallback
  └── session APIs (no hidden state in responses)
          │
          ▼
Next.js route handlers + in-memory TTL-shaped session adapter
  ├── server-only full Concept Packs
  ├── application-owned Belief State engine
  ├── deterministic demo evaluator / actors
  └── optional GPT-5.6 role adapters
          │
          ▼
Evidence-linked Mastery Report
```

The local session adapter and local OpenAI-key adapter are intentionally in-memory for the hackathon MVP. Production should replace them with authenticated ownership, a TTL-capable store, and a managed secret flow while keeping the domain engine seam unchanged.

Durable design decisions are recorded in [`docs/adr`](docs/adr): application-controlled Belief States, separated GPT-5.6 roles, and editable voice input modes.

## Privacy and safety

The MVP is limited to curated STEM content, targets Learners aged 13+, collects no account or profile information, and keeps sessions recoverable for the local process only. Production retention should be 24 hours with raw audio never stored. See [`docs/privacy.md`](docs/privacy.md).

## Codex and GPT-5.6 submission proof

This repository includes an auditable implementation record in [`docs/codex-proof.md`](docs/codex-proof.md). It identifies the GPT-5.6 model string, the role boundaries, the `gpt-realtime-whisper` route, the Codex-assisted implementation milestones, and the required `/feedback` session-ID slot for the Devpost form.

## License

MIT. See [`LICENSE`](LICENSE).
