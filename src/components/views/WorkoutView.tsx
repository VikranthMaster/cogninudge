"use client";

import { useState } from "react";
import { IconCheck, IconWalk, IconPlus } from "@tabler/icons-react";
import { SectionHead, Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const WORKOUTS = ["Morning Walk", "Yoga", "Cycling", "Swimming", "Light Gym", "Dance"];

export function WorkoutView() {
  const [duration, setDuration] = useState(30);

  return (
    <div>
      <SectionHead
        title="Activity & Fitness"
        subtitle={
          <span>
            Connected wearable:{" "}
            <Badge variant="green">
              <IconCheck size={12} />
              Fitbit Active
            </Badge>
          </span>
        }
      />
      <div className="grid grid-cols-4 max-sm:grid-cols-2 gap-3 mb-4">
        {[
          { label: "Steps Today", val: "6,842", color: "text-brand" },
          { label: "Active Mins", val: "34", color: "text-brand" },
          { label: "Heart Rate", val: "72 bpm", color: "" },
          { label: "Sleep", val: "6.2 hrs", color: "text-amber" },
        ].map((m) => (
          <div key={m.label} className="bg-faint rounded-[10px] py-3.5 px-4">
            <div className="text-[11px] text-muted uppercase tracking-[0.5px] mb-1">{m.label}</div>
            <div className={`text-[26px] font-semibold text-text ${m.color}`}>{m.val}</div>
          </div>
        ))}
      </div>
      <Card>
        <div className="font-medium mb-3">Log a workout manually</div>
        <div className="grid grid-cols-2 gap-2.5">
          {WORKOUTS.map((w) => (
            <button
              key={w}
              className="px-3.5 py-2 rounded-[20px] border-[1.5px] border-border bg-card cursor-pointer text-[13px] font-sans hover:border-brand-mid hover:bg-brand-light hover:text-brand transition-all duration-200 flex items-center gap-1"
            >
              <IconWalk size={14} />
              {w}
            </button>
          ))}
        </div>
        <div className="mt-3.5 flex gap-3 items-center">
          <span className="text-sm">Duration:</span>
          <input
            type="range"
            min={5}
            max={120}
            value={duration}
            step={1}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="flex-1"
          />
          <span className="text-sm font-medium min-w-[50px]">{duration} min</span>
          <Button size="sm">
            <IconPlus size={14} />
            Log
          </Button>
        </div>
      </Card>
    </div>
  );
}
