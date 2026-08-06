import { useEffect, useRef, useState, useTransition } from "react";
import { IconRefresh } from "@tabler/icons-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { AssessmentQuestion } from "@/data/assessment-sets";
import { scoreDrawing } from "@/lib/actions/ai-scoring";
import toast from "react-hot-toast";

type DrawingConfig = {
  task: "pentagons" | "cube" | "clock" | "infinity";
  targetTime?: string;
  maxScore: number;
};

type DrawingResult = {
  score: number;
  max: number;
  similarity: number;
  feedback: string;
};

export function DrawingCanvas({
  setId,
  qIdx,
  drawingConfig,
  height = 240,
  onScored,
}: {
  setId: string;
  qIdx: string | number;
  drawingConfig: DrawingConfig;
  height?: number;
  onScored?: (result: DrawingResult) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DrawingResult | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const hasInkRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "#111111";
    context.lineWidth = 3;
    context.lineCap = "round";
    context.lineJoin = "round";
  }, []);

  const getPoint = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const point = getPoint(event);
    if (!canvas || !context || !point) return;
    drawingRef.current = true;
    hasInkRef.current = true;
    canvas.setPointerCapture(event.pointerId);
    context.beginPath();
    context.moveTo(point.x, point.y);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const context = canvasRef.current?.getContext("2d");
    const point = getPoint(event);
    if (!context || !point) return;
    context.lineTo(point.x, point.y);
    context.stroke();
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawingRef.current = false;
    canvas.releasePointerCapture(event.pointerId);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "#111111";
    context.lineWidth = 3;
    hasInkRef.current = false;
    setError(null);
    setResult(null);
  };

  const submitDrawing = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasInkRef.current) {
      const message = "Draw something before submitting.";
      setError(message);
      toast.error(message);
      return;
    }

    setError(null);
    const imageBase64 = canvas.toDataURL("image/png");
    const base64Payload = imageBase64.includes(",") ? imageBase64.split(",")[1] : imageBase64;

    startTransition(async () => {
      try {
        const scored = await scoreDrawing(base64Payload, setId, qIdx, drawingConfig);
        const nextResult: DrawingResult = {
          score: scored.score,
          max: scored.max,
          similarity: scored.similarity,
          feedback: scored.feedback,
        };
        setResult(nextResult);
        onScored?.(nextResult);
      } catch (scoringError) {
        const message =
          scoringError instanceof Error ? scoringError.message : "Drawing scoring failed";
        setError(message);
        toast.error(message);
      }
    });
  };

  const similarityPercent = result ? Math.round(result.similarity * 100) : 0;

  return (
    <div className="rounded-xl border border-border bg-faint p-3.5">
      <canvas
        ref={canvasRef}
        width={640}
        height={height}
        className="mb-3 w-full rounded-lg border border-border bg-white touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      />
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="secondary" onClick={clearCanvas} disabled={isPending}>
          <IconRefresh size={14} />
          Clear
        </Button>
        <Button type="button" size="sm" onClick={submitDrawing} disabled={isPending}>
          Done
        </Button>
      </div>

      {isPending && <p className="mt-3 text-sm text-muted">Scoring drawing...</p>}
      {error && (
        <div className="mt-3 flex items-center gap-2">
          <p className="text-sm text-accent">{error}</p>
          <Button type="button" size="sm" variant="secondary" onClick={submitDrawing} disabled={isPending}>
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
            <span className="text-xs text-muted">Automatic drawing score</span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-text">Similarity to reference</span>
              <span className="font-medium text-text">{similarityPercent}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${similarityPercent}%`,
                  backgroundColor:
                    similarityPercent >= 85
                      ? "var(--brand)"
                      : similarityPercent >= 65
                        ? "var(--amber, #f59e0b)"
                        : "var(--accent)",
                }}
              />
            </div>
            {result.feedback && (
              <p className="text-xs text-muted">{result.feedback}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}