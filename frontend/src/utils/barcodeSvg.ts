import JsBarcode from 'jsbarcode';

export type BarcodeSvgResult =
  | { ok: true; svg: string }
  | { ok: false; mensaje: string };

/**
 * Genera un SVG CODE128 del código completo (sin depender de backgrounds CSS).
 */
export function renderBarcodeSvg(
  value: string,
  options?: { width?: number; height?: number; displayValue?: boolean },
): BarcodeSvgResult {
  const codigo = value.trim();
  if (!codigo) {
    return { ok: false, mensaje: 'No hay código de trazabilidad para generar el código de barras.' };
  }

  try {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    JsBarcode(svg, codigo, {
      format: 'CODE128',
      lineColor: '#000000',
      width: options?.width ?? 1.6,
      height: options?.height ?? 56,
      displayValue: options?.displayValue ?? true,
      fontSize: 12,
      margin: 8,
      background: '#ffffff',
    });
    return { ok: true, svg: svg.outerHTML };
  } catch {
    return {
      ok: false,
      mensaje: `No se pudo generar el código de barras para «${codigo}». Verifique el código e intente de nuevo.`,
    };
  }
}
