import { describe, expect, it, vi } from "vitest";
import { GPT_MODEL, REALTIME_TRANSCRIPTION_MODEL, ROLE_CONTRACTS, ROLE_EFFORTS, ROLE_MODELS, buildRoleInstructions, callGPT5Structured, modelForRole, reasoningEffortForRole } from "../lib/ai/contracts";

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

  it("balances reasoning effort by role", () => {
    expect(ROLE_EFFORTS.orchestrator).toBe("low");
    expect(ROLE_EFFORTS.classmate_actor).toBe("medium");
    expect(ROLE_EFFORTS.evidence_evaluator).toBe("medium");
    expect(ROLE_EFFORTS.transfer_evaluator).toBe("high");
    expect(reasoningEffortForRole("report_writer")).toBe("medium");
  });

  it("accepts valid per-role effort overrides and ignores invalid values", () => {
    const variable = "OPENAI_REASONING_EFFORT_TRANSFER_EVALUATOR";
    const previous = process.env[variable];
    process.env[variable] = "xhigh";
    expect(reasoningEffortForRole("transfer_evaluator")).toBe("xhigh");
    process.env[variable] = "not-an-effort";
    expect(reasoningEffortForRole("transfer_evaluator")).toBe("high");
    if (previous === undefined) delete process.env[variable];
    else process.env[variable] = previous;
  });

  it("sends the selected role model and tester key to the Responses API", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ output_text: "{\"ok\":true}" }), { status: 200 }));
    const output = await callGPT5Structured<{ ok: boolean }>({ role: "orchestrator", apiKey: "sk-local-test-key", prompt: "test", schemaName: "test_schema", schema: { type: "object" } });

    expect(output.ok).toBe(true);
    const request = fetchMock.mock.calls[0][1];
    expect((request?.headers as Record<string, string>).Authorization).toBe("Bearer sk-local-test-key");
    const body = JSON.parse(String(request?.body)) as { model: string; reasoning: { effort: string } };
    expect(body.model).toBe("gpt-5.6-luna");
    expect(body.reasoning.effort).toBe("low");
    fetchMock.mockRestore();
  });

  it("parses structured JSON from raw Responses output items", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ output: [{ type: "message", content: [{ type: "output_text", text: "{\"ok\":true}" }] }] }), { status: 200 }));

    await expect(callGPT5Structured<{ ok: boolean }>({ role: "evidence_evaluator", apiKey: "sk-local-test-key", prompt: "test", schemaName: "test_schema", schema: { type: "object" } })).resolves.toEqual({ ok: true });
    fetchMock.mockRestore();
  });

  it("surfaces a model refusal instead of reporting missing structured output", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ output: [{ type: "message", content: [{ type: "refusal", refusal: "The request was refused." }] }] }), { status: 200 }));

    await expect(callGPT5Structured({ role: "evidence_evaluator", apiKey: "sk-local-test-key", prompt: "test", schemaName: "test_schema", schema: { type: "object" } })).rejects.toThrow("The evidence_evaluator role refused the request: The request was refused.");
    fetchMock.mockRestore();
  });
});
