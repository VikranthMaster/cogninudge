"use client";

import { IconVolume } from "@tabler/icons-react";
import { Button } from "@/components/ui/Button";

export function SpeakerButton({
  words,
  label,
  intervalMs = 1000,
}: {
  words: string[];
  label?: string;
  intervalMs?: number;
}) {
  const speak = () => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    let delay = 0;
    for (const word of words) {
      const utterance = new SpeechSynthesisUtterance(`${word}.`);
      utterance.rate = 0.9;
      utterance.onstart = () => {
        /* queued via timeout */
      };
      window.setTimeout(() => window.speechSynthesis.speak(utterance), delay);
      delay += intervalMs;
    }
  };

  return (
    <Button type="button" size="sm" variant="secondary" onClick={speak} aria-label="Play words">
      <IconVolume size={14} />
      {label ?? null}
    </Button>
  );
}
