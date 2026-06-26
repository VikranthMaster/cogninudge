"use client";

import { useEffect, useCallback, useRef } from "react";
import {
  IconCalendarStats,
  IconChartScatter,
  IconListCheck,
  IconTag,
  IconArrowRight,
  IconRefresh,
  IconPuzzle,
  IconUsers,
  IconInfoCircle,
} from "@tabler/icons-react";
import {
  ASSESSMENT_SETS,
  questionKey,
  type AssessmentSet,
  type AssessmentCutoff,
} from "@/data/assessment-sets";
import { useAssessmentStore } from "@/store/app-store";
import { useAppStore } from "@/store/app-store";
import { saveAnswer, saveSession, clearAssessmentAnswers } from "@/lib/actions/answers";
import { SectionHead } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import toast from "react-hot-toast";

const TAB_ICONS = [IconCalendarStats, IconChartScatter, IconListCheck];

function AssessTabBar({
  activeAssessSet,
  onSwitch,
}: {
  activeAssessSet: number;
  onSwitch: (idx: number) => void;
}) {
  return (
    <div className="flex gap-0 mb-6 border-[1.5px] border-border rounded-xl overflow-hidden bg-faint">
      {ASSESSMENT_SETS.map((s, i) => {
        const TabIcon = TAB_ICONS[i];
        return (
          <button
            key={s.id}
            onClick={() => onSwitch(i)}
            className={`flex-1 py-3 px-2.5 border-none cursor-pointer font-sans text-[13px] font-medium transition-all duration-200 text-center border-r border-border last:border-r-0 leading-[1.35] ${
              activeAssessSet === i
                ? "bg-brand text-white"
                : "bg-transparent text-muted hover:bg-brand-light hover:text-brand"
            }`}
          >
            <TabIcon size={16} className="inline mr-1" />
            {s.name}
            <span className="text-[11px] block mt-0.5 opacity-75">{s.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function AssessmentResult({
  set,
  activeAssessSet,
  total,
  band,
  pct,
  interpColor,
  domainScores,
  onSwitchSet,
  onRetake,
  onNavigate,
}: {
  set: AssessmentSet;
  activeAssessSet: number;
  total: number;
  band: AssessmentCutoff;
  pct: number;
  interpColor: string;
  domainScores: Record<string, { got: number; max: number }>;
  onSwitchSet: (idx: number) => void;
  onRetake: () => void;
  onNavigate: (view: string) => void;
}) {
  const savedRef = useRef(false);

  useEffect(() => {
    if (!savedRef.current) {
      savedRef.current = true;
      saveSession({
        type: "assessment_complete",
        setId: set.id,
        setName: set.name,
        total,
        maxScore: set.maxScore,
        band: band.label,
        domainScores,
      });
    }
  }, [set.id, set.name, set.maxScore, total, band.label, domainScores]);

  return (
    <div>
      <SectionHead
        title="Cognitive Assessments"
        subtitle="Three validated screening tools, adapted for self-report. Results are indicative only — always consult a clinician."
      />
      <AssessTabBar activeAssessSet={activeAssessSet} onSwitch={onSwitchSet} />
      <div className="text-center py-12 px-6 max-w-[600px] mx-auto">
        <span className="text-[76px] mb-[18px] block animate-bounce-in">{band.emoji}</span>
        <h2 className="font-serif text-[30px] mb-3.5 text-text">{band.label}</h2>
        <div className="mb-5">
          <div className="text-[42px] font-bold" style={{ color: interpColor }}>
            {total}
            <span className="text-xl text-muted font-normal"> / {set.maxScore}</span>
          </div>
          <div className="text-[13px] text-muted mt-1">
            {set.name} estimated score · {pct}% of maximum
          </div>
        </div>
        <p className="text-[15px] text-muted leading-[1.75] mb-[26px]">
          This self-report is based on the validated {set.name} screening tool. It provides an
          indication only — a formal assessment must be conducted in person by a trained clinician.
          If you have concerns, please speak with your doctor.
        </p>
        <div className="grid grid-cols-2 gap-2.5 mb-[22px] text-left">
          {Object.entries(domainScores).map(([d, v]) => {
            const p = Math.round((v.got / v.max) * 100) || 0;
            const barColor =
              p >= 70 ? "var(--brand)" : p >= 40 ? "var(--amber)" : "var(--accent)";
            return (
              <div key={d} className="bg-faint rounded-[10px] p-3 px-3.5">
                <div className="text-[11px] text-muted uppercase tracking-[0.4px] mb-1">{d}</div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-2 bg-border rounded overflow-hidden">
                    <div
                      className="h-full rounded transition-[width] duration-600"
                      style={{ width: `${p}%`, background: barColor }}
                    />
                  </div>
                  <div className="text-xs font-semibold text-text min-w-[28px] text-right">
                    {v.got}/{v.max}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex gap-2.5 justify-center flex-wrap">
          <Button onClick={onRetake}>
            <IconRefresh size={16} />
            Retake {set.name}
          </Button>
          <Button variant="secondary" onClick={() => onNavigate("brain-games")}>
            <IconPuzzle size={16} />
            Brain Games
          </Button>
          {total < set.cutoffs[0].score && (
            <Button variant="accent" onClick={() => onNavigate("social")}>
              <IconUsers size={16} />
              Talk to Community
            </Button>
          )}
        </div>
        <div className="mt-5 p-3.5 bg-blue-light rounded-[10px] text-xs text-[#0C447C] text-left">
          <IconInfoCircle size={14} className="inline mr-1" />
          <strong>Clinical note:</strong> This tool is adapted for digital self-report and cannot
          replace in-person clinical assessment. MMSE: Folstein et al. (1975). MoCA: © Z.
          Nasreddine MD, www.mocatest.org. SMMSE: Molloy et al. (1991).
        </div>
      </div>
    </div>
  );
}

export function AssessmentsView() {
  const { setView } = useAppStore();
  const {
    activeAssessSet,
    qIdx,
    qScores,
    domainScores,
    savedAnswers,
    setActiveAssessSet,
    setSavedAnswers,
    answerQuestion,
    skipQuestion,
    resetAssessment,
    restoreFromAnswers,
    getSelectedOptIdx,
    isLoaded,
    setLoaded,
  } = useAssessmentStore();

  const set = ASSESSMENT_SETS[activeAssessSet];

  useEffect(() => {
    if (!isLoaded) {
      import("@/lib/actions/answers").then(({ getUserAnswers }) => {
        getUserAnswers().then((answers) => {
          const map: Record<string, string> = {};
          answers.forEach((a) => {
            map[a.question] = a.selected_option;
          });
          setSavedAnswers(map);
          setLoaded(true);
        });
      });
    }
  }, [isLoaded, setSavedAnswers, setLoaded]);

  useEffect(() => {
    if (isLoaded) {
      restoreFromAnswers(set.id, set.questions);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeAssessSet, isLoaded]);

  const handleAnswer = useCallback(
    async (optIdx: number) => {
      const q = set.questions[qIdx];
      const score = q.scores[optIdx];
      const option = q.opts[optIdx];
      const key = questionKey(set.id, qIdx);

      answerQuestion(optIdx, score, q.domain, Math.max(...q.scores));

      const result = await saveAnswer(key, option);
      if (result.error) {
        toast.error("Failed to save answer");
      } else {
        useAssessmentStore.setState((s) => ({
          savedAnswers: { ...s.savedAnswers, [key]: option },
        }));
      }
    },
    [set, qIdx, answerQuestion]
  );

  const handleSkip = useCallback(async () => {
    const q = set.questions[qIdx];
    const key = questionKey(set.id, qIdx);
    skipQuestion(q.domain, Math.max(...q.scores));
    await saveAnswer(key, "__skipped__");
    useAssessmentStore.setState((s) => ({
      savedAnswers: { ...s.savedAnswers, [key]: "__skipped__" },
    }));
  }, [set, qIdx, skipQuestion]);

  const handleSwitchSet = (idx: number) => {
    setActiveAssessSet(idx);
    resetAssessment();
    const newSet = ASSESSMENT_SETS[idx];
    restoreFromAnswers(newSet.id, newSet.questions);
  };

  const handleRetake = async () => {
    await clearAssessmentAnswers(set.id);
    const newSaved = { ...savedAnswers };
    set.questions.forEach((_, i) => {
      delete newSaved[questionKey(set.id, i)];
    });
    setSavedAnswers(newSaved);
    resetAssessment();
    toast.success(`Retaking ${set.name}`);
  };

  if (qIdx >= set.questions.length) {
    const total = qScores.reduce((a, b) => a + b, 0);
    let band = set.cutoffs[set.cutoffs.length - 1];
    for (const c of set.cutoffs) {
      if (total >= c.score) {
        band = c;
        break;
      }
    }
    const pct = Math.round((total / set.maxScore) * 100);
    const interpColor =
      band.cls === "green"
        ? "var(--brand)"
        : band.cls === "amber"
          ? "var(--amber)"
          : "var(--accent)";

    return (
      <AssessmentResult
        set={set}
        activeAssessSet={activeAssessSet}
        total={total}
        band={band}
        pct={pct}
        interpColor={interpColor}
        domainScores={domainScores}
        onSwitchSet={handleSwitchSet}
        onRetake={handleRetake}
        onNavigate={setView}
      />
    );
  }

  const q = set.questions[qIdx];
  const pct = (qIdx / set.questions.length) * 100;
  const selectedIdx = getSelectedOptIdx(set.id, qIdx, q.opts);

  return (
    <div>
      <SectionHead
        title="Cognitive Assessments"
        subtitle="Three validated screening tools, adapted for self-report. Results are indicative only — always consult a clinician."
      />
      <AssessTabBar activeAssessSet={activeAssessSet} onSwitch={handleSwitchSet} />

      <div className="bg-card border border-border rounded-2xl p-[30px] max-w-[680px]">
        <div className="h-1.5 bg-faint rounded-sm mb-[22px] overflow-hidden">
          <div
            className="h-full bg-brand rounded-sm transition-[width] duration-400"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex justify-between items-center mb-3.5">
          <div className="text-xs text-muted tracking-[0.3px]">
            Question {qIdx + 1} of {set.questions.length}
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-[3px] rounded-[10px] text-[11px] font-medium bg-brand-light text-[#085041]">
            <IconTag size={11} />
            {q.domain}
          </span>
        </div>
        <span className="text-[40px] mb-3.5 block">{q.emoji}</span>
        <div className="text-[19px] font-medium mb-1.5 leading-[1.45] text-text">{q.q}</div>
        <div className="text-[13px] text-muted mb-[22px] italic leading-normal">{q.sub}</div>
        <div className="flex flex-col gap-2.5">
          {q.opts.map((opt, i) => (
            <button
              key={i}
              onClick={() => handleAnswer(i)}
              className={`py-3.5 px-[18px] border-[1.5px] rounded-xl cursor-pointer text-sm transition-all duration-200 bg-card text-left font-sans leading-[1.45] ${
                selectedIdx === i
                  ? "border-brand bg-brand-light text-brand font-medium"
                  : "border-border hover:border-brand-mid hover:bg-brand-light hover:text-brand"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
        <div className="mt-5 flex justify-between items-center">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSkip}
            className="text-xs text-muted"
          >
            <IconArrowRight size={14} />
            Skip
          </Button>
          <span className="text-xs text-muted">
            {set.name} · {set.intro.split("·")[0].trim()}
          </span>
        </div>
      </div>
    </div>
  );
}
