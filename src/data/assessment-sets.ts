

export type ResponseMode = "choice" | "voice" | "drawing" | "photo" | "text" | "custom";

type BaseQuestion = {
  emoji: string;
  domain: string;
  q: string;
  sub: string;
  image?: string;
  imageInstruction?: string;
  timerSeconds?: number;
  scoreHint?: string;
  fluency?: boolean;
};

export type AssessmentQuestion =
  | (BaseQuestion & {
      responseMode: "choice";
      opts: string[];
      scores: number[];
    })
  | (BaseQuestion & {
      responseMode: "voice";
      voice: {
        mode:
          | "exact_phrase"
          | "naming"
          | "fluency"
          | "sentence"
          | "word_list_recall"
          | "digit_sequence"
          | "serial7_sequence"
          | "abstraction"
          | "spelled_word";
        target?: string;
        targets?: string[];
        sequence?: number[];
        acceptable?: string[];
        unacceptable?: string[];
        acceptableAlternates?: string[];
        letter?: string;
        category?: string;
        maxScore: number;
      };
    })
  | (BaseQuestion & {
      responseMode: "drawing";
      drawing: {
        task: "pentagons" | "cube" | "clock" | "infinity";
        targetTime?: string;
        maxScore: number;
      };
    })
  | (BaseQuestion & {
      responseMode: "photo";
    })
  | (BaseQuestion & {
      responseMode: "text";
      text: {
        clientSideScore?: boolean;
        selfReported?: boolean;
        maxScore: number;
      };
    })
  | (BaseQuestion & {
      responseMode: "custom";
      opts?: string[];
      scores?: number[];
    })
  | (BaseQuestion & {
      responseMode?: undefined;
      opts: string[];
      scores: number[];
    });

export type AssessmentCutoff = {
  score: number;
  label: string;
  emoji: string;
  cls: "green" | "amber" | "red";
};

export type AssessmentSet = {
  id: string;
  name: string;
  label: string;
  icon: string;
  intro: string;
  color: string;
  maxScore: number;
  cutoffs: AssessmentCutoff[];
  questions: AssessmentQuestion[];
};

export const ASSESSMENT_SETS: AssessmentSet[] = [
  {
    id: "ace3",
    name: "ACE-III",
    label: "Addenbrooke's Cognitive",
    icon: "ti-brain",
    intro: "5 domains · ~20 min · Self-report ACE-III adaptation",
    color: "var(--brand)",
    maxScore: 100,
    cutoffs: [
      { score: 88, label: "Within normal range", emoji: "🌿", cls: "green" },
      { score: 82, label: "Mild concern", emoji: "🔍", cls: "amber" },
      { score: 0, label: "High concern — recommend referral", emoji: "📋", cls: "red" },
    ],
    questions: [],
  },
];

export function questionKey(setId: string, qIdx: number): string {
  return `${setId}:${qIdx}`;
}

export function parseQuestionKey(key: string): { setId: string; qIdx: number } | null {
  const [setId, idx] = key.split(":");
  const qIdx = parseInt(idx, 10);
  if (!setId || isNaN(qIdx)) return null;
  return { setId, qIdx };
}
