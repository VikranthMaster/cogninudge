import { create } from "zustand";
import { normalizeText } from "@/lib/fuzzy-match";
import {
  scoreSmmsePlace,
  scoreSmmseTime,
  type SmmsePlaceFields,
  type SmmseTimeFields,
} from "@/lib/orientation-scoring";

export type SmmseGeoPlace = { city: string; state: string; country: string } | null;

export type VoiceScore = { transcript: string; score: number; max: number } | null;

export interface SmmseState {
  orientTime: SmmseTimeFields;
  orientPlace: SmmsePlaceFields;
  geoPlace: SmmseGeoPlace;
  geoDenied: boolean;
  registration: VoiceScore;
  spelledWord: VoiceScore;
  recall: VoiceScore;
  namingWatch: string;
  namingPencil: string;
  closeEyesConfirm: string;
  writingScore: number;
  writingExtracted: string;
  pentagonsScore: number;
  reset: () => void;
}

const emptyTime = (): SmmseTimeFields => ({
  year: "",
  season: "",
  month: "",
  date: "",
  dayOfWeek: "",
});

const emptyPlace = (): SmmsePlaceFields => ({
  country: "",
  state: "",
  city: "",
  street: "",
  room: "",
});

const initialState = (): Omit<SmmseState, "reset"> => ({
  orientTime: emptyTime(),
  orientPlace: emptyPlace(),
  geoPlace: null,
  geoDenied: false,
  registration: null,
  spelledWord: null,
  recall: null,
  namingWatch: "",
  namingPencil: "",
  closeEyesConfirm: "",
  writingScore: 0,
  writingExtracted: "",
  pentagonsScore: 0,
});

/** Wristwatch item: accept watch/wristwatch; reject clock/time. */
export function scoreSmmseNamingWatch(answer: string): number {
  const n = normalizeText(answer);
  if (!n) return 0;
  if (n === "clock" || n === "time") return 0;
  if (n === "wristwatch" || n === "watch" || n === "wrist watch") return 1;
  return 0;
}

/** Pencil item: accept pencil only; reject pen. */
export function scoreSmmseNamingPencil(answer: string): number {
  const n = normalizeText(answer);
  if (!n) return 0;
  if (n === "pen") return 0;
  if (n === "pencil") return 1;
  return 0;
}

export function scoreSmmseCloseEyes(confirm: string): number {
  return confirm.trim().length > 0 ? 1 : 0;
}

export const SMMSE_MAX = 30;

export function computeSmmseScores(s: Omit<SmmseState, "reset">) {
  const time = scoreSmmseTime(s.orientTime);
  const place = scoreSmmsePlace(s.orientPlace, s.geoPlace, s.geoDenied);
  const registration = Math.min(3, s.registration?.score ?? 0);
  const spelling = Math.min(5, s.spelledWord?.score ?? 0);
  const recall = Math.min(3, s.recall?.score ?? 0);
  const naming1 = scoreSmmseNamingWatch(s.namingWatch);
  const naming2 = scoreSmmseNamingPencil(s.namingPencil);
  const reading = scoreSmmseCloseEyes(s.closeEyesConfirm);
  const writing = Math.min(1, s.writingScore);
  const drawing = Math.min(1, s.pentagonsScore);

  const total =
    time + place + registration + spelling + recall + naming1 + naming2 + reading + writing + drawing;

  return {
    time: { got: time, max: 5 },
    place: { got: place, max: 5 },
    registration: { got: registration, max: 3 },
    spelling: { got: spelling, max: 5 },
    recall: { got: recall, max: 3 },
    naming: { got: naming1 + naming2, max: 2 },
    reading: { got: reading, max: 1 },
    writing: { got: writing, max: 1 },
    drawing: { got: drawing, max: 1 },
    repetitionSkipped: true,
    total,
    max: SMMSE_MAX,
  };
}

export const useSmmseStore = create<SmmseState>()((set) => ({
  ...initialState(),
  reset: () => set(initialState()),
}));
