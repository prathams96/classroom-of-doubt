import { describe, expect, it } from "vitest";
import { conceptPacks, validateConceptPack } from "../lib/domain/packs";

describe("validated Concept Packs", () => {
  it("keeps every production pack at exactly three misconceptions with three Exit Tickets each", () => {
    expect(conceptPacks).toHaveLength(3);
    for (const pack of conceptPacks) {
      expect(validateConceptPack(pack)).toEqual([]);
      expect(pack.misconceptions).toHaveLength(3);
      expect(pack.misconceptions.every((misconception) => misconception.exitTicketIds.length >= 3)).toBe(true);
    }
  });

  it("rejects a visible profile that leaks a hidden misconception label", () => {
    const pack = structuredClone(conceptPacks[0]);
    pack.classmateProfiles[0].visibleDescription = "I am thinking about the gambler's fallacy.";
    expect(validateConceptPack(pack)).toContain("profile maya leaks a misconception label");
  });
});
