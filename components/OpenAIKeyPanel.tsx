"use client";

import { useEffect, useState } from "react";

type LiveState = "checking" | "connected" | "demo";

export function OpenAIKeyPanel() {
  const [apiKey, setApiKey] = useState("");
  const [state, setState] = useState<LiveState>("checking");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/openai-session", { signal: controller.signal }).then(async (response) => {
      const payload = await response.json() as { live?: boolean };
      setState(payload.live ? "connected" : "demo");
    }).catch((caught) => {
      if (caught instanceof DOMException && caught.name === "AbortError") return;
      setState("demo");
    });
    return () => controller.abort();
  }, []);

  const connect = async () => {
    if (!apiKey.trim() || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/openai-session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ apiKey }) });
      const payload = await response.json() as { live?: boolean; message?: string };
      if (!response.ok || !payload.live) {
        setMessage(payload.message ?? "We could not enable live mode. Check the key and try again.");
        setState("demo");
      } else {
        setApiKey("");
        setState("connected");
        setMessage("Live mode is ready in this browser tab.");
      }
    } catch {
      setMessage("We could not reach the local server. Check your connection and try again, or continue in fallback mode.");
      setState("demo");
    } finally {
      setBusy(false);
    }
  };

  const disconnect = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const response = await fetch("/api/openai-session", { method: "DELETE" });
      if (!response.ok) throw new Error("disconnect failed");
      setState("demo");
      setMessage("Live access was removed from this browser tab.");
    } catch {
      setMessage("We could not turn off live mode. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <details className="live-key-card" aria-labelledby="live-key-title" aria-busy={busy}>
      <summary className="live-key-summary">
        <div>
          <span className="live-key-context">Optional live mode</span>
          <h2 id="live-key-title">Bring your own OpenAI key</h2>
        </div>
        <span className={`live-state ${state === "connected" ? "connected" : ""}`}>
          <span aria-hidden="true" />
          {state === "checking" ? "Checking connection…" : state === "connected" ? "Live mode connected" : "Fallback mode ready"}
        </span>
        <span className="live-key-chevron" aria-hidden="true">⌄</span>
      </summary>
      <div className="live-key-content">
        <p>For local testing, enter a key to use live AI responses and voice transcription. This local server keeps the key in memory for four hours; it is never saved in browser storage or the repository.</p>
        {state !== "connected" && (
          <form className="live-key-form" onSubmit={(event) => { event.preventDefault(); void connect(); }}>
            <label htmlFor="openai-api-key">OpenAI API key</label>
            <div className="live-key-input">
              <input id="openai-api-key" type="password" autoComplete="off" spellCheck={false} value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="sk-…" aria-describedby="openai-key-safety" />
              <button className="button button-primary" type="submit" disabled={busy || !apiKey.trim()}>{busy ? "Checking key…" : "Enable live mode"}</button>
            </div>
          </form>
        )}
        {state === "connected" && <button className="button button-quiet" type="button" onClick={disconnect} disabled={busy}>{busy ? "Switching…" : "Switch to fallback mode"}</button>}
        {message && <p className="live-key-message" role="status">{message}</p>}
        <small id="openai-key-safety">Local testing only. Never enter a key on a public deployment you do not control.</small>
      </div>
    </details>
  );
}
