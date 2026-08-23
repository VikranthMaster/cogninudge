"use client"
import { useEffect, useId, useRef, useState, useTransition } from "react";
import {
  IconChevronDown,
  IconChevronUp,
  IconRefresh,
  IconInfoCircle,
} from "@tabler/icons-react";
import { AssessmentTimer } from "@/components/assessment/AssessmentTimer";
import { AssessmentImageCard } from "@/components/assessment/AssessmentImageCard";
import { AudioRecorder } from "@/components/assessment/AudioRecorder";
import { DrawingCanvas } from "@/components/assessment/DrawingCanvas";
import { PictureChoiceQuestion } from "@/components/assessment/PictureChoiceQuestion";
import { SpeakerButton } from "@/components/assessment/SpeakerButton";
import { ThreeStepCommand } from "@/components/assessment/ThreeStepCommand";
import {
  useAce3Store,
  computeAce3Scores,
  addressTrialScore,
  type AddressTrial,
  SERIAL7_ANSWERS,
} from "@/store/ace3-store";
import { scoreOrientationPlace, scoreOrientationTime } from "@/lib/orientation-scoring";
import { saveAnswer } from "@/lib/actions/answers";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { AssessmentCutoff } from "@/data/assessment-sets";
import { scoreSentence, scoreSpeechText } from "@/lib/actions/ai-scoring";
import toast from "react-hot-toast";

const ACE3_CUTOFFS: AssessmentCutoff[] = [
  { score: 88, label: "Within normal range", emoji: "🌿", cls: "green" },
  { score: 82, label: "Mild concern", emoji: "🔍", cls: "amber" },
  { score: 0, label: "High concern — recommend referral", emoji: "📋", cls: "red" },
];

const NAMING_GRID = [
  { id: "naming-01", label: "Book", alternates: [] as string[] },
  { id: "naming-02", label: "Spoon", alternates: [] as string[] },
  { id: "naming-03", label: "Goat", alternates: [] as string[] },
  { id: "naming-04", label: "Candle", alternates: [] as string[] },
  { id: "naming-05", label: "Flag", alternates: ["indian flag"] },
  { id: "naming-06", label: "Camel", alternates: [] as string[] },
  { id: "naming-07", label: "Sickle", alternates: ["hook", "crowbar"] },
  { id: "naming-08", label: "Giraffe", alternates: [] as string[] },
  { id: "naming-09", label: "Drum", alternates: [] as string[] },
  { id: "naming-10", label: "Umbrella", alternates: [] as string[] },
  { id: "naming-11", label: "Pig", alternates: [] as string[] },
  { id: "naming-12", label: "Crocodile", alternates: ["alligator"] },
];

const POINTING_QUESTIONS = [
  { prompt: "Point to the one which is used in rain", correctId: "naming-10" },
  { prompt: "Point to the one which emits light", correctId: "naming-04" },
  { prompt: "Point to the one which is associated with farming", correctId: "naming-07" },
  { prompt: "Point to the one which is found in desserts", correctId: "naming-05" },
];

const RETROGRADE_QUESTIONS = [
  "who is the current Prime Minister?",
  "who is the current Chief Minister of Telangana?",
  "Name the actor who was hero in the flim 'Mera Naam Joker'",
  "Name the father of the nation",
];

const RETROGRADE_ANSWERS = [
  "Narendra Modi",
  "Revanth Reddy",
  "Raj Kapoor",
  "Mahatma Gandhi",
];

const ORIENT_TIME_LABELS: Record<"day" | "date" | "month" | "year" | "season", string> = {
  day: "Day of the week",
  date: "Today's date",
  month: "Month",
  year: "Year",
  season: "Season",
};

const ORIENT_PLACE_LABELS = {
  floor: "Which floor I'm on",
  place: "Name of this place",
  town: "Town/city",
  county: "County/state",
  country: "Country",
} as const;

const REGISTRATION_REMINDER =
  "Try to remember them because I'm going to ask you later.";

function scoreWorldBackwards(result: { score: number; max: number; transcript: string }) {
  const allLettersCorrect = result.max > 0 && result.score === result.max;
  const normalized = result.transcript.replace(/\s+/g, "").toUpperCase();
  return allLettersCorrect || normalized === "DLROW" ? 1 : 0;
}


/** Unified fluency scoring table from the Indian-English ACE-III PDF.
 *  Same table for both P-words and Animals. */
