"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { IconInfoCircle, IconRefresh } from "@tabler/icons-react";
import { AssessmentImageCard } from "@/components/assessment/AssessmentImageCard";
import { AssessmentTimer } from "@/components/assessment/AssessmentTimer";
import { AudioRecorder } from "@/components/assessment/AudioRecorder";
import { DrawingCanvas } from "@/components/assessment/DrawingCanvas";
import { SpeakerButton } from "@/components/assessment/SpeakerButton";
import { TrailMakingBoard } from "@/components/assessment/TrailMakingBoard";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { AssessmentCutoff } from "@/data/assessment-sets";
import { ASSESSMENT_SETS } from "@/data/assessment-sets";
import {
  MOCA_ABSTRACTION_BED_TABLE,
  MOCA_ABSTRACTION_LETTER_TELEPHONE,
  MOCA_DIGIT_BACKWARD_SPEAK,
  MOCA_DIGIT_BACKWARD_TARGET,
  MOCA_DIGIT_FORWARD,
  MOCA_DIGIT_FORWARD_SPEAK,
  MOCA_MEMORY_SPEAK,
  MOCA_MEMORY_WORDS,
  MOCA_SENTENCE_1,
  MOCA_SENTENCE_2,
  mocaFluencyScore,
} from "@/data/moca-constants";
import { scoreSpeechText } from "@/lib/actions/ai-scoring";
import type { MocaOrientFields } from "@/lib/orientation-scoring";
import { computeMocaScores, useMocaStore } from "@/store/moca-store";
import toast from "react-hot-toast";

const MOCA_SET = ASSESSMENT_SETS.find((s) => s.id === "moca")!;

const ORIENT_LABELS: Record<keyof MocaOrientFields, string> = {
  date: "Date (day of month)",
  month: "Month",
  year: "Year",
  day: "Day of the week",
  place: "Place (building / clinic / home)",
  city: "City",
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
        className="w-full max-w-md px-3 py-2 border border-border rounded-lg text-sm"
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
  let band = MOCA_SET.cutoffs[MOCA_SET.cutoffs.length - 1];
  for (const c of MOCA_SET.cutoffs) {
    if (total >= c.score) {
      band = c;
      break;
    }
  }
  return band;
}

function NamingAnimal({
  emoji,
  qIdx,
  target,
  alternates,
  onScored,
}: {
  emoji: string;
  qIdx: string;
  target: string;
  alternates?: string[];
  onScored: (result: { transcript: string; score: number; max: number }) => void;
}) {
  return (
    <div className="mb-4 last:mb-0">
      <div className="text-center py-5 mb-2 bg-faint rounded-xl">
        <span className="text-[64px] leading-none" aria-hidden>
          {emoji}
        </span>
        <p className="mt-2 text-sm font-medium text-text">What is this animal called?</p>
      </div>
      <AudioRecorder
        setId="moca"
        qIdx={qIdx}
        voiceConfig={{
          mode: "naming",
          target,
          acceptableAlternates: alternates,
          maxScore: 1,
        }}
        onScored={onScored}
      />
    </div>
  );
}

