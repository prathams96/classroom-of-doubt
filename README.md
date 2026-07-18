# Classroom of Doubt

Classroom of Doubt is an Education-track MVP where a Learner teaches three simulated Classmates who hold different hidden Misconceptions about a curated STEM topic. The Learner gets eight Teaching Turns, a private Diagnosis Notebook, one Observe action, and unseen Exit Tickets that test whether the repaired reasoning transfers.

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
2. Begin teaching and optionally use Observe once.
3. Select Maya and explain that independent trials do not remember previous outcomes.
4. Edit the Draft Explanation if needed, then submit it as a Teaching Turn.
5. Write one specific diagnosis per Classmate in the private Diagnosis Notebook.
6. Start Exit Tickets and inspect the evidence-linked Mastery Report.

The default flow is deterministic and server-owned: the Concept Pack, Evidence Gate controller, session API, and report renderer are real application paths. It is not a prerecorded animation or a hard-coded click-through. When `OPENAI_API_KEY` is absent, the app uses the deterministic evaluator/actor fallback so a judge can run it reliably.

## Optional live OpenAI paths

Set `OPENAI_API_KEY` in `.env.local` to enable the server-side AI adapters.

- Text roles use the Responses API with `gpt-5.6`; see [`lib/ai/contracts.ts`](lib/ai/contracts.ts).
- The separated role contracts cover orchestration, Evidence Gate evaluation, Classmate acting, diagnosis, Exit Ticket performance, transfer evaluation, and report writing.
- The Realtime transcription authorization route provisions `gpt-realtime-whisper` in a transcription-only session: [`app/api/transcription-sessions/route.ts`](app/api/transcription-sessions/route.ts).
- The browser never receives the standard OpenAI API key. Raw audio is not persisted by this app.

The browser establishes a WebRTC connection when the server returns a short-lived token. Without an API key, the UI requests mic permission and uses a clearly disclosed deterministic demo transcript; typed Draft Explanations remain available in both paths.

Current official references:

- [GPT-5.6 text generation and Responses API](https://developers.openai.com/api/docs/guides/text)
- [Realtime transcription with gpt-realtime-whisper](https://developers.openai.com/api/docs/guides/realtime-transcription)
- [Realtime WebRTC connections](https://developers.openai.com/api/docs/guides/realtime-webrtc)

## Architecture

```text
Browser UI
  ├── public Concept Pack metadata
  ├── Draft Explanation + typed fallback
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

The local session adapter is intentionally in-memory for the hackathon MVP. Production should replace it with a TTL-capable store while keeping the domain engine seam unchanged.

Durable design decisions are recorded in [`docs/adr`](docs/adr): application-controlled Belief States, separated GPT-5.6 roles, and Push-to-Talk as the primary input.

## Privacy and safety

The MVP is limited to curated STEM content, targets Learners aged 13+, collects no account or profile information, and keeps sessions recoverable for the local process only. Production retention should be 24 hours with raw audio never stored. See [`docs/privacy.md`](docs/privacy.md).

## Codex and GPT-5.6 submission proof

This repository includes an auditable implementation record in [`docs/codex-proof.md`](docs/codex-proof.md). It identifies the GPT-5.6 model string, the role boundaries, the `gpt-realtime-whisper` route, the Codex-assisted implementation milestones, and the required `/feedback` session-ID slot for the Devpost form.

## License

MIT. See [`LICENSE`](LICENSE).
