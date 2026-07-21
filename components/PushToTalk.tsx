"use client";

import { useEffect, useRef, useState } from "react";

export type VoiceMode = "push-to-talk" | "auto-detect";

type PushToTalkProps = {
  onDraft: (text: string, source: "voice") => void;
  disabled?: boolean;
  mode: VoiceMode;
  resetSignal?: number;
  onActiveChange?: (active: boolean) => void;
};

const DEMO_TRANSCRIPT = "Independent trials do not remember previous outcomes, so the next flip keeps the same probability even after a streak.";
const AUTO_SILENCE_MS = 3300;
const MAX_RECORDING_MS = 90_000;

export function PushToTalk({ onDraft, disabled = false, mode, resetSignal = 0, onActiveChange }: PushToTalkProps) {
  const [recording, setRecording] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
  const [status, setStatus] = useState("Hold the button while you explain.");
  const recordingRef = useRef(false);
  const startingRef = useRef(false);
  const stopRequestedRef = useRef(false);
  const modeRef = useRef(mode);
  const stopRef = useRef<() => void>(() => undefined);
  const activeChangeRef = useRef(onActiveChange);
  const stream = useRef<MediaStream | null>(null);
  const peerConnection = useRef<RTCPeerConnection | null>(null);
  const dataChannel = useRef<RTCDataChannel | null>(null);
  const liveSession = useRef(false);
  const itemTranscripts = useRef<Record<string, string>>({});
  const finalizationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const maxRecordingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const monitorFrame = useRef<number | null>(null);
  const heardSpeech = useRef(false);
  const silenceStartedAt = useRef<number | null>(null);

  const notifyActive = (active: boolean) => activeChangeRef.current?.(active);

  const cleanupAudioMonitor = () => {
    if (monitorFrame.current !== null) cancelAnimationFrame(monitorFrame.current);
    monitorFrame.current = null;
    if (maxRecordingTimer.current) clearTimeout(maxRecordingTimer.current);
    maxRecordingTimer.current = null;
    analyser.current = null;
    const context = audioContext.current;
    audioContext.current = null;
    if (context && context.state !== "closed") void context.close();
    heardSpeech.current = false;
    silenceStartedAt.current = null;
  };

  const cleanupLiveSession = () => {
    if (finalizationTimer.current) clearTimeout(finalizationTimer.current);
    finalizationTimer.current = null;
    dataChannel.current?.close();
    peerConnection.current?.close();
    dataChannel.current = null;
    peerConnection.current = null;
    liveSession.current = false;
    itemTranscripts.current = {};
  };

  const startAutoMonitor = (audioStream: MediaStream) => {
    const context = new AudioContext();
    const meter = context.createAnalyser();
    meter.fftSize = 512;
    context.createMediaStreamSource(audioStream).connect(meter);
    audioContext.current = context;
    analyser.current = meter;
    void context.resume();

    const samples = new Uint8Array(meter.fftSize);
    const monitor = () => {
      if (!recordingRef.current || modeRef.current !== "auto-detect") return;
      meter.getByteTimeDomainData(samples);
      const level = Math.sqrt(samples.reduce((sum, sample) => {
        const normalized = (sample - 128) / 128;
        return sum + normalized * normalized;
      }, 0) / samples.length);
      const now = Date.now();
      if (level > 0.035) {
        heardSpeech.current = true;
        silenceStartedAt.current = null;
      } else if (heardSpeech.current) {
        silenceStartedAt.current ??= now;
        if (now - silenceStartedAt.current >= AUTO_SILENCE_MS) {
          setStatus("Silence detected · finishing transcript…");
          stopRef.current();
          return;
        }
      }
      monitorFrame.current = requestAnimationFrame(monitor);
    };
    monitorFrame.current = requestAnimationFrame(monitor);
  };

  const stop = () => {
    if (!recordingRef.current) {
      if (startingRef.current) stopRequestedRef.current = true;
      return;
    }
    recordingRef.current = false;
    setRecording(false);
    notifyActive(false);
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    cleanupAudioMonitor();

    if (liveSession.current) {
      if (dataChannel.current?.readyState === "open") {
        setFinalizing(true);
        setStatus("Finishing the live transcript · review it before sending");
        dataChannel.current.send(JSON.stringify({ type: "input_audio_buffer.commit" }));
        finalizationTimer.current = setTimeout(() => {
          setFinalizing(false);
          setStatus("Live transcript timed out · type your explanation instead");
          cleanupLiveSession();
        }, 8000);
      } else {
        cleanupLiveSession();
        setStatus("Live voice stopped before the connection finished · type your explanation instead");
      }
      return;
    }

    setStatus("Demo transcript ready · review it before sending");
    onDraft(DEMO_TRANSCRIPT, "voice");
  };

  const abort = (message: string) => {
    recordingRef.current = false;
    setRecording(false);
    notifyActive(false);
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    cleanupAudioMonitor();
    cleanupLiveSession();
    setFinalizing(false);
    setStatus(message);
  };

  const start = async () => {
    if (disabled || recordingRef.current || startingRef.current || finalizing) return;
    startingRef.current = true;
    stopRequestedRef.current = false;
    let audioStream: MediaStream | undefined;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Microphone unavailable");
      audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (stopRequestedRef.current) {
        audioStream.getTracks().forEach((track) => track.stop());
        return;
      }
      stream.current = audioStream;
      recordingRef.current = true;
      setRecording(true);
      notifyActive(true);
      maxRecordingTimer.current = setTimeout(() => {
        setStatus("90-second limit reached · finishing transcript…");
        stopRef.current();
      }, MAX_RECORDING_MS);
      if (modeRef.current === "auto-detect") startAutoMonitor(audioStream);

      const tokenResponse = await fetch("/api/transcription-sessions", { method: "POST" });
      const token = await tokenResponse.json() as { value?: string; demo?: boolean; message?: string };
      if (!tokenResponse.ok) throw new Error(token.message ?? "Live transcription unavailable");
      if (!recordingRef.current || stopRequestedRef.current) return;

      if (token.value) {
        liveSession.current = true;
        await connectLiveSession(audioStream, token.value);
        if (!recordingRef.current) {
          cleanupLiveSession();
          return;
        }
        setStatus(modeRef.current === "auto-detect" ? "Listening · I will stop after silence" : "Listening live · release to review transcript");
      } else {
        setStatus(modeRef.current === "auto-detect" ? "Listening in demo mode · I will stop after silence" : "Listening in demo mode · release to review transcript");
      }
    } catch {
      abort("Microphone or live transcription unavailable · type your explanation instead");
    } finally {
      startingRef.current = false;
    }
  };

  const connectLiveSession = async (audioStream: MediaStream, ephemeralKey: string) => {
    const pc = new RTCPeerConnection();
    const channel = pc.createDataChannel("oai-events");
    peerConnection.current = pc;
    dataChannel.current = channel;
    audioStream.getTracks().forEach((track) => pc.addTrack(track, audioStream));
    channel.addEventListener("message", (event) => {
      let payload: { type?: string; item_id?: string; delta?: string; transcript?: string };
      try { payload = JSON.parse(event.data) as typeof payload; } catch { return; }
      if (!payload.item_id) return;
      if (payload.type === "conversation.item.input_audio_transcription.delta") {
        itemTranscripts.current[payload.item_id] = `${itemTranscripts.current[payload.item_id] ?? ""}${payload.delta ?? ""}`;
        onDraft(itemTranscripts.current[payload.item_id], "voice");
      }
      if (payload.type === "conversation.item.input_audio_transcription.completed") {
        if (finalizationTimer.current) clearTimeout(finalizationTimer.current);
        finalizationTimer.current = null;
        const transcript = payload.transcript?.trim() || itemTranscripts.current[payload.item_id]?.trim();
        setFinalizing(false);
        setStatus(transcript ? "Live transcript ready · review it before sending" : "We did not catch that · type your explanation instead");
        if (transcript) onDraft(transcript, "voice");
        cleanupLiveSession();
      }
    });
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    const answerResponse = await fetch("https://api.openai.com/v1/realtime/calls", { method: "POST", headers: { Authorization: `Bearer ${ephemeralKey}`, "Content-Type": "application/sdp" }, body: offer.sdp });
    if (!answerResponse.ok) throw new Error("Could not connect to live transcription");
    await pc.setRemoteDescription({ type: "answer", sdp: await answerResponse.text() });
  };

  useEffect(() => {
    modeRef.current = mode;
    activeChangeRef.current = onActiveChange;
    stopRef.current = stop;
  });

  useEffect(() => {
    if (resetSignal > 0) stopRef.current();
  }, [resetSignal]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (modeRef.current === "push-to-talk" && event.code === "Space" && !event.repeat && target?.tagName !== "TEXTAREA" && target?.tagName !== "INPUT") {
        event.preventDefault();
        void start();
      }
    };
    const handleKeyUp = (event: KeyboardEvent) => {
      if (modeRef.current === "push-to-talk" && event.code === "Space") { event.preventDefault(); stop(); }
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      if (recordingRef.current) {
        recordingRef.current = false;
        notifyActive(false);
        stream.current?.getTracks().forEach((track) => track.stop());
        stream.current = null;
      }
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      cleanupAudioMonitor();
      cleanupLiveSession();
    };
    // The keyboard listener owns one microphone lifecycle; it should not be torn down on every transcript delta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const autoMode = mode === "auto-detect";
  const idleStatus = autoMode ? "Speak normally; I will stop after silence." : "Hold the button while you explain.";
  return <div className="voice-actions"><button className={`hold-button ${recording ? "recording" : ""}`} type="button" disabled={disabled || finalizing} onClick={autoMode ? () => { if (recording) stop(); else void start(); } : undefined} onPointerDown={!autoMode ? (event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); void start(); } : undefined} onPointerUp={!autoMode ? (event) => { event.preventDefault(); stop(); } : undefined} onPointerCancel={!autoMode ? stop : undefined} onKeyDown={!autoMode ? (event) => { if (event.key === "Enter") void start(); } : undefined} onKeyUp={!autoMode ? (event) => { if (event.key === "Enter") stop(); } : undefined} aria-pressed={autoMode ? recording : undefined} aria-label={autoMode ? (recording ? "Stop automatic voice detection and review transcript" : "Start automatic voice detection") : (recording ? "Stop recording and review transcript" : "Hold to talk")}>{recording && <span className="recording-pip" />} {finalizing ? "Finishing…" : autoMode ? (recording ? "Stop and review" : "Start voice") : recording ? "Release to review" : "Hold to talk"}</button><span className="composer-status" role="status">{recording || finalizing ? status : idleStatus}</span></div>;
}
