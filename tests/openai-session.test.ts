import { afterEach, describe, expect, it, vi } from "vitest";
import { DELETE, GET, POST } from "../app/api/openai-session/route";

describe("local OpenAI session", () => {
  const originalKey = process.env.OPENAI_API_KEY;

  afterEach(() => {
    vi.restoreAllMocks();
    if (originalKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = originalKey;
  });

  it("rejects a missing or short tester key", async () => {
    delete process.env.OPENAI_API_KEY;
    const response = await POST(new Request("http://localhost/api/openai-session", { method: "POST", body: JSON.stringify({ apiKey: "not-a-key" }) }));
    expect(response.status).toBe(400);
  });

  it("keeps a validated key behind an HttpOnly cookie and can revoke it", async () => {
    delete process.env.OPENAI_API_KEY;
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ data: [] }), { status: 200 }));
    const response = await POST(new Request("http://localhost/api/openai-session", { method: "POST", body: JSON.stringify({ apiKey: "sk-test-key-with-enough-length" }) }));
    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toContain("HttpOnly");

    const cookie = response.headers.get("set-cookie")?.split(";")[0];
    expect(cookie).toBeTruthy();
    const live = await GET(new Request("http://localhost/api/openai-session", { headers: { cookie: cookie ?? "" } }));
    expect((await live.json()).live).toBe(true);

    const revoked = await DELETE(new Request("http://localhost/api/openai-session", { method: "DELETE", headers: { cookie: cookie ?? "" } }));
    expect((await revoked.json()).live).toBe(false);
    const fallback = await GET(new Request("http://localhost/api/openai-session", { headers: { cookie: cookie ?? "" } }));
    expect((await fallback.json()).live).toBe(false);
  });
});
