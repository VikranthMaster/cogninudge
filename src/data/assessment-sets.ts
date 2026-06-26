export type AssessmentQuestion = {
  emoji: string;
  domain: string;
  q: string;
  sub: string;
  opts: string[];
  scores: number[];
};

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
    id: "mmse",
    name: "MMSE",
    label: "Mini-Mental State",
    icon: "ti-calendar-stats",
    intro: "10 questions · ~5 min · Based on the MMSE (Folstein et al., 1975)",
    color: "var(--brand)",
    maxScore: 30,
    cutoffs: [
      { score: 24, label: "No cognitive impairment", emoji: "🌿", cls: "green" },
      { score: 18, label: "Mild cognitive impairment", emoji: "🔍", cls: "amber" },
      { score: 0, label: "Consider professional evaluation", emoji: "📋", cls: "red" },
    ],
    questions: [
      {
        emoji: "📅",
        domain: "Orientation — Time",
        q: "Let's start with today. Can you tell me: the year, season, month, today's date, and day of the week?",
        sub: "Take a moment — no peeking at your phone!",
        opts: [
          "Got all five without hesitation",
          "Remembered four out of five",
          "Managed two or three",
          "One at best, or not sure of any",
        ],
        scores: [5, 3, 1, 0],
      },
      {
        emoji: "📍",
        domain: "Orientation — Place",
        q: "Now, where are you right now? Can you name the country, state, city, the building you're in, and which room or floor?",
        sub: "Think about your exact surroundings.",
        opts: [
          "Named all five correctly",
          "Got four right",
          "Remembered two or three",
          "One or none — I'm a bit turned around",
        ],
        scores: [5, 3, 1, 0],
      },
      {
        emoji: "🍎",
        domain: "Registration",
        q: "I'm going to give you three words to hold in your mind: Apple · Penny · Table. Can you repeat them back right now?",
        sub: "Say them out loud if it helps.",
        opts: [
          "All three immediately",
          "Two of the three",
          "One of them",
          "None — could you say them again?",
        ],
        scores: [3, 2, 1, 0],
      },
      {
        emoji: "🧮",
        domain: "Attention & Calculation",
        q: "Starting from 100, subtract 7 and keep going: 93… 86… 79… How far can you get across five steps without losing track?",
        sub: "No calculator, no fingers — just mental arithmetic.",
        opts: [
          "All five correct (93·86·79·72·65)",
          "Four out of five",
          "Two or three",
          "One or none — maths and I are not close friends",
        ],
        scores: [5, 4, 2, 0],
      },
      {
        emoji: "🔁",
        domain: "Recall",
        q: "A few questions ago I gave you three words — Apple, Penny, Table. How many can you remember right now, without any hints?",
        sub: "This is testing whether they stuck around.",
        opts: [
          "All three — still here!",
          "Two of them",
          "Just the one",
          "They've completely gone, sorry",
        ],
        scores: [3, 2, 1, 0],
      },
      {
        emoji: "🖊️",
        domain: "Language — Naming",
        q: "If I held up a wristwatch and then a pencil in front of you, how confident are you that you'd name both correctly without hesitating?",
        sub: "Simple everyday objects.",
        opts: [
          "100% — watch and pencil, easy",
          "I'd get one but might pause on the other",
          "I might mix up names or draw a blank",
          "I struggle to name familiar objects",
        ],
        scores: [2, 1, 0, 0],
      },
      {
        emoji: "🗣️",
        domain: "Language — Repetition",
        q: 'Repeat this phrase back exactly: "No ifs, ands, or buts."',
        sub: "Word-perfect repetition, including the commas in spirit!",
        opts: [
          "Got it exactly right",
          "Nearly — minor slip",
          "Struggled quite a bit",
          "Couldn't manage it",
        ],
        scores: [1, 0, 0, 0],
      },
      {
        emoji: "📋",
        domain: "Language — Commands",
        q: 'If someone handed you a piece of paper and said "Take it in your non-dominant hand, fold it in half, and put it on the floor" — how many of those three steps would you complete correctly?',
        sub: "Imagine the instruction being given out loud, right now.",
        opts: [
          "All three steps, no problem",
          "Two out of three",
          "Just one step",
          "None — that's too many things at once",
        ],
        scores: [3, 2, 1, 0],
      },
      {
        emoji: "✍️",
        domain: "Language — Writing",
        q: "Can you write a complete sentence — any sentence — that makes sense and has a subject and a verb?",
        sub: "Doesn't need to be poetry. Just any sentence.",
        opts: [
          "Yes — wrote one easily",
          "I could, but it took some effort",
          "I'd produce fragments, not a full sentence",
          "Writing a sentence feels very difficult right now",
        ],
        scores: [1, 0, 0, 0],
      },
      {
        emoji: "🔷",
        domain: "Visuospatial — Copying",
        q: "If I showed you two overlapping pentagons and asked you to copy them — how accurately do you think you could reproduce all 10 angles with two sides crossing?",
        sub: "Pentagons: five-sided shapes, overlapping.",
        opts: [
          "I could draw it accurately — I'm good at copying shapes",
          "Close enough — minor wobbles",
          "It would be rough, probably missing some angles",
          "I find spatial copying very difficult",
        ],
        scores: [1, 0, 0, 0],
      },
    ],
  },
  {
    id: "moca",
    name: "MoCA",
    label: "Montreal Cognitive",
    icon: "ti-chart-scatter",
    intro: "11 questions · ~10 min · Based on MoCA v8.1 (Nasreddine MD)",
    color: "var(--blue)",
    maxScore: 30,
    cutoffs: [
      { score: 26, label: "Normal cognitive function", emoji: "🎉", cls: "green" },
      { score: 18, label: "Mild cognitive concerns", emoji: "🔍", cls: "amber" },
      { score: 0, label: "Consider professional evaluation", emoji: "📋", cls: "red" },
    ],
    questions: [
      {
        emoji: "🗺️",
        domain: "Visuospatial / Executive",
        q: "Imagine connecting 1→A→2→B→3→C→4→D→5→E alternating between numbers and letters in order. How easily can you trace that sequence in your mind?",
        sub: "This tests mental flexibility and sequencing.",
        opts: [
          "Tracked it perfectly without backtracking",
          "Followed it with one small slip",
          "Got confused between letters and numbers",
          "Lost the thread quickly",
        ],
        scores: [1, 0, 0, 0],
      },
      {
        emoji: "🎲",
        domain: "Visuospatial — 3D",
        q: "If I asked you to copy a 3D cube drawing — all lines correct, angles preserved, no extra lines — how would you rate your ability?",
        sub: "A proper three-dimensional cube, not a square.",
        opts: [
          "Confident — I can draw 3D shapes accurately",
          "Roughly right — may miss an angle or two",
          "My version would be flat or distorted",
          "I find spatial drawing very difficult",
        ],
        scores: [1, 0, 0, 0],
      },
      {
        emoji: "🕐",
        domain: "Visuospatial — Clock",
        q: "Draw a clock in your mind with all 12 numbers, then set the hands to ten past eleven. Are the contour, numbers, and hands all correct?",
        sub: "Three separate points: contour, numbers placement, correct hands.",
        opts: [
          "All three correct — contour, numbers, and hands at 11:10",
          "Two of the three right",
          "One part correct",
          "Couldn't picture it clearly",
        ],
        scores: [3, 2, 1, 0],
      },
      {
        emoji: "🦁",
        domain: "Naming",
        q: "If I showed you drawings of a lion, a rhinoceros, and a camel — could you name all three without hesitation?",
        sub: "Less common animals, testing word-retrieval.",
        opts: [
          "Named all three instantly",
          "Got two, stumbled on one",
          "Remembered one name",
          "Struggled with all of them",
        ],
        scores: [3, 2, 1, 0],
      },
      {
        emoji: "📝",
        domain: "Memory",
        q: "Five words: Face · Velvet · Church · Daisy · Red. Read them once, cover the screen. How many can you recall right now?",
        sub: "You'll be asked again at the end — try to hold them.",
        opts: ["Five out of five", "Three or four", "One or two", "None came back"],
        scores: [5, 3, 1, 0],
      },
      {
        emoji: "🔢",
        domain: "Attention — Digits",
        q: "Forward: 2-1-8-5-4. Backward: 7-4-2. Could you repeat the forward sequence correctly, and then say the backward sequence in reverse?",
        sub: "Two separate tasks — forward then backward.",
        opts: [
          "Both correct",
          "Forward yes, backward no",
          "Got the shorter one only",
          "Neither sequence",
        ],
        scores: [2, 1, 0, 0],
      },
      {
        emoji: "⚡",
        domain: "Attention — Vigilance",
        q: "In a string of random letters, every time you hear 'A' you tap. If the sequence went F-B-A-C-M-N-A-A-J — how many errors would you likely make?",
        sub: "Testing sustained attention — tapping only on A.",
        opts: [
          "Zero or one error — I stay focused",
          "Two or three errors",
          "Several — my attention drifts",
          "I'd lose track of the rule entirely",
        ],
        scores: [1, 0, 0, 0],
      },
      {
        emoji: "🧮",
        domain: "Attention — Serial 7s",
        q: "100 minus 7 is 93 — keep going four more times. How many of the five subtractions did you get right? (93 · 86 · 79 · 72 · 65)",
        sub: "Mental arithmetic only.",
        opts: [
          "Four or five correct",
          "Two or three correct",
          "Exactly one",
          "None — serial subtraction isn't my thing",
        ],
        scores: [3, 2, 1, 0],
      },
      {
        emoji: "💬",
        domain: "Language",
        q: 'Repeat exactly: "I only know that John is the one to help today." Then: "The cat always hid under the couch when dogs were in the room."',
        sub: "Word-perfect — order, tense, and every word matters.",
        opts: [
          "Both sentences perfectly repeated",
          "One sentence correctly, one had errors",
          "Partial on both",
          "Neither repeated accurately",
        ],
        scores: [2, 1, 0, 0],
      },
      {
        emoji: "🔤",
        domain: "Language — Fluency",
        q: "In 60 seconds, how many words starting with the letter F can you generate? (No proper nouns or numbers)",
        sub: "Aim for 11 or more — that's the clinical threshold.",
        opts: [
          "11 or more words, no problem",
          "7 to 10 words",
          "3 to 6 words",
          "Fewer than 3 — words starting with F deserted me",
        ],
        scores: [1, 0, 0, 0],
      },
      {
        emoji: "🚂",
        domain: "Abstraction & Orientation",
        q: "A train and a bicycle have something in common — what category? Then: a ruler and a watch — what do they share? Plus: today's full date and where you are right now.",
        sub: "Abstraction (2 pts) + Orientation (6 pts): date, month, year, day, place, city.",
        opts: [
          "Both categories correct AND full date/location",
          "One category + most orientation",
          "Mixed — some right, some blank",
          "Very few of these came easily",
        ],
        scores: [8, 5, 2, 0],
      },
    ],
  },
  {
    id: "smmse",
    name: "SMMSE",
    label: "Standardised Mini-Mental",
    icon: "ti-list-check",
    intro: "10 questions · ~7 min · Based on SMMSE (Molloy et al., 1991)",
    color: "var(--purple)",
    maxScore: 30,
    cutoffs: [
      { score: 24, label: "No cognitive impairment", emoji: "🌿", cls: "green" },
      { score: 18, label: "Mild cognitive impairment", emoji: "🔍", cls: "amber" },
      { score: 0, label: "Consider professional evaluation", emoji: "📋", cls: "red" },
    ],
    questions: [
      {
        emoji: "🗓️",
        domain: "Orientation — Time",
        q: "What year is it? What season? What month? Today's date? What day of the week?",
        sub: "Five separate facts about time. The SMMSE allows 10 seconds per answer.",
        opts: ["All five accurate", "Four correct", "Two or three", "One or none"],
        scores: [5, 3, 1, 0],
      },
      {
        emoji: "🏠",
        domain: "Orientation — Place",
        q: "What country are you in? What state? What city or town? What is the street address or building name? What room or floor are you on?",
        sub: "Five facts about your exact location right now.",
        opts: [
          "All five without hesitation",
          "Got four",
          "Two or three",
          "One or none — location feels hazy",
        ],
        scores: [5, 3, 1, 0],
      },
      {
        emoji: "⚽",
        domain: "Registration",
        q: "Three words to remember: Ball · Car · Man. Can you repeat all three back right now?",
        sub: "Say them aloud if possible. Only the first attempt counts.",
        opts: [
          "All three on the first try",
          "Two out of three",
          "One of them",
          "None — please could you repeat them?",
        ],
        scores: [3, 2, 1, 0],
      },
      {
        emoji: "🔡",
        domain: "Attention — Spelling",
        q: "Spell the word WORLD. Now spell it backwards (D-L-R-O-W). How many letters did you place in the correct reverse position?",
        sub: "The SMMSE uses backwards spelling rather than serial 7s.",
        opts: [
          "All five in the right order (DLROW)",
          "Four correct",
          "Two or three",
          "One or zero",
        ],
        scores: [5, 4, 2, 0],
      },
      {
        emoji: "🧠",
        domain: "Recall",
        q: "Earlier I asked you to remember: Ball, Car, Man. How many of those three words can you recall right now?",
        sub: "No hints — pure free recall.",
        opts: ["All three", "Two of them", "Just one", "None — they've gone"],
        scores: [3, 2, 1, 0],
      },
      {
        emoji: "⌚",
        domain: "Language — Naming",
        q: "What is a wristwatch called? What is a pencil called?",
        sub: "The SMMSE is strict: 'wristwatch' or 'watch' only; 'pencil' only (not 'pen').",
        opts: [
          "Both named correctly without pausing",
          "Got one, hesitated on the other",
          "Described them but couldn't name them",
          "Naming familiar objects is difficult for me",
        ],
        scores: [2, 1, 0, 0],
      },
      {
        emoji: "🗣️",
        domain: "Language — Repetition",
        q: 'Repeat this phrase exactly: "No ifs, ands, or buts."',
        sub: "Must be exact — even 'No ifs or buts' scores zero.",
        opts: [
          "Perfect repetition",
          "Close but one word wrong",
          "Several errors",
          "Couldn't repeat it",
        ],
        scores: [1, 0, 0, 0],
      },
      {
        emoji: "👁️",
        domain: "Language — Reading",
        q: "If I put a large printed card in front of you that said CLOSE YOUR EYES — would you read it and physically close your eyes?",
        sub: "The action must follow — reading aloud without closing eyes scores zero.",
        opts: [
          "Yes — I'd read it and close my eyes",
          "I'd read it aloud but might forget to act",
          "I'd be unsure what to do",
          "I find following written instructions difficult",
        ],
        scores: [1, 0, 0, 0],
      },
      {
        emoji: "✏️",
        domain: "Language — Writing",
        q: "Write any complete sentence that makes sense — it must have a subject and a verb. Spelling errors don't matter.",
        sub: "Spontaneous — don't dictate. Any sensible sentence counts.",
        opts: [
          "Wrote a clear, complete sentence easily",
          "Produced something, but it needed effort",
          "Only fragments — not quite a full sentence",
          "Writing a sentence is very hard right now",
        ],
        scores: [1, 0, 0, 0],
      },
      {
        emoji: "🔷",
        domain: "Visuospatial & Praxis",
        q: "Copy a design showing two overlapping pentagons (a four-sided shape between two five-sided ones). Then: take a paper in your non-dominant hand, fold it in half, and put it on the floor.",
        sub: "Drawing (1pt) + three-step command (3pts) = 4 pts total.",
        opts: [
          "Drew it correctly AND completed all three paper steps",
          "Got the drawing and two paper steps",
          "One or two things done right",
          "Very difficult — minimal success",
        ],
        scores: [4, 2, 1, 0],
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
