import { create } from "zustand";

export type AddressTrial = {
  name: boolean;
  number: boolean;
  street: boolean;
  town: boolean;
  county: boolean;
};

const emptyAddress = (): AddressTrial => ({
  name: false,
  number: false,
  street: false,
  town: false,
  county: false,
});

export interface Ace3State {
  // Attention
  orientTime: Record<"day" | "date" | "month" | "year" | "season", boolean>;
  orientPlace: Record<"floor" | "place" | "town" | "county" | "country", boolean>;
  regLemon: boolean;
  regKey: boolean;
  regBall: boolean;
  serial7: string[];
  worldBackwards: string;
  // Memory
  recallLemon: boolean;
  recallKey: boolean;
  recallBall: boolean;
  retrograde: boolean[];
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
  fragmentedScore: number;
  reset: () => void;
}

const initialState = (): Omit<Ace3State, "reset"> => ({
  orientTime: { day: false, date: false, month: false, year: false, season: false },
  orientPlace: { floor: false, place: false, town: false, county: false, country: false },
  regLemon: false,
  regKey: false,
  regBall: false,
  serial7: ["", "", "", "", ""],
  worldBackwards: "",
  recallLemon: false,
  recallKey: false,
  recallBall: false,
  retrograde: [false, false, false, false],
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
  fragmentedScore: 0,
});

export const SERIAL7_ANSWERS = [93, 86, 79, 72, 65];

export function addressTrialScore(t: AddressTrial): number {
  return [t.name, t.number, t.street, t.town, t.county].filter(Boolean).length;
}

export function computeAce3Scores(s: Omit<Ace3State, "reset">) {
  const attention =
    Object.values(s.orientTime).filter(Boolean).length +
    Object.values(s.orientPlace).filter(Boolean).length +
    [s.regLemon, s.regKey, s.regBall].filter(Boolean).length +
    s.serial7.filter((v, i) => parseInt(v, 10) === SERIAL7_ANSWERS[i]).length +
    (s.worldBackwards.trim().toUpperCase() === "DLROW" ? 1 : 0);

  const memory =
    [s.recallLemon, s.recallKey, s.recallBall].filter(Boolean).length +
    s.retrograde.filter(Boolean).length +
    s.anterograde.reduce((sum, t) => sum + addressTrialScore(t), 0) +
    addressTrialScore(s.delayedRecall);

  const fluency = Math.min(7, s.fluencyPScore) + Math.min(7, s.fluencyAnimalsScore);

  const language =
    [s.cmdPaper, s.cmdFold, s.cmdFloor].filter(Boolean).length +
    [s.repAbove, s.repNoIfs].filter(Boolean).length +
    s.naming.filter(Boolean).length +
    (s.readCloseEyes ? 1 : 0) +
    (s.writeSentence ? 1 : 0) +
    Math.min(7, s.comprehensionScore);

  const visuospatial =
    (s.pentagons ? 1 : 0) +
    Math.min(2, s.wireCubeScore) +
    [s.clockFace, s.clockNumbers, s.clockHands].filter(Boolean).length +
    s.dotScores.reduce((a, b) => a + Math.min(1, b), 0) +
    Math.min(4, s.fragmentedScore);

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
