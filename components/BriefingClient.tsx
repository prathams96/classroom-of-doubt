"use client";
/* eslint-disable @next/next/no-html-link-for-pages */

import { useEffect, useState } from "react";
import { Avatar } from "./Avatar";
import { Brand } from "./Brand";
import type { PublicSession } from "@/lib/domain/types";

export function BriefingClient({ sessionId }: { sessionId: string }) {
  const [session, setSession] = useState<PublicSession | null>(null);
  const [error, setError] = useState("");
  const [micState, setMicState] = useState<"untested" | "ready" | "denied">("untested");
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    fetch(`/api/sessions/${sessionId}`).then(async (response) => {
      const payload = await response.json() as { session?: PublicSession; message?: string };
      if (!response.ok || !payload.session) throw new Error(payload.message ?? "This classroom has closed.");
      setSession(payload.session);
    }).catch((caught) => setError(caught instanceof Error ? caught.message : "This classroom has closed."));
  }, [sessionId]);

  const testMicrophone = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      setMicState("ready");
    } catch {
      setMicState("denied");
    }
  };

  const begin = async () => {
    if (!session) return;
    setStarting(true);
    const response = await fetch(`/api/sessions/${sessionId}/begin`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ version: session.version }) });
    const payload = await response.json() as { session?: PublicSession; message?: string };
    if (!response.ok || !payload.session) { setError(payload.message ?? "We could not begin teaching."); setStarting(false); return; }
    window.location.href = `/session/${sessionId}`;
  };

  if (error) return <main className="session-shell"><header className="topbar"><Brand /></header><div className="closed-state"><div className="eyebrow">Classroom closed</div><h1>That clue has gone cold.</h1><p>{error}</p><a className="button button-primary" href="/">Choose another Concept Pack</a></div></main>;
  if (!session) return <div className="loading-state" role="status"><h1>Pinning the classroom…</h1><p>Three Classmates are taking their seats.</p></div>;

  return <main className="session-shell"><header className="topbar"><Brand /><a className="button button-quiet" href="/">Leave briefing</a></header><div className="briefing-wrap"><a className="back-link" href="/">← Concept Packs</a><section className="briefing-hero"><div className="eyebrow">Session briefing · {session.pack.subject}</div><h1>{session.pack.title}</h1><p>{session.pack.summary} You have eight Teaching Turns to notice what each Classmate is holding onto, then test whether the reasoning transfers.</p></section><div className="briefing-grid"><section className="briefing-card"><h2>Three minds, three hidden Misconceptions</h2><div className="briefing-classmates">{session.classmates.map((classmate) => <article className="briefing-classmate" key={classmate.id}><div className="classmate-top"><Avatar avatarKey={classmate.avatarKey} name={classmate.name} /><div><p className="classmate-name">{classmate.name}</p><p className="classmate-style">{classmate.participationStyle}</p></div></div><p className="classmate-description">{classmate.visibleDescription}</p><p className="classmate-claim">“{classmate.initialClaim}”</p></article>)}</div></section><aside className="briefing-card"><h2>Before the bell</h2><ul className="rule-list"><li>Teach by voice or typed Draft Explanation.</li><li>Every submitted explanation spends one turn.</li><li>Observe once to highlight a clue already on the page.</li><li>Finish with a specific diagnosis for each Classmate.</li><li>Unseen Exit Tickets decide whether the idea transferred.</li></ul><div className="mic-card"><p>Voice is primary, but typed fallback is always available. A microphone test is optional and only happens after you ask for it.</p><div className="mic-state"><span className={`mic-state-dot ${micState === "denied" ? "denied" : ""}`} aria-hidden="true" />{micState === "untested" ? "Microphone not tested" : micState === "ready" ? "Microphone ready · sample discarded" : "Microphone unavailable · type instead"}</div><button className="button button-quiet" type="button" onClick={testMicrophone} style={{ marginTop: 11, minHeight: 38, padding: "6px 10px", fontSize: 12 }}>{micState === "untested" ? "Test microphone" : "Test again"}</button></div><div className="briefing-actions"><button className="button button-primary" type="button" onClick={begin} disabled={starting}>{starting ? "Starting…" : "Begin teaching"} <span aria-hidden="true">↗</span></button></div></aside></div><p className="privacy-line">Audio is sent to OpenAI for transcription when live voice is enabled and is not retained by Classroom of Doubt. <a href="https://developers.openai.com/api/docs/guides/realtime-transcription" target="_blank" rel="noreferrer">Privacy summary ↗</a></p></div></main>;
}
