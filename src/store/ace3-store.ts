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
  name: "",
  number: "",
  street: "",
  town: "",
  county: "",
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
  worldBackwards: string;
  // Memory
  delayedWordRecall: WordListRecall;
  retrograde: number[];
  anterograde: [AddressTrial, AddressTrial, AddressTrial];
  delayedRecall: AddressTrial;
  // Fluency
  fluencyPScore: number;
  fluencyAnimalsScore: number;
  // Language
  cmdPaper: boolean;
  cmdFold: boolean;
  cmdFloor: boolean;
  repAbove: boolean;
  repNoIfs: boolean;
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
  worldBackwards: "",
  delayedWordRecall: null,
  retrograde: [0, 0, 0, 0],
  anterograde: [emptyAddress(), emptyAddress(), emptyAddress()],
  delayedRecall: emptyAddress(),
  fluencyPScore: 0,
  fluencyAnimalsScore: 0,
  cmdPaper: false,
  cmdFold: false,
  cmdFloor: false,
  repAbove: false,
  repNoIfs: false,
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
    s.serial7.filter((v, i) => parseInt(v, 10) === SERIAL7_ANSWERS[i]).length +
    (s.worldBackwards.trim().toUpperCase() === "DLROW" ? 1 : 0);

  const memory =
    (s.delayedWordRecall?.score ?? 0) +
    scoreRetrograde(s.retrograde) +
    s.anterograde.reduce((sum, t) => sum + addressTrialScore(t), 0) +
    addressTrialScore(s.delayedRecall);

  const fluency = Math.min(7, s.fluencyPScore) + Math.min(7, s.fluencyAnimalsScore);

  const language =
    [s.cmdPaper, s.cmdFold, s.cmdFloor].filter(Boolean).length +
    [s.repAbove, s.repNoIfs].filter(Boolean).length +
    s.naming.filter(Boolean).length +
    s.picturePointing.filter((id, i) => {
      const correctIds = ["naming-10", "naming-04", "naming-07", "TODO"];
      const correct = correctIds[i];
      return Boolean(correct && correct !== "TODO" && id === correct);
    }).length +
    (s.readCloseEyes ? 1 : 0) +
    (s.writeSentence ? 1 : 0) +
    Math.min(7, s.comprehensionScore);

  const visuospatial =
    (s.pentagons ? 1 : 0) +
    Math.min(2, s.wireCubeScore) +
    [s.clockFace, s.clockNumbers, s.clockHands].filter(Boolean).length +
    s.dotScores.reduce((a, b) => a + Math.min(1, b), 0) +
    s.fragmentedScore.reduce((a,b)=> a+ Math.min(1,b),0)

  return {
    attention: { got: attention, max: 18 },
    memory: { got: memory, max: 26 },
    fluency: { got: fluency, max: 14 },
    language: { got: language, max: 30 },
    visuospatial: { got: visuospatial, max: 16 },
    total: attention + memory + fluency + language + visuospatial,
  };
}

export const useAce3Store = create<Ace3State>()((set) => ({
  ...initialState(),
  reset: () => set(initialState()),
}));
