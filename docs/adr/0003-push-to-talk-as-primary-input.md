# Push-to-Talk as the primary input

Teaching Turns use browser-based Push-to-Talk with `gpt-realtime-whisper` streaming transcription as the primary input, while typing remains an accessibility and failure fallback. Live transcript deltas form an editable Draft Explanation that the Learner explicitly submits; audio is not stored after transcription. This adds microphone permissions, WebRTC lifecycle, audio-state UI, and transcription failure handling, but spoken explanation is fundamental to the teaching experience and avoids forcing Learners to type long explanations.