function ace3FluencyScore(count: number) {
  if (count > 14) return 7;
  if (count >= 11) return 6;
  if (count >= 8) return 5;
  if (count >= 6) return 4;
  if (count >= 3) return 3;
  if (count === 2) return 2;
  if (count === 1) return 1;
  return 0;
}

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

function NoSuggestInput({
  label,
  value,
  onChange,
  onFocus,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onFocus?: () => void;
  hint?: string;
}) {
  // Chrome ignores autocomplete="off" on address-like fields.
  // useId() produces an SSR-safe stable ID that avoids hydration mismatches.
  const id = useId();
  const nameAttr = `nsg_${id}`;
  
  const [localValue, setLocalValue] = useState(value);
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  return (
    <label className="block py-1.5 text-sm text-text">
      <span className="mb-1 block">{label}</span>
      {hint && <span className="mb-1 block text-xs text-muted">{hint}</span>}
      <input
        type="text"
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        onBlur={() => onChange(localValue)}
        onFocus={onFocus}
        name={nameAttr}
        autoComplete="new-password"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        data-form-type="other"
        data-lpignore="true"
        className="w-full max-w-xs px-3 py-2 border border-border rounded-lg text-sm"
      />
    </label>
  );
}

function Serial7Input({
  value,
  onChange,
  isCorrect,
}: {
  value: string;
  onChange: (v: string) => void;
  isCorrect: boolean;
}) {
  const [localValue, setLocalValue] = useState(value);
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  return (
    <input
      type="text"
      value={localValue}
      onChange={(e) => setLocalValue(e.target.value)}
      onBlur={() => onChange(localValue)}
      className={`w-16 px-2 py-1 border rounded-md text-sm ${
        isCorrect ? "border-brand bg-brand-light" : "border-border"
      }`}
    />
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

const correctNumber = [8, 10, 7, 9]


function AddressFields({
  trial,
  onChange,
  label,
  onBegin,
  showScore = false,
}: {
  trial: AddressTrial;
  onChange: (t: AddressTrial) => void;
  label: string;
  onBegin?: () => void;
  showScore?: boolean;
}) {
  const fields: (keyof AddressTrial)[] = [
    "firstName",
    "lastName",
    "number",
    "street",
    "town",
    "city",
  ];
  const labels = ["First name", "Last name", "House number", "Street", "Area/Town", "City"];

  return (
    <div className="mb-4 p-3 bg-faint rounded-lg">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium">{label}</span>
        {showScore && (
          <span className="text-xs font-semibold text-brand">{addressTrialScore(trial)} / 7</span>
        )}
      </div>
      {fields.map((f, i) => (
        <NoSuggestInput
          key={f}
          label={labels[i]}
          value={trial[f]}
          onFocus={onBegin}
          onChange={(v) => {
            onBegin?.();
            onChange({ ...trial, [f]: v });
          }}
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
  const [isPending, startTransition] = useTransition();
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    attention: true,
    memory: false,
    fluency: false,
    language: false,
    visuospatial: false,
  });
  const [fluencyPText, setFluencyPText] = useState("");
  const [fluencyAnimalsText, setFluencyAnimalsText] = useState("");
  const [fluencyPActive, setFluencyPActive] = useState(false);
  const [fluencyAnimalsActive, setFluencyAnimalsActive] = useState(false);
  const [addressCardHidden, setAddressCardHidden] = useState(false);
  const fluencyPTextRef = useRef("");
  const fluencyAnimalsTextRef = useRef("");
  fluencyPTextRef.current = fluencyPText;
  fluencyAnimalsTextRef.current = fluencyAnimalsText;
  const [answer, setAnswer] = useState<string[]>(Array(4).fill(""));
  const [letters, setLetters] = useState<string[]>(Array(4).fill(""));
  const correctLetters = ["k", "m", "a", "t"]
  const [retrogradeAnswers, setRetrogradeAnswers] = useState<string[]>(Array(4).fill(""));

  useEffect(() => {
    if (!navigator.geolocation) {
      useAce3Store.setState({ geoDenied: true });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
            { headers: { "User-Agent": "CogniNudge/1.0 (ACE-III self-assessment)" } }
          );
          if (!response.ok) throw new Error("reverse geocode failed");
          const data = (await response.json()) as {
            address?: {
              city?: string;
              town?: string;
              village?: string;
              state?: string;
              country?: string;
            };
          };
          const addr = data.address ?? {};
          useAce3Store.setState({
            geoPlace: {
              town: addr.city ?? addr.town ?? addr.village ?? "",
              county: addr.state ?? "",
              country: addr.country ?? "",
            },
            geoDenied: false,
          });
        } catch {
          useAce3Store.setState({ geoDenied: true, geoPlace: null });
        }
      },
      () => useAce3Store.setState({ geoDenied: true, geoPlace: null }),
      { enableHighAccuracy: false, timeout: 10000 }
    );
  }, []);

  const orientTimeScore = scoreOrientationTime(store.orientTime);
  const orientPlaceScore = scoreOrientationPlace(store.orientPlace, store.geoPlace, store.geoDenied);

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
    if (idx === 2) {
      void saveAnswer(
        "ace3:anterograde-trial-3",
        JSON.stringify({ ...trial, score: addressTrialScore(trial) })
      );
    }
  };

  const hideAddressCard = () => {
    if (!addressCardHidden) setAddressCardHidden(true);
  };

  return (
    <div className="max-w-4xl mx-auto w-full">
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
          Addenbrooke&apos;s Cognitive Examination III · Self-report adaptation · {scores.attention.max + scores.memory.max + scores.fluency.max + scores.language.max + scores.visuospatial.max} points total
        </p>
        <div className="text-center py-4 px-3 bg-faint rounded-xl">
          <div className="text-[36px] font-bold" style={{ color: bandColor }}>
            {scores.total}
            <span className="text-lg text-muted font-normal"> / {scores.attention.max + scores.memory.max + scores.fluency.max + scores.language.max + scores.visuospatial.max}</span>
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
        <p className="text-[13px] text-muted mb-2">
          Type your answers without looking them up. Score: {orientTimeScore} / 5
        </p>
        {(Object.keys(ORIENT_TIME_LABELS) as Array<keyof typeof ORIENT_TIME_LABELS>).map((key) => (
          <NoSuggestInput
            key={key}
            label={ORIENT_TIME_LABELS[key]}
            value={store.orientTime[key]}
            onChange={(v) => useAce3Store.setState({ orientTime: { ...store.orientTime, [key]: v } })}
          />
        ))}

        <h4 className="text-sm font-semibold mt-4 mb-2">Orientation to place (5 pts)</h4>
        <p className="text-[13px] text-muted mb-2">Score: {orientPlaceScore} / 5</p>
        {store.geoDenied && (
          <p className="text-xs text-muted mb-2">
            Location not verified — enable location access for automatic scoring of town, county, and country.
          </p>
        )}
        <NoSuggestInput
          label={ORIENT_PLACE_LABELS.floor}
          hint="Self-reported, not verified"
          value={store.orientPlace.floor}
          onChange={(v) => useAce3Store.setState({ orientPlace: { ...store.orientPlace, floor: v } })}
        />
        <NoSuggestInput
          label={ORIENT_PLACE_LABELS.place}
          hint="Self-reported, not verified"
          value={store.orientPlace.place}
          onChange={(v) => useAce3Store.setState({ orientPlace: { ...store.orientPlace, place: v } })}
        />
        <NoSuggestInput
          label={ORIENT_PLACE_LABELS.town}
          value={store.orientPlace.town}
          onChange={(v) => useAce3Store.setState({ orientPlace: { ...store.orientPlace, town: v } })}
        />
        <NoSuggestInput
          label={ORIENT_PLACE_LABELS.county}
          value={store.orientPlace.county}
          onChange={(v) => useAce3Store.setState({ orientPlace: { ...store.orientPlace, county: v } })}
        />
        <NoSuggestInput
          label={ORIENT_PLACE_LABELS.country}
          value={store.orientPlace.country}
          onChange={(v) => useAce3Store.setState({ orientPlace: { ...store.orientPlace, country: v } })}
        />

        <h4 className="text-sm font-semibold mt-4 mb-2">Registration (3 pts)</h4>
        <p className="text-[13px] text-muted mb-2">
          Press play to hear the words, then record yourself repeating all three. Remember the three words i'll ask you again later
        </p>
        {[1, 2, 3].map((trial) => (
          <div key={trial} className="mb-3 p-3 rounded-xl bg-faint border border-border">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-semibold">
                Trial {trial}
                {trial === 1 ? " (scored)" : " (practice)"}
              </span>
              <SpeakerButton words={["Lemon", "Key", "Ball"]} />
            </div>
            <AudioRecorder
              setId="ace3"
              qIdx={`registration-trial-${trial}`}
              label="Repeat the three words"
              showScore={trial === 1}
              voiceConfig={{
                mode: "word_list_recall",
                targets: ["lemon", "key", "ball"],
                maxScore: 3,
              }}
              onScored={(result) => {
                if (trial === 1) {
                  useAce3Store.setState({
                    registrationRecall: { transcript: result.transcript, score: result.score },
                  });
                }
              }}
            />
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-border bg-white px-3 py-2">
              <p className="flex-1 text-[13px] text-muted italic">{REGISTRATION_REMINDER}</p>
              <SpeakerButton words={[REGISTRATION_REMINDER]} label="Play" />
            </div>
          </div>
        ))}

        <h4 className="text-sm font-semibold mt-4 mb-2">Serial 7 subtraction (5 pts)</h4>
        <p className="text-[13px] text-muted mb-2">Starting at 100, subtract 7 each time and enter your answers:</p>
        <div className="flex flex-wrap gap-3">
          {SERIAL7_ANSWERS.map((ans, i) => (
            <label key={i} className="text-sm flex items-center gap-1.5">
              {i === 0 ? "100 − 7 =" : "− 7 ="}
              <Serial7Input
                value={store.serial7[i] ?? ""}
                onChange={(v) => {
                  const next = [...store.serial7];
                  next[i] = v;
                  useAce3Store.setState({ serial7: next });
                }}
                isCorrect={store.serial7[i] ? parseInt(store.serial7[i], 10) === ans : false}
              />
            </label>
          ))}
        </div>

        <h4 className="text-sm font-semibold mt-4 mb-2">Spell WORLD backwards (1 pt)</h4>
        <p className="text-[13px] text-muted mb-2">
          Speak each letter of WORLD spelled backwards aloud.
        </p>
        <AudioRecorder
          setId="ace3"
          qIdx="world-backwards"
          label="Spell WORLD backwards"
          voiceConfig={{
            mode: "spelled_word",
            target: "DLROW",
            maxScore: 1,
          }}
          mapDisplayScore={(result) => ({
            score: scoreWorldBackwards(result),
            max: 1,
          })}
          onScored={(result) => {
            useAce3Store.setState({
              worldBackwards: {
                transcript: result.transcript,
                score: scoreWorldBackwards(result),
              },
            });
          }}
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
        <p className="text-[13px] text-muted mb-2">Without looking back — can you tell me the three words I asked you to remember earlier?</p>
        <AudioRecorder
          setId="ace3"
          qIdx="delayed-word-recall"
          label="Recall all three words"
          voiceConfig={{
            mode: "word_list_recall",
            targets: ["lemon", "key", "ball"],
            maxScore: 3,
          }}
          onScored={(result) =>
            useAce3Store.setState({
              delayedWordRecall: { transcript: result.transcript, score: result.score },
            })
          }
        />

        <h4 className="text-sm font-semibold mt-4 mb-2">Retrograde memory (4 pts)</h4>
        <p className="text-[13px] text-muted mb-2">Type your answers from memory:</p>
        <div className="space-y-3">
          {RETROGRADE_QUESTIONS.map((q, i) => (
            <label key={i} className="block">
              <span className="block text-sm text-text mb-1">{q}</span>
              <input
                className="w-full px-3 py-2 border rounded-lg text-sm"
                type="text"
                value={retrogradeAnswers[i] ?? ""}
                placeholder="Your answer..."
                name={`retro_recall_${i}`}
                autoComplete="new-password"
                autoCorrect="off"
                data-form-type="other"
                data-lpignore="true"
                onChange={(e) => {
                  const value = e.target.value;
                  const nextAnswer = [...retrogradeAnswers];
                  nextAnswer[i] = value;
                  setRetrogradeAnswers(nextAnswer);
                }}
                onBlur={(e) => {
                  const value = e.target.value;
                  const nextScores = [...useAce3Store.getState().retrograde];
                  nextScores[i] =
                    value.trim().toLowerCase() === RETROGRADE_ANSWERS[i].toLowerCase() ? 1 : 0;
                  useAce3Store.setState({ retrograde: nextScores });
                }}
              />
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">
          Score: {store.retrograde.reduce((a, b) => a + b, 0)} / 4
        </p>

        <h4 className="text-sm font-semibold mt-4 mb-2">Name and address recall (7 pts — Trial 3 only)</h4>
        <p className="text-[13px] text-muted mb-2">
          I&apos;m going to give you a name and address and I&apos;d like you to repeat the name and
          address after me. So you have a chance to learn, we&apos;ll be doing that 3 times. I&apos;ll
          ask you the name and address later.
        </p>
        {!addressCardHidden && (
          <AssessmentImageCard
            src="/ace3/images/address_card.png"
            alt="Name and address card"
            instruction="Study this name and address, then look away and try to repeat it from memory."
          />
        )}
        <AddressFields
          trial={store.anterograde[0]}
          onChange={(t) => updateTrial(0, t)}
          onBegin={hideAddressCard}
          label="Trial 1"
        />
        <AddressFields
          trial={store.anterograde[1]}
          onChange={(t) => updateTrial(1, t)}
          onBegin={hideAddressCard}
          label="Trial 2"
        />
        <AddressFields
          trial={store.anterograde[2]}
          onChange={(t) => updateTrial(2, t)}
          onBegin={hideAddressCard}
          label="Trial 3"
          showScore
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
          <AssessmentTimer
            seconds={60}
            id="timer-p"
            onStart={() => {
              setFluencyPText("");
              setFluencyPActive(true);
            }}
            onComplete={() => {
              setFluencyPActive(false);
              startTransition(async () => {
                try {
                  const result = await scoreSpeechText(fluencyPTextRef.current, "ace3", "fluency-p", {
                    mode: "fluency",
                    letter: "P",
                    maxScore: 7,
                  });
                  useAce3Store.setState({
                    fluencyPScore: ace3FluencyScore(result.detail.valid_word_count ?? 0),
                    fluencyPWordList: fluencyPTextRef.current,
                  });
                  void saveAnswer("ace3:fluency-p-words", fluencyPTextRef.current);
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : "Automatic fluency scoring failed");
                }
              });
            }}
          />
          <textarea
            value={fluencyPText}
            onChange={(e) => setFluencyPText(e.target.value)}
            disabled={!fluencyPActive}
            placeholder="Type your words here as you think of them..."
            className="w-full min-h-[80px] px-3 py-2 border border-border rounded-lg text-sm resize-y disabled:bg-faint disabled:cursor-not-allowed"
          />
          <p className="mt-2 text-sm font-medium text-brand">
            Score: {store.fluencyPScore} / 7
          </p>
          <p className="score-hint">
            &gt;14 = 7 | 11–14 = 6 | 8–10 = 5 | 6–7 = 4 | 3–5 = 3 | 2 = 2 | 1 = 1 | 0 = 0
          </p>
        </div>
        <div>
          <p className="text-sm mb-1">Name as many animals as you can in 1 minute.</p>
          <AssessmentTimer
            seconds={60}
            id="timer-animals"
            onStart={() => {
              setFluencyAnimalsText("");
              setFluencyAnimalsActive(true);
            }}
            onComplete={() => {
              setFluencyAnimalsActive(false);
              startTransition(async () => {
                try {
                  const result = await scoreSpeechText(
                    fluencyAnimalsTextRef.current,
                    "ace3",
                    "fluency-animals",
                    {
                      mode: "fluency",
                      category: "animals",
                      maxScore: 7,
                    }
                  );
                  useAce3Store.setState({
                    fluencyAnimalsScore: ace3FluencyScore(result.detail.valid_word_count ?? 0),
                    fluencyAnimalsWordList: fluencyAnimalsTextRef.current,
                  });
                  void saveAnswer("ace3:fluency-animals-words", fluencyAnimalsTextRef.current);
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : "Automatic fluency scoring failed");
                }
              });
            }}
          />
          <textarea
            value={fluencyAnimalsText}
            onChange={(e) => setFluencyAnimalsText(e.target.value)}
            disabled={!fluencyAnimalsActive}
            placeholder="Type animals as you think of them..."
            className="w-full min-h-[80px] px-3 py-2 border border-border rounded-lg text-sm resize-y disabled:bg-faint disabled:cursor-not-allowed"
          />
          <p className="mt-2 text-sm font-medium text-brand">
            Score: {store.fluencyAnimalsScore} / 7
          </p>
          <p className="score-hint">
            &gt;14 = 7 | 11–14 = 6 | 8–10 = 5 | 6–7 = 4 | 3–5 = 3 | 2 = 2 | 1 = 1 | 0 = 0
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
        <p className="text-[13px] text-muted mb-2">
          Interact with the pencil and paper icons below following each instruction.
        </p>
        <ThreeStepCommand />

        <h4 className="text-sm font-semibold mt-4 mb-2">Repetition — phrases (2 pts)</h4>
        <p className="text-[13px] text-muted mb-2">Say these phrases out loud — tick if you got them word-perfect:</p>
        <div className="space-y-3">
          <AudioRecorder
            setId="ace3"
            qIdx="rep-above"
            label='Repeat exactly: "Above, beyond and below"'
            voiceConfig={{ mode: "exact_phrase", target: "Above, beyond and below", maxScore: 1 }}
            onScored={(result) => useAce3Store.setState({ repAbove: result.score === 1 })}
          />
          <AudioRecorder
            setId="ace3"
            qIdx="rep-no-ifs"
            label='Repeat exactly: "No ifs, ands or buts"'
            voiceConfig={{ mode: "exact_phrase", target: "No ifs, ands or buts", maxScore: 1 }}
            onScored={(result) => useAce3Store.setState({ repNoIfs: result.score === 1 })}
          />
        </div>

        <h4 className="text-sm font-semibold mt-4 mb-2">Repetition — words (2 pts)</h4>
        <p className="text-[13px] text-muted mb-2">
          Repeat each word after hearing/reading it. Score: 2 if all 4 correct, 1 if 3 correct, 0 if ≤2.
        </p>
        <div className="space-y-3">
          {(["caterpillar", "eccentricity", "unintelligible", "statistician"] as const).map(
            (word, i) => (
              <AudioRecorder
                key={word}
                setId="ace3"
                qIdx={`rep-word-${i}`}
                label={`Repeat: "${word}"`}
                voiceConfig={{ mode: "exact_phrase", target: word, maxScore: 1 }}
                onScored={(result) => {
                  const prev = useAce3Store.getState();
                  const transcripts = [...prev.repWordTranscripts];
                  while (transcripts.length < 4) transcripts.push("");
                  transcripts[i] = result.transcript;

                  const wordScores = [...prev.repWordScoresArr];
                  wordScores[i] = result.score;
                  const correctCount = wordScores.reduce((a, b) => a + b, 0);
                  const score = correctCount >= 4 ? 2 : correctCount === 3 ? 1 : 0;

                  useAce3Store.setState({
                    repWordScore: score,
                    repWordScoresArr: wordScores,
                    repWordTranscripts: transcripts,
                  });
                }}
              />
            )
          )}
          <p className="text-xs text-muted">
            Score: {store.repWordScore} / 2 — (4/4 correct = 2, 3/4 = 1, ≤2/4 = 0)
          </p>
        </div>

        <h4 className="text-sm font-semibold mt-4 mb-2">Repetition — idioms (2 pts)</h4>
        <p className="text-[13px] text-muted mb-2">Repeat each phrase exactly:</p>
        <div className="space-y-3">
          <AudioRecorder
            setId="ace3"
            qIdx="rep-glitters"
            label='Repeat exactly: "All that glitters is not gold"'
            voiceConfig={{ mode: "exact_phrase", target: "All that glitters is not gold", maxScore: 1 }}
            onScored={(result) => useAce3Store.setState({ repGlitters: result.score === 1 })}
          />
          <AudioRecorder
            setId="ace3"
            qIdx="rep-stitch"
            label='Repeat exactly: "A stitch in time saves nine"'
            voiceConfig={{ mode: "exact_phrase", target: "A stitch in time saves nine", maxScore: 1 }}
            onScored={(result) => useAce3Store.setState({ repStitch: result.score === 1 })}
          />
        </div>

        <h4 className="text-sm font-semibold mt-4 mb-2">Reading aloud (1 pt)</h4>
        <p className="text-[13px] text-muted mb-2">
          Read the following words aloud. Score 1 only if all 5 are correct:
        </p>
        <div className="mb-2 p-3 bg-white rounded-lg border border-border text-center">
          <span className="text-lg font-serif tracking-wide">sew &nbsp; pint &nbsp; soot &nbsp; dough &nbsp; height</span>
        </div>
        <AudioRecorder
          setId="ace3"
          qIdx="reading-words"
          label="Read all five words aloud"
          voiceConfig={{
            mode: "word_list_recall",
            targets: ["sew", "pint", "soot", "dough", "height"],
            maxScore: 1,
          }}
          onScored={(result) => {
            // All-or-nothing: 1 point only if all 5 words matched
            const allCorrect = result.score >= 5 || (result.max === 1 && result.score === 1);
            useAce3Store.setState({
              readingScore: allCorrect ? 1 : 0,
              readingTranscript: result.transcript,
            });
          }}
        />

        <h4 className="text-sm font-semibold mt-4 mb-2">Naming (12 pts)</h4>
        <p className="text-[13px] text-muted mb-2">
          Look at each picture and try to name it. Record each one separately.
        </p>
        <div className="grid grid-cols-1 gap-3 mt-2 sm:grid-cols-2">
          {NAMING_GRID.map((item, i) => (
            <div key={item.id} className="flex gap-2 rounded-lg border border-border bg-white p-2">
              <img
                src={`/ace3/images/naming/${item.id}.png`}
                alt="Object to identify"
                className="h-20 w-20 shrink-0 object-contain"
              />
              <AudioRecorder
                setId="ace3"
                qIdx={item.id}
                label="Name this object"
                voiceConfig={{
                  mode: "naming",
                  target: item.label,
                  acceptableAlternates: item.alternates,
                  maxScore: 1,
                }}
                onScored={(result) => {
                  const next = [...useAce3Store.getState().naming];
                  next[i] = result.score === 1;
                  useAce3Store.setState({ naming: next });
                }}
              />
            </div>
          ))}
        </div>

        <h4 className="text-sm font-semibold mt-4 mb-2">Language — Picture Pointing (0–4)</h4>
        {POINTING_QUESTIONS.map((question, i) => (
          <PictureChoiceQuestion
            key={question.prompt}
            prompt={question.prompt}
            items={NAMING_GRID}
            selectedId={store.picturePointing[i]}
            correctId={question.correctId}
            onSelect={(id) => {
              const next = [...store.picturePointing];
              next[i] = id;
              useAce3Store.setState({ picturePointing: next });
            }}
          />
        ))}

        <h4 className="text-sm font-semibold mt-4 mb-2">Reading (1 pt)</h4>
        <p className="text-sm italic mb-2">Read this and do what it says: &quot;Close your eyes&quot;</p>
        <CheckRow label="I read it and closed my eyes" checked={store.readCloseEyes} onChange={(v) => useAce3Store.setState({ readCloseEyes: v })} />

        <h4 className="text-sm font-semibold mt-4 mb-2">Writing (1 pt)</h4>
        <p className="text-[13px] text-muted mb-2">Write a complete sentence about your last holiday/weeknd/festival (Do not use abbreviations).</p>
        <textarea
          value={store.writeNotes}
          onChange={(e) => useAce3Store.setState({ writeNotes: e.target.value })}
          placeholder="type the sentence you wrote..."
          className="w-full min-h-[60px] px-3 py-2 border border-border rounded-lg text-sm mt-2 resize-y"
        />
        <div className="mt-2 flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={isPending || !store.writeNotes.trim()}
            onClick={() =>
              startTransition(async () => {
                try {
                  const result = await scoreSentence(store.writeNotes, "ace3", "write-sentence");
                  useAce3Store.setState({ writeSentence: result.score === 1 });
                  toast.success(
                    result.score === 1
                      ? "Sentence accepted as complete"
                      : "Sentence scored as incomplete"
                  );
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : "Sentence scoring failed");
                }
              })
            }
          >
            Score sentence
          </Button>
          <Badge variant={store.writeSentence ? "green" : "amber"}>
            {store.writeSentence ? "1 / 1" : "0 / 1"}
          </Badge>
        </div>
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
          instruction="Copy this onto the canvas, then let the local model score it."
        >
          <DrawingCanvas
            setId="ace3"
            qIdx="pentagons"
            drawingConfig={{ task: "pentagons", maxScore: 1 }}
            onScored={(result) => useAce3Store.setState({ pentagons: result.score === 1 })}
          />
        </AssessmentImageCard>

        <AssessmentImageCard
          src="/ace3/images/wire_cube.png"
          alt="Wire cube"
          instruction="Copy this 3D cube onto the canvas, then let the local model score it."
        >
          <DrawingCanvas
            setId="ace3"
            qIdx="wire-cube"
            drawingConfig={{ task: "cube", maxScore: 2 }}
            onScored={(result) => useAce3Store.setState({ wireCubeScore: result.score })}
          />
        </AssessmentImageCard>

        <h4 className="text-sm font-semibold mt-4 mb-2">Clock drawing (5 pts)</h4>
        <p className="text-[13px] text-muted italic mb-2">
          On paper, draw a clock face with all the numbers. Set the hands to <strong>10 past 5</strong>.
          <br />
          <span className="text-xs">(Scoring: circle = 1pt, numbers = 2pts, hands = 2pts)</span>
        </p>
        <DrawingCanvas
          setId="ace3"
          qIdx="clock"
          drawingConfig={{ task: "clock", targetTime: "10 past 5", maxScore: 5 }}
          onScored={(result) => {
            // Map 0-5 score to circle(1) + numbers(2) + hands(2) components
            const s = result.score;
            useAce3Store.setState({
              clockFace: s >= 1,          // 1 point for circle
              clockNumbers: s >= 3,       // 2 points for numbers (awarded at score 3+)
              clockHands: s >= 5,         // 2 points for hands (awarded at score 5)
            });
          }}
        />

        <h4 className="text-sm font-semibold mt-4 mb-2">Dot counting (4 pts)</h4>
        <p className="text-[13px] text-muted mb-2">Count the dots in each figure without pointing.</p>
        <div className="grid grid-cols-2 gap-3">

          {[1, 2, 3, 4].map((n, i) => (
            <AssessmentImageCard
              key={n}
              src={`/ace3/images/dot_counting_${n}.png`}
              alt={`Dot counting figure ${n}`}
            >
              <div className="flex items-center gap-2">
                <label className="text-[13px]">Number:</label>
                <input
                  className="w-12 rounded px-2 py-1 border-2 border-black"
                  type="text"
                  value={answer[i]}
                  onChange={(e) => {
                    const value = e.target.value;
                    const nextAnswer = [...answer];
                    nextAnswer[i] = value;
                    setAnswer(nextAnswer);
                  }}
                  onBlur={(e) => {
                    const value = e.target.value;
                    const next = [...useAce3Store.getState().dotScores];
                    next[i] = Number(value) === correctNumber[i] ? 1 : 0;
                    useAce3Store.setState({ dotScores: next });
                  }}
                />
              </div>
            </AssessmentImageCard>
          ))}
        </div>
        <h4 className="text-sm font-semibold mt-4 mb-2">Fragmented letters (4 pts)</h4>
        <p className="text-[13px] text-muted mb-2">
          Identify each fragmented letter. The numbers show which position in the image corresponds to which input.
        </p>
        <AssessmentImageCard
          src="/ace3/images/fragmented_letters.png"
          alt="Fragmented letters"
          instruction="Try to identify each letter. Numbers indicate position: 1 = top-left (K), 2 = top-right (M), 3 = bottom-left (A), 4 = bottom-right (T)."
        >
          <div className="mb-2 p-2 bg-faint rounded text-xs text-muted grid grid-cols-2 gap-1">
            <span>① Top-left</span>
            <span>② Top-right</span>
            <span>③ Bottom-left</span>
            <span>④ Bottom-right</span>
          </div>
          {[0, 1, 2, 3].map((i) => {
            const positions = ["top-left", "top-right", "bottom-left", "bottom-right"];
            const ordinals = ["1st", "2nd", "3rd", "4th"];
            return (
              <div key={i} className="flex items-center gap-2">
                <label className="text-[13px] min-w-[160px]">
                  <span className="font-semibold">#{i + 1}</span> ({positions[i]}) — {ordinals[i]} Letter:
                </label>
                <input
                  className="w-12 rounded px-2 py-1 border-2 border-black"
                  type="text"
                  value={letters[i]}
                  onChange={(e) => {
                    const value = e.target.value;
                    const nextAnswer = [...letters];
                    nextAnswer[i] = value;
                    setLetters(nextAnswer);
                  }}
                  onBlur={(e) => {
                    const value = e.target.value;
                    const next = [...useAce3Store.getState().fragmentedScore];
                    next[i] = value.toLowerCase() === correctLetters[i] ? 1 : 0;
                    useAce3Store.setState({ fragmentedScore: next });
                  }}
                />
              </div>
            );
          })}
        </AssessmentImageCard>
      </Section>

      {/* Delayed recall — placed at the end of the assessment per PDF administration order */}
      <div className="border border-border rounded-xl mb-3 overflow-hidden bg-card">
        <div className="px-4 py-4">
          <h4 className="text-sm font-semibold mb-1">Delayed Name & Address Recall (7 pts)</h4>
          <p className="text-[11px] text-muted mb-3 italic">Scored under Memory. Try to recall the name and address from earlier without looking back.</p>
          <AddressFields
            trial={store.delayedRecall}
            onChange={(t) => useAce3Store.setState({ delayedRecall: t })}
            label="Delayed recall"
            showScore
          />
        </div>
      </div>

      <div className="flex gap-2.5 mt-4">
        <Button
          variant="secondary"
          onClick={() => {
            store.reset();
            setAddressCardHidden(false);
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