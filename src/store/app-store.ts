import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { RoleKey } from "@/data/roles";

type DomainScore = { got: number; max: number };

interface AppState {
  currentRole: RoleKey;
  currentView: string;
  setRole: (role: RoleKey) => void;
  setView: (view: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currentRole: "patient",
      currentView: "assessments",
      setRole: (role) => {
        const firstNavItem = getFirstNavId(role);
        set({ currentRole: role, currentView: firstNavItem });
      },
      setView: (view) => set({ currentView: view }),
    }),
    { name: "cogninudge-app" }
  )
);

function getFirstNavId(role: RoleKey): string {
  const navMap: Record<RoleKey, string> = {
    patient: "assessments",
    caregiver: "cg-daily",
    clinician: "cl-overview",
    researcher: "res-cohort",
    admin: "adm-users",
  };
  return navMap[role];
}

interface AssessmentState {
  activeAssessSet: number;
  qIdx: number;
  qScores: number[];
  domainScores: Record<string, DomainScore>;
  savedAnswers: Record<string, string>;
  isLoaded: boolean;
  setActiveAssessSet: (idx: number) => void;
  setSavedAnswers: (answers: Record<string, string>) => void;
  setLoaded: (loaded: boolean) => void;
  resetForNewUser: () => void;
  answerQuestion: (
    optIdx: number,
    score: number,
    domain: string,
    maxDomainScore: number
  ) => void;
  skipQuestion: (domain: string, maxDomainScore: number) => void;
  resetAssessment: () => void;
  restoreFromAnswers: (
    setId: string,
    questions: import("@/data/assessment-sets").AssessmentQuestion[]
  ) => void;
  getSelectedOptIdx: (setId: string, qIdx: number, opts: string[] | undefined) => number;
}

export const useAssessmentStore = create<AssessmentState>()((set, get) => ({
      activeAssessSet: 0,
      qIdx: 0,
      qScores: [],
      domainScores: {},
      savedAnswers: {},
      isLoaded: false,

      setActiveAssessSet: (idx) =>
        set({ activeAssessSet: idx, qIdx: 0, qScores: [], domainScores: {} }),

      setSavedAnswers: (answers) => set({ savedAnswers: answers }),

      setLoaded: (loaded) => set({ isLoaded: loaded }),

      resetForNewUser: () =>
        set({
          activeAssessSet: 0,
          qIdx: 0,
          qScores: [],
          domainScores: {},
          savedAnswers: {},
          isLoaded: false,
        }),

      answerQuestion: (optIdx, score, domain, maxDomainScore) => {
        const state = get();
        const domainScores = { ...state.domainScores };
        if (!domainScores[domain]) {
          domainScores[domain] = { got: 0, max: maxDomainScore };
        }
        domainScores[domain] = {
          got: domainScores[domain].got + score,
          max: domainScores[domain].max + maxDomainScore,
        };
        set({
          qScores: [...state.qScores, score],
          domainScores,
          qIdx: state.qIdx + 1,
        });
      },

      skipQuestion: (domain, maxDomainScore) => {
        const state = get();
        const domainScores = { ...state.domainScores };
        if (!domainScores[domain]) {
          domainScores[domain] = { got: 0, max: maxDomainScore };
        }
        domainScores[domain] = {
          got: domainScores[domain].got,
          max: domainScores[domain].max + maxDomainScore,
        };
        set({
          qScores: [...state.qScores, 0],
          domainScores,
          qIdx: state.qIdx + 1,
        });
      },

      resetAssessment: () =>
        set({ qIdx: 0, qScores: [], domainScores: {} }),

      restoreFromAnswers: (setId, questions) => {
        const { savedAnswers } = get();
        const qScores: number[] = [];
        const domainScores: Record<string, DomainScore> = {};
        let lastAnsweredIdx = -1;

        questions.forEach((q, i) => {
          const key = `${setId}:${i}`;
          const answer = savedAnswers[key];
          
          // Handle discriminated union - only choice/custom with opts have scores
          let maxScore = 0;
          let score = 0;
          
          if ("opts" in q && "scores" in q && q.opts && q.scores) {
            maxScore = Math.max(...q.scores);
            if (answer) {
              const optIdx = q.opts.indexOf(answer);
              score = optIdx >= 0 ? q.scores[optIdx] : 0;
              qScores.push(score);
              lastAnsweredIdx = i;

              if (!domainScores[q.domain]) {
                domainScores[q.domain] = { got: 0, max: 0 };
              }
              domainScores[q.domain].got += score;
              domainScores[q.domain].max += maxScore;
            } else {
              qScores.push(0);
            }
          } else {
            // For voice, drawing, photo, text - no opts/scores
            qScores.push(0);
          }
        });

        const nextIdx =
          lastAnsweredIdx >= questions.length - 1
            ? questions.length
            : lastAnsweredIdx + 1;

        set({ qIdx: nextIdx, qScores, domainScores });
      },

      getSelectedOptIdx: (setId, qIdx, opts) => {
        if (!opts) return -1;
        const answer = get().savedAnswers[`${setId}:${qIdx}`];
        if (!answer) return -1;
        const idx = opts.indexOf(answer);
        return idx >= 0 ? idx : -1;
      },
    }));
