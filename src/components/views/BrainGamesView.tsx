"use client";

import {
  IconCards,
  IconGridDots,
  IconVocabulary,
  IconEye,
  IconMathFunction,
  IconQuestionMark,
} from "@tabler/icons-react";
import { SectionHead } from "@/components/ui/Card";
import { useAppStore } from "@/store/app-store";

const GAMES = [
  { title: "Memory Match", sub: "Flip cards to find pairs", icon: IconCards, id: "memory-game", color: "brand" },
  { title: "Sudoku", sub: "Fill the 9×9 grid", icon: IconGridDots, id: "sudoku", color: "blue" },
  { title: "Word Association", sub: "Connect related words", icon: IconVocabulary, id: "brain-games", color: "amber" },
  { title: "Pattern Recall", sub: "Remember and repeat patterns", icon: IconEye, id: "brain-games", color: "purple" },
  { title: "Mental Maths", sub: "Quick arithmetic sprint", icon: IconMathFunction, id: "brain-games", color: "coral" },
  { title: "Daily Trivia", sub: "Fun facts to tickle your brain", icon: IconQuestionMark, id: "brain-games", color: "green" },
] as const;

const COLOR_MAP: Record<string, [string, string]> = {
  brand: ["var(--brand-light)", "var(--brand)"],
  blue: ["var(--blue-light)", "var(--blue)"],
  amber: ["var(--amber-light)", "var(--amber)"],
  purple: ["var(--purple-light)", "var(--purple)"],
  coral: ["#FAECE7", "var(--accent)"],
  green: ["#EAF3DE", "#3B6D11"],
};

export function BrainGamesView() {
  const { setView } = useAppStore();

  return (
    <div>
      <SectionHead title="Brain Games" subtitle="Keep your mind sharp and joyful" />
      <div className="grid grid-cols-3 max-md:grid-cols-2 max-sm:grid-cols-1 gap-4">
        {GAMES.map(({ title, sub, icon: Icon, id, color }) => {
          const [bg, fg] = COLOR_MAP[color];
          return (
            <div
              key={title}
              onClick={() => setView(id)}
              className="bg-card border border-border rounded-[14px] cursor-pointer text-center py-7 px-5 mb-0"
            >
              <div
                className="w-[58px] h-[58px] rounded-2xl flex items-center justify-center mx-auto mb-3 text-[26px]"
                style={{ background: bg, color: fg }}
              >
                <Icon size={26} />
              </div>
              <div className="font-medium mb-1">{title}</div>
              <div className="text-[13px] text-muted">{sub}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
