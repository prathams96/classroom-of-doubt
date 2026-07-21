import { expect, test } from "@playwright/test";

test("learner can run a typed partial classroom and receive evidence", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Bring your own OpenAI key" })).toBeVisible();
  await page.getByRole("button", { name: "Enter the classroom" }).click();
  await expect(page.getByRole("heading", { name: "Introductory probability" })).toBeVisible();
  await page.getByRole("button", { name: "Begin teaching" }).click();
  await expect(page.getByRole("log", { name: "Classroom transcript" })).toContainText("Maya");

  await page.getByRole("textbox", { name: "Your explanation" }).fill("Independent trials do not change one another. The next flip keeps the same probability even after a streak.");
  await page.getByRole("button", { name: "Submit explanation" }).click();
  await expect(page.getByRole("button", { name: "Highlight a clue · uses 1 turn" })).toBeVisible();
  await page.getByRole("button", { name: "Highlight a clue · uses 1 turn" }).click();
  await expect(page.getByRole("button", { name: "Clue highlighted" })).toBeVisible();
  await page.getByRole("button", { name: "Maya", exact: true }).click();
  await page.getByRole("button", { name: "Jonah", exact: true }).click();
  await expect(page.getByText("Maya + Jonah will hear this explanation.")).toBeVisible();
  await expect(page.getByText("ready to transfer").first()).toBeVisible();

  await page.getByRole("textbox", { name: /Maya 0\// }).fill("Maya thinks previous independent outcomes change the next probability.");
  await page.getByRole("textbox", { name: /Jonah 0\// }).fill("Jonah confuses independent events with mutually exclusive events and thinks they cannot overlap.");
  await page.getByRole("textbox", { name: /Leila 0\// }).fill("Leila treats expected value as a guarantee for a small number of trials.");
  await page.getByRole("button", { name: "Start final check" }).click();
  await expect(page.getByRole("heading", { name: "The bell has not rung yet." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "What each Classmate showed" })).toBeVisible();
  await expect(page.getByText("Evidence from your teaching").first()).toBeVisible();
});

test("typed fallback remains usable on a narrow viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Start Introductory probability" }).click();
  await page.getByRole("button", { name: "Begin teaching" }).click();
  await expect(page.getByRole("textbox", { name: "Your explanation" })).toBeVisible();
  await expect(page.getByRole("group", { name: "Voice input mode" }).getByRole("button", { name: "Hold to talk" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Stop after silence" })).toBeVisible();
  await page.getByRole("button", { name: "Stop after silence" }).click();
  await page.getByRole("textbox", { name: "Your explanation" }).fill("Typing is an equal fallback when the microphone is unavailable.");
  await expect(page.getByText(/2,000 characters/)).toBeVisible();
});
