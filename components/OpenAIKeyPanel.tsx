"use client";

import { useEffect, useState } from "react";

type LiveState = "checking" | "connected" | "demo";

export function OpenAIKeyPanel() {
  const [apiKey, setApiKey] = useState("");
  const [state, setState] = useState<LiveState>("checking");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/openai-session").then(async (response) => {
      const payload = await response.json() as { live?: boolean };
      setState(payload.live ? "connected" : "demo");
    }).catch(() => setState("demo"));
  }, []);

  const connect = async () => {
    if (!apiKey.trim() || busy) return;
    setBusy(true);
    setMessage("");
    const response = await fetch("/api/openai-session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ apiKey }) });
    const payload = await response.json() as { live?: boolean; message?: string };
    if (!response.ok || !payload.live) {
      setMessage(payload.message ?? "Live OpenAI could not be enabled.");
      setState("demo");
    } else {
      setApiKey("");
      setState("connected");
      setMessage("Live roles are enabled for this local tab.");
    }
    setBusy(false);
  };

  const disconnect = async () => {
    await fetch("/api/openai-session", { method: "DELETE" });
    setState("demo");
    setMessage("Live access removed from this tab.");
  };

  return <section className="live-key-card" aria-labelledby="live-key-title"><div className="live-key-head"><div><div className="eyebrow">Optional live mode</div><h2 id="live-key-title">Bring your own OpenAI key</h2></div><span className={`live-state ${state === "connected" ? "connected" : ""}`}><span aria-hidden="true" />{state === "checking" ? "Checking…" : state === "connected" ? "Live connected" : "Fallback mode"}</span></div><p>Enter a key to run the GPT-5.6 role contracts and live transcription while testing locally. The key is sent to this local server, held in process memory for four hours, and never written to browser storage or the repository.</p>{state !== "connected" && <div className="live-key-form"><label htmlFor="openai-api-key">OpenAI API key</label><div className="live-key-input"><input id="openai-api-key" type="password" autoComplete="off" spellCheck={false} value={apiKey} onChange={(event) => setApiKey(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void connect(); }} placeholder="sk-…" /><button className="button button-primary" type="button" onClick={connect} disabled={busy || !apiKey.trim()}>{busy ? "Checking…" : "Enable live mode"}</button></div></div>}{state === "connected" && <button className="button button-quiet" type="button" onClick={disconnect}>Use fallback mode</button>}{message && <p className="live-key-message" role="status">{message}</p>}<small>Local testing only. Never enter a key on a public deployment you do not control.</small></section>;
}