export function MocaView({ onReset }: { onReset?: () => void }) {
  const store = useMocaStore();
  const scores = computeMocaScores(store);
  const band = bandForTotal(scores.total);
  const bandColor =
    band.cls === "green" ? "var(--brand)" : band.cls === "amber" ? "var(--amber)" : "var(--accent)";

  const [fluencyText, setFluencyText] = useState("");
  const [fluencyActive, setFluencyActive] = useState(false);
  const [fluencyScored, setFluencyScored] = useState(false);
  const fluencyTextRef = useRef("");
  fluencyTextRef.current = fluencyText;
  const [, startTransition] = useTransition();

  const [abstractionBedText, setAbstractionBedText] = useState("");
  const [abstractionLetterText, setAbstractionLetterText] = useState("");
  const [scoringAbstraction, setScoringAbstraction] = useState<"bed" | "letter" | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      useMocaStore.setState({ geoDenied: true });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
            { headers: { "User-Agent": "CogniNudge/1.0 (MoCA self-assessment)" } }
          );
          if (!response.ok) throw new Error("reverse geocode failed");
          const data = (await response.json()) as {
            address?: { city?: string; town?: string; village?: string };
          };
          const addr = data.address ?? {};
          useMocaStore.setState({
            geoCity: addr.city ?? addr.town ?? addr.village ?? "",
            geoDenied: false,
          });
        } catch {
          useMocaStore.setState({ geoDenied: true, geoCity: null });
        }
      },
      () => useMocaStore.setState({ geoDenied: true, geoCity: null }),
      { enableHighAccuracy: false, timeout: 10000 }
    );
  }, []);

  const setOrient = (key: keyof MocaOrientFields, v: string) =>
    useMocaStore.setState({ orient: { ...store.orient, [key]: v } });

  const scoreAbstraction = (which: "bed" | "letter", text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setScoringAbstraction(which);
    startTransition(async () => {
      try {
        const config =
          which === "bed"
            ? {
                mode: "abstraction" as const,
                acceptable: [...MOCA_ABSTRACTION_BED_TABLE.acceptable],
                unacceptable: [...MOCA_ABSTRACTION_BED_TABLE.unacceptable],
                maxScore: 1,
              }
            : {
                mode: "abstraction" as const,
                acceptable: [...MOCA_ABSTRACTION_LETTER_TELEPHONE.acceptable],
                unacceptable: [...MOCA_ABSTRACTION_LETTER_TELEPHONE.unacceptable],
                maxScore: 1,
              };
        const result = await scoreSpeechText(trimmed, "moca", `abstraction-${which}`, config);
        if (which === "bed") {
          useMocaStore.setState({ abstractionBed: result.score });
        } else {
          useMocaStore.setState({ abstractionLetter: result.score });
        }
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Abstraction scoring failed");
      } finally {
        setScoringAbstraction(null);
      }
    });
  };

  return (
    <div className="max-w-[720px]">
      <div className="bg-card border border-border rounded-2xl p-6 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-1">
          <h3 className="font-serif text-xl text-text">MoCA Self-Assessment</h3>
          <Badge
            variant={band.cls === "green" ? "green" : band.cls === "amber" ? "amber" : "red"}
          >
            {band.label}
          </Badge>
        </div>
        <p className="text-[13px] text-muted mb-4">
          Montreal Cognitive Assessment · Self-report adaptation · {scores.max} points total
          (vigilance removed)
        </p>
        <div className="text-center py-4 px-3 bg-faint rounded-xl">
          <div className="text-[36px] font-bold" style={{ color: bandColor }}>
            {scores.total}
            <span className="text-lg text-muted font-normal"> / {scores.max}</span>
          </div>
          <div className="text-xs text-muted mt-1">Your estimated MoCA score</div>
        </div>
      </div>

      {/* Q1 — Trail Making */}
      <ItemCard
        emoji="🗺️"
        title="1. Alternating trail making (1 pt)"
        sub="Tap nodes in the correct alternating order. Reset anytime."
        score={store.trailScore}
        max={1}
      >
        <TrailMakingBoard
          onScored={(result) => useMocaStore.setState({ trailScore: result.score })}
        />
      </ItemCard>

      {/* Q2 — Cube */}
      <ItemCard
        emoji="🎲"
        title="2. Copy the cube (1 pt)"
        sub="MoCA scores this 0–1 (not ACE-III’s 0–2)."
        score={Math.min(1, store.cubeScore)}
        max={1}
      >
        <AssessmentImageCard
          src="/ace3/images/moca_cube.png"
          alt="Cube to copy"
          instruction="Copy this cube onto the canvas."
        />
        <DrawingCanvas
          setId="moca"
          qIdx="cube"
          drawingConfig={{ task: "cube", maxScore: 1 }}
          onScored={(result) => useMocaStore.setState({ cubeScore: result.score })}
        />
      </ItemCard>

      {/* Q3 — Clock */}
      <ItemCard
        emoji="🕐"
        title="3. Draw a clock — ten past eleven (3 pts)"
        sub="Contour, numbers, and hands. Draw from the instruction — no printed reference face."
        score={Math.min(3, store.clockScore)}
        max={3}
      >
        <DrawingCanvas
          setId="moca"
          qIdx="clock"
          drawingConfig={{ task: "clock", targetTime: "10 past 11", maxScore: 3 }}
          height={280}
          onScored={(result) => useMocaStore.setState({ clockScore: result.score })}
        />
      </ItemCard>

      {/* Q4 — Naming */}
      <ItemCard
        emoji="🦁"
        title="4. Naming (3 pts)"
        sub="Name each animal. One recording per animal."
        score={scores.naming.got}
        max={3}
      >
        <NamingAnimal
          emoji="🦁"
          qIdx="naming-lion"
          target="lion"
          onScored={(result) =>
            useMocaStore.setState({
              namingLion: { transcript: result.transcript, score: result.score, max: result.max },
            })
          }
        />
        <NamingAnimal
          emoji="🦏"
          qIdx="naming-rhino"
          target="rhinoceros"
          alternates={["rhino"]}
          onScored={(result) =>
            useMocaStore.setState({
              namingRhino: { transcript: result.transcript, score: result.score, max: result.max },
            })
          }
        />
        <NamingAnimal
          emoji="🐪"
          qIdx="naming-camel"
          target="camel"
          alternates={["dromedary"]}
          onScored={(result) =>
            useMocaStore.setState({
              namingCamel: { transcript: result.transcript, score: result.score, max: result.max },
            })
          }
        />
      </ItemCard>

      {/* Q5 — Memory encoding (NO POINTS) — words never printed */}
      <ItemCard
        emoji="📝"
        title="5. Memory (two trials — no points)"
        sub="Listen, then repeat. Remember the words for later. Transcripts are reference only."
      >
        <div className="mb-4 p-3 rounded-xl bg-faint border border-border">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm font-semibold">▶ Trial 1</span>
            <SpeakerButton words={[...MOCA_MEMORY_SPEAK]} intervalMs={1000} label="Play" />
          </div>
          <AudioRecorder
            setId="moca"
            qIdx="memory-trial-1"
            showScore={false}
            voiceConfig={{
              mode: "word_list_recall",
              targets: [...MOCA_MEMORY_WORDS],
              maxScore: 5,
            }}
            onScored={(result) => useMocaStore.setState({ memoryTrial1: result.transcript })}
          />
          {store.memoryTrial1 && (
            <p className="mt-2 text-sm text-text">
              <strong>Transcript:</strong> {store.memoryTrial1}
            </p>
          )}
        </div>
        <div className="p-3 rounded-xl bg-faint border border-border">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm font-semibold">▶ Trial 2</span>
            <SpeakerButton words={[...MOCA_MEMORY_SPEAK]} intervalMs={1000} label="Play" />
          </div>
          <AudioRecorder
            setId="moca"
            qIdx="memory-trial-2"
            showScore={false}
            voiceConfig={{
              mode: "word_list_recall",
              targets: [...MOCA_MEMORY_WORDS],
              maxScore: 5,
            }}
            onScored={(result) => useMocaStore.setState({ memoryTrial2: result.transcript })}
          />
          {store.memoryTrial2 && (
            <p className="mt-2 text-sm text-text">
              <strong>Transcript:</strong> {store.memoryTrial2}
            </p>
          )}
        </div>
        <p className="mt-2 text-xs text-muted">Not scored — matches “NO POINTS” on the paper MoCA.</p>
      </ItemCard>

      {/* Q6 — Digit span — digits never printed */}
      <ItemCard
        emoji="🔢"
        title="6. Digit span (2 pts)"
        sub="Forward exact sequence, then reverse the next sequence you hear. Total /2."
        score={
          (store.digitForward?.score === 1 ? 1 : 0) +
          (store.digitBackward?.score === 1 ? 1 : 0)
        }
        max={2}
      >
        <div className="mb-4 p-3 rounded-xl bg-faint border border-border">
          <div className="flex items-center gap-2 mb-2">
            <p className="text-sm font-medium flex-1">Forward — listen, then repeat in the same order.</p>
            <SpeakerButton words={[...MOCA_DIGIT_FORWARD_SPEAK]} intervalMs={1000} label="Play" />
          </div>
          <AudioRecorder
            setId="moca"
            qIdx="digit-forward"
            voiceConfig={{
              mode: "digit_sequence",
              sequence: [...MOCA_DIGIT_FORWARD],
              maxScore: 1,
            }}
            onScored={(result) =>
              useMocaStore.setState({
                digitForward: {
                  transcript: result.transcript,
                  score: result.score,
                  max: result.max,
                },
              })
            }
          />
        </div>
        <div className="p-3 rounded-xl bg-faint border border-border">
          <div className="flex items-center gap-2 mb-2">
            <p className="text-sm font-medium flex-1">
              Backward — listen, then say the numbers in reverse order.
            </p>
            <SpeakerButton words={[...MOCA_DIGIT_BACKWARD_SPEAK]} intervalMs={1000} label="Play" />
          </div>
          <AudioRecorder
            setId="moca"
            qIdx="digit-backward"
            voiceConfig={{
              mode: "digit_sequence",
              sequence: [...MOCA_DIGIT_BACKWARD_TARGET],
              maxScore: 1,
            }}
            onScored={(result) =>
              useMocaStore.setState({
                digitBackward: {
                  transcript: result.transcript,
                  score: result.score,
                  max: result.max,
                },
              })
            }
          />
        </div>
      </ItemCard>

      {/* Q8 — Serial 7s (vigilance removed; numbering follows PDF with gap) */}
      <ItemCard
        emoji="🧮"
        title="7. Serial 7 subtraction (3 pts)"
        sub="Start at 100 and keep subtracting 7 aloud. Carry-forward scoring (0–3)."
        score={Math.min(3, store.serial7?.score ?? 0)}
        max={3}
      >
        <div className="flex items-center gap-2 mb-3">
          <p className="text-[13px] text-muted italic flex-1">
            Press play for the instruction, then record your countdown in one take.
          </p>
          <SpeakerButton
            words={["Starting at one hundred, subtract seven, and keep subtracting seven"]}
            label="Play"
          />
        </div>
        <AudioRecorder
          setId="moca"
          qIdx="serial7"
          voiceConfig={{ mode: "serial7_sequence", maxScore: 3 }}
          onScored={(result) =>
            useMocaStore.setState({
              serial7: { transcript: result.transcript, score: result.score, max: result.max },
            })
          }
        />
      </ItemCard>

      {/* Q9 — Sentence repetition — sentences never printed */}
      <ItemCard
        emoji="💬"
        title="8. Sentence repetition (2 pts)"
        sub="Listen to each sentence, then repeat it exactly. No partial credit."
        score={
          (store.sentence1?.score === 1 ? 1 : 0) + (store.sentence2?.score === 1 ? 1 : 0)
        }
        max={2}
      >
        <div className="mb-4 p-3 rounded-xl bg-faint border border-border">
          <div className="flex items-center gap-2 mb-2">
            <p className="text-sm font-medium flex-1">Sentence 1</p>
            <SpeakerButton words={[MOCA_SENTENCE_1]} label="Play" />
          </div>
          <AudioRecorder
            setId="moca"
            qIdx="sentence-1"
            voiceConfig={{ mode: "exact_phrase", target: MOCA_SENTENCE_1, maxScore: 1 }}
            onScored={(result) =>
              useMocaStore.setState({
                sentence1: {
                  transcript: result.transcript,
                  score: result.score,
                  max: result.max,
                },
              })
            }
          />
        </div>
        <div className="p-3 rounded-xl bg-faint border border-border">
          <div className="flex items-center gap-2 mb-2">
            <p className="text-sm font-medium flex-1">Sentence 2</p>
            <SpeakerButton words={[MOCA_SENTENCE_2]} label="Play" />
          </div>
          <AudioRecorder
            setId="moca"
            qIdx="sentence-2"
            voiceConfig={{ mode: "exact_phrase", target: MOCA_SENTENCE_2, maxScore: 1 }}
            onScored={(result) =>
              useMocaStore.setState({
                sentence2: {
                  transcript: result.transcript,
                  score: result.score,
                  max: result.max,
                },
              })
            }
          />
        </div>
      </ItemCard>

      {/* Q10 — Fluency F */}
      <ItemCard
        emoji="🔤"
        title="9. Verbal fluency — F words (1 pt)"
        sub="Type words as you think of them. Textarea unlocks when the timer starts; auto-scored at 60s (≥11 = 1)."
        score={mocaFluencyScore(store.fluencyValidCount)}
        max={1}
      >
        <AssessmentTimer
          seconds={60}
          id="timer-moca-f"
          onStart={() => {
            setFluencyText("");
            setFluencyActive(true);
          }}
          onComplete={() => {
            setFluencyActive(false);
            startTransition(async () => {
              try {
                const result = await scoreSpeechText(fluencyTextRef.current, "moca", "fluency-f", {
                  mode: "fluency",
                  letter: "F",
                  maxScore: 1,
                });
                const count =
                  (result.detail as { valid_word_count?: number } | undefined)?.valid_word_count ??
                  0;
                useMocaStore.setState({ fluencyValidCount: count });
                setFluencyScored(true);
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Fluency scoring failed");
              }
            });
          }}
        />
        <textarea
          value={fluencyText}
          onChange={(e) => setFluencyText(e.target.value)}
          disabled={!fluencyActive}
          placeholder="Type your words here as you think of them..."
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          className="w-full min-h-[80px] px-3 py-2 border border-border rounded-lg text-sm resize-y disabled:bg-faint disabled:cursor-not-allowed"
        />
        {fluencyScored && (
          <p className="mt-2 text-xs text-muted">
            Valid words counted: {store.fluencyValidCount}
            {mocaFluencyScore(store.fluencyValidCount) === 1 ? " · Pass" : " · Below threshold"}
          </p>
        )}
      </ItemCard>

      {/* Q11 — Abstraction (text, not audio) */}
      <ItemCard
        emoji="🚂"
        title="10. Abstraction (2 pts)"
        sub="Type how each pair is alike. Judged by the text abstraction scorer."
        score={Math.min(1, store.abstractionBed) + Math.min(1, store.abstractionLetter)}
        max={2}
      >
        <p className="text-[13px] text-muted mb-3 p-3 bg-faint rounded-lg">
          Practice (not scored): orange and banana → <em>fruits</em>
        </p>
        <NoSuggestInput
          label="How are a bed and a table alike?"
          value={abstractionBedText}
          onChange={setAbstractionBedText}
        />
        <Button
          type="button"
          size="sm"
          className="mb-3"
          disabled={!abstractionBedText.trim() || scoringAbstraction === "bed"}
          onClick={() => scoreAbstraction("bed", abstractionBedText)}
        >
          {scoringAbstraction === "bed" ? "Scoring…" : "Score this answer"}
        </Button>
        <NoSuggestInput
          label="How are a letter and a telephone alike?"
          value={abstractionLetterText}
          onChange={setAbstractionLetterText}
        />
        <Button
          type="button"
          size="sm"
          disabled={!abstractionLetterText.trim() || scoringAbstraction === "letter"}
          onClick={() => scoreAbstraction("letter", abstractionLetterText)}
        >
          {scoringAbstraction === "letter" ? "Scoring…" : "Score this answer"}
        </Button>
      </ItemCard>

      {/* Q12 — Delayed recall — no speaker, no printed words */}
      <ItemCard
        emoji="🧠"
        title="11. Delayed recall (5 pts)"
        sub="Say as many of the earlier words as you can. No cues."
        score={Math.min(5, store.delayedRecall?.score ?? 0)}
        max={5}
      >
        <AudioRecorder
          setId="moca"
          qIdx="delayed-recall"
          voiceConfig={{
            mode: "word_list_recall",
            targets: [...MOCA_MEMORY_WORDS],
            maxScore: 5,
          }}
          onScored={(result) =>
            useMocaStore.setState({
              delayedRecall: {
                transcript: result.transcript,
                score: result.score,
                max: result.max,
              },
            })
          }
        />
      </ItemCard>

      {/* Orientation */}
      <ItemCard
        emoji="🧭"
        title="12. Orientation (6 pts)"
        sub="Date, month, year, day, place, and city — auto-scored against today + location."
        score={scores.orientation.got}
        max={6}
      >
        {store.geoDenied && (
          <p className="text-xs text-muted mb-2">
            Location not verified — city is credited if non-empty when geolocation is denied.
          </p>
        )}
        {(Object.keys(ORIENT_LABELS) as Array<keyof MocaOrientFields>).map((key) => (
          <NoSuggestInput
            key={key}
            label={ORIENT_LABELS[key]}
            hint={key === "place" ? "Self-reported, not verified" : undefined}
            value={store.orient[key]}
            onChange={(v) => setOrient(key, v)}
          />
        ))}
      </ItemCard>

      <div className="flex gap-2.5 mt-2">
        <Button
          variant="secondary"
          onClick={() => {
            store.reset();
            setFluencyText("");
            setFluencyActive(false);
            setFluencyScored(false);
            setAbstractionBedText("");
            setAbstractionLetterText("");
            onReset?.();
          }}
        >
          <IconRefresh size={16} />
          Reset MoCA
        </Button>
      </div>

      <div className="mt-5 p-3.5 bg-blue-light rounded-[10px] text-xs text-[#0C447C] text-left">
        <IconInfoCircle size={14} className="inline mr-1" />
        <strong>Note:</strong> Self-report adaptation of MoCA v8.1 for personal screening only.
        Vigilance is omitted (total /29). Official ≥26/30 cutoffs do not translate directly — confirm
        adjusted thresholds before clinical use. © Z. Nasreddine MD, www.mocatest.org.
      </div>
    </div>
  );
}
