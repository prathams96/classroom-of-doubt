# Codex + GPT-5.6 implementation proof

Build Week requires the project description and demo to show where Codex accelerated implementation and how GPT-5.6 was used. This file is the repository-side audit trail for the MVP.

## Codex implementation record

| Milestone | Evidence in this repository |
| --- | --- |
| Spec and challenge constraints read first | `Rules.md`, `docs/specs/classroom-of-doubt-web-app-spec.md`, `CONTEXT.md`, `DESIGN.md` |
| Domain seam implemented test-first | `tests/engine.test.ts` exercises the public session-engine behavior before UI wiring |
| Application-owned hidden state | `lib/domain/engine.ts` and server-only `lib/server/session-store.ts` |
| Hidden-state-safe browser payloads | `toPublicSession()` in `lib/domain/engine.ts`; public API routes never serialize `misconceptionId`, Evidence Gates, or Belief State labels during teaching |
| Responsive product surface | `app/page.tsx`, `components/BriefingClient.tsx`, `components/ClassroomClient.tsx`, `components/ReportClient.tsx`, `app/globals.css` |
| Browser verification | Playwright CLI verification covered landing → briefing → Observe → Teaching Turn → diagnosis → report on desktop |
| Submission hygiene | `README.md`, `.env.example`, `LICENSE`, `docs/privacy.md`, ADR links, test/build commands |

## GPT-5.6 proof

The code keeps the `gpt-5.6` alias as the explicit flagship proof string and routes live role contracts by workload in [`lib/ai/contracts.ts`](../lib/ai/contracts.ts): Luna for high-volume dialogue/orchestration/report work, Terra for evaluation, and Sol for transfer grading. Reasoning effort is also role-specific: low for orchestration, medium for dialogue and evaluation, and high for transfer grading. The server-side `callGPT5Structured()` adapter uses the OpenAI Responses API and structured JSON output. The role contract keeps authority separated:

- Orchestrator selects responders only.
- Evidence Evaluator proposes gate evidence only.
- Classmate Actor writes bounded dialogue only.
- Diagnosis Evaluator classifies a private diagnosis.
- Exit Ticket Performer answers without the canonical answer or rubric.
- Transfer Evaluator grades against the Concept Pack rubric.
- Report Writer organizes validated evidence without inventing quotes or transitions.

The live voice model is pinned to `gpt-realtime-whisper` in [`app/api/transcription-sessions/route.ts`](../app/api/transcription-sessions/route.ts), with transcription-only session configuration, English hint, medium delay, and manual-commit-compatible settings.

For local live testing, [`components/OpenAIKeyPanel.tsx`](../components/OpenAIKeyPanel.tsx) lets a tester enter their own API key at startup. [`app/api/openai-session/route.ts`](../app/api/openai-session/route.ts) validates the key and keeps it in the local server process behind an HttpOnly cookie; it is not persisted in browser storage or the repository.

## Deterministic demo disclosure

The fallback path remains available without an API key so the core learning loop is reproducible. It is not a fake video: it uses the same session API, Concept Pack, Evidence Gate state engine, UI, and report renderer. For the competition demo, enter an API key on the landing page to exercise the live GPT-5.6 role adapters and live transcription. The fallback behavior should still be disclosed in the submission video and logs.

## Required Devpost feedback field

Rules.md requires the Codex `/feedback` session ID where the core project was built. Populate this exact field immediately before submitting the form:

```text
CODEX_FEEDBACK_SESSION_ID=019f7537-fc91-7812-86af-3a1f5e44c6d8
```

This is the Codex thread ID for the majority-build session. Copy it into the Devpost form's `/feedback` field after invoking `/feedback` in Codex, and retain the resulting confirmation if the submission form asks for it.

## Official implementation references

- [Text generation with GPT-5.6](https://developers.openai.com/api/docs/guides/text)
- [Realtime transcription](https://developers.openai.com/api/docs/guides/realtime-transcription)
- [Realtime WebRTC](https://developers.openai.com/api/docs/guides/realtime-webrtc)
