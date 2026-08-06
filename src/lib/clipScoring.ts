import "server-only";

import { AutoProcessor, CLIPVisionModelWithProjection, RawImage } from "@xenova/transformers";
import fs from "fs/promises";
import os from "os";
import path from "path";
import { randomUUID } from "crypto";

const MODEL_NAME = "Xenova/clip-vit-base-patch32";

let modelPromise: Promise<any> | null = null;
let processorPromise: Promise<any> | null = null;

function getModel() {
  if (!modelPromise) {
    modelPromise = CLIPVisionModelWithProjection.from_pretrained(MODEL_NAME);
  }
  return modelPromise;
}

function getProcessor() {
  if (!processorPromise) {
    processorPromise = AutoProcessor.from_pretrained(MODEL_NAME);
  }
  return processorPromise;
}

function cosineSimilarity(a: Float32Array, b: Float32Array): number {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

async function clipSimilarityFromPaths(pathA: string, pathB: string): Promise<number> {
  const model = await getModel();
  const processor = await getProcessor();

  const imgA = await RawImage.read(pathA);
  const imgB = await RawImage.read(pathB);

  const inputs = await processor([imgA, imgB]);
  const { image_embeds } = await model(inputs);

  const emb1 = image_embeds.slice([0, 1]).data as Float32Array;
  const emb2 = image_embeds.slice([1, 2]).data as Float32Array;

  return cosineSimilarity(emb1, emb2);
}

// TODO(vikky): starting guess, not calibrated against real subject drawings.
const SIMILARITY_BANDS: Record<string, [number, number][]> = {
  pentagons: [[0.85, 1]],
  cube: [[0.9, 2], [0.75, 1]],
  clock: [[0.9, 3], [0.8, 2], [0.65, 1]],
  infinity: [[0.85, 1]],
};

export interface DrawingScoreResult {
  score: number;
  max: number;
  similarity: number;
  feedback: string;
}

export async function scoreDrawingSimilarity(
  userDrawingB64: string,
  referenceImagePath: string,
  task: keyof typeof SIMILARITY_BANDS
): Promise<DrawingScoreResult> {
  const bands = SIMILARITY_BANDS[task];
  if (!bands) {
    throw new Error(`Unknown drawing task: ${task}`);
  }

  const tempPath = path.join(os.tmpdir(), `drawing-${randomUUID()}.png`);
  await fs.writeFile(tempPath, Buffer.from(userDrawingB64, "base64"));

  let similarity: number;
  try {
    similarity = await clipSimilarityFromPaths(referenceImagePath, tempPath);
  } finally {
    await fs.unlink(tempPath).catch(() => {});
  }

  const maxScore = bands[0][1];
  let score = 0;
  for (const [threshold, points] of bands) {
    if (similarity >= threshold) {
      score = points;
      break;
    }
  }

  return {
    score,
    max: maxScore,
    similarity: Math.round(similarity * 10000) / 10000,
    feedback: `Drawing similarity to reference: ${Math.round(similarity * 100)}%`,
  };
}