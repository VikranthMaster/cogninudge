"use client";

import { useState } from "react";
import {
  IconChevronDown,
  IconChevronUp,
  IconRefresh,
  IconInfoCircle,
} from "@tabler/icons-react";
import { AssessmentTimer } from "@/components/assessment/AssessmentTimer";
import { AssessmentImageCard } from "@/components/assessment/AssessmentImageCard";
import {
  useAce3Store,
  computeAce3Scores,
  addressTrialScore,
  type AddressTrial,
  SERIAL7_ANSWERS,
} from "@/store/ace3-store";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { AssessmentCutoff } from "@/data/assessment-sets";

const ACE3_CUTOFFS: AssessmentCutoff[] = [
  { score: 88, label: "Within normal range", emoji: "🌿", cls: "green" },
  { score: 82, label: "Mild concern", emoji: "🔍", cls: "amber" },
  { score: 0, label: "High concern — recommend referral", emoji: "📋", cls: "red" },
];

const NAMING_ITEMS = [
  "Hummingbird",
  "Rhinoceros",
  "Anchor",
  "Funnel",
  "Kangaroo",
  "Barrel",
  "Eagle",
  "Crowbar",
  "Stallion",
  "Steeple",
  "Seahorse",
  "Torch",
];

const RETROGRADE_QUESTIONS = [
  "I knew who the current Prime Minister is",
  "I knew the name of the monarch / head of state",
  "I knew when the Second World War ended",
  "I remembered where I was when I heard about 9/11",
];

function Section({
  title,
  score,
  max,
  open,
  onToggle,
  children,
}: {
  title: string;
  score: number;
  max: number;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const pct = max > 0 ? Math.round((score / max) * 100) : 0;
  const barColor = pct >= 70 ? "var(--brand)" : pct >= 40 ? "var(--amber)" : "var(--accent)";

  return (
    <div className="border border-border rounded-xl mb-3 overflow-hidden bg-card">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-3.5 bg-faint hover:bg-brand-light/40 transition-colors cursor-pointer border-none font-sans text-left"
      >
        <span className="font-medium text-[15px] text-text">{title}</span>
        <span className="flex items-center gap-3">
          <span className="text-sm font-semibold text-brand">
            {score} / {max}
          </span>
          {open ? <IconChevronUp size={18} /> : <IconChevronDown size={18} />}
        </span>
      </button>
      {open && (
        <div className="px-4 py-4 border-t border-border">
          <div className="h-1.5 bg-faint rounded mb-4 overflow-hidden">
            <div className="h-full rounded transition-all" style={{ width: `${pct}%`, background: barColor }} />
          </div>
          {children}
        </div>
      )}
    </div>
  );
}

function CheckRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2.5 py-1.5 cursor-pointer text-sm text-text">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 accent-brand"
      />
      {label}
    </label>
  );
}

function AddressFields({
  trial,
  onChange,
  label,
}: {
  trial: AddressTrial;
  onChange: (t: AddressTrial) => void;
  label: string;
}) {
  const fields: (keyof AddressTrial)[] = ["name", "number", "street", "town", "county"];
  const labels = [
    "I recalled the name correctly",
    "I recalled the number correctly",
    "I recalled the street correctly",
    "I recalled the town correctly",
    "I recalled the county correctly",
  ];

  return (
    <div className="mb-4 p-3 bg-faint rounded-lg">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-xs font-semibold text-brand">{addressTrialScore(trial)} / 7</span>
      </div>
      {fields.map((f, i) => (
        <CheckRow
          key={f}
          label={labels[i]}
          checked={trial[f]}
          onChange={(v) => onChange({ ...trial, [f]: v })}
        />
      ))}
    </div>
  );
}

function NumInput({
  label,
  value,
  onChange,
  min = 0,
  max = 7,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <label className="flex items-center gap-2 text-sm mt-2">
      {label}
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Math.min(max, Math.max(min, parseInt(e.target.value, 10) || 0)))}
        className="w-16 px-2 py-1 border border-border rounded-md text-sm"
      />
    </label>
  );
}

