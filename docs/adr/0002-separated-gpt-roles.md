# Separated GPT-5.6 roles

Classroom orchestration, Classmate dialogue, evidence evaluation, Exit Ticket performance, and Mastery Report generation use separate structured GPT-5.6 calls that share application-owned session state without sharing authority. This increases latency and inference cost compared with a single conversational agent, but prevents dialogue generation from silently grading itself or mutating hidden state and makes each responsibility independently testable.
