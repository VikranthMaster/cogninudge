"use client";

import { useState } from "react";
import { IconCheck } from "@tabler/icons-react";
import { FORGET_ITEMS } from "@/data/games";
import { SectionHead, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

const WEEK_DATA = [1, 3, 0, 2, 4, 1, 0];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function ForgetLogView() {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [saved, setSaved] = useState("");

  const toggle = (item: string) => {
    const next = new Set(selected);
    if (next.has(item)) next.delete(item);
    else next.add(item);
    setSelected(next);
  };

  return (
    <div>
      <SectionHead title="What Did I Forget Today?" subtitle="Tap anything that happened — quick and easy" />
      <Card>
        <div className="text-[13px] text-muted mb-3">Select everything that applies to today:</div>
        <div className="flex flex-wrap gap-2 mb-4">
          {FORGET_ITEMS.map((f) => (
            <button
              key={f}
              onClick={() => toggle(f)}
              className={`px-3.5 py-2 rounded-[20px] border-[1.5px] cursor-pointer text-[13px] transition-all duration-200 font-sans ${
                selected.has(f)
                  ? "border-accent bg-accent-light text-[#712B13]"
                  : "border-border bg-card hover:border-brand-mid hover:bg-brand-light hover:text-brand"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="mt-3 flex gap-2.5 items-center">
          <Button size="sm" onClick={() => setSaved("✓ Logged — great job tracking!")}>
            <IconCheck size={14} />
            Log for Today
          </Button>
          <span className="text-[13px] text-muted">{saved}</span>
        </div>
      </Card>
      <Card>
        <div className="font-medium mb-3">This week&apos;s pattern</div>
        {DAYS.map((d, i) => {
          const v = WEEK_DATA[i];
          return (
            <div key={d} className="my-2">
              <div className="text-xs text-muted mb-[3px]">{d}</div>
              <div className="flex items-center gap-2">
                <div
                  className="h-6 rounded flex items-center px-2.5 min-w-8"
                  style={{
                    width: `${Math.max(v * 30, 8)}px`,
                    background: v >= 3 ? "var(--accent)" : v >= 1 ? "var(--amber)" : "var(--brand)",
                  }}
                >
                  {v > 0 && <span className="text-xs font-medium text-white">{v}</span>}
                </div>
                {!v && <span className="text-xs text-muted">Clear day ✓</span>}
              </div>
            </div>
          );
        })}
      </Card>
    </div>
  );
}
