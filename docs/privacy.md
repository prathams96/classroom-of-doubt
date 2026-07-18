# Privacy summary

Classroom of Doubt is a guest-first formative review demo. It does not require an account and the MVP does not ask for a name, school, email address, location, or uploaded material.

When live voice is enabled, microphone audio is sent to OpenAI's Realtime transcription service as a short-lived transcription session. The application does not persist raw audio in the browser, application store, analytics events, or report. The editable Draft Explanation is the text that can become a Teaching Turn after the Learner explicitly submits it.

The local adapter keeps anonymous session state in process memory. A production deployment must use a TTL-capable store with a 24-hour deletion policy, secure session capability, origin protection, rate limiting, and redacted operational logs. General analytics must not receive raw dialogue.

The content is limited to curated STEM topics and is not medical, legal, mental-health, or other high-stakes advice. The Classmates are clearly described as AI simulations. Before serving minors publicly, complete the applicable OpenAI under-18 safety and privacy review.
