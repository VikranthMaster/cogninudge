"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { IconRefresh } from "@tabler/icons-react";
import { useAce3Store } from "@/store/ace3-store";
import { saveAnswer } from "@/lib/actions/answers";

/* ─── Types ─── */
type ItemId = "pencil" | "paper";

interface DragZone {
  id: string;
  label: string;
  items: ItemId[];
}

/* ─── Constants ─── */
const ITEM_EMOJI: Record<ItemId, string> = { pencil: "✏️", paper: "📄" };

/* ─── Sub-components ─── */

function DraggableItem({
  id,
  disabled,
  onDragStart,
  onClick,
}: {
  id: ItemId;
  disabled: boolean;
  onDragStart: (e: React.DragEvent, item: ItemId) => void;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      draggable={!disabled}
      onDragStart={(e) => onDragStart(e, id)}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border-2 border-dashed text-sm font-medium select-none transition-all ${
        disabled
          ? "border-gray-200 bg-gray-50 cursor-not-allowed opacity-50"
          : "border-brand bg-white cursor-grab hover:bg-brand-light/30 hover:shadow-sm active:cursor-grabbing"
      }`}
    >
      <span className="text-lg">{ITEM_EMOJI[id]}</span>
      <span className="capitalize">{id}</span>
    </button>
  );
}

function DropZone({
  zone,
  onDrop,
  highlight,
}: {
  zone: DragZone;
  onDrop: (zoneId: string) => void;
  highlight: boolean;
}) {
  const [over, setOver] = useState(false);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onDrop(zone.id);
      }}
      className={`min-h-[56px] rounded-lg border-2 px-3 py-2 flex items-center gap-2 transition-colors ${
        over
          ? "border-brand bg-brand-light/40"
          : highlight
          ? "border-brand/40 bg-brand-light/10"
          : "border-border bg-faint"
      }`}
    >
      <span className="text-xs text-muted font-medium mr-1">{zone.label}:</span>
      {zone.items.map((item) => (
        <span key={item} className="text-lg">
          {ITEM_EMOJI[item]}
        </span>
      ))}
      {zone.items.length === 0 && (
        <span className="text-xs text-muted italic">Drop here</span>
      )}
    </div>
  );
}

/* ─── Trial definitions ─── */
interface TrialDef {
  instruction: string;
  check: (interactions: TrialInteraction) => boolean;
}

interface TrialInteraction {
  /** Items picked up (dragged or clicked) in order */
  pickedUp: ItemId[];
  /** Items dropped onto the target zone, in order */
  droppedOnTarget: ItemId[];
  /** Items that were tapped/touched (clicked without dragging) */
  tapped: ItemId[];
}

const PRACTICE_TRIAL: TrialDef = {
  instruction: "Pick up the pencil and then the paper.",
  check: (i) => {
    // Must pick up pencil first, then paper (order matters)
    return i.pickedUp.length >= 2 && i.pickedUp[0] === "pencil" && i.pickedUp[1] === "paper";
  },
};

const SCORED_TRIALS: TrialDef[] = [
  {
    instruction: "Place the paper on top of the pencil.",
    check: (i) => {
      // Paper must be dropped onto the pencil zone (on top)
      return i.droppedOnTarget.includes("paper") && !i.droppedOnTarget.includes("pencil");
    },
  },
  {
    instruction: "Pick up the pencil but not the paper.",
    check: (i) => {
      // Must pick up pencil and NOT pick up paper
      return i.pickedUp.includes("pencil") && !i.pickedUp.includes("paper");
    },
  },
  {
    instruction: "Pass me the pencil after touching the paper.",
    check: (i) => {
      // Must tap paper first, then pick up pencil
      const paperTapIdx = i.tapped.indexOf("paper");
      const pencilPickIdx = i.pickedUp.indexOf("pencil");
      return paperTapIdx >= 0 && pencilPickIdx >= 0 && paperTapIdx < pencilPickIdx;
    },
  },
];

/* ─── Main component ─── */

export function ThreeStepCommand() {
  const store = useAce3Store();
  const [phase, setPhase] = useState<"practice" | "trials" | "done">("practice");
  const [currentTrial, setCurrentTrial] = useState(0); // 0 = practice, 1-3 = scored trials
  const [interaction, setInteraction] = useState<TrialInteraction>({
    pickedUp: [],
    droppedOnTarget: [],
    tapped: [],
  });
  const [dragItem, setDragItem] = useState<ItemId | null>(null);
  const [trialResults, setTrialResults] = useState<(boolean | null)[]>([null, null, null]);
  const [practiceResult, setPracticeResult] = useState<boolean | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  const resetInteraction = useCallback(() => {
    setInteraction({ pickedUp: [], droppedOnTarget: [], tapped: [] });
    setDragItem(null);
    setShowFeedback(false);
  }, []);

  const handleDragStart = useCallback(
    (_e: React.DragEvent, item: ItemId) => {
      setDragItem(item);
      setInteraction((prev) => ({
        ...prev,
        pickedUp: [...prev.pickedUp, item],
      }));
    },
    []
  );

  const handleClick = useCallback(
    (item: ItemId) => {
      setInteraction((prev) => ({
        ...prev,
        tapped: [...prev.tapped, item],
        pickedUp: [...prev.pickedUp, item],
      }));
    },
    []
  );

  const handleDrop = useCallback(
    (_zoneId: string) => {
      if (dragItem) {
        setInteraction((prev) => ({
          ...prev,
          droppedOnTarget: [...prev.droppedOnTarget, dragItem],
        }));
        setDragItem(null);
      }
    },
    [dragItem]
  );

  const submitPractice = useCallback(() => {
    const passed = PRACTICE_TRIAL.check(interaction);
    setPracticeResult(passed);
    setShowFeedback(true);

    if (passed) {
      useAce3Store.setState({ threeStepPractice: true });
      // Move to scored trials after brief feedback
      setTimeout(() => {
        setPhase("trials");
        setCurrentTrial(0);
        resetInteraction();
      }, 1200);
    } else {
      // Auto-score 0 for entire section
      useAce3Store.setState({
        threeStepPractice: false,
        threeStepTrials: [false, false, false],
      });
      void saveAnswer(
        "ace3:three-step-command",
        JSON.stringify({ practice: false, trials: [false, false, false], score: 0 })
      );
      setPhase("done");
    }
  }, [interaction, resetInteraction]);

  const submitTrial = useCallback(() => {
    const trial = SCORED_TRIALS[currentTrial];
    const passed = trial.check(interaction);
    const newResults = [...trialResults];
    newResults[currentTrial] = passed;
    setTrialResults(newResults);
    setShowFeedback(true);

    const newTrials: [boolean | null, boolean | null, boolean | null] = [
      newResults[0] ?? null,
      newResults[1] ?? null,
      newResults[2] ?? null,
    ];
    useAce3Store.setState({ threeStepTrials: newTrials });

    setTimeout(() => {
      if (currentTrial < 2) {
        setCurrentTrial(currentTrial + 1);
        resetInteraction();
      } else {
        // All trials done
        setPhase("done");
        void saveAnswer(
          "ace3:three-step-command",
          JSON.stringify({
            practice: true,
            trials: newResults,
            score: newResults.filter(Boolean).length,
          })
        );
      }
    }, 1200);
  }, [currentTrial, interaction, trialResults, resetInteraction]);

  const fullReset = useCallback(() => {
    setPhase("practice");
    setCurrentTrial(0);
    setTrialResults([null, null, null]);
    setPracticeResult(null);
    resetInteraction();
    useAce3Store.setState({
      threeStepPractice: null,
      threeStepTrials: [null, null, null],
    });
  }, [resetInteraction]);

  const totalScore = store.threeStepTrials.filter(Boolean).length;
  const isDone = phase === "done";

  const currentInstruction =
    phase === "practice"
      ? PRACTICE_TRIAL.instruction
      : SCORED_TRIALS[currentTrial]?.instruction ?? "";

  return (
    <div className="space-y-3">
      {/* Status */}
      <div className="flex items-center justify-between">
        <Badge variant={totalScore >= 2 ? "green" : totalScore >= 1 ? "amber" : "blue"}>
          {totalScore} / 3
        </Badge>
        {isDone && (
          <Button type="button" size="sm" variant="secondary" onClick={fullReset}>
            <IconRefresh size={14} />
            Retry
          </Button>
        )}
      </div>

      {/* Practice failed message */}
      {isDone && store.threeStepPractice === false && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          Practice trial failed — scored 0/3 automatically.
        </div>
      )}

      {/* Active trial area */}
      {!isDone && (
        <div className="p-4 bg-faint rounded-xl border border-border space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-muted uppercase tracking-wide">
              {phase === "practice" ? "Practice Trial" : `Trial ${currentTrial + 1} of 3`}
            </span>
            {phase === "practice" && (
              <span className="text-xs text-muted">(not scored)</span>
            )}
          </div>

          <p className="text-sm font-medium text-text">&ldquo;{currentInstruction}&rdquo;</p>

          {/* Items to interact with */}
          <div className="flex gap-3">
            <DraggableItem
              id="pencil"
              disabled={showFeedback}
              onDragStart={handleDragStart}
              onClick={() => handleClick("pencil")}
            />
            <DraggableItem
              id="paper"
              disabled={showFeedback}
              onDragStart={handleDragStart}
              onClick={() => handleClick("paper")}
            />
          </div>

          {/* Drop target */}
          <DropZone
            zone={{ id: "target", label: "Target area", items: interaction.droppedOnTarget as ItemId[] }}
            onDrop={handleDrop}
            highlight={dragItem !== null}
          />

          {/* Interaction log */}
          <div className="text-xs text-muted">
            {interaction.pickedUp.length > 0 && (
              <span>Picked up: {interaction.pickedUp.join(", ")} · </span>
            )}
            {interaction.tapped.length > 0 && (
              <span>Tapped: {interaction.tapped.join(", ")} · </span>
            )}
            {interaction.droppedOnTarget.length > 0 && (
              <span>Dropped: {interaction.droppedOnTarget.join(", ")}</span>
            )}
          </div>

          {/* Feedback */}
          {showFeedback && (
            <div
              className={`text-sm font-medium ${
                phase === "practice"
                  ? practiceResult
                    ? "text-green-600"
                    : "text-red-600"
                  : trialResults[currentTrial]
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {phase === "practice"
                ? practiceResult
                  ? "✓ Correct — moving to scored trials..."
                  : "✗ Incorrect — section scored 0/3"
                : trialResults[currentTrial]
                ? "✓ Correct!"
                : "✗ Incorrect"}
            </div>
          )}

          {/* Submit button */}
          {!showFeedback && (
            <Button
              type="button"
              size="sm"
              onClick={phase === "practice" ? submitPractice : submitTrial}
              disabled={interaction.pickedUp.length === 0 && interaction.tapped.length === 0}
            >
              Submit
            </Button>
          )}

          {/* Reset current trial */}
          {!showFeedback && (interaction.pickedUp.length > 0 || interaction.tapped.length > 0) && (
            <Button type="button" size="sm" variant="secondary" onClick={resetInteraction}>
              <IconRefresh size={14} />
              Reset
            </Button>
          )}
        </div>
      )}

      {/* Trial results summary */}
      {isDone && store.threeStepPractice === true && (
        <div className="space-y-1">
          {SCORED_TRIALS.map((t, i) => (
            <div key={i} className="flex items-center gap-2 text-sm">
              <span className={trialResults[i] ? "text-green-600" : "text-red-500"}>
                {trialResults[i] ? "✓" : "✗"}
              </span>
              <span className="text-text">{t.instruction}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
