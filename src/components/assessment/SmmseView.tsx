"use client";

import { useEffect } from "react";
import { IconInfoCircle, IconRefresh } from "@tabler/icons-react";
import { AssessmentImageCard } from "@/components/assessment/AssessmentImageCard";
import { AudioRecorder } from "@/components/assessment/AudioRecorder";
import { DrawingCanvas } from "@/components/assessment/DrawingCanvas";
import { PhotoCaptureQuestion } from "@/components/assessment/PhotoCaptureQuestion";
import { SpeakerButton } from "@/components/assessment/SpeakerButton";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { AssessmentCutoff } from "@/data/assessment-sets";
import { ASSESSMENT_SETS } from "@/data/assessment-sets";
import {
  computeSmmseScores,
  scoreSmmseNamingPencil,
  scoreSmmseNamingWatch,
  scoreSmmseCloseEyes,
  useSmmseStore,
} from "@/store/smmse-store";
import type { SmmsePlaceFields, SmmseTimeFields } from "@/lib/orientation-scoring";

const SMMSE_SET = ASSESSMENT_SETS.find((s) => s.id === "smmse")!;

const TIME_LABELS: Record<keyof SmmseTimeFields, string> = {
  year: "Year",
  season: "Season",
  month: "Month",
  date: "Date (day of month)",
  dayOfWeek: "Day of the week",
};

const PLACE_LABELS: Record<keyof SmmsePlaceFields, string> = {
  country: "Country",
  state: "State / province",
  city: "City / town",
  street: "Street address or building name",
  room: "Room or floor",
};

function NoSuggestInput({
  label,
  value,
  onChange,
  hint,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  placeholder?: string;
}) {
  return (
    <label className="block py-1.5 text-sm text-text">
      <span className="mb-1 block">{label}</span>
      {hint && <span className="mb-1 block text-xs text-muted">{hint}</span>}
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        className="w-full max-w-xs px-3 py-2 border border-border rounded-lg text-sm"
      />
    </label>
  );
}

