"use server";

import path from "path";
import { createClient } from "@/lib/supabase/server";
import type { AssessmentQuestion } from "@/data/assessment-sets";

type VoiceConfig = {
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

type DrawingConfig = {
  task: "pentagons" | "cube" | "clock" | "infinity";
  targetTime?: string;
  maxScore: number;
};

type TextConfig = {
  clientSideScore?: boolean;
  selfReported?: boolean;
  maxScore: number;
};

type QuestionIndex = number | string;

function getScoringServiceUrl() {
  const url = process.env.SCORING_SERVICE_URL;
  if (!url) {
    throw new Error("SCORING_SERVICE_URL is not set");
  }
  return url.replace(/\/$/, "");
}

function questionKey(setId: string, qIdx: QuestionIndex) {
  return `${setId}:${qIdx}`;
}

const DRAWING_REFERENCE_FILES: Record<DrawingConfig["task"], string> = {
  pentagons: "pentagons.png",
  cube: "wire_cube.png",
  clock: "clock_1110.png",
  infinity: "infinity_loops.png",
};

function getReferenceImagePath(drawingConfig: DrawingConfig, setId: string): string {
  // MoCA clock (10 past 11) uses a dedicated generated reference; ACE clock keeps clock_1110.
  if (drawingConfig.task === "clock" && drawingConfig.targetTime === "10 past 11") {
    return path.join(
      process.cwd(),
      "public",
      "ace3",
      "images",
      "moca",
      "clock_10_11_reference.png"
    );
  }
  // MoCA cube is 0–1 and uses moca_cube.png; ACE-III wire cube (0–2) keeps wire_cube.png.
  if (drawingConfig.task === "cube" && drawingConfig.maxScore === 1) {
    return path.join(process.cwd(), "public", "ace3", "images", "moca_cube.png");
  }
  // SMMSE shows smmse_pentagons.png; ACE-III shows pentagons.png — match the on-screen figure.
  if (drawingConfig.task === "pentagons" && setId === "smmse") {
    return path.join(process.cwd(), "public", "ace3", "images", "smmse_pentagons.png");
  }
  const filename = DRAWING_REFERENCE_FILES[drawingConfig.task];
  if (!filename) throw new Error(`No reference image configured for task: ${drawingConfig.task}`);
  return path.join(process.cwd(), "public", "ace3", "images", filename);
}

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Not authenticated");
  }

  return { supabase, user };
}

async function upsertAiAnswer({
  setId,
  qIdx,
  responseType,
  selectedOption,
  mediaUrl,
  transcribedText,
  aiScore,
  aiMaxScore,
  aiFeedback,
}: {
  setId: string;
  qIdx: QuestionIndex;
  responseType: "voice" | "drawing" | "text";
  selectedOption: string;
  mediaUrl?: string | null;
  transcribedText?: string | null;
  aiScore: number;
  aiMaxScore: number;
  aiFeedback: unknown;
}) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("user_answers").upsert(
    {
      user_id: user.id,
      question: questionKey(setId, qIdx),
      selected_option: selectedOption,
      response_type: responseType,
      media_url: mediaUrl ?? null,
      transcribed_text: transcribedText ?? null,
      ai_score: aiScore,
      ai_max_score: aiMaxScore,
      ai_feedback: aiFeedback,
    },
    { onConflict: "user_id,question" }
  );

  if (error) {
    throw new Error(error.message);
  }
}

