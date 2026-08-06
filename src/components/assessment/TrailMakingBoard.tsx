"use client";

import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";

type NodeId = "1" | "A" | "2" | "B" | "3" | "C" | "4" | "D" | "5" | "E";

const TARGET_SEQUENCE: NodeId[] = ["1", "A", "2", "B", "3", "C", "4", "D", "5", "E"];

const NODES: Record<NodeId, { left: number; top: number; kind: "number" | "letter" }> = {
  "1": { left: 24, top: 176, kind: "number" },
  A: { left: 98, top: 54, kind: "letter" },
  "2": { left: 140, top: 266, kind: "number" },
  B: { left: 190, top: 120, kind: "letter" },
  "3": { left: 240, top: 58, kind: "number" },
  C: { left: 286, top: 202, kind: "letter" },
  "4": { left: 82, top: 300, kind: "number" },
  D: { left: 204, top: 306, kind: "letter" },
  "5": { left: 292, top: 118, kind: "number" },
  E: { left: 274, top: 286, kind: "letter" },
};

const NUMBER_EMOJI: Record<"1" | "2" | "3" | "4" | "5", string> = {
  "1": "1️⃣",
  "2": "2️⃣",
  "3": "3️⃣",
  "4": "4️⃣",
  "5": "5️⃣",
};

export function TrailMakingBoard({
  onScored,
}: {
  onScored: (result: { score: number; selected: string[] }) => void;
}) {
  const [selected, setSelected] = useState<NodeId[]>([]);
  const [flashNode, setFlashNode] = useState<NodeId | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Partial<Record<NodeId, HTMLDivElement | null>>>({});

  const done = selected.length === TARGET_SEQUENCE.length;
  const lines = useMemo(() => {
    const pairs: Array<{ from: { x: number; y: number }; to: { x: number; y: number } }> = [];
    const containerRect = containerRef.current?.getBoundingClientRect();
    if (!containerRect) return pairs;
    for (let i = 1; i < selected.length; i += 1) {
      const fromRect = nodeRefs.current[selected[i - 1]]?.getBoundingClientRect();
      const toRect = nodeRefs.current[selected[i]]?.getBoundingClientRect();
      if (!fromRect || !toRect) continue;
      pairs.push({
        from: {
          x: fromRect.left - containerRect.left + fromRect.width / 2,
          y: fromRect.top - containerRect.top + fromRect.height / 2,
        },
        to: {
          x: toRect.left - containerRect.left + toRect.width / 2,
          y: toRect.top - containerRect.top + toRect.height / 2,
        },
      });
    }
    return pairs;
  }, [selected]);

  const score = done && selected.every((node, i) => node === TARGET_SEQUENCE[i]) ? 1 : 0;

  const handleNodeClick = (id: NodeId) => {
    if (done || selected.includes(id)) return;
    setSelected((prev) => [...prev, id]);
    setFlashNode(id);
    window.setTimeout(() => setFlashNode((current) => (current === id ? null : current)), 180);
  };

  return (
    <div className="rounded-xl border border-border bg-faint p-3.5">
      <div
        ref={containerRef}
        className="relative mx-auto h-[340px] w-[340px] rounded-xl border border-border bg-white"
      >
        <svg viewBox="0 0 340 340" className="pointer-events-none absolute inset-0 h-full w-full">
          {lines.map((line, i) => (
            <line
              key={i}
              x1={line.from.x}
              y1={line.from.y}
              x2={line.to.x}
              y2={line.to.y}
              stroke="black"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          ))}
        </svg>
        {(Object.entries(NODES) as Array<[NodeId, (typeof NODES)[NodeId]]>).map(([id, point]) => (
          <div
            key={id}
            ref={(node) => {
              nodeRefs.current[id] = node;
            }}
            onClick={() => handleNodeClick(id as NodeId)}
            className={`absolute flex cursor-pointer select-none items-center justify-center rounded-full transition-colors ${
              point.kind === "letter"
                ? "border border-black bg-faint text-lg font-bold text-text"
                : "text-[30px]"
            } ${flashNode === id ? "ring-2 ring-brand ring-offset-2" : ""}`}
            style={{
              left: point.left,
              top: point.top,
              width: point.kind === "letter" ? 42 : 44,
              height: point.kind === "letter" ? 42 : 44,
            }}
          >
            {point.kind === "number" ? NUMBER_EMOJI[id as keyof typeof NUMBER_EMOJI] : id}
            {id === "1" && <span className="absolute top-full mt-1 text-[11px] text-muted">Begin</span>}
            {id === "E" && <span className="absolute top-full mt-1 text-[11px] text-muted">End</span>}
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">Selected: {selected.join(" → ") || "None yet"}</p>
      <div className="mt-3 flex gap-2">
        <Button
          type="button"
          size="sm"
          onClick={() => onScored({ score, selected })}
          disabled={!done}
        >
          Submit trail score
        </Button>
        <Button type="button" size="sm" variant="secondary" onClick={() => setSelected([])}>
          Reset trail
        </Button>
      </div>
    </div>
  );
}
