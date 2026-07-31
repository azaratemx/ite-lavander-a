import { useEffect, useRef, useState } from 'react';

type Props = {
  onChange: (dataUrl: string | null) => void;
};

export function FirmaCanvas({ onChange }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [hasStroke, setHasStroke] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#0d1c32';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
  }, []);

  function pos(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * canvas.width,
      y: ((e.clientY - r.top) / r.height) * canvas.height,
    };
  }

  function emit() {
    const canvas = canvasRef.current;
    if (!canvas || !hasStroke) {
      onChange(null);
      return;
    }
    onChange(canvas.toDataURL('image/png'));
  }

  return (
    <div>
      <canvas
        ref={canvasRef}
        width={640}
        height={200}
        className="w-full border border-outline rounded-soft bg-white touch-none cursor-crosshair"
        onPointerDown={(e) => {
          drawing.current = true;
          const ctx = canvasRef.current!.getContext('2d')!;
          const p = pos(e);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          const ctx = canvasRef.current!.getContext('2d')!;
          const p = pos(e);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          setHasStroke(true);
        }}
        onPointerUp={() => {
          drawing.current = false;
          emit();
        }}
      />
      <button
        type="button"
        className="mt-2 text-sm text-secondary underline"
        onClick={() => {
          const canvas = canvasRef.current!;
          const ctx = canvas.getContext('2d')!;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          setHasStroke(false);
          onChange(null);
        }}
      >
        Limpiar firma
      </button>
    </div>
  );
}
