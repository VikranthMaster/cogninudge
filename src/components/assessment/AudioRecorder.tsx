"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  IconMicrophone,
  IconPlayerPlay,
  IconRefresh,
  IconSquare,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { transcribeAndScoreVoice } from "@/lib/actions/ai-scoring";
import type { AssessmentQuestion } from "@/data/assessment-sets";
import toast from "react-hot-toast";

type VoiceConfig = {
  mode:
    | "exact_phrase"
    | "naming"
    | "fluency"
    | "sentence"
    | "word_list_recall"
    | "digit_sequence"
    | "serial7_sequence"
    | "abstraction"
    | "spelled_word";
  target?: string;
  targets?: string[];
  sequence?: number[];
  acceptable?: string[];
  unacceptable?: string[];
  acceptableAlternates?: string[];
  letter?: string;
  category?: string;
  maxScore: number;
};

function formatDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

type ScoredResult = {
  transcript: string;
  score: number;
  max: number;
  detail: unknown;
};

export function AudioRecorder({
  setId,
  qIdx,
  voiceConfig,
  label,
  onScored,
  mapDisplayScore,
  showScore = true,
  startDisabled = false,
  stopSignal = 0,
}: {
  setId: string;
  qIdx: string | number;
  voiceConfig: VoiceConfig;
  label?: string;
  onScored?: (result: ScoredResult) => void;
  /** Override badge score/max while still passing the raw result to onScored. */
  mapDisplayScore?: (result: ScoredResult) => { score: number; max: number };
  showScore?: boolean;
  startDisabled?: boolean;
  stopSignal?: number;
}) {
  const [isPending, startTransition] = useTransition();
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [result, setResult] = useState<ScoredResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const audioUrl = useMemo(
    () => (audioBlob ? URL.createObjectURL(audioBlob) : null),
    [audioBlob]
  );

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (timerRef.current) clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, [audioUrl]);

  useEffect(() => {
    if (isRecording) {
      stopRecording();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stopSignal]);

  const reset = () => {
    setError(null);
    setResult(null);
    setAudioBlob(null);
    setSeconds(0);
    chunksRef.current = [];
  };

  const startRecording = async () => {
    try {
      reset();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      streamRef.current = stream;
      recorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
        stream.getTracks().forEach((track) => track.stop());
        startTransition(async () => {
          try {
            const scored = await transcribeAndScoreVoice(blob, setId, qIdx, voiceConfig);
            setResult(scored);
            onScored?.(scored);
          } catch (scoringError) {
            const message =
              scoringError instanceof Error ? scoringError.message : "Voice scoring failed";
            setError(message);
            toast.error(message);
          }
        });
      };
      recorder.start();
      setIsRecording(true);
      timerRef.current = setInterval(() => setSeconds((value) => value + 1), 1000);
    } catch (recordingError) {
      const message =
        recordingError instanceof Error
          ? recordingError.message
          : "Microphone permission denied";
      setError(message);
      toast.error(message);
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsRecording(false);
    recorderRef.current?.stop();
  };

  return (
    <div className="rounded-xl border border-border bg-faint p-3.5">
      {label && <p className="mb-2 text-sm font-medium text-text">{label}</p>}
      <div className="mb-3 flex items-center gap-3">
        <Button
          type="button"
          size="sm"
          onClick={startRecording}
          disabled={isRecording || isPending || startDisabled}
        >
          <IconMicrophone size={14} />
          Start
        </Button>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={stopRecording}
          disabled={!isRecording}
        >
          <IconSquare size={14} />
          Stop
        </Button>
        <span
          className={`font-mono text-lg font-semibold ${
            isRecording ? "text-accent" : "text-muted"
          }`}
        >
          {formatDuration(seconds)}
        </span>
      </div>

      {audioUrl && (
        <div className="mb-3">
          <audio ref={audioRef} controls src={audioUrl} className="w-full" />
        </div>
      )}

      {isPending && <p className="text-sm text-muted">Transcribing and scoring...</p>}

      {result && showScore && (() => {
        const display = mapDisplayScore ? mapDisplayScore(result) : result;
        return (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="blue">
              {display.score} / {display.max}
            </Badge>
            <span className="text-xs text-muted">Automatic voice score</span>
          </div>
          <p className="text-sm text-text">
            <strong>Transcript:</strong> {result.transcript || "(empty transcript)"}
          </p>
        </div>
        );
      })()}

      {error && (
        <div className="mt-2 flex items-center gap-2">
          <p className="text-sm text-accent">{error}</p>
          <Button type="button" size="sm" variant="secondary" onClick={reset}>
            <IconRefresh size={14} />
            Retry
          </Button>
        </div>
      )}

      <div className="mt-3 flex gap-2">
        {audioUrl && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => audioRef.current?.play()}
          >
            <IconPlayerPlay size={14} />
            Play
          </Button>
        )}
        <Button type="button" size="sm" variant="secondary" onClick={reset} disabled={isPending}>
          <IconRefresh size={14} />
          Redo
        </Button>
      </div>
    </div>
  );
}
