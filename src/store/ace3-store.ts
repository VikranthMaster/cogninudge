import { create } from "zustand";
import { addressTrialScore, type AddressFields } from "@/lib/address-scoring";
import {
  scoreOrientationPlace,
  scoreOrientationTime,
  type GeocodedPlace,
  type OrientPlaceFields,
  type OrientTimeFields,
} from "@/lib/orientation-scoring";
import { scoreRetrograde } from "@/lib/retrograde-scoring";

export type AddressTrial = AddressFields;

const emptyAddress = (): AddressTrial => ({
  firstName: "",
  lastName: "",
  number: "",
  street: "",
  town: "",
  city: "",
});

export type WordListRecall = { transcript: string; score: number } | null;

export interface Ace3State {
  // Attention
  orientTime: OrientTimeFields;
  orientPlace: OrientPlaceFields;
  geoPlace: GeocodedPlace;
  geoDenied: boolean;
  registrationRecall: WordListRecall;
  serial7: string[];
  worldBackwards: WordListRecall;
  // Memory
  delayedWordRecall: WordListRecall;
  retrograde: number[];
  anterograde: [AddressTrial, AddressTrial, AddressTrial];
  delayedRecall: AddressTrial;
  // Fluency
  fluencyPScore: number;
  fluencyAnimalsScore: number;
  fluencyPWordList: string;
  fluencyAnimalsWordList: string;
  // Language
  threeStepPractice: boolean | null;
  threeStepTrials: [boolean | null, boolean | null, boolean | null];
  repAbove: boolean;
  repNoIfs: boolean;
  repWordScore: number;
  repWordScoresArr: number[];
  repWordTranscripts: string[];
  repGlitters: boolean;
  repStitch: boolean;
  readingScore: number;
  readingTranscript: string;
  naming: boolean[];
  picturePointing: (string | null)[];
  readCloseEyes: boolean;
  writeSentence: boolean;
  writeNotes: string;
  comprehensionScore: number;
  // Visuospatial
  pentagons: boolean;
  wireCubeScore: number;
  clockFace: boolean;
  clockNumbers: boolean;
  clockHands: boolean;
  dotScores: number[];
  fragmentedScore: number[];
  reset: () => void;
}

const initialState = (): Omit<Ace3State, "reset"> => ({
  orientTime: { day: "", date: "", month: "", year: "", season: "" },
  orientPlace: { floor: "", place: "", town: "", county: "", country: "" },
  geoPlace: null,
  geoDenied: false,
  registrationRecall: null,
  serial7: ["", "", "", "", ""],
  worldBackwards: null,
  delayedWordRecall: null,
  retrograde: [0, 0, 0, 0],
  anterograde: [emptyAddress(), emptyAddress(), emptyAddress()],
  delayedRecall: emptyAddress(),
  fluencyPScore: 0,
  fluencyAnimalsScore: 0,
  fluencyPWordList: "",
  fluencyAnimalsWordList: "",
  threeStepPractice: null,
  threeStepTrials: [null, null, null],
  repAbove: false,
  repNoIfs: false,
  repWordScore: 0,
  repWordScoresArr: [0, 0, 0, 0],
  repWordTranscripts: [],
  repGlitters: false,
  repStitch: false,
  readingScore: 0,
  readingTranscript: "",
  naming: Array(12).fill(false) as boolean[],
  picturePointing: [null, null, null, null],
  readCloseEyes: false,
  writeSentence: false,
  writeNotes: "",
  comprehensionScore: 0,
  pentagons: false,
  wireCubeScore: 0,
  clockFace: false,
  clockNumbers: false,
  clockHands: false,
  dotScores: [0, 0, 0, 0],
  fragmentedScore: [0,0,0,0],
});

export const SERIAL7_ANSWERS = [93, 86, 79, 72, 65];

export { addressTrialScore };

export function scorePicturePointing(selections: (string | null)[], correctIds: string[]): number {
  return selections.reduce((sum, selected, i) => {
    const correct = correctIds[i];
    if (!correct || correct === "TODO") return sum;
    return sum + (selected === correct ? 1 : 0);
  }, 0);
}

export function computeAce3Scores(s: Omit<Ace3State, "reset">) {
  const attention =
    scoreOrientationTime(s.orientTime) +
    scoreOrientationPlace(s.orientPlace, s.geoPlace, s.geoDenied) +
    (s.registrationRecall?.score ?? 0) +
    s.serial7.filter((v, i) => parseInt(v, 10) === SERIAL7_ANSWERS[i]).length;

  const memory =
    (s.delayedWordRecall?.score ?? 0) +
    scoreRetrograde(s.retrograde) +
    addressTrialScore(s.anterograde[2]) +
    addressTrialScore(s.delayedRecall);

  const fluency = Math.min(7, s.fluencyPScore) + Math.min(7, s.fluencyAnimalsScore);

  const language =
    s.threeStepTrials.filter(Boolean).length +
    [s.repAbove, s.repNoIfs].filter(Boolean).length +
    Math.min(2, s.repWordScore) +
    [s.repGlitters, s.repStitch].filter(Boolean).length +
    Math.min(1, s.readingScore) +
    s.naming.filter(Boolean).length +
    s.picturePointing.filter((id, i) => {
      const correctIds = ["naming-10", "naming-04", "naming-07", "naming-05"];
      const correct = correctIds[i];
      return Boolean(correct && id === correct);
    }).length +
    (s.readCloseEyes ? 1 : 0) +
    (s.writeSentence ? 1 : 0);

  const visuospatial =
    (s.pentagons ? 1 : 0) +
    Math.min(2, s.wireCubeScore) +
    // Clock: circle(1) + numbers(2) + hands(2) = 5 total
    (s.clockFace ? 1 : 0) +
    (s.clockNumbers ? 2 : 0) +
    (s.clockHands ? 2 : 0) +
    s.dotScores.reduce((a, b) => a + Math.min(1, b), 0) +
    s.fragmentedScore.reduce((a, b) => a + Math.min(1, b), 0);

  return {
    attention: { got: attention, max: 18 },
    memory: { got: memory, max: 26 },
    fluency: { got: fluency, max: 14 },
    language: { got: language, max: 26 },
    visuospatial: { got: visuospatial, max: 16 },
    total: attention + memory + fluency + language + visuospatial,
  };
}

export const useAce3Store = create<Ace3State>()((set) => ({
  ...initialState(),
  reset: () => set(initialState()),
}));
