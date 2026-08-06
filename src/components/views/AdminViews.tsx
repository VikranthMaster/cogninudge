"use client";

import { IconPlus, IconEdit, IconDeviceFloppy } from "@tabler/icons-react";
import { ASSESSMENT_SETS } from "@/data/assessment-sets";
import { SectionHead, Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function AdmUsersView() {
  const users = [["Smt. Kamakshi", "Patient", "Jan 2024"], ["Ravi Nambiar MD", "Clinician", "Feb 2024"], ["Priya Rajan", "Caregiver", "Jan 2024"], ["Dr. A. Sharma", "Researcher", "Mar 2024"], ["Sys Admin 1", "Admin", "Dec 2023"]] as const;
  return (
    <div>
      <SectionHead title="User Management" />
      <Card>
        <div className="flex gap-2.5 mb-4">
          <input type="text" placeholder="Search by name or ID..." className="flex-1 px-3.5 py-2 border-[1.5px] border-border rounded-lg font-sans text-sm outline-none focus:border-brand" />
          <Button size="sm"><IconPlus size={14} /> Add User</Button>
        </div>
        <table className="w-full border-collapse text-[13px]">
          <thead><tr>{["Name", "Role", "Joined", "Status"].map((h) => (
            <th key={h} className="text-left font-medium px-3 py-2 border-b-[1.5px] border-border text-muted">{h}</th>
          ))}</tr></thead>
          <tbody>{users.map(([n, r, j]) => (
            <tr key={n} className="hover:bg-faint">
              <td className="px-3 py-2.5 border-b border-border">{n}</td>
              <td className="px-3 py-2.5 border-b border-border"><Badge variant="blue">{r}</Badge></td>
              <td className="px-3 py-2.5 border-b border-border text-muted">{j}</td>
              <td className="px-3 py-2.5 border-b border-border"><Badge variant="green">Active</Badge></td>
            </tr>
          ))}</tbody>
        </table>
      </Card>
    </div>
  );
}

export function AdmQuestionsView() {
  return (
    <div>
      <SectionHead title="Question Bank" />
      <Card>
        {ASSESSMENT_SETS.map((set) => (
          <div key={set.id} className="mb-5">
            <div className="font-semibold text-sm mb-2.5 text-brand">{set.name} — {set.label}</div>
            {set.questions.slice(0, 2).map((q, i) => (
              <div key={i} className="py-2.5 border-b border-border flex items-start gap-3">
                <Badge variant="blue">Q{i + 1}</Badge>
                <div className="flex-1 text-sm">{q.emoji} {q.q}</div>
                <Button variant="secondary" size="sm"><IconEdit size={14} /></Button>
              </div>
            ))}
          </div>
        ))}
        <div className="mt-3"><Button size="sm"><IconPlus size={14} /> Add Question</Button></div>
      </Card>
    </div>
  );
}

export function AdmGamesView() {
  const games = [["Memory Match", true], ["Sudoku", true], ["Word Association", false], ["Pattern Recall", true], ["Mental Maths", true]] as const;
  return (
    <div>
      <SectionHead title="Games Configuration" />
      <Card>
        {games.map(([n, on]) => (
          <div key={n} className="flex items-center py-3 border-b border-border gap-3">
            <label className="relative inline-block w-10 h-[22px]">
              <input type="checkbox" defaultChecked={on} className="opacity-0 w-0 h-0 peer" />
              <span className="absolute inset-0 bg-border rounded-[11px] cursor-pointer transition-colors peer-checked:bg-brand before:content-[''] before:absolute before:h-4 before:w-4 before:left-[3px] before:bottom-[3px] before:bg-white before:rounded-full before:transition-transform peer-checked:before:translate-x-[18px]" />
            </label>
            <span className="flex-1">{n}</span>
            <Badge variant={on ? "green" : "amber"}>{on ? "Enabled" : "Disabled"}</Badge>
          </div>
        ))}
      </Card>
    </div>
  );
}

export function AdmSettingsView() {
  const settings = [["Assessment reminder frequency", "Daily"], ["Auto-escalate on score <", "15"], ["Data retention period", "24 months"], ["Anonymisation threshold", "k=5 anonymity"]] as const;
  return (
    <div>
      <SectionHead title="App Settings" />
      <Card>
        {settings.map(([l, v]) => (
          <div key={l} className="flex items-center gap-3 py-3 border-b border-border">
            <span className="flex-1 text-sm">{l}</span>
            <input type="text" defaultValue={v} className="px-3 py-1.5 border border-border rounded-md font-sans text-[13px] w-[140px] outline-none focus:border-brand" />
          </div>
        ))}
        <div className="mt-4"><Button><IconDeviceFloppy size={16} /> Save Settings</Button></div>
      </Card>
    </div>
  );
}
