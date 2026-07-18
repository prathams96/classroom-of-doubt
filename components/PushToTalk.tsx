"use client";

import { useEffect, useRef, useState } from "react";

type PushToTalkProps = { onDraft: (text: string, source: "voice") => void; disabled?: boolean };

const DEMO_TRANSCRIPT = "Independent trials do not remember previous outcomes, so the next flip keeps the same probability even after a streak.";

export function PushToTalk({ onDraft, disabled = false }: PushToTalkProps) {
  const [recording, setRecording] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
  const [status, setStatus] = useState("Voice is primary · type anytime");
  const recordingRef = useRef(false);
  const stream = useRef<MediaStream | null>(null);
  const peerConnection = useRef<RTCPeerConnection | null>(null);
  const dataChannel = useRef<RTCDataChannel | null>(null);
  const liveSession = useRef(false);
  const itemTranscripts = useRef<Record<string, string>>({});
  const finalizationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stop = () => {
    if (!recordingRef.current) return;
    recordingRef.current = false;
    setRecording(false);
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    if (liveSession.current && dataChannel.current?.readyState === "open") {
      setFinalizing(true);
      setStatus("Finalizing live transcript · edit before sending");
      dataChannel.current.send(JSON.stringify({ type: "input_audio_buffer.commit" }));
      finalizationTimer.current = setTimeout(() => {
        setFinalizing(false);
        setStatus("Transcript timed out · type your explanation instead");
        cleanupLiveSession();
      }, 8000);
      return;
    }
    setStatus("Demo transcript ready · edit before sending");
    onDraft(DEMO_TRANSCRIPT, "voice");
  };

  const start = async () => {
    if (disabled || recordingRef.current || finalizing) return;
    let audioStream: MediaStream | undefined;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Microphone unavailable");
      audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = audioStream;
      const tokenResponse = await fetch("/api/transcription-sessions", { method: "POST" });
      const token = await tokenResponse.json() as { value?: string; demo?: boolean; message?: string };
      if (!tokenResponse.ok) throw new Error(token.message ?? "Live transcription unavailable");

      if (token.value) {
        recordingRef.current = true;
        setRecording(true);
        liveSession.current = true;
        await connectLiveSession(audioStream, token.value);
        setStatus("Listening live · release to review transcript");
      } else {
        recordingRef.current = true;
        setRecording(true);
        setStatus("Listening in deterministic demo mode · release to review transcript");
      }
    } catch {
      recordingRef.current = false;
      setRecording(false);
      audioStream?.getTracks().forEach((track) => track.stop());
      stream.current = null;
      cleanupLiveSession();
      setStatus("Microphone or live transcription unavailable · type your explanation instead");
    }
  };

  const connectLiveSession = async (audioStream: MediaStream, ephemeralKey: string) => {
    const pc = new RTCPeerConnection();
    const channel = pc.createDataChannel("oai-events");
    peerConnection.current = pc;
    dataChannel.current = channel;
    audioStream.getTracks().forEach((track) => pc.addTrack(track, audioStream));
    channel.addEventListener("message", (event) => {
      const payload = JSON.parse(event.data) as { type?: string; item_id?: string; delta?: string; transcript?: string };
      if (!payload.item_id) return;
      if (payload.type === "conversation.item.input_audio_transcription.delta") {
        itemTranscripts.current[payload.item_id] = `${itemTranscripts.current[payload.item_id] ?? ""}${payload.delta ?? ""}`;
        onDraft(itemTranscripts.current[payload.item_id], "voice");
      }
      if (payload.type === "conversation.item.input_audio_transcription.completed") {
        if (finalizationTimer.current) clearTimeout(finalizationTimer.current);
        const transcript = payload.transcript?.trim() || itemTranscripts.current[payload.item_id]?.trim();
        setFinalizing(false);
        setStatus(transcript ? "Live transcript ready · edit before sending" : "We did not catch that · type your explanation instead");
        if (transcript) onDraft(transcript, "voice");
        cleanupLiveSession();
      }
    });
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    const answerResponse = await fetch("https://api.openai.com/v1/realtime/calls", { method: "POST", headers: { Authorization: `Bearer ${ephemeralKey}`, "Content-Type": "application/sdp" }, body: offer.sdp });
    if (!answerResponse.ok) throw new Error("Could not connect to live transcription");
    await pc.setRemoteDescription({ type: "answer", sdp: await answerResponse.text() });
    peerConnection.current = pc;
    dataChannel.current = channel;
  };

  const cleanupLiveSession = () => {
    if (finalizationTimer.current) clearTimeout(finalizationTimer.current);
    dataChannel.current?.close();
    peerConnection.current?.close();
    dataChannel.current = null;
    peerConnection.current = null;
    liveSession.current = false;
    itemTranscripts.current = {};
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.code === "Space" && !event.repeat && target?.tagName !== "TEXTAREA" && target?.tagName !== "INPUT") {
        event.preventDefault();
        void start();
      }
    };
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code === "Space") { event.preventDefault(); stop(); }
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => { window.removeEventListener("keydown", handleKeyDown); window.removeEventListener("keyup", handleKeyUp); cleanupLiveSession(); };
    // The keyboard listener owns one microphone lifecycle; it should not be torn down on every draft delta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div className="voice-actions"><button className={`hold-button ${recording ? "recording" : ""}`} type="button" disabled={disabled || finalizing} onPointerDown={(event) => { event.preventDefault(); void start(); }} onPointerUp={(event) => { event.preventDefault(); stop(); }} onPointerCancel={stop} onKeyDown={(event) => { if (event.key === "Enter") void start(); }} onKeyUp={(event) => { if (event.key === "Enter") stop(); }} aria-label={recording ? "Stop recording and review transcript" : "Hold to teach"}>{recording && <span className="recording-pip" />} {finalizing ? "Finalizing…" : recording ? "Release to review" : "Hold to teach"}</button><span className="composer-status" role="status">{status}</span></div>;
}
