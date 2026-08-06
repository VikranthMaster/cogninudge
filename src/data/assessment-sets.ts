import { MOCA_MEMORY_WORDS } from "@/data/moca-constants";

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
  // MoCA max is 29 after removing vigilance (official MoCA is /30).
  // Official cutoffs (≥26 = normal, etc.) were calibrated against a 30-point scale
  // and should be re-examined before relying on them clinically at the new max.
  // Thresholds below are provisional (scaled roughly for /29 internal testing only).
  {
    id: "moca",
    name: "MoCA",
    label: "Montreal Cognitive",
    icon: "ti-chart-scatter",
    intro: "12 items · ~10 min · Based on MoCA v8.1 (Nasreddine MD) · /29 (vigilance removed)",
    color: "var(--blue)",
    maxScore: 29,
    cutoffs: [
      // Provisional — official ≥26/30 does not translate directly to /29.
      { score: 25, label: "Normal cognitive function", emoji: "🎉", cls: "green" },
      { score: 17, label: "Mild cognitive concerns", emoji: "🔍", cls: "amber" },
      { score: 0, label: "Consider professional evaluation", emoji: "📋", cls: "red" },
    ],
    questions: [
      {
        emoji: "🗺️",
        domain: "Visuospatial / Executive",
        q: "Connect the circles in the correct alternating order.",
        sub: "Trail Making — 1 point only for the exact alternating sequence.",
        responseMode: "custom",
      },
      {
        emoji: "🎲",
        domain: "Visuospatial — 3D",
        q: "Copy this cube onto the canvas.",
        sub: "Score 0–1 (MoCA cube is binary — not ACE-III's 0–2 wire cube).",
        image: "/ace3/images/moca_cube.png",
        imageInstruction: "Copy this cube.",
        responseMode: "drawing",
        drawing: {
          task: "cube",
          maxScore: 1,
        },
      },
      {
        emoji: "🕐",
        domain: "Visuospatial — Clock",
        q: "Draw a clock. Put in all the numbers, and set the hands to ten past eleven.",
        sub: "Contour, numbers, and hands — up to 3 points.",
        responseMode: "drawing",
        drawing: {
          task: "clock",
          targetTime: "10 past 11",
          maxScore: 3,
        },
      },
      {
        emoji: "🦁",
        domain: "Naming",
        q: "Name each animal you see.",
        sub: "1 point per animal. Total /3.",
        responseMode: "voice",
        voice: {
          mode: "naming",
          maxScore: 3,
        },
      },
      {
        emoji: "📝",
        domain: "Memory",
        q: "This is a memory test. Listen carefully, then repeat the words. Remember them for later.",
        sub: "Two trials. Transcripts are for reference only — no points.",
        responseMode: "custom",
      },
      {
        emoji: "🔢",
        domain: "Attention — Digits",
        q: "Listen to the numbers, then repeat them exactly as you heard them. Then listen again and say them in reverse order.",
        sub: "Forward + backward. Total /2.",
        responseMode: "voice",
        voice: {
          mode: "digit_sequence",
          maxScore: 2,
        },
      },
      {
        emoji: "🧮",
        domain: "Attention — Serial 7s",
        q: "Starting at 100, keep subtracting 7 out loud.",
        sub: "Scored with carry-forward rule (0–3 points).",
        responseMode: "voice",
        voice: {
          mode: "serial7_sequence",
          maxScore: 3,
        },
      },
      {
        emoji: "💬",
        domain: "Language — Repetition",
        q: "Listen to each sentence, then repeat it exactly.",
        sub: "Strict exact match — any change scores 0 for that sentence. Total /2.",
        responseMode: "voice",
        voice: {
          mode: "exact_phrase",
          maxScore: 2,
        },
      },
      {
        emoji: "🔤",
        domain: "Language — Fluency",
        q: "Say as many words starting with the letter F as you can in 60 seconds.",
        sub: "No proper nouns or numbers. Auto-scored when the timer ends (≥11 = 1 pt).",
        responseMode: "custom",
      },
      {
        emoji: "🚂",
        domain: "Abstraction",
        q: "How are these things alike?",
        sub: "Practice example (orange–banana → fruits) is not scored. Total /2.",
        responseMode: "text",
        text: { clientSideScore: false, maxScore: 2 },
      },
      {
        emoji: "🧠",
        domain: "Delayed Recall",
        q: "Earlier you heard a list of words. Say as many as you can remember.",
        sub: "Spontaneous recall only — no cues. Score 0–5.",
        responseMode: "voice",
        voice: {
          mode: "word_list_recall",
          targets: [...MOCA_MEMORY_WORDS],
          maxScore: 5,
        },
      },
      {
        emoji: "🧭",
        domain: "Orientation",
        q: "What is today's date, month, year, and day? What place are you in, and what city?",
        sub: "Orientation is scored out of 6.",
        responseMode: "text",
        text: { clientSideScore: true, maxScore: 6 },
      },
    ],
  },
  // SMMSE max stays 30: Q8 (repetition) is shown but not scored in this digital
  // adaptation; Q11 (pentagon copy) is included. Official cutoffs assume /30 —
  // re-check against Molloy et al. before treating bands as clinical.
  {
    id: "smmse",
    name: "SMMSE",
    label: "Standardised Mini-Mental",
    icon: "ti-list-check",
    intro: "11 items · ~10 min · Based on SMMSE (Molloy et al., 1991)",
    color: "var(--purple)",
    maxScore: 30,
    cutoffs: [
      { score: 25, label: "No cognitive impairment", emoji: "🌿", cls: "green" },
      { score: 19, label: "Mild cognitive impairment", emoji: "🔍", cls: "amber" },
      { score: 0, label: "Consider professional evaluation", emoji: "📋", cls: "red" },
    ],
    questions: [
      {
        emoji: "🗓️",
        domain: "Orientation — Time",
        q: "What year is it? What season? What month? Today's date? What day of the week?",
        sub: "Five separate facts about time. The SMMSE allows 10 seconds per answer.",
        responseMode: "text",
        text: { clientSideScore: true, maxScore: 5 },
      },
      {
        emoji: "🏠",
        domain: "Orientation — Place",
        q: "What country are you in? What state? What city or town? What is the street address or building name? What room or floor are you on?",
        sub: "Five facts about your exact location right now.",
        responseMode: "text",
        text: { clientSideScore: true, maxScore: 5 },
      },
      {
        emoji: "⚽",
        domain: "Registration",
        q: "Listen to three words, then repeat them back.",
        sub: "Say them aloud if possible. Only the first attempt counts.",
        responseMode: "voice",
        voice: {
          mode: "word_list_recall",
          targets: ["ball", "car", "man"],
          maxScore: 3,
        },
      },
      {
        emoji: "🔡",
        domain: "Attention — Spelling",
        q: "Spell the word WORLD backwards.",
        sub: "Speak each letter aloud. The SMMSE uses backwards spelling rather than serial 7s.",
        responseMode: "voice",
        voice: {
          mode: "spelled_word",
          target: "DLROW",
          maxScore: 5,
        },
      },
      {
        emoji: "🧠",
        domain: "Recall",
        q: "Earlier you heard three words. How many can you recall right now?",
        sub: "No hints — pure free recall.",
        responseMode: "voice",
        voice: {
          mode: "word_list_recall",
          targets: ["ball", "car", "man"],
          maxScore: 3,
        },
      },
      {
        emoji: "⌚",
        domain: "Language — Naming 1",
        q: "What is this called?",
        sub: "Type the name of the object shown.",
        responseMode: "text",
        text: { clientSideScore: true, maxScore: 1 },
      },
      {
        emoji: "✏️",
        domain: "Language — Naming 2",
        q: "What is this called?",
        sub: "Type the name of the object shown.",
        responseMode: "text",
        text: { clientSideScore: true, maxScore: 1 },
      },
      {
        emoji: "🗣️",
        domain: "Language — Repetition",
        q: 'Repeat this phrase: "No ifs, ands, or buts."',
        sub: "Shown for fidelity to the paper SMMSE — not scored in this digital version.",
        responseMode: "custom",
      },
      {
        emoji: "👁️",
        domain: "Language — Reading",
        q: "Read the words on this page and do what it says",
        sub: "CLOSE YOUR EYES",
        image: "/ace3/images/close_your_eyes.png",
        imageInstruction: "Read the instruction and follow it.",
        responseMode: "text",
        text: { clientSideScore: true, selfReported: true, maxScore: 1 },
      },
      {
        emoji: "✍️",
        domain: "Language — Writing",
        q: "Write a complete sentence on paper and photograph it.",
        sub: "Any sensible sentence with a subject and verb counts. Spelling errors don't matter.",
        responseMode: "photo",
      },
      {
        emoji: "🔷",
        domain: "Visuospatial — Drawing",
        q: "Copy the overlapping pentagons below.",
        sub: "Score 0–1 based on similarity to the reference (PDF: Score 0–1).",
        image: "/ace3/images/smmse_pentagons.png",
        imageInstruction: "Copy this design onto the canvas.",
        responseMode: "drawing",
        drawing: {
          task: "pentagons",
          maxScore: 1,
        },
      },
    ],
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
