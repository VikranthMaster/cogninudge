"use client";

import { IconDeviceFloppy } from "@tabler/icons-react";
import { SectionHead, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

const RECENT_ENTRIES = [
  { text: "Remembered my grandson's football trophy story without any prompts!", time: "Today, 9:12 AM", dot: "brand" },
  { text: "Forgot where I kept my reading glasses for about 10 minutes", time: "Yesterday, 3:45 PM", dot: "amber" },
  { text: "Took a lovely 30-minute walk in the park", time: "2 days ago", dot: "brand" },
];

export function NotesView() {
  return (
    <div>
      <SectionHead title="My Notes" subtitle="Log how you're feeling, thoughts, or anything on your mind" />
      <Card>
        <textarea
          className="w-full border-[1.5px] border-border rounded-[10px] p-3 text-sm font-sans resize-y min-h-[100px] outline-none text-text bg-card focus:border-brand"
          placeholder="Write anything — a memory, how you're feeling today, something that made you smile..."
        />
        <div className="mt-2.5 flex justify-end">
          <Button size="sm">
            <IconDeviceFloppy size={14} />
            Save Note
          </Button>
        </div>
      </Card>
      <Card>
        <div className="font-medium mb-3">Recent entries</div>
        {RECENT_ENTRIES.map((entry, i) => (
          <div key={i} className="flex gap-3.5 py-3 border-b border-border last:border-b-0">
            <div
              className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                entry.dot === "amber" ? "bg-amber" : "bg-brand-mid"
              }`}
            />
            <div>
              <div className="text-sm leading-normal">{entry.text}</div>
              <div className="text-xs text-muted mt-0.5">{entry.time}</div>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
