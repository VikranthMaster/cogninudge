"use client";

import { useState } from "react";
import { IconPlus, IconDeviceFloppy, IconCheck } from "@tabler/icons-react";
import { SectionHead, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export function CGDailyView() {
  return (
    <div>
      <SectionHead title="Daily Caregiver Log" subtitle="Track what you observed today" />
      <Card>
        <div className="font-medium mb-1">Today — {new Date().toDateString()}</div>
        <div className="text-[13px] text-muted mb-4">Log events as they happen</div>
        {[
          { text: "Forgot my name, corrected after 3 seconds", time: "8:32 AM", dot: "amber" },
          { text: "Recalled yesterday's meal accurately when asked", time: "12:15 PM", dot: "brand" },
          { text: "Asked the same question about the TV show 3 times in 20 minutes", time: "7:44 PM", dot: "red" },
        ].map((e, i) => (
          <div key={i} className="flex gap-3.5 py-3 border-b border-border">
            <div className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${e.dot === "amber" ? "bg-amber" : e.dot === "red" ? "bg-accent" : "bg-brand-mid"}`} />
            <div>
              <div className="text-sm leading-normal">{e.text}</div>
              <div className="text-xs text-muted mt-0.5">{e.time}</div>
            </div>
          </div>
        ))}
        <div className="mt-4">
          <textarea className="w-full border-[1.5px] border-border rounded-[10px] p-3 text-sm font-sans resize-y min-h-[70px] outline-none text-text bg-card focus:border-brand" placeholder="Add a new observation..." />
          <div className="mt-2 flex gap-2">
            <select className="px-3 py-2 rounded-lg border border-border font-sans text-[13px]">
              <option>Normal</option>
              <option>Concern</option>
              <option>Alert</option>
            </select>
            <Button size="sm"><IconPlus size={14} /> Add</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

const CG_MEMORY_ITEMS = ["My name", "Why they called me", "Recent meal", "What they started doing", "Where keys are", "Date / day", "A familiar name", "Medication time", "Something mid-sentence"];

export function CGMemoryView() {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  return (
    <div>
      <SectionHead title="Memory Events" />
      <Card>
        <div className="font-medium mb-3">Today they forgot...</div>
        <div className="flex flex-wrap gap-2">
          {CG_MEMORY_ITEMS.map((f) => (
            <button key={f} onClick={() => { const n = new Set(selected); n.has(f) ? n.delete(f) : n.add(f); setSelected(n); }}
              className={`px-4 py-2.5 rounded-[10px] border-[1.5px] cursor-pointer text-[13px] font-sans transition-all duration-200 ${selected.has(f) ? "border-accent bg-accent-light text-[#712B13]" : "border-border bg-card hover:border-accent hover:bg-accent-light hover:text-[#712B13]"}`}>
              {f}
            </button>
          ))}
        </div>
        <div className="mt-2">
          <label className="text-[13px] text-muted">Recall speed</label>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-[13px] text-brand">Immediately</span>
            <input type="range" min={1} max={5} defaultValue={2} className="flex-1" />
            <span className="text-[13px] text-accent">Never recalled</span>
          </div>
        </div>
        <div className="mt-3"><Button size="sm"><IconCheck size={14} /> Log Entry</Button></div>
      </Card>
    </div>
  );
}

const MOOD_ITEMS = [["Smiled / Laughed", "ti-mood-happy"], ["Quiet longer than usual", "ti-moon"], ["Seemed confused", "ti-help"], ["Anxious or restless", "ti-alert-triangle"], ["Engaged well", "ti-messages"], ["Withdrawn / isolated", "ti-user-minus"]] as const;

export function CGMoodView() {
  const [mood, setMood] = useState(6);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  return (
    <div>
      <SectionHead title="Mood & Behaviour" />
      <Card>
        <div className="font-medium mb-3">How were they today?</div>
        <div className="grid grid-cols-2 gap-2.5">
          {MOOD_ITEMS.map(([l], i) => (
            <button key={l} onClick={() => { const n = new Set(selected); n.has(i) ? n.delete(i) : n.add(i); setSelected(n); }}
              className={`px-4 py-2.5 rounded-[10px] border-[1.5px] cursor-pointer text-[13px] font-sans transition-all duration-200 ${selected.has(i) ? "border-accent bg-accent-light text-[#712B13]" : "border-border bg-card hover:border-accent hover:bg-accent-light"}`}>
              {l}
            </button>
          ))}
        </div>
        <div className="mt-4">
          <label className="text-[13px] text-muted block mb-1.5">Overall mood score today</label>
          <div className="flex items-center gap-3">
            <span className="text-xl">😞</span>
            <input type="range" min={1} max={10} value={mood} onChange={(e) => setMood(Number(e.target.value))} className="flex-1" />
            <span className="text-xl">😊</span>
            <span className="text-sm font-medium min-w-[36px]">{mood}/10</span>
          </div>
        </div>
        <div className="mt-3"><Button size="sm"><IconDeviceFloppy size={14} /> Save</Button></div>
      </Card>
    </div>
  );
}

const PHYSICAL_ITEMS = [["Went for a walk", "ti-walk"], ["Stepped out but came back confused", "ti-arrows-left-right"], ["Sat stationary for extended period", "ti-armchair"], ["Completed physical routine", "ti-check"], ["Skipped meals / activity", "ti-x"]] as const;

export function CGPhysicalView() {
  return (
    <div>
      <SectionHead title="Physical Activity" />
      <Card>
        <div className="font-medium mb-3">Today&apos;s physical observations</div>
        {PHYSICAL_ITEMS.map(([l]) => (
          <div key={l} className="flex items-center gap-3 p-3 bg-faint rounded-[10px] mb-2.5">
            <span className="flex-1 text-sm">{l}</span>
            <label className="relative inline-block w-10 h-[22px]">
              <input type="checkbox" className="opacity-0 w-0 h-0 peer" />
              <span className="absolute inset-0 bg-border rounded-[11px] cursor-pointer transition-colors peer-checked:bg-brand before:content-[''] before:absolute before:h-4 before:w-4 before:left-[3px] before:bottom-[3px] before:bg-white before:rounded-full before:transition-transform peer-checked:before:translate-x-[18px]" />
            </label>
          </div>
        ))}
        <div className="mt-3"><Button size="sm"><IconDeviceFloppy size={14} /> Save Today&apos;s Log</Button></div>
      </Card>
    </div>
  );
}

export function CGHistoryView() {
  const weekData = [2, 4, 1, 3, 5, 2, 1];
  return (
    <div>
      <SectionHead title="Trends" subtitle="Past 7 days at a glance" />
      <div className="grid grid-cols-4 max-sm:grid-cols-2 gap-3 mb-4">
        {[{ l: "Avg Forget Events/day", v: "2.4", c: "text-amber" }, { l: "Avg Mood Score", v: "6.8", c: "text-brand" }, { l: "Days with Walk", v: "5 / 7", c: "" }].map((m) => (
          <div key={m.l} className="bg-faint rounded-[10px] py-3.5 px-4">
            <div className="text-[11px] text-muted uppercase tracking-[0.5px] mb-1">{m.l}</div>
            <div className={`text-[26px] font-semibold ${m.c}`}>{m.v}</div>
          </div>
        ))}
      </div>
      <Card>
        <div className="font-medium mb-3">Memory slip events — last 7 days</div>
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => {
          const v = weekData[i];
          return (
            <div key={d} className="my-2">
              <div className="text-xs text-muted mb-[3px]">{d}</div>
              <div className="h-6 rounded flex items-center px-2.5" style={{ width: `${v * 34}px`, background: v >= 4 ? "var(--accent)" : v >= 2 ? "var(--amber)" : "var(--brand)" }}>
                <span className="text-xs font-medium text-white">{v}</span>
              </div>
            </div>
          );
        })}
      </Card>
    </div>
  );
}
