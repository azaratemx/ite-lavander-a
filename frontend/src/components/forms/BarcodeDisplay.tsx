import { useEffect, useRef, useState } from 'react';
import JsBarcode from 'jsbarcode';

type Props = {
  value: string;
  className?: string;
  height?: number;
};

/** CODE128 real en pantalla (SVG). */
export function BarcodeDisplay({ value, className = '', height = 56 }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const codigo = value.trim();
    const el = svgRef.current;
    if (!el) return;
    if (!codigo) {
      setError('Sin código');
      el.replaceChildren();
      return;
    }
    try {
      setError(null);
      JsBarcode(el, codigo, {
        format: 'CODE128',
        lineColor: '#000000',
        width: 1.5,
        height,
        displayValue: true,
        fontSize: 11,
        margin: 6,
        background: '#ffffff',
      });
    } catch {
      setError('No se pudo generar el código de barras');
      el.replaceChildren();
    }
  }, [value, height]);

  if (error) {
    return <p className="text-error text-xs text-center py-2">{error}</p>;
  }

  return (
    <svg
      ref={svgRef}
      className={`max-w-full h-auto mx-auto block ${className}`}
      role="img"
      aria-label={`Código de barras ${value}`}
    />
  );
}