export async function transcribeAndScoreVoice(
  audioBlob: Blob,
  setId: string,
  qIdx: QuestionIndex,
  voiceConfig: VoiceConfig,
  selectedOptionOverride?: string
) {
  const scoringServiceUrl = getScoringServiceUrl();
  const { supabase, user } = await requireUser();

  const timestamp = Date.now();
  const safeQIdx = String(qIdx).replace(/[^a-zA-Z0-9_-]/g, "-");
  const filePath = `${user.id}/${setId}-${safeQIdx}-${timestamp}.webm`;

  const { error: uploadError } = await supabase.storage
    .from("assessment-audio")
    .upload(filePath, audioBlob, {
      contentType: audioBlob.type || "audio/webm",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const mediaUrl = `assessment-audio/${filePath}`;

  const formData = new FormData();
  formData.append(
    "audio",
    new File([audioBlob], `${setId}-${safeQIdx}-${timestamp}.webm`, {
      type: audioBlob.type || "audio/webm",
    })
  );

  const transcriptionResponse = await fetch(`${scoringServiceUrl}/transcribe`, {
    method: "POST",
    body: formData,
  });

  if (!transcriptionResponse.ok) {
    throw new Error("Transcription request failed");
  }

  const transcription = (await transcriptionResponse.json()) as {
    transcript: string;
    confidence: number;
  };

  const scoreResponse = await fetch(`${scoringServiceUrl}/score/speech`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mode: voiceConfig.mode,
      transcript: transcription.transcript,
      target: voiceConfig.target,
      targets: voiceConfig.targets ?? [],
      sequence: voiceConfig.sequence ?? [],
      acceptable_alternates: voiceConfig.acceptableAlternates ?? [],
      acceptable: voiceConfig.acceptable ?? [],
      unacceptable: voiceConfig.unacceptable ?? [],
      letter: voiceConfig.letter,
      category: voiceConfig.category,
      max_score: voiceConfig.maxScore,
    }),
  });

  if (!scoreResponse.ok) {
    throw new Error("Speech scoring request failed");
  }

  const result = await scoreResponse.json();

  await upsertAiAnswer({
    setId,
    qIdx,
    responseType: "voice",
    selectedOption: selectedOptionOverride ?? transcription.transcript ?? "__voice__",
    mediaUrl,
    transcribedText: transcription.transcript,
    aiScore: Number(result.score ?? 0),
    aiMaxScore: Number(result.max ?? voiceConfig.maxScore),
    aiFeedback: {
      transcription,
      detail: result.detail,
    },
  });

  return {
    mediaUrl,
    transcript: transcription.transcript,
    confidence: transcription.confidence,
    score: Number(result.score ?? 0),
    max: Number(result.max ?? voiceConfig.maxScore),
    detail: result.detail,
  };
}

export async function scoreDrawing(
  imageBase64: string,
  setId: string,
  qIdx: QuestionIndex,
  drawingConfig: DrawingConfig,
  selectedOptionOverride?: string
) {
  const scoringServiceUrl = getScoringServiceUrl();
  const { supabase, user } = await requireUser();

  const safeQIdx = String(qIdx).replace(/[^a-zA-Z0-9_-]/g, "-");
  const timestamp = Date.now();
  const filePath = `${user.id}/${setId}-${safeQIdx}-${timestamp}.png`;

  const base64Payload = imageBase64.includes(",") ? imageBase64.split(",")[1] : imageBase64;
  const imageBytes = Buffer.from(base64Payload, "base64");

  const { error: uploadError } = await supabase.storage
    .from("assessment-drawings")
    .upload(filePath, imageBytes, {
      contentType: "image/png",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const mediaUrl = `assessment-drawings/${filePath}`;
  const referenceImagePath = getReferenceImagePath(drawingConfig, setId);

  const response = await fetch(`${scoringServiceUrl}/score/drawing`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      task: drawingConfig.task,
      image_base64: base64Payload,
      reference_image_path: referenceImagePath,
      max: drawingConfig.maxScore,
    }),
  });

  if (!response.ok) {
    let detail = "Drawing scoring request failed";
    try {
      const errBody = await response.json();
      if (errBody?.detail || errBody?.error) {
        detail = String(errBody.detail ?? errBody.error);
      }
    } catch {
      /* ignore parse errors */
    }
    throw new Error(detail);
  }

  const result = await response.json();

  await upsertAiAnswer({
    setId,
    qIdx,
    responseType: "drawing",
    selectedOption: selectedOptionOverride ?? "__drawing__",
    mediaUrl,
    aiScore: Number(result.score ?? 0),
    aiMaxScore: Number(result.max ?? drawingConfig.maxScore),
    aiFeedback: {
      similarity: result.similarity,
      feedback: result.feedback,
    },
  });

  return {
    mediaUrl,
    score: Number(result.score ?? 0),
    max: Number(result.max ?? drawingConfig.maxScore),
    similarity: Number(result.similarity ?? 0),
    feedback: result.feedback ?? "",
  };
}

