"use client";

import { useState } from "react";
import { IconArrowRight, IconBulb } from "@tabler/icons-react";
import { JOKES } from "@/data/jokes";
import { SectionHead } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export function JokesView() {
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const joke = JOKES[idx];

  const nextJoke = () => {
    setIdx((idx + 1) % JOKES.length);
    setRevealed(false);
  };

  return (
    <div>
      <SectionHead title="Jokes Corner" subtitle="Laughter is the best medicine — and it's free!" />
      <div className="bg-brand-light border border-brand-mid rounded-[14px] p-7 text-center">
        <div className="text-lg font-medium mb-3.5">{joke.q}</div>
        {revealed && (
          <div className="text-base text-[#085041] italic">{joke.a}</div>
        )}
      </div>
      <div className="mt-4 flex gap-2.5">
        <Button onClick={nextJoke}>
          <IconArrowRight size={16} />
          Next Joke
        </Button>
        <Button variant="secondary" onClick={() => setRevealed(true)}>
          <IconBulb size={16} />
          Reveal Punchline
        </Button>
      </div>
    </div>
  );
}
