import { NextResponse } from "next/server";
import { getOpenAISessionCookieName, hasConfiguredOpenAIKey, registerOpenAIKey, revokeOpenAIKey } from "@/lib/server/openai-key-store";

export async function GET(request: Request) {
  return NextResponse.json({ live: hasConfiguredOpenAIKey(request), source: process.env.OPENAI_API_KEY ? "server" : "local-entry" });
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as { apiKey?: string };
    const apiKey = body.apiKey?.trim();
    if (!apiKey || apiKey.length < 20) return NextResponse.json({ code: "invalid_api_key", message: "Enter a valid OpenAI API key." }, { status: 400 });

    const validation = await fetch("https://api.openai.com/v1/models", { headers: { Authorization: `Bearer ${apiKey}` } });
    if (!validation.ok) return NextResponse.json({ code: "invalid_api_key", message: "OpenAI rejected that key. Check it and try again." }, { status: 401 });

    const sessionId = registerOpenAIKey(apiKey);
    const response = NextResponse.json({ live: true, message: "Live OpenAI features are ready for this local tab." });
    response.cookies.set(getOpenAISessionCookieName(), sessionId, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 4 * 60 * 60, path: "/" });
    return response;
  } catch {
    return NextResponse.json({ code: "openai_unavailable", message: "OpenAI could not be reached. You can continue in local fallback mode." }, { status: 502 });
  }
}

export async function DELETE(request: Request) {
  revokeOpenAIKey(request);
  const response = NextResponse.json({ live: false });
  response.cookies.delete(getOpenAISessionCookieName());
  return response;
}
