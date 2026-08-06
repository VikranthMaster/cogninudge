import { create } from "zustand";
import { scoreMocaOrientation, type MocaOrientFields } from "@/lib/orientation-scoring";
import { mocaFluencyScore } from "@/data/moca-constants";

export type VoiceScore = { transcript: string; score: number; max: number } | null;

export interface MocaState {
  trailScore: number;
  cubeScore: number;
  clockScore: number;
  namingLion: VoiceScore;
  namingRhino: VoiceScore;
  namingCamel: VoiceScore;
  // Encoding trials — transcripts only, never scored
  memoryTrial1: string;
  memoryTrial2: string;
  digitForward: VoiceScore;
  digitBackward: VoiceScore;
  serial7: VoiceScore;
  sentence1: VoiceScore;
  sentence2: VoiceScore;
  fluencyValidCount: number;
  abstractionBed: number;
  abstractionLetter: number;
  delayedRecall: VoiceScore;
  orient: MocaOrientFields;
  geoCity: string | null;
  geoDenied: boolean;
  reset: () => void;
}

const emptyOrient = (): MocaOrientFields => ({
  date: "",
  month: "",
  year: "",
  day: "",
  place: "",
  city: "",
});

const initialState = (): Omit<MocaState, "reset"> => ({
  trailScore: 0,
  cubeScore: 0,
  clockScore: 0,
  namingLion: null,
  namingRhino: null,
  namingCamel: null,
  memoryTrial1: "",
  memoryTrial2: "",
  digitForward: null,
  digitBackward: null,
  serial7: null,
  sentence1: null,
  sentence2: null,
  fluencyValidCount: 0,
  abstractionBed: 0,
  abstractionLetter: 0,
  delayedRecall: null,
  orient: emptyOrient(),
  geoCity: null,
  geoDenied: false,
});

/**
 * MoCA max is 29 after removing vigilance (official MoCA is /30).
 * Official cutoffs (≥26 = normal, etc.) were calibrated on a 30-point scale and
 * do not translate directly to /29 — re-examine before clinical use.
 */
export const MOCA_MAX = 29;

export function computeMocaScores(s: Omit<MocaState, "reset">) {
  const trail = Math.min(1, s.trailScore);
  const cube = Math.min(1, s.cubeScore);
  const clock = Math.min(3, s.clockScore);
  const naming =
    (s.namingLion?.score === 1 ? 1 : 0) +
    (s.namingRhino?.score === 1 ? 1 : 0) +
    (s.namingCamel?.score === 1 ? 1 : 0);
  const digits =
    (s.digitForward?.score === 1 ? 1 : 0) + (s.digitBackward?.score === 1 ? 1 : 0);
  const serial7 = Math.min(3, s.serial7?.score ?? 0);
  const sentences =
    (s.sentence1?.score === 1 ? 1 : 0) + (s.sentence2?.score === 1 ? 1 : 0);
  const fluency = mocaFluencyScore(s.fluencyValidCount);
  const abstraction = Math.min(1, s.abstractionBed) + Math.min(1, s.abstractionLetter);
  const delayed = Math.min(5, s.delayedRecall?.score ?? 0);
  const orientation = scoreMocaOrientation(
    s.orient,
    s.geoCity ? { city: s.geoCity } : null,
    s.geoDenied
  );

  const visuospatial = trail + cube + clock;
  const total =
    visuospatial +
    naming +
    digits +
    serial7 +
    sentences +
    fluency +
    abstraction +
    delayed +
    orientation;

  return {
    visuospatial: { got: visuospatial, max: 5 },
    naming: { got: naming, max: 3 },
    memoryEncoding: { got: 0, max: 0 },
    attention: { got: digits + serial7, max: 5 },
    language: { got: sentences + fluency, max: 3 },
    abstraction: { got: abstraction, max: 2 },
    delayed: { got: delayed, max: 5 },
    orientation: { got: orientation, max: 6 },
    total,
    max: MOCA_MAX,
  };
}

export const useMocaStore = create<MocaState>()((set) => ({
  ...initialState(),
  reset: () => set(initialState()),
}));
