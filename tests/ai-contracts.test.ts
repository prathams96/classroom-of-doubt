import { describe, expect, it, vi } from "vitest";
import { GPT_MODEL, REALTIME_TRANSCRIPTION_MODEL, ROLE_CONTRACTS, ROLE_MODELS, buildRoleInstructions, callGPT5Structured, modelForRole } from "../lib/ai/contracts";

describe("OpenAI role contracts", () => {
  it("pins GPT-5.6 and the realtime transcription model explicitly", () => {
    expect(GPT_MODEL).toBe("gpt-5.6");
    expect(REALTIME_TRANSCRIPTION_MODEL).toBe("gpt-realtime-whisper");
  });

  it("keeps dialogue and state authority separated", () => {
    expect(Object.keys(ROLE_CONTRACTS)).toHaveLength(7);
    expect(buildRoleInstructions("evidence_evaluator")).toContain("application logic owns transitions");
    expect(buildRoleInstructions("classmate_actor")).toContain("Cannot reveal hidden labels");
  });

  it("routes high-volume roles to Luna and the transfer judgment to Sol", () => {
    expect(ROLE_MODELS.orchestrator).toBe("gpt-5.6-luna");
    expect(ROLE_MODELS.classmate_actor).toBe("gpt-5.6-luna");
    expect(ROLE_MODELS.transfer_evaluator).toBe("gpt-5.6-sol");
    expect(modelForRole("report_writer")).toBe("gpt-5.6-luna");
  });

  it("sends the selected role model and tester key to the Responses API", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ output_text: "{\"ok\":true}" }), { status: 200 }));
    const output = await callGPT5Structured<{ ok: boolean }>({ role: "orchestrator", apiKey: "sk-local-test-key", prompt: "test", schemaName: "test_schema", schema: { type: "object" } });

    expect(output.ok).toBe(true);
    const request = fetchMock.mock.calls[0][1];
    expect((request?.headers as Record<string, string>).Authorization).toBe("Bearer sk-local-test-key");
    expect(JSON.parse(String(request?.body)).model).toBe("gpt-5.6-luna");
    fetchMock.mockRestore();
  });
});
