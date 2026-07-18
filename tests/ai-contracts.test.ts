import { describe, expect, it } from "vitest";
import { GPT_MODEL, REALTIME_TRANSCRIPTION_MODEL, ROLE_CONTRACTS, buildRoleInstructions } from "../lib/ai/contracts";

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
});
