---
name: Classroom of Doubt
description: A rigorous, playful classroom investigation where teaching reveals understanding.
---

<!-- SEED: re-run $impeccable document once there's code to capture the actual tokens and components. -->

# Design System: Classroom of Doubt

## Overview

**Creative North Star: "The Annotated Classroom Investigation"**

Classroom of Doubt should feel like a Learner has opened a sharp academic notebook and discovered that the marginalia can answer back. Annotated notebooks, classroom index cards, circled clues, and restrained chalkboard markings provide the visual grammar. These references must support diagnosis and teaching, never become decorative classroom cosplay.

The interface is rigorous, playful, and encouraging. It prioritizes the transcript, the Learner's current teaching task, and readable evidence of changing understanding. Motion is responsive rather than choreographed: short transitions explain state changes, while every surface remains complete and understandable without animation.

The design must reject corporate analytics dashboards, childish classroom software, and generic purple-gradient AI products. It should feel intellectually alive without becoming a dense game HUD or disguising standard product controls.

**Key Characteristics:**

- Academic artifacts used as functional structure, not decoration
- A clear teaching surface with persistent but quiet diagnostic context
- Distinct Classmates without photorealism or fixed learning-style stereotypes
- Responsive state feedback with equivalent text cues
- Editorial hierarchy inside a familiar, trustworthy product interface

## Colors

Use a deliberate full palette whose roles communicate classroom state without allowing color to carry meaning alone. Exact values remain to be resolved during implementation.

### Primary

- **Clear Cobalt** `[to be resolved during implementation]`: primary actions, keyboard focus, current selection, and the active Teaching Turn. It is functional emphasis, never ambient decoration.

### Secondary

- **Breakthrough Lime** `[to be resolved during implementation]`: repaired reasoning and successful transfer, always paired with an icon or explicit text.
- **Contradiction Coral** `[to be resolved during implementation]`: unresolved reasoning, regression, and recoverable warnings; never used as punishment.

### Tertiary

- **Reflection Lavender** `[to be resolved during implementation]`: Diagnosis Notebook, Observe annotations, and reflective prompts.

### Neutral

- **Classroom Light** `[to be resolved during implementation]`: primary application background.
- **Transcript White** `[to be resolved during implementation]`: focused reading and composition surfaces.
- **Deep Ink** `[to be resolved during implementation]`: primary text, strong boundaries, and icons.
- **Quiet Ink** `[to be resolved during implementation]`: secondary text that still meets required contrast.
- **Notebook Line** `[to be resolved during implementation]`: dividers and structural outlines.

**The State Has a Name Rule.** Lime, coral, lavender, and cobalt may reinforce a state only when nearby text or iconography names the same meaning.

**The Cobalt Is an Action Rule.** Reserve cobalt for action, focus, selection, and active state. If it does not help the Learner decide or act, it does not earn the accent.

## Typography

**Display Font:** Bricolage Grotesque, with a system sans-serif fallback

**Body Font:** Inter, with a system sans-serif fallback

**Character:** Bricolage Grotesque gives major headings an inquisitive editorial voice; Inter keeps conversation, controls, evidence, and dense session state dependable. Exact sizes and weights remain to be resolved during implementation.

### Hierarchy

- **Display:** Expressive, compact headlines for the landing premise and major outcomes only.
- **Headline:** Clear screen and section titles with restrained contrast from body text.
- **Title:** Classmate names, Concept Pack titles, and evidence-group headings.
- **Body:** Conversation, instructions, and report evidence at a 16px minimum with a readable 1.55–1.65 line height and a 65–75ch prose limit.
- **Label:** Controls and compact state text in sentence case; uppercase is reserved for true abbreviations.

**The Conversation Stays Neutral Rule.** Display typography must never enter transcript messages, input controls, evidence excerpts, or data labels.

**The Classmates Share a Typeface Rule.** Classmate identity comes from geometric avatars, color roles, and copy—not novelty fonts.

## Elevation

The system is flat by default. Depth comes first from surface contrast, overlap, and structural outlines. Restrained, slightly offset paper-card shadows may clarify a temporary lifted state such as a bottom sheet or selected Concept Pack; broad blurred shadows and floating glass surfaces are prohibited.

**The Task Surface Wins Rule.** The transcript and Draft Explanation occupy the clearest visual plane. Supporting rails and sheets may never appear more elevated than the teaching task itself.

**The State Before Style Rule.** Elevation changes only when hierarchy or interaction state changes; it is never ambient decoration.

## Do's and Don'ts

### Do:

- **Do** use annotations, circles, index-card groupings, and chalk-like marks only when they identify a clue, relationship, or state.
- **Do** keep standard controls familiar, with complete default, hover, focus, active, disabled, loading, and error states.
- **Do** pair every color cue and motion cue with explicit text or iconography.
- **Do** keep the classroom transcript primary on desktop and mobile, with Classmates and the Diagnosis Notebook progressively disclosed when space is limited.
- **Do** preserve a rigorous, playful, and encouraging tone through concise hierarchy and evidence-led feedback.
- **Do** provide visible focus, reduced-motion alternatives, keyboard operation, screen-reader announcements, and touch targets of at least 44px.

### Don't:

- **Don't** make Classroom of Doubt resemble childish edtech or childish classroom software.
- **Don't** reduce the experience to a generic chatbot tutor or generic purple-gradient AI product.
- **Don't** style the Mastery Report as a high-stakes assessment dashboard, corporate analytics dashboard, or gamified leaderboard.
- **Don't** use photorealistic children or imply that Classmates are real people.
- **Don't** reveal hidden Misconceptions or internal Belief States so directly that the diagnostic challenge disappears.
- **Don't** use glassmorphism, dense game HUDs, decorative chalk textures, or classroom clip art.
- **Don't** use novelty typefaces for individual Classmates.
- **Don't** use color, animation, or spatial position as the sole carrier of meaning.
