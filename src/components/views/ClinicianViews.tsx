"use client";

import { IconSearch, IconPlus } from "@tabler/icons-react";
import { SectionHead, Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function CLOverviewView() {
  return (
    <div>
      <SectionHead title="Patient Lookup" />
      <Card className="max-w-[480px]">
        <label className="text-[13px] text-muted block mb-1.5">CogniNudge Patient ID</label>
        <div className="flex gap-2">
          <input type="text" defaultValue="CS-2024-7742" className="flex-1 px-3.5 py-2.5 border-[1.5px] border-border rounded-lg font-sans text-sm outline-none focus:border-brand" />
          <Button><IconSearch size={16} /> Fetch</Button>
        </div>
      </Card>
      <Card>
        <div className="flex items-center gap-3.5 mb-4">
          <div className="w-[52px] h-[52px] rounded-full bg-brand-light text-[#085041] flex items-center justify-center text-lg font-semibold">SK</div>
          <div>
            <div className="text-[17px] font-medium">Smt. Kamakshi (anonymised)</div>
            <div className="text-[13px] text-muted">Age 72 · Female · Hyderabad · ID: CS-2024-7742</div>
            <Badge variant="amber" className="mt-1">Mild Cognitive Impairment — Watch</Badge>
          </div>
        </div>
        <div className="grid grid-cols-4 max-sm:grid-cols-2 gap-3">
          {[{ l: "Last Assessment", v: "3 days ago" }, { l: "Forget Events 7d", v: "17", c: "text-amber" }, { l: "Avg Mood", v: "6.2", c: "text-brand" }, { l: "Active Days", v: "5/7" }].map((m) => (
            <div key={m.l} className="bg-faint rounded-[10px] py-3.5 px-4">
              <div className="text-[11px] text-muted uppercase tracking-[0.5px] mb-1">{m.l}</div>
              <div className={`text-base font-semibold ${m.c || ""}`}>{m.v}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export function CLLogsView() {
  const rows = [["Today 7:44 PM", "Caregiver", "Repeated same question 3× in 20 min", "amber"], ["Today 8:32 AM", "Caregiver", "Forgot daughter's name briefly", "amber"], ["Yesterday 3:00 PM", "Patient", "Self-reported: forgot keys location", "green"], ["Yesterday 10:00 AM", "Patient", "Assessment — 12/30 score", "red"], ["3 days ago", "Caregiver", "Did not smile or engage for 4+ hours", "amber"]] as const;
  return (
    <div>
      <SectionHead title="Combined Logs" />
      <Card>
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr>{["Date/Time", "Source", "Event", "Severity"].map((h) => (
              <th key={h} className="text-left font-medium px-3 py-2 border-b-[1.5px] border-border text-muted">{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {rows.map(([t, s, e, c]) => (
              <tr key={t} className="hover:bg-faint">
                <td className="px-3 py-2.5 border-b border-border text-muted">{t}</td>
                <td className="px-3 py-2.5 border-b border-border"><Badge variant={c as "green" | "amber" | "red"}>{s}</Badge></td>
                <td className="px-3 py-2.5 border-b border-border">{e}</td>
                <td className="px-3 py-2.5 border-b border-border"><Badge variant={c as "green" | "amber" | "red"}>{c === "green" ? "Normal" : c === "amber" ? "Watch" : "Alert"}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

export function CLChartsView() {
  const domains = [["Cognitive", 42, "var(--accent)"], ["Memory", 55, "var(--amber)"], ["Mood / Social", 68, "var(--brand)"], ["Physical", 72, "var(--blue)"], ["Language", 61, "var(--purple)"]] as const;
  return (
    <div>
      <SectionHead title="Progress Charts" />
      <Card>
        <div className="font-medium mb-4">Domain scores vs 3 months ago</div>
        <div className="flex flex-col gap-3">
          {domains.map(([n, v, c]) => (
            <div key={n} className="grid grid-cols-[120px_1fr_48px] items-center gap-3">
              <span className="text-[13px] text-muted">{n}</span>
              <div className="h-3 bg-faint rounded-md overflow-hidden">
                <div className="h-full rounded-md transition-[width] duration-600" style={{ width: `${v}%`, background: c }} />
              </div>
              <span className="text-[13px] font-medium text-right">{v}%</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export function CLLifestyleView() {
  const items = [["ti-walk", "Daily 30-min walk", true], ["ti-moon", "Sleep hygiene — 7-8 hours", true], ["ti-salad", "Mediterranean diet", false], ["ti-puzzle", "Cognitive stimulation daily", true]] as const;
  return (
    <div>
      <SectionHead title="Lifestyle Recommendations" />
      <Card>
        {items.map(([_, t, p]) => (
          <div key={t} className="flex gap-3.5 py-3.5 border-b border-border items-center">
            <div className="flex-1 text-sm font-medium">{t}</div>
            <Badge variant={p ? "green" : "amber"}>{p ? "Pushed" : "Draft"}</Badge>
            <Button variant="secondary" size="sm">Edit</Button>
          </div>
        ))}
        <div className="mt-3"><Button size="sm"><IconPlus size={14} /> Add Recommendation</Button></div>
      </Card>
    </div>
  );
}

export function CLMedsView() {
  const meds = [["Donepezil", "5mg", "Once daily", "Active"], ["Vitamin B12", "500mcg", "Once daily", "Active"], ["Omega-3", "1000mg", "Twice daily", "Active"], ["Memantine", "10mg", "Twice daily", "Pending"]] as const;
  return (
    <div>
      <SectionHead title="Medication & Supplements" />
      <Card>
        <table className="w-full border-collapse text-[13px]">
          <thead><tr>{["Medication", "Dosage", "Frequency", "Status"].map((h) => (
            <th key={h} className="text-left font-medium px-3 py-2 border-b-[1.5px] border-border text-muted">{h}</th>
          ))}</tr></thead>
          <tbody>{meds.map(([m, d, f, s]) => (
            <tr key={m} className="hover:bg-faint">
              <td className="px-3 py-2.5 border-b border-border">{m}</td>
              <td className="px-3 py-2.5 border-b border-border">{d}</td>
              <td className="px-3 py-2.5 border-b border-border">{f}</td>
              <td className="px-3 py-2.5 border-b border-border"><Badge variant={s === "Active" ? "green" : "amber"}>{s}</Badge></td>
            </tr>
          ))}</tbody>
        </table>
        <div className="mt-3"><Button size="sm"><IconPlus size={14} /> Add Medication</Button></div>
      </Card>
    </div>
  );
}

export function CLTasksView() {
  const tasks = [["Log memory slips every evening", "Patient + Caregiver", "Active"], ["Record morning mood score", "Caregiver", "Active"], ["Note any repetition episodes", "Caregiver", "Active"], ["Complete daily cognitive game", "Patient", "Active"], ["Log weekly weight", "Patient", "Paused"]] as const;
  return (
    <div>
      <SectionHead title="Tracking Tasks" subtitle="Live on patient and caregiver screens" />
      <Card>
        {tasks.map(([t, w, s]) => (
          <div key={t} className="flex items-center gap-3 py-3 border-b border-border">
            <div className="flex-1">
              <div className="text-sm">{t}</div>
              <div className="text-xs text-muted">{w}</div>
            </div>
            <Badge variant={s === "Active" ? "green" : "amber"}>{s}</Badge>
            <Button variant="secondary" size="sm">Edit</Button>
          </div>
        ))}
        <div className="mt-3"><Button size="sm"><IconPlus size={14} /> Assign New Task</Button></div>
      </Card>
    </div>
  );
}
