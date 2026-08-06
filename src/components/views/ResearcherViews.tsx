"use client";

import { IconDownload, IconShieldCheck } from "@tabler/icons-react";
import { SectionHead, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export function ResCohortView() {
  const domains = [["Cognitive (general)", 62, "var(--accent)"], ["Short-term memory", 48, "var(--amber)"], ["Language fluency", 71, "var(--brand)"], ["Spatial awareness", 55, "var(--blue)"], ["Executive function", 44, "var(--purple)"]] as const;
  return (
    <div>
      <SectionHead title="Cohort Overview" subtitle="All PII removed" />
      <div className="grid grid-cols-4 max-sm:grid-cols-2 gap-3 mb-4">
        {[{ l: "Total Participants", v: "1,247" }, { l: "Active This Week", v: "892", c: "text-brand" }, { l: "Avg Age", v: "68.4" }, { l: "MCI Detected", v: "23%", c: "text-amber" }].map((m) => (
          <div key={m.l} className="bg-faint rounded-[10px] py-3.5 px-4">
            <div className="text-[11px] text-muted uppercase tracking-[0.5px] mb-1">{m.l}</div>
            <div className={`text-[26px] font-semibold ${m.c || ""}`}>{m.v}</div>
          </div>
        ))}
      </div>
      <Card>
        <div className="font-medium mb-4">Decline rate by domain</div>
        <div className="flex flex-col gap-3">
          {domains.map(([n, v, c]) => (
            <div key={n} className="grid grid-cols-[1fr_1fr_48px] items-center gap-3">
              <span className="text-xs text-muted">{n}</span>
              <div className="h-3 bg-faint rounded-md overflow-hidden">
                <div className="h-full rounded-md" style={{ width: `${v}%`, background: c }} />
              </div>
              <span className="text-[13px] font-medium text-right">{v}%</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export function ResPatternsView() {
  const patterns = [["Misplacing objects", 68], ["Forgetting names", 61], ["Date/time confusion", 54], ["Repeating questions", 42], ["Mid-sentence word loss", 38]] as const;
  const ageBands = [["60-64", "234", "11%", "24.2"], ["65-69", "412", "19%", "21.8"], ["70-74", "381", "28%", "18.4"], ["75+", "220", "41%", "15.1"]] as const;
  return (
    <div>
      <SectionHead title="Symptom Patterns" />
      <Card>
        <div className="font-medium mb-3">Most frequently logged forget events (cohort)</div>
        {patterns.map(([l, v]) => (
          <div key={l} className="my-2">
            <div className="text-xs text-muted mb-[3px]">{l}</div>
            <div className="h-6 rounded flex items-center px-2.5" style={{ width: `${v * 3}px`, background: "var(--brand)" }}>
              <span className="text-xs font-medium text-white">{v}%</span>
            </div>
          </div>
        ))}
      </Card>
      <Card>
        <table className="w-full border-collapse text-[13px]">
          <thead><tr>{["Age Band", "Count", "MCI Rate", "Avg Score"].map((h) => (
            <th key={h} className="text-left font-medium px-3 py-2 border-b-[1.5px] border-border text-muted">{h}</th>
          ))}</tr></thead>
          <tbody>{ageBands.map((r) => (
            <tr key={r[0]} className="hover:bg-faint">{r.map((c) => <td key={c} className="px-3 py-2.5 border-b border-border">{c}</td>)}</tr>
          ))}</tbody>
        </table>
      </Card>
    </div>
  );
}

export function ResExportView() {
  const exports = [["Full cohort dataset (anonymised)", "1,247 records · Updated daily"], ["Assessment scores only", "All assessment types, no PII"], ["Caregiver observation logs", "Anonymised event logs"], ["Longitudinal trend data", "Monthly aggregates"]] as const;
  return (
    <div>
      <SectionHead title="Data Export" subtitle="DPDP Act 2023 compliant — no PII included" />
      <Card>
        {exports.map(([t, d]) => (
          <div key={t} className="flex items-center gap-3.5 py-3 border-b border-border">
            <div className="flex-1">
              <div className="text-sm font-medium">{t}</div>
              <div className="text-xs text-muted">{d}</div>
            </div>
            <Button variant="secondary" size="sm"><IconDownload size={14} /> CSV</Button>
            <Button variant="secondary" size="sm"><IconDownload size={14} /> JSON</Button>
          </div>
        ))}
        <div className="mt-3.5 p-3 bg-blue-light rounded-[10px] text-[13px] text-[#0C447C]">
          <IconShieldCheck size={14} className="inline mr-1" />
          All exports are DPDP Act 2023 compliant. No names, contact details, or device IDs included.
        </div>
      </Card>
    </div>
  );
}
