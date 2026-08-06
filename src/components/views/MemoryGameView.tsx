"use client";

import { useState, useCallback, useEffect } from "react";
import { IconRefresh } from "@tabler/icons-react";
import { MEMORY_EMOJIS } from "@/data/games";
import { SectionHead } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

type MemCard = { id: number; emoji: string; flipped: boolean; matched: boolean };

export function MemoryGameView() {
  const [cards, setCards] = useState<MemCard[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [lock, setLock] = useState(false);

  const initGame = useCallback(() => {
    const deck = [...MEMORY_EMOJIS, ...MEMORY_EMOJIS]
      .sort(() => Math.random() - 0.5)
      .map((emoji, id) => ({ id, emoji, flipped: false, matched: false }));
    setCards(deck);
    setFlipped([]);
    setMatched([]);
    setLock(false);
  }, []);

  useEffect(() => {
    initGame();
  }, [initGame]);

  const flipCard = (id: number) => {
    if (lock || flipped.length === 2) return;
    const card = cards.find((c) => c.id === id);
    if (!card || card.matched || card.flipped) return;

    const newCards = cards.map((c) => (c.id === id ? { ...c, flipped: true } : c));
    const newFlipped = [...flipped, id];
    setCards(newCards);
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setLock(true);
      const [a, b] = newFlipped.map((i) => newCards.find((c) => c.id === i)!);
      if (a.emoji === b.emoji) {
        setMatched((m) => [...m, a.emoji]);
        setCards((cs) =>
          cs.map((c) =>
            c.id === a.id || c.id === b.id
              ? { ...c, matched: true, flipped: false }
              : c
          )
        );
        setFlipped([]);
        setLock(false);
      } else {
        setTimeout(() => {
          setCards((cs) =>
            cs.map((c) =>
              c.id === a.id || c.id === b.id ? { ...c, flipped: false } : c
            )
          );
          setFlipped([]);
          setLock(false);
        }, 900);
      }
    }
  };

  const moves = Math.floor(cards.filter((c) => c.flipped || c.matched).length / 2);

  return (
    <div>
      <SectionHead title="Memory Match" subtitle="Find all matching pairs" />
      <div className="flex gap-4 mb-2">
        <span className="text-sm text-muted">Moves: {moves}</span>
        <span className="text-sm text-brand">Matched: {matched.length} / 8</span>
      </div>
      <div className="grid grid-cols-4 gap-3 my-5 w-fit">
        {cards.map((c) => (
          <div
            key={c.id}
            onClick={() => flipCard(c.id)}
            className={`w-[72px] h-[72px] rounded-xl border-2 cursor-pointer flex items-center justify-center text-[30px] transition-all duration-300 select-none ${
              c.flipped || c.matched
                ? c.matched
                  ? "bg-brand-light border-brand-mid"
                  : "bg-card border-brand"
                : "bg-brand border-border"
            }`}
          >
            <span className={c.flipped || c.matched ? "" : "text-transparent"}>
              {c.emoji}
            </span>
          </div>
        ))}
      </div>
      <Button variant="secondary" size="sm" onClick={initGame}>
        <IconRefresh size={14} />
        Shuffle
      </Button>
    </div>
  );
}
