"use client";
/* eslint-disable @next/next/no-html-link-for-pages */

import { useEffect, useMemo, useRef, useState } from "react";
import { Avatar } from "./Avatar";
import { Brand } from "./Brand";
import { PushToTalk, type VoiceMode } from "./PushToTalk";
import { SessionHeader } from "./SessionHeader";
import type { ObserveClue, PublicSession, TranscriptEntry } from "@/lib/domain/types";

type ApiPayload = { session?: PublicSession; responses?: TranscriptEntry[]; clue?: ObserveClue; diagnosis?: { result?: string }; report?: unknown; message?: string; blocked?: boolean };

function readLocalDiagnoses(sessionId: string): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(`classroom-diagnoses-${sessionId}`) ?? "{}"); } catch { return {}; }
}

export function ClassroomClient({ sessionId }: { sessionId: string }) {
  const [session, setSession] = useState<PublicSession | null>(null);
  const [diagnoses, setDiagnoses] = useState<Record<string, string>>({});
  const [selectedTargets, setSelectedTargets] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [source, setSource] = useState<"voice" | "text">("text");
  const [voiceMode, setVoiceMode] = useState<VoiceMode>("push-to-talk");
  const [voiceActive, setVoiceActive] = useState(false);
  const [stopVoiceSignal, setStopVoiceSignal] = useState(0);
  const [status, setStatus] = useState("Choose who should hear your explanation.");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [savedDiagnosis, setSavedDiagnosis] = useState<Record<string, boolean>>({});
  const [clue, setClue] = useState<ObserveClue>();
  const voiceDraftBase = useRef("");

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/sessions/${sessionId}`, { signal: controller.signal }).then(async (response) => {
      const payload = await response.json() as ApiPayload;
      if (!response.ok || !payload.session) throw new Error(payload.message ?? "This classroom has closed.");
      const nextTargets = payload.session.classmates.map((classmate) => classmate.id);
      setSession(payload.session);
      setSelectedTargets(nextTargets);
      setClue(payload.session.observeClue);
      setDiagnoses(readLocalDiagnoses(sessionId));
      setSavedDiagnosis(Object.fromEntries(payload.session.classmates.map((classmate) => [classmate.id, classmate.diagnosisSaved])));
    }).catch((caught) => {
      if (caught instanceof DOMException && caught.name === "AbortError") return;
      setError(caught instanceof Error ? caught.message : "We could not load this Teaching Session.");
    });
    return () => controller.abort();
  }, [sessionId]);

  const allTargetIds = useMemo(() => session?.classmates.map((classmate) => classmate.id) ?? [], [session]);
  const allTargetsSelected = selectedTargets.length === allTargetIds.length && allTargetIds.every((id) => selectedTargets.includes(id));
  const selectedTargetNames = useMemo(() => session?.classmates.filter((classmate) => selectedTargets.includes(classmate.id)).map((classmate) => classmate.name) ?? [], [selectedTargets, session]);
  const targetHeadline = allTargetsSelected ? `All ${allTargetIds.length} classmates` : selectedTargetNames.length ? selectedTargetNames.join(" + ") : "No classmates selected";

  useEffect(() => {
    if (!clue) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = requestAnimationFrame(() => document.getElementById(`transcript-entry-${clue.entryId}`)?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" }));
    return () => cancelAnimationFrame(frame);
  }, [clue]);

  const toggleTarget = (classmateId: string) => {
    setSelectedTargets((current) => {
      const allSelected = current.length === allTargetIds.length && allTargetIds.every((id) => current.includes(id));
      if (allSelected) return [classmateId];
      return current.includes(classmateId) ? current.filter((id) => id !== classmateId) : [...current, classmateId];
    });
  };

  const updateDiagnosis = (classmateId: string, text: string) => {
    const next = { ...diagnoses, [classmateId]: text };
    setDiagnoses(next);
    try {
      localStorage.setItem(`classroom-diagnoses-${sessionId}`, JSON.stringify(next));
    } catch {
      setError("This browser could not save the draft note locally. Keep this tab open until you save the note to the session.");
    }
    setSavedDiagnosis((saved) => ({ ...saved, [classmateId]: false }));
  };

  const saveOneDiagnosis = async (classmateId: string) => {
    if (!session) return;
    const text = diagnoses[classmateId] ?? "";
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/sessions/${sessionId}/diagnoses/${classmateId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, version: session.version }) });
      const payload = await response.json() as ApiPayload;
      if (!response.ok || !payload.session) throw new Error(payload.message ?? "We could not save that private note.");
      setSession(payload.session);
      setSavedDiagnosis((saved) => ({ ...saved, [classmateId]: true }));
      setStatus(`${session.classmates.find((item) => item.id === classmateId)?.name ?? "Diagnosis"} note saved privately.`);
    } catch (caught) {
      setError(caught instanceof Error ? `${caught.message} Your text is still here; try saving again.` : "We could not save that private note. Your text is still here; try again.");
    } finally {
      setBusy(false);
    }
  };

  const submitTurn = async () => {
    if (!session || busy) return;
    if (voiceActive) {
      setStopVoiceSignal((signal) => signal + 1);
      setStatus("Recording stopped. Review your explanation, then submit it.");
      return;
    }
    if (!selectedTargets.length) { setError("Choose at least one Classmate before submitting."); return; }
    if (!draft.trim()) { setError("Add an explanation first, or use voice input to create one."); return; }
    setBusy(true);
    setError("");
    setStatus("Checking your explanation against the Classmates' reasoning…");
    try {
      const response = await fetch(`/api/sessions/${sessionId}/turns`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ target: allTargetsSelected ? "classroom" : selectedTargets[0], targets: selectedTargets, text: draft, source, idempotencyKey: crypto.randomUUID(), version: session.version }) });
      const payload = await response.json() as ApiPayload;
      if (!response.ok || !payload.session) throw new Error(payload.message ?? "We could not check that explanation.");
      setSession(payload.session);
      if (!payload.blocked) {
        setDraft("");
        setSource("text");
        voiceDraftBase.current = "";
      }
      setStatus(payload.blocked ? payload.message ?? "That request cannot be answered during teaching." : `${targetHeadline} checked · ${payload.responses?.length ? `${payload.responses.length} ${payload.responses.length === 1 ? "reply" : "replies"} added.` : "keep watching the transcript for evidence."}`);
    } catch (caught) {
      setError(caught instanceof Error ? `${caught.message} Your explanation is still here; check your connection and try again.` : "We could not check that explanation. Your draft is still here; try again.");
      setStatus("Your explanation is still here.");
    } finally {
      setBusy(false);
    }
  };

  const observe = async () => {
    if (!session || busy || !session.observeAvailable) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/sessions/${sessionId}/observe`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ version: session.version }) });
      const payload = await response.json() as ApiPayload;
      if (!response.ok || !payload.session || !payload.clue) throw new Error(payload.message ?? "There is no unresolved clue to highlight right now.");
      setSession(payload.session);
      setClue(payload.clue);
      setStatus(`Clue highlighted in ${payload.clue.speakerName}'s latest unresolved message.`);
    } catch (caught) {
      setError(caught instanceof Error ? `${caught.message} Try again, or continue teaching without a clue.` : "We could not highlight a clue. Try again, or continue teaching.");
    } finally {
      setBusy(false);
    }
  };

  const finish = async () => {
    if (!session || busy) return;
    const missing = session.classmates.filter((classmate) => !diagnoses[classmate.id]?.trim());
    if (missing.length) { setError(`Write a specific diagnosis for ${missing.map((classmate) => classmate.name).join(", ")} before starting the final check.`); return; }
    const unsaved = session.classmates.filter((classmate) => !savedDiagnosis[classmate.id]);
    setBusy(true);
    setError("");
    try {
      let current = session;
      for (const classmate of unsaved) {
        const saveResponse = await fetch(`/api/sessions/${sessionId}/diagnoses/${classmate.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: diagnoses[classmate.id], version: current.version }) });
        const savePayload = await saveResponse.json() as ApiPayload;
        if (!saveResponse.ok || !savePayload.session) throw new Error(savePayload.message ?? `We could not save the private note for ${classmate.name}.`);
        current = savePayload.session;
      }
      const response = await fetch(`/api/sessions/${sessionId}/finish`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ version: current.version }) });
      const payload = await response.json() as ApiPayload;
      if (!response.ok || !payload.report) throw new Error(payload.message ?? "We could not start the final check.");
      window.location.href = `/session/${sessionId}/report`;
    } catch (caught) {
      setError(caught instanceof Error ? `${caught.message} Your notes are still here; check your connection and try again.` : "We could not start the final check. Your notes are still here; try again.");
      setBusy(false);
    }
  };

  if (error && !session) return <main className="session-shell"><header className="topbar"><Brand /></header><div className="closed-state"><div className="eyebrow">Session unavailable</div><h1>We could not load this Teaching Session.</h1><p>{error}</p><div className="closed-actions"><button className="button button-primary" type="button" onClick={() => window.location.reload()}>Try loading again</button><a className="button button-quiet" href="/">Choose another Concept Pack</a></div></div></main>;
  if (!session) return <div className="loading-state" role="status"><h1>Setting the clues…</h1><p>Three Classmates are waiting for your first explanation.</p></div>;

  const handleVoiceActiveChange = (active: boolean) => {
    if (active) voiceDraftBase.current = draft;
    setVoiceActive(active);
  };
  const handleVoiceDraft = (text: string, nextSource: "voice") => {
    const base = voiceDraftBase.current.trim();
    setDraft(base ? `${base}\n\n${text}` : text);
    setSource(nextSource);
    setError("");
  };

  return <main className="session-shell" aria-busy={busy}><SessionHeader title={session.pack.title} subject={session.pack.subject} remainingTurns={session.remainingTurns} /><div className="classroom-layout"><aside className="rail notebook-rail"><div className="rail-card"><div className="rail-title"><span>Private diagnosis notes</span><small>only you</small></div><p className="notebook-intro">For each Classmate, name the faulty rule underneath their answer. These notes are checked later and stay hidden during teaching.</p>{session.classmates.map((classmate) => <div className="diagnosis-item" key={classmate.id}><label className="diagnosis-label" htmlFor={`diagnosis-${classmate.id}`}><span>{classmate.name}</span><span className="diagnosis-count">{(diagnoses[classmate.id] ?? "").length}/300 characters</span></label><textarea id={`diagnosis-${classmate.id}`} className={`diagnosis-input ${savedDiagnosis[classmate.id] ? "saved" : ""}`} maxLength={300} value={diagnoses[classmate.id] ?? ""} onChange={(event) => updateDiagnosis(classmate.id, event.target.value)} placeholder="Name the faulty rule behind this answer" /><button className="notebook-save" type="button" disabled={busy || !diagnoses[classmate.id]?.trim()} onClick={() => saveOneDiagnosis(classmate.id)}>{savedDiagnosis[classmate.id] ? "Note saved" : `Save ${classmate.name}'s note`}</button></div>)}</div></aside><section className="classroom-main"><div className="classroom-intro"><strong>{selectedTargetNames.length === 1 ? `Explaining to ${selectedTargetNames[0]}` : targetHeadline}</strong><p>{selectedTargetNames.length === 1 ? "This explanation will be checked against this Classmate's reasoning. Select another Classmate below if the same explanation should reach them too." : "Choose one or more Classmates, then explain the reasoning in your own words. You can change the audience before each turn."}</p></div><div className="transcript" role="log" aria-live="polite" aria-relevant="additions text" aria-label="Classroom transcript">{session.transcript.map((entry) => <TranscriptBubble entry={entry} classmateNames={Object.fromEntries(session.classmates.map((classmate) => [classmate.id, classmate.name]))} key={entry.id} highlighted={clue?.entryId === entry.id} />)}</div><div className="composer"><div className="composer-heading"><div><span className="composer-title">Your explanation</span><p className="composer-subtitle">Choose the audience, then speak or type. You can review your explanation before submitting it.</p></div><span className="turn-badge">{session.remainingTurns} turn{session.remainingTurns === 1 ? "" : "s"} left</span></div><div className="target-section"><span className="target-label">Who should hear this?</span><div className="target-picker" role="group" aria-label="Choose who hears this explanation"><button className={`target-button ${allTargetsSelected ? "selected" : ""}`} type="button" aria-pressed={allTargetsSelected} onClick={() => setSelectedTargets(allTargetIds)}>All classmates <span className="target-count">{allTargetIds.length}</span></button>{session.classmates.map((classmate) => <button key={classmate.id} className={`target-button ${selectedTargets.includes(classmate.id) ? "selected" : ""}`} type="button" aria-pressed={selectedTargets.includes(classmate.id)} onClick={() => toggleTarget(classmate.id)}>{classmate.name}</button>)}</div><p className="target-help">{selectedTargets.length ? `${targetHeadline} will hear this explanation. Up to two Classmates may reply.` : "Choose at least one Classmate before submitting."}</p></div><div className="observe-row"><div className="observe-copy"><strong>Need a clue?</strong><p>Highlight the newest message that still needs a better explanation. This uses one turn but does not reveal the faulty rule.</p></div><button className="button button-quiet observe-button" type="button" disabled={busy || !session.observeAvailable} onClick={observe}>{session.observeUsed ? "Clue highlighted" : session.observeAvailable ? "Highlight a clue · uses 1 turn" : "No unresolved clue right now"}</button></div><div className="voice-mode-panel"><div className="voice-mode-copy"><span className="target-label">Voice input</span><p>{voiceMode === "push-to-talk" ? "Hold while you explain; release when you are done." : "Speak normally; the microphone stops after about three seconds of silence."}</p></div><div className="voice-mode-picker" role="group" aria-label="Voice input mode"><button className={`voice-mode-button ${voiceMode === "push-to-talk" ? "selected" : ""}`} type="button" aria-pressed={voiceMode === "push-to-talk"} disabled={busy || voiceActive} onClick={() => setVoiceMode("push-to-talk")}>Hold to talk</button><button className={`voice-mode-button ${voiceMode === "auto-detect" ? "selected" : ""}`} type="button" aria-pressed={voiceMode === "auto-detect"} disabled={busy || voiceActive} onClick={() => setVoiceMode("auto-detect")}>Stop after silence</button></div></div><textarea className="draft-editor" value={draft} onChange={(event) => { setDraft(event.target.value); setSource("text"); if (!voiceActive) voiceDraftBase.current = event.target.value; }} maxLength={2000} placeholder="Explain the reasoning in your own words" aria-label="Your explanation" aria-describedby="explanation-limit" /><div className="composer-actions"><PushToTalk mode={voiceMode} resetSignal={stopVoiceSignal} disabled={busy || session.remainingTurns === 0} onActiveChange={handleVoiceActiveChange} onDraft={handleVoiceDraft} /><span className="char-count" id="explanation-limit">{draft.length}/2,000 characters</span><button className="button button-primary" type="button" disabled={busy || session.remainingTurns === 0 || (!draft.trim() && !voiceActive) || !selectedTargets.length} onClick={submitTurn}>{busy ? "Checking explanation…" : voiceActive ? "Stop voice to review" : "Submit explanation"} <span aria-hidden="true">↗</span></button></div>{error && <div className="error-banner" role="alert">{error}</div>}<div className="response-status" role="status">{status}</div></div></section><aside className="rail classmate-rail"><div className="rail-card"><div className="rail-title"><span>Classmates</span><small>their faulty rules stay hidden</small></div><div className="classmate-stack">{session.classmates.map((classmate) => { const included = selectedTargets.includes(classmate.id); return <article className={`classmate-card ${classmate.recentSpeaking ? "speaking" : ""} ${included ? "selected" : ""}`} key={classmate.id}><div className="classmate-top"><Avatar avatarKey={classmate.avatarKey} name={classmate.name} /><div><p className="classmate-name">{classmate.name}</p><p className="classmate-style">{classmate.participationStyle}</p></div></div><p className="classmate-cue">{classmate.visibleCue}</p><p className="classmate-description">{classmate.visibleDescription}</p><button className="target-card-button" type="button" aria-pressed={included} onClick={() => toggleTarget(classmate.id)}>{allTargetsSelected ? `Explain only to ${classmate.name}` : included ? `Stop including ${classmate.name}` : `Include ${classmate.name}`}</button></article>; })}</div></div><div className="rail-card"><div className="rail-title"><span>Ready for the final check?</span></div><p className="notebook-intro">After you save one specific diagnosis for every Classmate, they will each answer a new problem.</p><button className="button button-primary" type="button" disabled={busy} onClick={finish} style={{ width: "100%", marginTop: 10 }}>{busy ? "Preparing final check…" : "Start final check"}</button></div></aside></div></main>;
}

function TranscriptBubble({ entry, highlighted, classmateNames }: { entry: TranscriptEntry; highlighted: boolean; classmateNames: Record<string, string> }) {
  const targetIds = entry.targets?.length ? entry.targets : entry.target && entry.target !== "classroom" ? [entry.target] : [];
  const targetLabel = entry.target === "classroom" ? "All classmates" : targetIds.map((id) => classmateNames[id] ?? id).join(" + ");
  const metaLabel = entry.speaker === "learner" ? "your explanation" : entry.kind === "claim" ? "starting idea" : entry.kind === "observe" ? "hint" : entry.speaker === "system" ? "classroom note" : "reply";
  return <div id={`transcript-entry-${entry.id}`} className={`transcript-entry ${entry.speaker} ${entry.kind === "observe" ? "system" : ""} ${highlighted ? "highlighted" : ""}`}><div className="entry-meta"><span className="speaker-dot" aria-hidden="true" />{entry.speakerName} · {metaLabel}</div><div className="entry-bubble">{entry.text}</div>{entry.speaker === "learner" && targetLabel && <span className="entry-target">Audience: {targetLabel}</span>}{highlighted && <span className="entry-target entry-highlight-note">Clue spotlight · compare this message with your next explanation</span>}</div>;
}
