"use client";

import { useState, useCallback } from "react";
import { IconRefresh } from "@tabler/icons-react";
import { SUDOKU_PUZZLE } from "@/data/games";
import { SectionHead } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export function SudokuView() {
  const [grid, setGrid] = useState<number[][]>(() => SUDOKU_PUZZLE.map((r) => [...r]));
  const [selected, setSelected] = useState<[number, number] | null>(null);

  const initSudoku = useCallback(() => {
    setGrid(SUDOKU_PUZZLE.map((r) => [...r]));
    setSelected(null);
  }, []);

  const selectCell = (r: number, c: number) => {
    if (SUDOKU_PUZZLE[r][c] !== 0) return;
    setSelected([r, c]);
  };

  const enterNumber = (n: number) => {
    if (!selected) return;
    const [r, c] = selected;
    if (SUDOKU_PUZZLE[r][c] !== 0) return;
    const newGrid = grid.map((row) => [...row]);
    newGrid[r][c] = n || 0;
    setGrid(newGrid);
  };

  return (
    <div>
      <SectionHead title="Daily Sudoku" subtitle="Tap a cell, then a number to fill it in" />
      <div className="grid grid-cols-9 gap-0.5 my-4 w-fit">
        {grid.map((row, r) =>
          row.map((val, c) => {
            const isGiven = SUDOKU_PUZZLE[r][c] !== 0;
            const isSel = selected?.[0] === r && selected?.[1] === c;
            const borderR = c === 2 || c === 5 ? "border-r-2 border-r-text" : "";
            const borderB = r === 2 || r === 5 ? "border-b-2 border-b-text" : "";
            return (
              <div
                key={`${r}-${c}`}
                onClick={() => selectCell(r, c)}
                className={`w-[42px] h-[42px] border border-border flex items-center justify-center text-base font-medium rounded cursor-pointer transition-all duration-150 ${borderR} ${borderB} ${
                  isGiven
                    ? "bg-faint text-text cursor-default"
                    : isSel
                      ? "bg-brand-light border-brand"
                      : "bg-card text-brand hover:bg-brand-light"
                }`}
              >
                {val || ""}
              </div>
            );
          })
        )}
      </div>
      <div className="flex gap-1.5 mt-2.5">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button
            key={n}
            onClick={() => enterNumber(n)}
            className="w-[38px] h-[38px] rounded-lg border border-border bg-card cursor-pointer text-[15px] font-medium font-sans transition-all duration-150 hover:bg-brand-light hover:text-brand hover:border-brand"
          >
            {n}
          </button>
        ))}
        <button
          onClick={() => enterNumber(0)}
          className="w-[38px] h-[38px] rounded-lg border border-border bg-card cursor-pointer text-xs font-medium font-sans transition-all duration-150 hover:bg-brand-light hover:text-brand hover:border-brand"
        >
          ×
        </button>
      </div>
      <div className="mt-3">
        <Button variant="secondary" size="sm" onClick={initSudoku}>
          <IconRefresh size={14} />
          Reset
        </Button>
      </div>
    </div>
  );
}
