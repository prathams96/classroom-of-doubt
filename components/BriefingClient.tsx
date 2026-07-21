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
    const controller = new AbortController();
    fetch(`/api/sessions/${sessionId}`, { signal: controller.signal }).then(async (response) => {
      const payload = await response.json() as { session?: PublicSession; message?: string };
      if (!response.ok || !payload.session) throw new Error(payload.message ?? "This classroom has closed.");
      setSession(payload.session);
    }).catch((caught) => {
      if (caught instanceof DOMException && caught.name === "AbortError") return;
      setError(caught instanceof Error ? caught.message : "We could not load this briefing.");
    });
    return () => controller.abort();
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
    setError("");
    try {
      const response = await fetch(`/api/sessions/${sessionId}/begin`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ version: session.version }) });
      const payload = await response.json() as { session?: PublicSession; message?: string };
      if (!response.ok || !payload.session) throw new Error(payload.message ?? "We could not begin this Teaching Session.");
      window.location.href = `/session/${sessionId}`;
    } catch (caught) {
      setError(caught instanceof Error ? `${caught.message} Try again; your briefing is still here.` : "We could not begin this Teaching Session. Check your connection and try again.");
      setStarting(false);
    }
  };

  if (error && !session) {
    return <main className="session-shell">
      <header className="topbar"><Brand /></header>
      <div className="closed-state">
        <div className="eyebrow">Briefing unavailable</div>
        <h1>We could not load this briefing.</h1>
        <p>{error}</p>
        <div className="closed-actions">
          <button className="button button-primary" type="button" onClick={() => window.location.reload()}>Try loading again</button>
          <a className="button button-quiet" href="/">Choose another Concept Pack</a>
        </div>
      </div>
    </main>;
  }

  if (!session) return <div className="loading-state" role="status"><h1>Pinning the classroom…</h1><p>Three Classmates are taking their seats.</p></div>;

  return <main className="session-shell">
    <header className="topbar"><Brand /><a className="button button-quiet" href="/">Leave briefing</a></header>
    <div className="briefing-wrap">
      <a className="back-link" href="/">← Concept Packs</a>
      <section className="briefing-hero">
        <div className="eyebrow">Session briefing · {session.pack.subject}</div>
        <h1>{session.pack.title}</h1>
        <p>{session.pack.summary} You have eight turns to find each Classmate&apos;s faulty rule, adapt your explanation, and see whether the repaired reasoning works on a new problem.</p>
      </section>
      <div className="briefing-grid">
        <section className="briefing-card">
          <h2>Three minds, three hidden ideas</h2>
          <div className="briefing-classmates">
            {session.classmates.map((classmate) => <article className="briefing-classmate" key={classmate.id}>
              <div className="classmate-top">
                <Avatar avatarKey={classmate.avatarKey} name={classmate.name} />
                <div><p className="classmate-name">{classmate.name}</p><p className="classmate-style">{classmate.participationStyle}</p></div>
              </div>
              <p className="classmate-description">{classmate.visibleDescription}</p>
              <p className="classmate-claim">“{classmate.initialClaim}”</p>
            </article>)}
          </div>
        </section>
        <aside className="briefing-card">
          <h2>How this works</h2>
          <ul className="rule-list">
            <li>Choose one or more Classmates for each explanation.</li>
            <li>Hold to talk, let the microphone stop after silence, or type.</li>
            <li>Watch each response for the rule a Classmate is still using.</li>
            <li>Write one specific private diagnosis for each Classmate.</li>
            <li>Finish with a new-problem check.</li>
          </ul>
          <div className="mic-card">
            <p>Voice is optional. You can edit every voice transcript before submitting it.</p>
            <div className="mic-state"><span className={`mic-state-dot ${micState === "denied" ? "denied" : ""}`} aria-hidden="true" />{micState === "untested" ? "Microphone not tested" : micState === "ready" ? "Microphone ready · test audio discarded" : "Microphone unavailable · typing still works"}</div>
            <button className="button button-quiet" type="button" onClick={testMicrophone} style={{ marginTop: 11 }}>{micState === "untested" ? "Test microphone" : "Test microphone again"}</button>
          </div>
          {error && <div className="error-banner" role="alert">{error}</div>}
          <div className="briefing-actions">
            <button className="button button-primary" type="button" onClick={begin} disabled={starting} aria-busy={starting}>{starting ? "Starting session…" : "Begin teaching"} <span aria-hidden="true">↗</span></button>
          </div>
        </aside>
      </div>
      <p className="privacy-line">Audio is sent to OpenAI only when you use live voice, and Classroom of Doubt does not retain it. <a href="https://developers.openai.com/api/docs/guides/realtime-transcription" target="_blank" rel="noreferrer">Read how transcription works ↗</a></p>
    </div>
  </main>;
}