export async function scoreHandwriting(
  imageFile: File,
  setId: string,
  qIdx: QuestionIndex,
  selectedOptionOverride?: string
) {
  const scoringServiceUrl = getScoringServiceUrl();
  const { supabase, user } = await requireUser();

  const safeQIdx = String(qIdx).replace(/[^a-zA-Z0-9_-]/g, "-");
  const timestamp = Date.now();
  const filePath = `${user.id}/${setId}-${safeQIdx}-${timestamp}.png`;

  const { error: uploadError } = await supabase.storage
    .from("assessment-photos")
    .upload(filePath, imageFile, {
      contentType: imageFile.type || "image/png",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const mediaUrl = `assessment-photos/${filePath}`;

  const imageBytes = await imageFile.arrayBuffer();
  const imageBase64 = Buffer.from(imageBytes).toString("base64");

  const response = await fetch(`${scoringServiceUrl}/score/handwriting`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      image_base64: imageBase64,
      max: 1,
    }),
  });

  if (!response.ok) {
    throw new Error("Handwriting scoring request failed");
  }

  const result = await response.json();

  await upsertAiAnswer({
    setId,
    qIdx,
    responseType: "text",
    selectedOption: selectedOptionOverride ?? result.extracted_text ?? "__handwriting__",
    mediaUrl,
    transcribedText: result.extracted_text,
    aiScore: Number(result.score ?? 0),
    aiMaxScore: Number(result.max ?? 1),
    aiFeedback: {
      extractedText: result.extracted_text,
      feedback: result.feedback,
    },
  });

  return {
    mediaUrl,
    score: Number(result.score ?? 0),
    max: Number(result.max ?? 1),
    extractedText: result.extracted_text ?? "",
    feedback: result.feedback ?? "",
  };
}

export async function scoreSpeechText(
  text: string,
  setId: string,
  qIdx: QuestionIndex,
  voiceConfig: VoiceConfig,
  selectedOptionOverride?: string
) {
  const scoringServiceUrl = getScoringServiceUrl();
  const response = await fetch(`${scoringServiceUrl}/score/speech`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mode: voiceConfig.mode,
      transcript: text,
      target: voiceConfig.target,
      targets: voiceConfig.targets ?? [],
      sequence: voiceConfig.sequence ?? [],
      acceptable_alternates: voiceConfig.acceptableAlternates ?? [],
      acceptable: voiceConfig.acceptable ?? [],
      unacceptable: voiceConfig.unacceptable ?? [],
      letter: voiceConfig.letter,
      category: voiceConfig.category,
      max_score: voiceConfig.maxScore,
    }),
  });

  if (!response.ok) {
    throw new Error("Text scoring request failed");
  }

  const result = await response.json();

  await upsertAiAnswer({
    setId,
    qIdx,
    responseType: "text",
    selectedOption: selectedOptionOverride ?? text,
    transcribedText: text,
    aiScore: Number(result.score ?? 0),
    aiMaxScore: Number(result.max ?? voiceConfig.maxScore),
    aiFeedback: result.detail,
  });

  return {
    score: Number(result.score ?? 0),
    max: Number(result.max ?? voiceConfig.maxScore),
    detail: result.detail,
  };
}

export async function scoreSentence(text: string, setId = "ace3", qIdx: QuestionIndex = "writeSentence") {
  return scoreSpeechText(text, setId, qIdx, {
    mode: "sentence",
    maxScore: 1,
  });
}
