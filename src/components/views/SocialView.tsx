"use client";

import { IconSend, IconHeart, IconMessageCircle } from "@tabler/icons-react";
import { SectionHead, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

const POSTS = [
  { i: "PR", n: "Priya R.", t: "2h ago", p: "Completed 10 days of brain games in a row! My memory match scores are improving!" },
  { i: "SN", n: "Sunder N.", t: "5h ago", p: "Had a brilliant walk with my daughter this morning. Remembered the name of every shop!" },
  { i: "MM", n: "Meena M.", t: "1d ago", p: "The jokes corner is the highlight of my day. Told my husband the nacho cheese one!" },
];

export function SocialView() {
  return (
    <div>
      <SectionHead title="Community" subtitle="You are not alone — connect, share, encourage" />
      <Card>
        <textarea
          className="w-full border-[1.5px] border-border rounded-[10px] p-3 text-sm font-sans resize-y min-h-[70px] outline-none text-text bg-card focus:border-brand"
          placeholder="Share a thought, a win, or just say hello..."
        />
        <div className="mt-2 text-right">
          <Button size="sm">
            <IconSend size={14} />
            Post
          </Button>
        </div>
      </Card>
      <Card>
        {POSTS.map((p) => (
          <div key={p.n} className="flex gap-3 py-3.5 border-b border-border last:border-b-0">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 bg-brand-light text-[#085041]">
              {p.i}
            </div>
            <div>
              <div className="text-sm font-medium">
                {p.n}{" "}
                <span className="text-xs text-muted font-normal">{p.t}</span>
              </div>
              <div className="text-[13px] text-muted mt-0.5">{p.p}</div>
              <div className="mt-1.5 flex gap-2">
                <Button variant="secondary" size="sm" className="!px-2.5 !py-1 !text-xs">
                  <IconHeart size={12} />
                  Like
                </Button>
                <Button variant="secondary" size="sm" className="!px-2.5 !py-1 !text-xs">
                  <IconMessageCircle size={12} />
                  Reply
                </Button>
              </div>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