function ItemCard({
  emoji,
  title,
  sub,
  score,
  max,
  children,
}: {
  emoji: string;
  title: string;
  sub?: string;
  score?: number;
  max?: number;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-card border border-border rounded-2xl p-5 mb-4">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-start gap-2.5">
          <span className="text-[28px] leading-none">{emoji}</span>
          <div>
            <h4 className="text-sm font-semibold text-text">{title}</h4>
            {sub && <p className="text-[13px] text-muted mt-0.5 leading-normal">{sub}</p>}
          </div>
        </div>
        {typeof score === "number" && typeof max === "number" && (
          <Badge variant="blue">
            {score} / {max}
          </Badge>
        )}
      </div>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function bandForTotal(total: number): AssessmentCutoff {
  let band = SMMSE_SET.cutoffs[SMMSE_SET.cutoffs.length - 1];
  for (const c of SMMSE_SET.cutoffs) {
    if (total >= c.score) {
      band = c;
      break;
    }
  }
  return band;
}

export function SmmseView({ onReset }: { onReset?: () => void }) {
  const store = useSmmseStore();
  const scores = computeSmmseScores(store);
  const band = bandForTotal(scores.total);
  const bandColor =
    band.cls === "green" ? "var(--brand)" : band.cls === "amber" ? "var(--amber)" : "var(--accent)";

  useEffect(() => {
    if (!navigator.geolocation) {
      useSmmseStore.setState({ geoDenied: true });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
            { headers: { "User-Agent": "CogniNudge/1.0 (SMMSE self-assessment)" } }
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
          useSmmseStore.setState({
            geoPlace: {
              city: addr.city ?? addr.town ?? addr.village ?? "",
              state: addr.state ?? "",
              country: addr.country ?? "",
            },
            geoDenied: false,
          });
        } catch {
          useSmmseStore.setState({ geoDenied: true, geoPlace: null });
        }
      },
      () => useSmmseStore.setState({ geoDenied: true, geoPlace: null }),
      { enableHighAccuracy: false, timeout: 10000 }
    );
  }, []);

  const setTime = (key: keyof SmmseTimeFields, v: string) =>
    useSmmseStore.setState({ orientTime: { ...store.orientTime, [key]: v } });

  const setPlace = (key: keyof SmmsePlaceFields, v: string) =>
    useSmmseStore.setState({ orientPlace: { ...store.orientPlace, [key]: v } });

  return (
    <div className="max-w-[720px]">
      <div className="bg-card border border-border rounded-2xl p-6 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-1">
          <h3 className="font-serif text-xl text-text">SMMSE Self-Assessment</h3>
          <Badge
            variant={band.cls === "green" ? "green" : band.cls === "amber" ? "amber" : "red"}
          >
            {band.label}
          </Badge>
        </div>
        <p className="text-[13px] text-muted mb-4">
          Standardised Mini-Mental State Examination · Self-report adaptation · {scores.max} points
          total (repetition item not scored)
        </p>
        <div className="text-center py-4 px-3 bg-faint rounded-xl">
          <div className="text-[36px] font-bold" style={{ color: bandColor }}>
            {scores.total}
            <span className="text-lg text-muted font-normal"> / {scores.max}</span>
          </div>
          <div className="text-xs text-muted mt-1">Your estimated SMMSE score</div>
        </div>
      </div>

      {/* Q1 — Orientation to time */}
      <ItemCard
        emoji="🗓️"
        title="1. Orientation to time (5 pts)"
        sub="Answer without looking anything up."
        score={scores.time.got}
        max={scores.time.max}
      >
        {(Object.keys(TIME_LABELS) as Array<keyof SmmseTimeFields>).map((key) => (
          <NoSuggestInput
            key={key}
            label={TIME_LABELS[key]}
            value={store.orientTime[key]}
            onChange={(v) => setTime(key, v)}
          />
        ))}
      </ItemCard>

      {/* Q2 — Orientation to place */}
      <ItemCard
        emoji="🏠"
        title="2. Orientation to place (5 pts)"
        sub="Location is verified via device geolocation when permitted."
        score={scores.place.got}
        max={scores.place.max}
      >
        {store.geoDenied && (
          <p className="text-xs text-muted mb-2">
            Location not verified — enable location access for automatic scoring of country, state,
            and city. Street and room remain self-reported.
          </p>
        )}
        <NoSuggestInput
          label={PLACE_LABELS.country}
          value={store.orientPlace.country}
          onChange={(v) => setPlace("country", v)}
        />
        <NoSuggestInput
          label={PLACE_LABELS.state}
          value={store.orientPlace.state}
          onChange={(v) => setPlace("state", v)}
        />
        <NoSuggestInput
          label={PLACE_LABELS.city}
          value={store.orientPlace.city}
          onChange={(v) => setPlace("city", v)}
        />
        <NoSuggestInput
          label={PLACE_LABELS.street}
          hint="Self-reported, not verified"
          value={store.orientPlace.street}
          onChange={(v) => setPlace("street", v)}
        />
        <NoSuggestInput
          label={PLACE_LABELS.room}
          hint="Self-reported, not verified"
          value={store.orientPlace.room}
          onChange={(v) => setPlace("room", v)}
        />
      </ItemCard>

      {/* Q3 — Registration */}
      <ItemCard
        emoji="⚽"
        title="3. Registration (3 pts)"
        sub="Listen, then record yourself repeating all three words."
        score={scores.registration.got}
        max={scores.registration.max}
      >
        <div className="flex items-center gap-2 mb-3">
          <p className="text-[13px] text-muted italic flex-1">
            Press play to hear Ball… Car… Man… (~1/sec), then record your repetition.
          </p>
          <SpeakerButton words={["Ball", "Car", "Man"]} intervalMs={1000} />
        </div>
        <AudioRecorder
          setId="smmse"
          qIdx="registration"
          voiceConfig={{
            mode: "word_list_recall",
            targets: ["ball", "car", "man"],
            maxScore: 3,
          }}
          onScored={(result) =>
            useSmmseStore.setState({
              registration: {
                transcript: result.transcript,
                score: result.score,
                max: result.max,
              },
            })
          }
        />
      </ItemCard>

      {/* Q4 — Spell WORLD backwards */}
      <ItemCard
        emoji="🔡"
        title="4. Attention — Spell WORLD backwards (5 pts)"
        sub="Speak each letter aloud. No speaker — you already know the word."
        score={scores.spelling.got}
        max={scores.spelling.max}
      >
        <AudioRecorder
          setId="smmse"
          qIdx="spelled-world"
          voiceConfig={{
            mode: "spelled_word",
            target: "DLROW",
            maxScore: 5,
          }}
          onScored={(result) =>
            useSmmseStore.setState({
              spelledWord: {
                transcript: result.transcript,
                score: result.score,
                max: result.max,
              },
            })
          }
        />
      </ItemCard>

      {/* Q5 — Recall */}
      <ItemCard
        emoji="🧠"
        title="5. Recall (3 pts)"
        sub="No hints — free recall of the three registration words."
        score={scores.recall.got}
        max={scores.recall.max}
      >
        <AudioRecorder
          setId="smmse"
          qIdx="recall"
          voiceConfig={{
            mode: "word_list_recall",
            targets: ["ball", "car", "man"],
            maxScore: 3,
          }}
          onScored={(result) =>
            useSmmseStore.setState({
              recall: {
                transcript: result.transcript,
                score: result.score,
                max: result.max,
              },
            })
          }
        />
      </ItemCard>

      {/* Q6 — Naming watch */}
      <ItemCard
        emoji="⌚"
        title="6. Naming"
        sub="What is this called?"
        score={scoreSmmseNamingWatch(store.namingWatch)}
        max={1}
      >
        <div className="text-center py-6 mb-3 bg-faint rounded-xl">
          <span className="text-[72px] leading-none" aria-hidden>
            ⌚
          </span>
          <p className="mt-2 text-sm font-medium text-text">What is this called?</p>
        </div>
        <NoSuggestInput
          label="Your answer"
          value={store.namingWatch}
          onChange={(v) => useSmmseStore.setState({ namingWatch: v })}
        />
      </ItemCard>

      {/* Q7 — Naming pencil */}
      <ItemCard
        emoji="✏️"
        title="7. Naming"
        sub="What is this called?"
        score={scoreSmmseNamingPencil(store.namingPencil)}
        max={1}
      >
        <div className="text-center py-6 mb-3 bg-faint rounded-xl">
          <span className="text-[72px] leading-none" aria-hidden>
            ✏️
          </span>
          <p className="mt-2 text-sm font-medium text-text">What is this called?</p>
        </div>
        <NoSuggestInput
          label="Your answer"
          value={store.namingPencil}
          onChange={(v) => useSmmseStore.setState({ namingPencil: v })}
        />
      </ItemCard>

      {/* Q8 — Repetition (skipped) */}
      <ItemCard
        emoji="🗣️"
        title='8. Repeat "No ifs, ands, or buts."'
        sub="Instructional only in this digital adaptation."
      >
        <p className="text-sm text-text leading-relaxed mb-3">
          On the paper SMMSE, the examiner asks the person to repeat the phrase{" "}
          <strong>&ldquo;No ifs, ands, or buts.&rdquo;</strong> exactly.
        </p>
        <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-faint border border-border text-sm font-medium text-muted">
          Skipped — not scored
        </div>
      </ItemCard>

      {/* Q9 — Close your eyes */}
      <ItemCard
        emoji="👁️"
        title="9. Reading — do what it says (1 pt)"
        sub="Self-reported confirmation — eye closure is not camera-verified."
        score={scoreSmmseCloseEyes(store.closeEyesConfirm)}
        max={1}
      >
        <AssessmentImageCard
          src="/ace3/images/close_your_eyes.png"
          alt="CLOSE YOUR EYES"
          instruction="Read the words on this page and do what it says."
        />
        <NoSuggestInput
          label="Confirmation"
          hint="Self-reported, not verified"
          placeholder="Type anything to confirm you closed your eyes"
          value={store.closeEyesConfirm}
          onChange={(v) => useSmmseStore.setState({ closeEyesConfirm: v })}
        />
      </ItemCard>

      {/* Q10 — Write a sentence (photo + OCR) */}
      <ItemCard
        emoji="✍️"
        title="10. Write a complete sentence (1 pt)"
        sub="Write on real paper, then photograph it. OCR text is shown so you can check misreads."
        score={scores.writing.got}
        max={scores.writing.max}
      >
        <PhotoCaptureQuestion
          setId="smmse"
          qIdx="writing"
          onScored={(result) =>
            useSmmseStore.setState({
              writingScore: result.score,
              writingExtracted: result.extractedText,
            })
          }
        />
      </ItemCard>

      {/* Q11 — Copy pentagons */}
      <ItemCard
        emoji="🔷"
        title="11. Copy the pentagon design (1 pt)"
        sub="Draw on the canvas. Scored by CLIP similarity to the reference."
        score={scores.drawing.got}
        max={scores.drawing.max}
      >
        <AssessmentImageCard
          src="/ace3/images/smmse_pentagons.png"
          alt="Overlapping pentagons"
          instruction="Copy this design onto the canvas below."
        />
        <DrawingCanvas
          setId="smmse"
          qIdx="pentagons"
          drawingConfig={{ task: "pentagons", maxScore: 1 }}
          onScored={(result) => useSmmseStore.setState({ pentagonsScore: result.score })}
        />
      </ItemCard>

      <div className="flex gap-2.5 mt-2">
        <Button
          variant="secondary"
          onClick={() => {
            store.reset();
            onReset?.();
          }}
        >
          <IconRefresh size={16} />
          Reset SMMSE
        </Button>
      </div>

      <div className="mt-5 p-3.5 bg-blue-light rounded-[10px] text-xs text-[#0C447C] text-left">
        <IconInfoCircle size={14} className="inline mr-1" />
        <strong>Note:</strong> This is a self-report adaptation of the SMMSE (Molloy et al., 1991)
        for personal screening only. Item 8 (phrase repetition) is shown but not scored here; item
        11 (pentagon copy) is included so the total remains /30. Cutoffs are indicative — confirm
        against the official scoring guide before clinical use.
      </div>
    </div>
  );
}
