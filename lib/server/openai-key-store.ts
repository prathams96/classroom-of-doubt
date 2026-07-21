const COOKIE_NAME = "classroom-openai-session";
const KEY_TTL_MS = 4 * 60 * 60 * 1000;

type OpenAISession = { apiKey: string; expiresAt: number };

const sessions = new Map<string, OpenAISession>();

function readCookie(request: Request, name: string): string | undefined {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const encoded = cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`))?.slice(name.length + 1);
  return encoded ? decodeURIComponent(encoded) : undefined;
}

function purgeExpired(): void {
  const now = Date.now();
  for (const [id, session] of sessions) if (session.expiresAt <= now) sessions.delete(id);
}

export function getOpenAISessionCookieName(): string {
  return COOKIE_NAME;
}

export function registerOpenAIKey(apiKey: string): string {
  purgeExpired();
  const sessionId = crypto.randomUUID();
  sessions.set(sessionId, { apiKey, expiresAt: Date.now() + KEY_TTL_MS });
  return sessionId;
}

export function getOpenAIKey(request: Request): string | undefined {
  const sessionId = readCookie(request, COOKIE_NAME);
  if (sessionId) {
    const session = sessions.get(sessionId);
    if (session && session.expiresAt > Date.now()) return session.apiKey;
    sessions.delete(sessionId);
  }
  return process.env.OPENAI_API_KEY || undefined;
}

export function revokeOpenAIKey(request: Request): void {
  const sessionId = readCookie(request, COOKIE_NAME);
  if (sessionId) sessions.delete(sessionId);
}

export function hasConfiguredOpenAIKey(request: Request): boolean {
  return Boolean(getOpenAIKey(request));
}
