# TeachBack Arena competitor scan

Research date: 2026-07-18

## Bottom line

The broad proposition—"learn by teaching an AI"—already has several direct implementations. **Axiom Flow is a particularly close match**, so the original one-student concept is not sufficiently differentiated by itself. However, no direct product found has demonstrated mass-market dominance, and most visible offerings appear new, beta-stage, waitlisted, or too small to show large-scale public adoption. The proposed product can still be distinctive if it is framed as **diagnosing and repairing a classroom of persistent misconceptions**, rather than teaching one AI character.

## Direct competitors

| Product | Overlap | Public maturity signal | Difference from the proposed Arena |
|---|---|---|---|
| [Axiom Flow](https://axiomflow.app/about) | Students correct misconceptions held by an AI named Sam; a separate agent generates an exam and grades Sam, turning his performance into the human's mastery score. This is nearly the original core loop. | The company says it is live in university courses with 100+ students and has Moodle/LTI integration. It appears to be a one-person company, so it is a serious niche competitor rather than a well-known mass-market incumbent. | One AI student and an institutional assessment emphasis; no evidence of a multi-learner classroom, audience adaptation, or comparative misconception diagnosis. |
| [Teach Bob](https://www.teachbob.com/) | User explains any topic to one AI student; the student asks questions and displays an understanding percentage. | Working web app with guest credits; site and terms date to 2026. No public adoption figures found. | One generic learner rather than several stable misconception personas. |
| [Protegz](https://protegz.com/) | Students coach an AI protégé, then watch it attempt a problem using what was taught; includes topic mastery tracking. | Free beta; focused on grades 5–12 competition mathematics. | One protégé, one narrow subject, and strategy transfer rather than classroom-level misconception diagnosis. |
| [Tabula Rasa](https://www.tabularasa.bot/) | Students teach a blank-slate AI; teachers create rubrics and run hidden evaluations; includes transcripts and mastery analytics. | Working product positioning toward districts, although SSO is described as forthcoming and no adoption figures are published. | Knowledge is constructed fact by fact; no evidence of multiple students with distinct, persistent misconceptions. |
| [Feynman AI](https://apps.apple.com/us/app/feynman-ai-study-learn/id6740183798) | Learner explains a concept to a curious AI child and receives follow-up questions. | Shipped on the App Store in January 2025, but Apple says it has too few ratings to display an overview. | Essentially a single Feynman-technique coach; not a simulated classroom or misconception-repair game. |
| [TeachBack AI](https://www.teachback.dev/) | Learners explain uploaded notes aloud and receive gap analysis and a study plan. | Waitlist/early access positioning. | It evaluates an explanation directly rather than embodying misunderstandings in interactive learners. |

## Established precedent

[Betty's Brain](https://lab.vanderbilt.edu/live/2024/06/20/bettys-brain/) is the strongest established learning-by-teaching precedent. Vanderbilt describes students teaching a computer agent through a causal model, testing Betty with questions and quizzes, and receiving mentor feedback. It has been adopted by the OECD's Platform for Innovative Learning Assessments. It is academically established, but it remains one agent, emphasizes concept-map construction, and is mainly associated with science systems.

## Adjacent major competitors

- [Khanmigo](https://blog.khanacademy.org/how-khan-academy-is-building-a-better-ai-tutor-our-most-recent-learnings/) is a mature AI tutor with large-scale practice usage, but the AI tutors the learner rather than being taught.
- [ChatGPT Study Mode](https://help.openai.com/en/articles/11780217-using-study-mode-in-chatgpt) asks guiding questions, works with uploaded materials, and checks understanding. It is globally available, but it does not create persistent student characters that the learner must diagnose.
- [TeacherGen@I](https://teachergenai.github.io/) is structurally close: pre-service teachers speak to multiple generative-AI student personas and receive feedback. Its customer and learning goal are different—training future teachers rather than helping ordinary learners master subject matter.
- [Teacher Moments](https://teachermoments.org/) provides AI-powered teaching simulations, scenario authoring, transcripts, and coaching feedback, again aimed at educator preparation.

## Defensible whitespace

The strongest differentiation is a combination of:

1. Several learners in one classroom, each representing a named, curriculum-relevant misconception.
2. Misconceptions that persist until the human gives targeted explanatory evidence—not merely after any correction.
3. A transfer check: after appearing to understand, the AI learner must solve or explain a novel example.
4. A diagnostic for the human teacher that cites exact moments showing clarity, adaptation, questioning, and misconception repair.
5. A game objective: identify which student believes what, select the right intervention, and get the whole classroom through an exit ticket.

This changes the pitch from "Feynman technique with a chatbot" to **a misconception-diagnosis game that measures whether you can adapt an explanation to different minds**.

## Important technical risk—and innovation opportunity

The proposed persistent misconceptions are difficult to implement faithfully with prompting alone. The 2026 paper [*Simulating Students or Sycophantic Problem Solving?*](https://arxiv.org/abs/2605.12748) tested seven LLMs and found that simulated students often abandoned their assigned misconception after generic or irrelevant corrective feedback, instead of updating only when feedback addressed the actual misunderstanding.

For a hackathon MVP, use an explicit belief-state controller outside the conversational model:

- Store each persona's misconception and required evidence conditions as structured state.
- Ask GPT-5.6 to extract evidence from the human's explanation.
- Update the belief only when the required evidence threshold is met.
- Generate the character's next response from that updated state.
- Verify learning with a separate, novel exit-ticket question.

That architecture makes the central behavior testable and gives the project a stronger technical story than a collection of persona prompts.

## Recommendation

Proceed, but rename and narrow the project. "TeachBack" is already used by multiple products and closely describes a generic technique. A more differentiated working title would be **Misconception Arena**, **Classroom of Doubt**, or **ExplainQuest**.

The concise pitch should be:

> Teach a classroom of AI students who misunderstand the topic in different ways. Find each misconception, repair it, and prove the learning transfers.
