"use client";
/* eslint-disable @next/next/no-html-link-for-pages */

import { useEffect, useMemo, useState } from "react";
import { Avatar } from "./Avatar";
import { Brand } from "./Brand";
import { PushToTalk } from "./PushToTalk";
import { SessionHeader } from "./SessionHeader";
import type { PublicSession, TranscriptEntry } from "@/lib/domain/types";

type ApiPayload = { session?: PublicSession; responses?: TranscriptEntry[]; clue?: { entryId: string; speakerName: string; text: string; note: string }; diagnosis?: { result?: string }; report?: unknown; message?: string; blocked?: boolean };

function readLocalDiagnoses(sessionId: string): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(`classroom-diagnoses-${sessionId}`) ?? "{}"); } catch { return {}; }
}

export function ClassroomClient({ sessionId }: { sessionId: string }) {
  const [session, setSession] = useState<PublicSession | null>(null);
  const [diagnoses, setDiagnoses] = useState<Record<string, string>>({});
  const [selectedTarget, setSelectedTarget] = useState("classroom");
  const [draft, setDraft] = useState("");
  const [source, setSource] = useState<"voice" | "text">("text");
  const [status, setStatus] = useState("The classroom is listening.");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [savedDiagnosis, setSavedDiagnosis] = useState<Record<string, boolean>>({});
  const [clue, setClue] = useState<ApiPayload["clue"]>();

  useEffect(() => {
    fetch(`/api/sessions/${sessionId}`).then(async (response) => {
      const payload = await response.json() as ApiPayload;
      if (!response.ok || !payload.session) throw new Error(payload.message ?? "This classroom has closed.");
      setSession(payload.session);
      setDiagnoses(readLocalDiagnoses(sessionId));
      setSavedDiagnosis(Object.fromEntries(payload.session.classmates.map((classmate) => [classmate.id, classmate.diagnosisSaved])));
    }).catch((caught) => setError(caught instanceof Error ? caught.message : "This classroom has closed."));
  }, [sessionId]);

  const classmateName = useMemo(() => session?.classmates.find((classmate) => classmate.id === selectedTarget)?.name, [selectedTarget, session]);

  const updateDiagnosis = (classmateId: string, text: string) => {
    const next = { ...diagnoses, [classmateId]: text };
    setDiagnoses(next);
    localStorage.setItem(`classroom-diagnoses-${sessionId}`, JSON.stringify(next));
    setSavedDiagnosis((saved) => ({ ...saved, [classmateId]: false }));
  };

  const saveOneDiagnosis = async (classmateId: string) => {
    if (!session) return;
    const text = diagnoses[classmateId] ?? "";
    setBusy(true);
    setError("");
    const response = await fetch(`/api/sessions/${sessionId}/diagnoses/${classmateId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, version: session.version }) });
    const payload = await response.json() as ApiPayload;
    if (!response.ok || !payload.session) { setError(payload.message ?? "We could not save that diagnosis."); setBusy(false); return; }
    setSession(payload.session);
    setSavedDiagnosis((saved) => ({ ...saved, [classmateId]: true }));
    setStatus(`${session.classmates.find((item) => item.id === classmateId)?.name ?? "Diagnosis"} notebook entry saved privately.`);
    setBusy(false);
  };

  const submitTurn = async () => {
    if (!session || busy) return;
    if (!draft.trim()) { setError("Add an explanation before sending, or use Push-to-Talk to create a Draft Explanation."); return; }
    setBusy(true);
    setError("");
    setStatus("Evidence evaluator and Classmate actors are working…");
    const response = await fetch(`/api/sessions/${sessionId}/turns`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ target: selectedTarget, text: draft, source, idempotencyKey: crypto.randomUUID(), version: session.version }) });
    const payload = await response.json() as ApiPayload;
    if (!response.ok || !payload.session) { setError(payload.message ?? "We could not process that Teaching Turn."); setStatus("Draft preserved · try again when ready"); setBusy(false); return; }
    setSession(payload.session);
    setDraft("");
    setSource("text");
    setStatus(payload.blocked ? payload.message ?? "That request cannot be answered during teaching." : payload.responses?.length ? `${payload.responses.length} Classmate response${payload.responses.length === 1 ? "" : "s"} added.` : "Teaching Turn complete.");
    setBusy(false);
  };

  const observe = async () => {
    if (!session || busy || session.observeUsed) return;
    setBusy(true);
    setError("");
    const response = await fetch(`/api/sessions/${sessionId}/observe`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ version: session.version }) });
    const payload = await response.json() as ApiPayload;
    if (!response.ok || !payload.session || !payload.clue) { setError(payload.message ?? "Observe is unavailable."); setBusy(false); return; }
    setSession(payload.session);
    setClue(payload.clue);
    setStatus("Clue highlighted · no hidden answer revealed.");
    setBusy(false);
  };

  const finish = async () => {
    if (!session || busy) return;
    const missing = session.classmates.filter((classmate) => !diagnoses[classmate.id]?.trim());
    if (missing.length) { setError(`Write a specific diagnosis for ${missing.map((classmate) => classmate.name).join(", ")} before the Exit Tickets begin.`); return; }
    const unsaved = session.classmates.filter((classmate) => !savedDiagnosis[classmate.id]);
    setBusy(true);
    setError("");
    let current = session;
    for (const classmate of unsaved) {
      const saveResponse = await fetch(`/api/sessions/${sessionId}/diagnoses/${classmate.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: diagnoses[classmate.id], version: current.version }) });
      const savePayload = await saveResponse.json() as ApiPayload;
      if (!saveResponse.ok || !savePayload.session) { setError(savePayload.message ?? "Save each diagnosis before finishing."); setBusy(false); return; }
      current = savePayload.session;
    }
    const response = await fetch(`/api/sessions/${sessionId}/finish`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ version: current.version }) });
    const payload = await response.json() as ApiPayload;
    if (!response.ok || !payload.report) { setError(payload.message ?? "The Exit Tickets could not start."); setBusy(false); return; }
    window.location.href = `/session/${sessionId}/report`;
  };

  if (error && !session) return <main className="session-shell"><header className="topbar"><Brand /></header><div className="closed-state"><div className="eyebrow">Classroom closed</div><h1>That clue has gone cold.</h1><p>{error}</p><a className="button button-primary" href="/">Choose another Concept Pack</a></div></main>;
  if (!session) return <div className="loading-state" role="status"><h1>Setting the clues…</h1><p>Three Classmates are waiting for your first explanation.</p></div>;

  return <main className="session-shell"><SessionHeader title={session.pack.title} subject={session.pack.subject} remainingTurns={session.remainingTurns} /><div className="classroom-layout"><aside className="rail notebook-rail"><div className="rail-card"><div className="rail-title"><span>Diagnosis Notebook</span><small>private</small></div><p className="notebook-intro">Write the faulty rule you think each Classmate is using. This stays private until Exit Tickets begin.</p>{session.classmates.map((classmate) => <div className="diagnosis-item" key={classmate.id}><label className="diagnosis-label" htmlFor={`diagnosis-${classmate.id}`}><span>{classmate.name}</span><span className="diagnosis-count">{(diagnoses[classmate.id] ?? "").length}/300</span></label><textarea id={`diagnosis-${classmate.id}`} className={`diagnosis-input ${savedDiagnosis[classmate.id] ? "saved" : ""}`} maxLength={300} value={diagnoses[classmate.id] ?? ""} onChange={(event) => updateDiagnosis(classmate.id, event.target.value)} placeholder="What faulty rule is underneath?" /><button className="notebook-save" type="button" disabled={busy || !diagnoses[classmate.id]?.trim()} onClick={() => saveOneDiagnosis(classmate.id)}>{savedDiagnosis[classmate.id] ? "Saved privately" : "Save diagnosis"}</button></div>)}</div></aside><section className="classroom-main"><div className="classroom-intro"><strong>{classmateName ? `Teaching ${classmateName}` : "The classroom is listening"}</strong><p>{classmateName ? `Aim your next explanation at ${classmateName}'s reasoning. The Classmate may change their mind only when the evidence reaches the right gate.` : "Teach the whole classroom, or select one Classmate when you are ready to adapt."}</p></div><div className="transcript" role="log" aria-live="polite" aria-label="Classroom transcript">{session.transcript.map((entry) => <TranscriptBubble entry={entry} key={entry.id} highlighted={clue?.entryId === entry.id} />)}</div><div className="composer"><div className="composer-toolbar"><div className="target-picker" aria-label="Teaching target"><button className={`target-button ${selectedTarget === "classroom" ? "selected" : ""}`} type="button" onClick={() => setSelectedTarget("classroom")}>Whole classroom</button>{session.classmates.map((classmate) => <button key={classmate.id} className={`target-button ${selectedTarget === classmate.id ? "selected" : ""}`} type="button" onClick={() => setSelectedTarget(classmate.id)}>{classmate.name}</button>)}</div><button className="button button-quiet" type="button" disabled={busy || session.observeUsed || session.remainingTurns === 0} onClick={observe} style={{ minHeight: 34, padding: "5px 10px", fontSize: 11 }}>{session.observeUsed ? "Observe used" : "Observe a clue · 1 turn"}</button></div><textarea className="draft-editor" value={draft} onChange={(event) => { setDraft(event.target.value); setSource("text"); }} maxLength={2000} placeholder="Your Draft Explanation appears here. Explain the reasoning, not just the answer." aria-label="Draft Explanation" /><div className="composer-actions"><PushToTalk disabled={busy || session.remainingTurns === 0} onDraft={(text, nextSource) => { setDraft(text); setSource(nextSource); setError(""); }} /><span className="char-count">{draft.length}/2,000 characters</span><button className="button button-primary" type="button" disabled={busy || session.remainingTurns === 0 || !draft.trim()} onClick={submitTurn}>{busy ? "Processing…" : "Send Teaching Turn"} <span aria-hidden="true">↗</span></button></div>{error && <div className="error-banner" role="alert">{error}</div>}<div className="response-status" role="status">{status}</div></div></section><aside className="rail classmate-rail"><div className="rail-card"><div className="rail-title"><span>Classmates</span><small>hidden reasoning</small></div><div className="classmate-stack">{session.classmates.map((classmate) => <article className={`classmate-card ${classmate.recentSpeaking ? "speaking" : ""}`} key={classmate.id}><div className="classmate-top"><Avatar avatarKey={classmate.avatarKey} name={classmate.name} /><div><p className="classmate-name">{classmate.name}</p><p className="classmate-style">{classmate.participationStyle}</p></div></div><p className="classmate-cue">{classmate.visibleCue}</p><p className="classmate-description">{classmate.visibleDescription}</p><button className="target-card-button" type="button" onClick={() => setSelectedTarget(classmate.id)}>{selectedTarget === classmate.id ? "Target selected" : `Teach ${classmate.name}`}</button></article>)}</div></div><div className="rail-card"><div className="rail-title"><span>Ready to close?</span></div><p className="notebook-intro">When each private note names a specific faulty rule, the Exit Tickets will test transfer.</p><button className="button button-primary" type="button" disabled={busy} onClick={finish} style={{ width: "100%", marginTop: 10 }}>{busy ? "Preparing…" : "Start Exit Tickets"}</button></div></aside></div></main>;
}

function TranscriptBubble({ entry, highlighted }: { entry: TranscriptEntry; highlighted: boolean }) {
  return <div className={`transcript-entry ${entry.speaker} ${entry.kind === "observe" ? "system" : ""}`}><div className="entry-meta"><span className="speaker-dot" aria-hidden="true" />{entry.speakerName}{entry.speaker === "learner" ? " · Teaching Turn" : entry.kind === "claim" ? " · initial claim" : entry.kind === "observe" ? " · clue" : " · Classmate"}</div><div className="entry-bubble" style={highlighted ? { borderColor: "#8c78de", background: "#f4f0ff" } : undefined}>{entry.text}</div>{entry.target && entry.target !== "classroom" && <span className="entry-target">Targeted to {entry.target}</span>}{highlighted && <span className="entry-target">Observed clue · the answer is still yours to diagnose</span>}</div>;
}
