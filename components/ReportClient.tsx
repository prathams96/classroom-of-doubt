"use client";
/* eslint-disable @next/next/no-html-link-for-pages */

import { useEffect, useState } from "react";
import { Avatar } from "./Avatar";
import { Brand } from "./Brand";
import type { ClassmateProfile, MasteryReport } from "@/lib/domain/types";

export function ReportClient({ sessionId }: { sessionId: string }) {
  const [report, setReport] = useState<MasteryReport | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/sessions/${sessionId}/report`, { signal: controller.signal }).then(async (response) => {
      const payload = await response.json() as { report?: MasteryReport; message?: string };
      if (!response.ok || !payload.report) throw new Error(payload.message ?? "The Mastery Report is not ready yet.");
      setReport(payload.report);
    }).catch((caught) => {
      if (caught instanceof DOMException && caught.name === "AbortError") return;
      setError(caught instanceof Error ? caught.message : "The learning report is not ready yet.");
    });
    return () => controller.abort();
  }, [sessionId]);

  if (error) return <main className="session-shell"><header className="topbar"><Brand /></header><div className="closed-state"><div className="eyebrow">Report unavailable</div><h1>We could not load your learning report.</h1><p>{error}</p><div className="closed-actions"><button className="button button-primary" type="button" onClick={() => window.location.reload()}>Try loading again</button><a className="button button-quiet" href={`/session/${sessionId}`}>Back to classroom</a></div></div></main>;
  if (!report) return <div className="loading-state" role="status"><h1>Checking the new problems…</h1><p>Each Classmate is applying the idea in a fresh situation. This may take a moment.</p></div>;

  const dismissed = report.status === "class_dismissed";
  return <main className="session-shell"><header className="topbar"><Brand /><a className="button button-quiet" href="/">Start a new session</a></header><div className="report-wrap"><a className="back-link" href={`/session/${sessionId}`}>← Classroom transcript</a><section className="report-hero"><div><div className="eyebrow">Learning report · evidence, not a grade</div><h1>{dismissed ? "Class dismissed." : "The bell has not rung yet."}</h1><p>{dismissed ? "All three Classmates used the repaired reasoning in a new situation." : "Some reasoning held up; some still needs another precise explanation."}</p></div><span className={`outcome-stamp ${dismissed ? "" : "partial"}`}><span aria-hidden="true">{dismissed ? "✓" : "↗"}</span>{dismissed ? "Reasoning transferred" : "More teaching needed"}</span></section>{report.narrative && <section className="live-report-summary" aria-label="Personalized feedback"><div className="live-report-copy"><div className="report-kicker">Personalized feedback</div><h2>{report.narrative.headline}</h2><p>{report.narrative.summary}</p></div><div className="live-report-next-step"><span>What to try next</span><p>{report.narrative.nextStep}</p></div></section>}<section className="report-section"><h2>What each Classmate showed</h2><div className="report-classmates">{report.classmates.map((classmate) => <article className="report-card" key={classmate.classmateId}><div className="report-card-head"><div className="classmate-top"><Avatar avatarKey={avatarKeyFor(classmate.classmateId)} name={classmate.name} /><div><h3>{classmate.name}</h3><p>Faulty rule: {classmate.misconception}</p></div></div><span className={`state-pill ${classmate.finalBeliefState}`}>{beliefStateLabel(classmate.finalBeliefState)}</span></div><div className="report-columns"><div className="report-block"><h4>Your diagnosis</h4><p><strong>{diagnosisResultLabel(classmate.diagnosis.result)}</strong> · {classmate.diagnosis.text}</p><p style={{ marginTop: 7, color: "var(--ink-muted)", fontSize: 12 }}>{classmate.diagnosis.rationale}</p></div><div className="report-block"><h4>New-problem check</h4><div className="exit-box"><span className={`exit-result ${classmate.exit.result === "fail" ? "fail" : ""}`}>{classmate.exit.result === "pass" ? "Reasoning held up" : "Reasoning needs another look"}</span><p><strong>Question:</strong> {classmate.exit.prompt}</p><p><strong>Their answer:</strong> {classmate.exit.answer}</p><p style={{ color: "var(--ink-muted)" }}><strong>Why:</strong> {classmate.exit.reasoning}</p></div></div></div><div className="report-block" style={{ marginTop: 19 }}><h4>Evidence from your teaching</h4>{classmate.transitions.length ? <ul className="evidence-list">{classmate.transitions.map((transition) => <li key={transition.id}><strong>{beliefStateLabel(transition.nextState)} · reasoning checkpoint {transition.evidence.gateId} · turn {transition.turnId.replace("turn-", "")}</strong>“{transition.evidence.excerpt}” — {transition.evidence.rationale}</li>)}</ul> : <p>No explanation addressed the reasoning needed for a clear repair. A general correction was not enough.</p>}</div></article>)}</div></section><section className="report-section"><h2>How you adapted</h2>{report.adaptation.length ? report.adaptation.map((item) => <div className="adaptation-card" key={item.title}><h3>{item.title}</h3><p>{item.detail} Evidence: {item.turnIds.map((id) => `turn ${id.replace("turn-", "")}`).join(" and ")}.</p></div>) : <div className="adaptation-card"><h3>Try changing the audience next time.</h3><p>The report did not find enough targeted turns to show a clear adaptation. Choose one Classmate and address the specific faulty rule behind their answer.</p></div>}</section>{report.regressions.length > 0 && <section className="report-section"><h2>Claims to revisit</h2><div className="report-classmates">{report.regressions.map((regression) => <div className="report-card" key={regression.turnId}><p><strong>Turn {regression.turnId.replace("turn-", "")}:</strong> {regression.detail}</p></div>)}</div></section>}<section className="report-section"><h2>What to review next</h2><div className="next-review">{report.classmates.flatMap((classmate) => classmate.nextReview).slice(0, 3).map((recommendation) => <div className="next-review-item" key={recommendation}>{recommendation}</div>)}</div></section><p className="report-footnote">This session provides formative evidence, not a grade or a certified measure of mastery. The report uses saved excerpts from your teaching and each Classmate&apos;s answers to new problems.</p></div></main>;
}

function beliefStateLabel(state: string): string {
  return ({ entrenched: "Faulty rule unchanged", questioning: "Reconsidering the rule", repaired: "Reasoning repaired", ready_to_transfer: "Ready for a new problem", regressed: "Faulty rule returned" } as Record<string, string>)[state] ?? "Reasoning reviewed";
}

function diagnosisResultLabel(result?: string): string {
  return ({ accurate: "Specific diagnosis", partially_accurate: "Partly specific", missed: "Different faulty rule", too_vague: "Needs more detail" } as Record<string, string>)[result ?? ""] ?? "Diagnosis unavailable";
}

function avatarKeyFor(classmateId: string): ClassmateProfile["avatarKey"] {
  return ["maya", "niko", "aisha"].includes(classmateId) ? "sun" : ["jonah", "rhea", "tomas"].includes(classmateId) ? "orbit" : "leaf";
}