export function Ace3View({ onReset }: { onReset?: () => void }) {
  const store = useAce3Store();
  const scores = computeAce3Scores(store);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    attention: true,
    memory: false,
    fluency: false,
    language: false,
    visuospatial: false,
  });

  let band = ACE3_CUTOFFS[ACE3_CUTOFFS.length - 1];
  for (const c of ACE3_CUTOFFS) {
    if (scores.total >= c.score) {
      band = c;
      break;
    }
  }

  const bandColor =
    band.cls === "green" ? "var(--brand)" : band.cls === "amber" ? "var(--amber)" : "var(--accent)";

  const toggle = (key: string) =>
    setOpenSections((s) => ({ ...s, [key]: !s[key] }));

  const updateTrial = (idx: 0 | 1 | 2, trial: AddressTrial) => {
    const next = [...store.anterograde] as [AddressTrial, AddressTrial, AddressTrial];
    next[idx] = trial;
    useAce3Store.setState({ anterograde: next });
  };

  return (
    <div className="max-w-[720px]">
      <div className="bg-card border border-border rounded-2xl p-6 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-1">
          <h3 className="font-serif text-xl text-text">ACE-III Self-Assessment</h3>
          <Badge
            variant={band.cls === "green" ? "green" : band.cls === "amber" ? "amber" : "red"}
          >
            {band.label}
          </Badge>
        </div>
        <p className="text-[13px] text-muted mb-4">
          Addenbrooke&apos;s Cognitive Examination III · Self-report adaptation · 100 points total
        </p>
        <div className="text-center py-4 px-3 bg-faint rounded-xl">
          <div className="text-[36px] font-bold" style={{ color: bandColor }}>
            {scores.total}
            <span className="text-lg text-muted font-normal"> / 100</span>
          </div>
          <div className="text-xs text-muted mt-1">Your estimated ACE-III score</div>
        </div>
      </div>

      <Section
        title="A — Attention"
        score={scores.attention.got}
        max={scores.attention.max}
        open={openSections.attention}
        onToggle={() => toggle("attention")}
      >
        <h4 className="text-sm font-semibold mb-2">Orientation to time (5 pts)</h4>
        <p className="text-[13px] text-muted mb-2">Tick each one you got right without looking it up.</p>
        <CheckRow label="I knew the day of the week" checked={store.orientTime.day} onChange={(v) => useAce3Store.setState({ orientTime: { ...store.orientTime, day: v } })} />
        <CheckRow label="I knew today's date" checked={store.orientTime.date} onChange={(v) => useAce3Store.setState({ orientTime: { ...store.orientTime, date: v } })} />
        <CheckRow label="I knew the month" checked={store.orientTime.month} onChange={(v) => useAce3Store.setState({ orientTime: { ...store.orientTime, month: v } })} />
        <CheckRow label="I knew the year" checked={store.orientTime.year} onChange={(v) => useAce3Store.setState({ orientTime: { ...store.orientTime, year: v } })} />
        <CheckRow label="I knew the season" checked={store.orientTime.season} onChange={(v) => useAce3Store.setState({ orientTime: { ...store.orientTime, season: v } })} />

        <h4 className="text-sm font-semibold mt-4 mb-2">Orientation to place (5 pts)</h4>
        <CheckRow label="I knew which floor I'm on" checked={store.orientPlace.floor} onChange={(v) => useAce3Store.setState({ orientPlace: { ...store.orientPlace, floor: v } })} />
        <CheckRow label="I knew the name of this place" checked={store.orientPlace.place} onChange={(v) => useAce3Store.setState({ orientPlace: { ...store.orientPlace, place: v } })} />
        <CheckRow label="I knew what town/city I'm in" checked={store.orientPlace.town} onChange={(v) => useAce3Store.setState({ orientPlace: { ...store.orientPlace, town: v } })} />
        <CheckRow label="I knew what county I'm in" checked={store.orientPlace.county} onChange={(v) => useAce3Store.setState({ orientPlace: { ...store.orientPlace, county: v } })} />
        <CheckRow label="I knew what country I'm in" checked={store.orientPlace.country} onChange={(v) => useAce3Store.setState({ orientPlace: { ...store.orientPlace, country: v } })} />

        <h4 className="text-sm font-semibold mt-4 mb-2">Registration (3 pts)</h4>
        <p className="text-[13px] text-muted italic mb-2">
          Read these three words, then look away and try to repeat them: <strong>Lemon · Key · Ball</strong>
        </p>
        <CheckRow label="I repeated Lemon correctly" checked={store.regLemon} onChange={(v) => useAce3Store.setState({ regLemon: v })} />
        <CheckRow label="I repeated Key correctly" checked={store.regKey} onChange={(v) => useAce3Store.setState({ regKey: v })} />
        <CheckRow label="I repeated Ball correctly" checked={store.regBall} onChange={(v) => useAce3Store.setState({ regBall: v })} />

        <h4 className="text-sm font-semibold mt-4 mb-2">Serial 7 subtraction (5 pts)</h4>
        <p className="text-[13px] text-muted mb-2">Starting at 100, subtract 7 each time and enter your answers:</p>
        <div className="flex flex-wrap gap-3">
          {SERIAL7_ANSWERS.map((ans, i) => (
            <label key={i} className="text-sm flex items-center gap-1.5">
              {i === 0 ? "100 − 7 =" : "− 7 ="}
              <input
                type="number"
                value={store.serial7[i]}
                onChange={(e) => {
                  const next = [...store.serial7];
                  next[i] = e.target.value;
                  useAce3Store.setState({ serial7: next });
                }}
                className={`w-16 px-2 py-1 border rounded-md text-sm ${
                  store.serial7[i] && parseInt(store.serial7[i], 10) === ans
                    ? "border-brand bg-brand-light"
                    : "border-border"
                }`}
              />
            </label>
          ))}
        </div>

        <h4 className="text-sm font-semibold mt-4 mb-2">Spell WORLD backwards (1 pt)</h4>
        <input
          type="text"
          value={store.worldBackwards}
          onChange={(e) => useAce3Store.setState({ worldBackwards: e.target.value })}
          placeholder="Type WORLD spelled backwards..."
          className={`w-full max-w-xs px-3 py-2 border rounded-lg text-sm ${
            store.worldBackwards.trim().toUpperCase() === "DLROW"
              ? "border-brand bg-brand-light"
              : "border-border"
          }`}
        />
      </Section>

      <Section
        title="B — Memory"
        score={scores.memory.got}
        max={scores.memory.max}
        open={openSections.memory}
        onToggle={() => toggle("memory")}
      >
        <h4 className="text-sm font-semibold mb-2">Recall registration words (3 pts)</h4>
        <p className="text-[13px] text-muted mb-2">Without looking back — can you still remember Lemon, Key, and Ball?</p>
        <CheckRow label="I recalled Lemon" checked={store.recallLemon} onChange={(v) => useAce3Store.setState({ recallLemon: v })} />
        <CheckRow label="I recalled Key" checked={store.recallKey} onChange={(v) => useAce3Store.setState({ recallKey: v })} />
        <CheckRow label="I recalled Ball" checked={store.recallBall} onChange={(v) => useAce3Store.setState({ recallBall: v })} />

        <h4 className="text-sm font-semibold mt-4 mb-2">Retrograde memory (4 pts)</h4>
        <p className="text-[13px] text-muted mb-2">Tick each one you could answer from memory:</p>
        {RETROGRADE_QUESTIONS.map((q, i) => (
          <CheckRow
            key={i}
            label={q}
            checked={store.retrograde[i]}
            onChange={(v) => {
              const next = [...store.retrograde];
              next[i] = v;
              useAce3Store.setState({ retrograde: next });
            }}
          />
        ))}

        <h4 className="text-sm font-semibold mt-4 mb-2">Name and address recall (7 pts per trial)</h4>
        <AssessmentImageCard
          src="/ace3/images/address_card.png"
          alt="Name and address card"
          instruction="Study this name and address, then look away and try to repeat it from memory."
        />
        <AddressFields trial={store.anterograde[0]} onChange={(t) => updateTrial(0, t)} label="Trial 1 — how much did I remember?" />
        <AddressFields trial={store.anterograde[1]} onChange={(t) => updateTrial(1, t)} label="Trial 2 — how much did I remember?" />
        <AddressFields trial={store.anterograde[2]} onChange={(t) => updateTrial(2, t)} label="Trial 3 — how much did I remember?" />

        <h4 className="text-sm font-semibold mt-4 mb-2">Delayed recall (7 pts)</h4>
        <p className="text-[13px] text-muted mb-2">After completing other sections, try the name and address again:</p>
        <AddressFields
          trial={store.delayedRecall}
          onChange={(t) => useAce3Store.setState({ delayedRecall: t })}
          label="Delayed recall"
        />
      </Section>

      <Section
        title="C — Fluency"
        score={scores.fluency.got}
        max={scores.fluency.max}
        open={openSections.fluency}
        onToggle={() => toggle("fluency")}
      >
        <div className="mb-6">
          <p className="text-sm mb-1">
            Name as many words beginning with <strong>P</strong> as you can in 1 minute. No proper names.
          </p>
          <AssessmentTimer seconds={60} id="timer-p" />
          <textarea
            placeholder="Type your words here as you think of them..."
            className="w-full min-h-[80px] px-3 py-2 border border-border rounded-lg text-sm resize-y"
          />
          <NumInput
            label="Your score (0–7):"
            value={store.fluencyPScore}
            onChange={(v) => useAce3Store.setState({ fluencyPScore: v })}
            max={7}
          />
          <p className="score-hint">
            ≥18 words = 7pts | 14–17 = 6pts | 11–13 = 5pts | 8–10 = 4pts | 6–7 = 3pts | 4–5 = 2pts | 2–3 = 1pt | 0–1 = 0pts
          </p>
        </div>
        <div>
          <p className="text-sm mb-1">Name as many animals as you can in 1 minute.</p>
          <AssessmentTimer seconds={60} id="timer-animals" />
          <textarea
            placeholder="Type animals as you think of them..."
            className="w-full min-h-[80px] px-3 py-2 border border-border rounded-lg text-sm resize-y"
          />
          <NumInput
            label="Your score (0–7):"
            value={store.fluencyAnimalsScore}
            onChange={(v) => useAce3Store.setState({ fluencyAnimalsScore: v })}
            max={7}
          />
          <p className="score-hint">
            ≥22 = 7pts | 17–21 = 6pts | 14–16 = 5pts | 11–13 = 4pts | 9–10 = 3pts | 7–8 = 2pts | 5–6 = 1pt | &lt;5 = 0pts
          </p>
        </div>
      </Section>

      <Section
        title="D — Language"
        score={scores.language.got}
        max={scores.language.max}
        open={openSections.language}
        onToggle={() => toggle("language")}
      >
        <h4 className="text-sm font-semibold mb-2">3-step command (3 pts)</h4>
        <p className="text-[13px] text-muted mb-2">Grab a piece of paper and try these steps:</p>
        <CheckRow label="I picked up the paper" checked={store.cmdPaper} onChange={(v) => useAce3Store.setState({ cmdPaper: v })} />
        <CheckRow label="I folded it in half" checked={store.cmdFold} onChange={(v) => useAce3Store.setState({ cmdFold: v })} />
        <CheckRow label="I placed it on the floor" checked={store.cmdFloor} onChange={(v) => useAce3Store.setState({ cmdFloor: v })} />

        <h4 className="text-sm font-semibold mt-4 mb-2">Repetition (2 pts)</h4>
        <p className="text-[13px] text-muted mb-2">Say these phrases out loud — tick if you got them word-perfect:</p>
        <CheckRow label='I repeated "Above, beyond and below" correctly' checked={store.repAbove} onChange={(v) => useAce3Store.setState({ repAbove: v })} />
        <CheckRow label='I repeated "No ifs, ands or buts" correctly' checked={store.repNoIfs} onChange={(v) => useAce3Store.setState({ repNoIfs: v })} />

        <h4 className="text-sm font-semibold mt-4 mb-2">Naming (12 pts)</h4>
        <AssessmentImageCard
          src="/ace3/images/naming_figures.png"
          alt="ACE-III naming figures"
          instruction="Look at each picture and try to name it. Tick the ones you got right."
        />
        <div className="grid grid-cols-2 gap-1 mt-2">
          {NAMING_ITEMS.map((item, i) => (
            <CheckRow
              key={item}
              label={`I named this: ${item}`}
              checked={store.naming[i]}
              onChange={(v) => {
                const next = [...store.naming];
                next[i] = v;
                useAce3Store.setState({ naming: next });
              }}
            />
          ))}
        </div>

        <h4 className="text-sm font-semibold mt-4 mb-2">Reading (1 pt)</h4>
        <p className="text-sm italic mb-2">Read this and do what it says: &quot;Close your eyes&quot;</p>
        <CheckRow label="I read it and closed my eyes" checked={store.readCloseEyes} onChange={(v) => useAce3Store.setState({ readCloseEyes: v })} />

        <h4 className="text-sm font-semibold mt-4 mb-2">Writing (1 pt)</h4>
        <p className="text-[13px] text-muted mb-2">Write a complete sentence on paper — any sentence that makes sense.</p>
        <CheckRow label="I wrote a complete sentence" checked={store.writeSentence} onChange={(v) => useAce3Store.setState({ writeSentence: v })} />
        <textarea
          value={store.writeNotes}
          onChange={(e) => useAce3Store.setState({ writeNotes: e.target.value })}
          placeholder="Optional: paste or type the sentence you wrote..."
          className="w-full min-h-[60px] px-3 py-2 border border-border rounded-lg text-sm mt-2 resize-y"
        />

        <h4 className="text-sm font-semibold mt-4 mb-2">Verbal comprehension (7 pts)</h4>
        <NumInput
          label="Your score (0–7):"
          value={store.comprehensionScore}
          onChange={(v) => useAce3Store.setState({ comprehensionScore: v })}
          max={7}
        />
        <p className="score-hint">Estimate based on how confidently you understood and answered the language items above.</p>
      </Section>

      <Section
        title="E — Visuospatial"
        score={scores.visuospatial.got}
        max={scores.visuospatial.max}
        open={openSections.visuospatial}
        onToggle={() => toggle("visuospatial")}
      >
        <AssessmentImageCard
          src="/ace3/images/pentagons.png"
          alt="Overlapping pentagons"
          instruction="Copy this onto paper, then tick if your drawing looks right."
        >
          <CheckRow label="I copied both overlapping pentagons correctly" checked={store.pentagons} onChange={(v) => useAce3Store.setState({ pentagons: v })} />
        </AssessmentImageCard>

        <AssessmentImageCard
          src="/ace3/images/wire_cube.png"
          alt="Wire cube"
          instruction="Copy this 3D cube onto paper, then rate your drawing."
        >
          <NumInput label="Your score (0–2):" value={store.wireCubeScore} onChange={(v) => useAce3Store.setState({ wireCubeScore: v })} max={2} />
        </AssessmentImageCard>

        <h4 className="text-sm font-semibold mt-4 mb-2">Clock drawing (3 pts)</h4>
        <p className="text-[13px] text-muted italic mb-2">
          On paper, draw a clock face with all the numbers. Set the hands to <strong>10 past 5</strong>.
        </p>
        <CheckRow label="I drew a clock face (1 pt)" checked={store.clockFace} onChange={(v) => useAce3Store.setState({ clockFace: v })} />
        <CheckRow label="All numbers were in the right places (1 pt)" checked={store.clockNumbers} onChange={(v) => useAce3Store.setState({ clockNumbers: v })} />
        <CheckRow label="The hands show 10:05 (1 pt)" checked={store.clockHands} onChange={(v) => useAce3Store.setState({ clockHands: v })} />

        <h4 className="text-sm font-semibold mt-4 mb-2">Dot counting (4 pts)</h4>
        <p className="text-[13px] text-muted mb-2">Count the dots in each figure without pointing. Enter 1 if you got it right, 0 if not.</p>
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((n, i) => (
            <AssessmentImageCard
              key={n}
              src={`/ace3/images/dot_counting_${n}.png`}
              alt={`Dot counting figure ${n}`}
            >
              <NumInput
                label="Score:"
                value={store.dotScores[i]}
                onChange={(v) => {
                  const next = [...store.dotScores];
                  next[i] = v;
                  useAce3Store.setState({ dotScores: next });
                }}
                max={1}
              />
            </AssessmentImageCard>
          ))}
        </div>

        <AssessmentImageCard
          src="/ace3/images/fragmented_letters.png"
          alt="Fragmented letters"
          instruction="Try to identify each letter. How many did you get?"
        >
          <NumInput
            label="Your score (0–4):"
            value={store.fragmentedScore}
            onChange={(v) => useAce3Store.setState({ fragmentedScore: v })}
            max={4}
          />
        </AssessmentImageCard>
      </Section>

      <div className="flex gap-2.5 mt-4">
        <Button
          variant="secondary"
          onClick={() => {
            store.reset();
            onReset?.();
          }}
        >
          <IconRefresh size={16} />
          Reset ACE-III
        </Button>
      </div>

      <div className="mt-5 p-3.5 bg-blue-light rounded-[10px] text-xs text-[#0C447C] text-left">
        <IconInfoCircle size={14} className="inline mr-1" />
        <strong>Note:</strong> This is a self-report adaptation of ACE-III for personal screening only.
        It cannot replace a formal assessment by a trained clinician. © Cambridge University Press.
      </div>
    </div>
  );
}
