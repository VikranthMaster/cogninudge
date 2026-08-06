"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";

const LETTER_SEQUENCE = "F B A C M N A A J K L B A F A K D E A A A J A M O F A A B".split(" ");
const INTERVAL_MS = 1000;
const TOLERANCE_MS = 700;

export function VigilanceTapTest({
  onScored,
}: {
  onScored: (result: {
    score: number;
    errors: number;
    letterTimestamps: { letter: string; t: number }[];
    tapTimestamps: number[];
  }) => void;
}) {
  const [running, setRunning] = useState(false);
  const [index, setIndex] = useState(-1);
  const [tapTimes, setTapTimes] = useState<number[]>([]);
  const [letterTimestamps, setLetterTimestamps] = useState<{ letter: string; t: number }[]>([]);
  const [lastResult, setLastResult] = useState<{ score: number; errors: number } | null>(null);
  const startEpochRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentLetter = index >= 0 && index < LETTER_SEQUENCE.length ? LETTER_SEQUENCE[index] : null;

  const begin = () => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    setTapTimes([]);
    setLetterTimestamps([]);
    setLastResult(null);
    setIndex(-1);
    setRunning(true);
    startEpochRef.current = performance.now();
    let i = 0;
    intervalRef.current = setInterval(() => {
      if (i >= LETTER_SEQUENCE.length) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        intervalRef.current = null;
        setRunning(false);
        setIndex(-1);
        return;
      }
      const letter = LETTER_SEQUENCE[i];
      const timestamp = performance.now() - startEpochRef.current;
      setIndex(i);
      setLetterTimestamps((prev) => [...prev, { letter, t: timestamp }]);
      const utterance = new SpeechSynthesisUtterance(letter);
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
      i += 1;
    }, INTERVAL_MS);
  };

  useEffect(() => {
    if (running) return;
    if (letterTimestamps.length !== LETTER_SEQUENCE.length) return;
    const used = new Set<number>();
    let missedA = 0;
    const aTimestamps = letterTimestamps.filter((entry) => entry.letter === "A").map((entry) => entry.t);

    for (const aStart of aTimestamps) {
      const tapIdx = tapTimes.findIndex(
        (tap, idx) => !used.has(idx) && Math.abs(tap - aStart) <= TOLERANCE_MS
      );
      if (tapIdx >= 0) {
        used.add(tapIdx);
      } else {
        missedA += 1;
      }
    }

    const wrongTaps = tapTimes.filter(
      (tap, idx) =>
        !used.has(idx) &&
        !aTimestamps.some((aStart) => Math.abs(tap - aStart) <= TOLERANCE_MS)
    ).length;
    const errors = missedA + wrongTaps;
    const score = errors <= 1 ? 1 : 0;
    setLastResult({ score, errors });
    console.log("[VigilanceTapTest]", { letterTimestamps, tapTimes, errors, score });
    onScored({ score, errors, letterTimestamps, tapTimestamps: tapTimes });
  }, [letterTimestamps, onScored, running, tapTimes]);

  useEffect(
    () => () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      window.speechSynthesis.cancel();
    },
    []
  );

  const status = useMemo(() => {
    if (running) return `Listening… ${currentLetter ?? ""}`;
    if (lastResult) return `Result: ${lastResult.score ? "Pass" : "Fail"} · total errors ${lastResult.errors}`;
    return "Press Start sequence, tap only when you hear A.";
  }, [running, currentLetter, lastResult]);

  return (
    <div className="rounded-xl border border-border bg-faint p-3.5">
      <p className="mb-2 text-sm text-text">{status}</p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" onClick={begin} disabled={running}>
          Start
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={() => setTapTimes((prev) => [...prev, performance.now() - startEpochRef.current])}
          disabled={!running}
        >
          Tap
        </Button>
      </div>
    </div>
  );
}
