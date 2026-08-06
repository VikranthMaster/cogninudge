"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { IconCamera, IconRefresh, IconUpload } from "@tabler/icons-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { scoreHandwriting } from "@/lib/actions/ai-scoring";
import toast from "react-hot-toast";

type HandwritingResult = {
  score: number;
  max: number;
  extractedText: string;
  feedback: string;
};

export function PhotoCaptureQuestion({
  setId,
  qIdx,
  onScored,
}: {
  setId: string;
  qIdx: string | number;
  onScored?: (result: HandwritingResult) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<HandwritingResult | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    setImageFile(file);
    setError(null);
    setResult(null);

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const reset = () => {
    setError(null);
    setResult(null);
    setImageFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const submitPhoto = async () => {
    if (!imageFile) {
      const message = "Please capture or upload a photo first.";
      setError(message);
      toast.error(message);
      return;
    }

    setError(null);

    startTransition(async () => {
      try {
        const scored = await scoreHandwriting(imageFile, setId, qIdx);
        setResult(scored);
        onScored?.(scored);
      } catch (scoringError) {
        const message =
          scoringError instanceof Error ? scoringError.message : "Handwriting scoring failed";
        setError(message);
        toast.error(message);
      }
    });
  };

  return (
    <div className="rounded-xl border border-border bg-faint p-3.5">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />
      
      <div className="mb-3 flex gap-2">
        <Button
          type="button"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={isPending}
        >
          <IconCamera size={14} />
          Capture Photo
        </Button>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => fileInputRef.current?.click()}
          disabled={isPending}
        >
          <IconUpload size={14} />
          Upload
        </Button>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={reset}
          disabled={isPending}
        >
          <IconRefresh size={14} />
          Clear
        </Button>
      </div>

      {previewUrl && (
        <div className="mb-3">
          <img
            src={previewUrl}
            alt="Captured handwriting"
            className="w-full rounded-lg border border-border"
          />
        </div>
      )}

      {imageFile && (
        <Button
          type="button"
          size="sm"
          onClick={submitPhoto}
          disabled={isPending}
          className="w-full"
        >
          Submit for Scoring
        </Button>
      )}

      {isPending && <p className="mt-3 text-sm text-muted">Analyzing handwriting...</p>}

      {error && (
        <div className="mt-3 flex items-center gap-2">
          <p className="text-sm text-accent">{error}</p>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={submitPhoto}
            disabled={isPending}
          >
            <IconRefresh size={14} />
            Retry
          </Button>
        </div>
      )}

      {result && (
        <div className="mt-3 space-y-2.5">
          <div className="flex items-center gap-2">
            <Badge variant="blue">
              {result.score} / {result.max}
            </Badge>
            <span className="text-xs text-muted">Automatic handwriting score</span>
          </div>

          <div className="space-y-1">
            <p className="text-sm font-medium text-text">Extracted text:</p>
            <p className="text-sm text-muted italic">"{result.extractedText || "(no text detected)"}"</p>
          </div>

          {result.feedback && (
            <p className="text-xs text-muted">{result.feedback}</p>
          )}
        </div>
      )}
    </div>
  );
}
