"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { IconPlayerPlay } from "@tabler/icons-react";
import { Button } from "@/components/ui/Button";

export function AssessmentTimer({
  seconds = 60,
  id,
  onComplete,
  onStart,
}: {
  seconds?: number;
  id: string;
  onComplete?: () => void;
  onStart?: () => void;
}) {
  const [remaining, setRemaining] = useState(seconds);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onCompleteCalledRef = useRef(false);

  const format = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const stop = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
    setRunning(false);
  }, []);

  const start = useCallback(() => {
    stop();
    setRemaining(seconds);
    setDone(false);
    setRunning(true);
    onCompleteCalledRef.current = false;
    onStart?.();
    intervalRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          intervalRef.current = null;
          setRunning(false);
          setDone(true);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
  }, [seconds, stop, onComplete, onStart]);

  useEffect(() => () => stop(), [stop]);

  useEffect(() => {
    if (!done) return;
    if (onCompleteCalledRef.current) return;
    onCompleteCalledRef.current = true;
    onComplete?.();
  }, [done, onComplete]);

  return (
    <div className="flex items-center gap-3 my-3">
      <Button type="button" size="sm" variant="secondary" onClick={start} disabled={running}>
        <IconPlayerPlay size={14} />
        Start Timer
      </Button>
      <span
        id={id}
        className={`font-mono text-lg font-semibold ${done ? "text-accent" : running ? "text-accent" : "text-muted"}`}
      >
        {done ? "Time's up!" : format(remaining)}
      </span>
    </div>
  );
}
