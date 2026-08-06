"use client";

import { Badge } from "@/components/ui/Badge";

type GridItem = { id: string; label: string };

export function PictureChoiceQuestion({
  prompt,
  items,
  selectedId,
  correctId,
  onSelect,
}: {
  prompt: string;
  items: GridItem[];
  selectedId: string | null;
  correctId: string;
  onSelect: (id: string) => void;
}) {
  const showDevWarning = correctId === "TODO";

  return (
    <div className="mb-4">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <p className="text-sm text-text">{prompt}</p>
        {showDevWarning && (
          <Badge variant="amber">Dev: correct answer not confirmed</Badge>
        )}
      </div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
        {items.map((item) => {
          const selected = selectedId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`rounded-lg border p-1 transition-colors ${
                selected ? "border-brand bg-brand-light ring-2 ring-brand" : "border-border bg-white"
              }`}
              aria-label={item.label}
              aria-pressed={selected}
            >
              <img
                src={`/ace3/images/naming/${item.id}.png`}
                alt={item.label}
                className="h-14 w-full object-contain"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
