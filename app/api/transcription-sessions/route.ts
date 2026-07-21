import { NextResponse } from "next/server";
import { getOpenAIKey } from "@/lib/server/openai-key-store";

const TRANSCRIPTION_MODEL = "gpt-realtime-whisper";

export async function POST(request: Request) {
  const apiKey = getOpenAIKey(request);
  if (!apiKey) {
    return NextResponse.json({ demo: true, model: TRANSCRIPTION_MODEL, message: "Demo transcription is active. Add OPENAI_API_KEY to use live WebRTC transcription." });
  }

  const response = await fetch("https://api.openai.com/v1/realtime/client_secrets", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      session: {
        type: "transcription",
        audio: {
          input: {
            format: { type: "audio/pcm", rate: 24000 },
            transcription: { model: TRANSCRIPTION_MODEL, language: "en", delay: "medium" },
          },
        },
      },
    }),
  });

  if (!response.ok) return NextResponse.json({ code: "transcription_unavailable", message: "Live transcription is unavailable; type your explanation instead." }, { status: 502 });
  const payload = await response.json() as Record<string, unknown>;
  return NextResponse.json({ ...payload, model: TRANSCRIPTION_MODEL });
}
