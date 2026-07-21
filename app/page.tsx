"use client";

import { useState } from "react";
import { Avatar } from "@/components/Avatar";
import { Brand } from "@/components/Brand";
import { OpenAIKeyPanel } from "@/components/OpenAIKeyPanel";
import { publicPackMeta } from "@/lib/domain/public-packs";

export default function LandingPage() {
  const [selectedPack, setSelectedPack] = useState(publicPackMeta[0].id);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  const startSession = async () => {
    setStarting(true);
    setError("");
    try {
      const response = await fetch("/api/sessions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ packId: selectedPack }) });
      const payload = await response.json() as { session?: { id: string }; message?: string };
      if (!response.ok || !payload.session) throw new Error(payload.message ?? "We could not open the classroom.");
      window.location.href = `/session/${payload.session.id}/briefing`;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We could not open the classroom.");
      setStarting(false);
    }
  };

  return <main className="site-shell"><header className="topbar"><Brand /><a className="button button-quiet" href="#how-it-works">How it works</a></header><div className="landing-main"><OpenAIKeyPanel /><section className="hero-grid"><div className="hero"><div className="eyebrow">Education · review through teaching</div><h1>The fastest way to find what you <em>don&apos;t</em> understand?</h1><p className="hero-lede">Teach a classroom of AI Classmates who misunderstand the same topic in different ways. Diagnose each misconception, repair it, and see whether the learning holds up in a new situation.</p><div className="hero-actions"><button className="button button-primary" type="button" onClick={startSession} disabled={starting}>{starting ? "Opening the classroom…" : "Enter the classroom"} <span aria-hidden="true">↗</span></button><a className="button" href="#packs">Choose a Concept Pack</a></div><p className="hero-note"><span className="hero-note-dot" aria-hidden="true" />A formative review lab for Learners 13+ · no account required</p>{error && <div className="error-banner" role="alert">{error}</div>}</div><div className="classroom-sketch" aria-label="Illustration of a classroom investigation"><div className="sketch-board"><p>Three minds.<br />One topic.<br /><span>Find the clue.</span></p></div><div className="sketch-classmates"><div className="sketch-person"><Avatar avatarKey="sun" name="Maya" /><span>Maya</span></div><div className="sketch-person"><Avatar avatarKey="orbit" name="Jonah" /><span>Jonah</span></div><div className="sketch-person"><Avatar avatarKey="leaf" name="Leila" /><span>Leila</span></div></div></div></section><section id="how-it-works" className="how-strip" aria-label="How it works"><div className="step-card"><span className="step-number">01</span><h3>Diagnose</h3><p>Listen for the reasoning underneath a Classmate&apos;s claim.</p></div><div className="step-card"><span className="step-number">02</span><h3>Teach</h3><p>Adapt your explanation, by voice or text, within eight turns.</p></div><div className="step-card"><span className="step-number">03</span><h3>Apply</h3><p>See whether the repaired idea survives a new problem.</p></div></section><section id="packs" className="pack-section"><div className="section-heading"><div><div className="eyebrow">Pick your investigation</div><h2>Which idea is hiding a crack?</h2></div><p>Each Concept Pack is curated, versioned, and built for a short, evidence-backed review—not first-pass instruction.</p></div><div className="pack-grid">{publicPackMeta.map((pack) => <button key={pack.id} type="button" className={`pack-card ${selectedPack === pack.id ? "selected" : ""}`} onClick={() => setSelectedPack(pack.id)} aria-pressed={selectedPack === pack.id} aria-label={`${pack.title}${selectedPack === pack.id ? " selected" : ""}`}><span className="pack-meta"><span>{pack.subject}</span><span className="pack-badge">{pack.difficulty}</span></span><h3>{pack.title}</h3><p>{pack.hook}</p><div className="pack-footer"><span>{selectedPack === pack.id ? "Selected · start below" : "Select pack"}</span><span>{pack.estimatedMinutes} min</span></div></button>)}</div><div className="hero-actions"><button className="button button-primary" type="button" onClick={startSession} disabled={starting}>{starting ? "Opening…" : `Start ${publicPackMeta.find((pack) => pack.id === selectedPack)?.title ?? "this class"}`}</button></div></section><p className="privacy-line" id="privacy">Audio is sent to OpenAI for transcription when live voice is enabled and is not stored by this app. <a href="https://developers.openai.com/api/docs/guides/realtime-transcription" target="_blank" rel="noreferrer">See the transcription path ↗</a></p></div></main>;
}
