/** Shared MoCA memory word list — used by encoding trials (Q5) and delayed recall (Q12). */
export const MOCA_MEMORY_WORDS = ["face", "velvet", "church", "daisy", "red"] as const;

export const MOCA_MEMORY_SPEAK = ["Face", "Velvet", "Church", "Daisy", "Red"] as const;

export const MOCA_DIGIT_FORWARD = [2, 1, 8, 5, 4] as const;
export const MOCA_DIGIT_FORWARD_SPEAK = ["two", "one", "eight", "five", "four"] as const;

/** Spoken stimulus for the backward span (7-4-2); correct response is [2,4,7]. */
export const MOCA_DIGIT_BACKWARD_SPEAK = ["seven", "four", "two"] as const;
export const MOCA_DIGIT_BACKWARD_TARGET = [2, 4, 7] as const;

export const MOCA_SENTENCE_1 = "I only know that John is the one to help today.";
export const MOCA_SENTENCE_2 =
  "The cat always hid under the couch when dogs were in the room.";

export const MOCA_ABSTRACTION_BED_TABLE = {
  acceptable: ["furniture", "pieces of furniture", "furnishings"],
  unacceptable: ["flat", "four legs", "bedroom", "made out of wood"],
} as const;

export const MOCA_ABSTRACTION_LETTER_TELEPHONE = {
  acceptable: ["communication", "means of communication", "means of corresponding"],
  unacceptable: ["alphabet", "they have letters", "they have numbers", "news", "messages"],
} as const;

/** MoCA F-fluency: ≥11 valid words = 1 point (this PDF). */
export function mocaFluencyScore(validWordCount: number): number {
  return validWordCount >= 11 ? 1 : 0;
}
