import { renderBarcodeSvg } from './barcodeSvg';

export type PrintEtiquetaItem = {
  nivel: string;
  codigo: string;
  subtitle?: string;
};

export type PrintEtiquetasResult = {
  ok: boolean;
  mensaje: string;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function labelBlockHtml(item: PrintEtiquetaItem, barcodeSvg: string): string {
  return `
    <article class="label">
      <p class="nivel">ID ${escapeHtml(item.nivel.toUpperCase())}</p>
      <h1 class="codigo">${escapeHtml(item.codigo)}</h1>
      ${item.subtitle ? `<p class="sub">${escapeHtml(item.subtitle)}</p>` : ''}
      <div class="barcode">${barcodeSvg}</div>
    </article>
  `;
}

/**
 * Abre un documento solo con etiquetas (barcode SVG embebido) y dispara print().
 * Éxito = barcodes generados + job disparado.
 */
export function printEtiquetas(items: PrintEtiquetaItem[]): PrintEtiquetasResult {
  if (!items.length) {
    return { ok: false, mensaje: 'No hay etiquetas para imprimir.' };
  }

  const blocks: string[] = [];
  for (const item of items) {
    const bc = renderBarcodeSvg(item.codigo, { width: 1.8, height: 64, displayValue: true });
    if (!bc.ok) {
      return { ok: false, mensaje: bc.mensaje };
    }
    blocks.push(labelBlockHtml(item, bc.svg));
  }

  // Sin noopener: necesitamos la referencia para escribir el documento.
  const win = window.open('', '_blank', 'width=720,height=900');
  if (!win) {
    return {
      ok: false,
      mensaje:
        'No se pudo abrir la ventana de impresión. Permita ventanas emergentes e intente de nuevo.',
    };
  }

  const body = blocks.join('<div class="page-break"></div>');
  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Etiquetas Premium Laundry</title>
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 16px;
      font-family: "Segoe UI", Georgia, serif;
      color: #0f2740;
      background: #fff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
      color-adjust: exact;
    }
    .label {
      border: 1px solid #000;
      border-radius: 8px;
      padding: 24px;
      max-width: 440px;
      margin: 0 auto 16px;
      page-break-inside: avoid;
      break-inside: avoid;
      background: #fff;
    }
    .nivel {
      margin: 0 0 4px;
      font-size: 11px;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: #333;
    }
    .codigo {
      margin: 0 0 8px;
      font-size: 20px;
      font-weight: 600;
      word-break: break-all;
    }
    .sub {
      margin: 0 0 16px;
      font-size: 13px;
      color: #444;
    }
    .barcode {
      display: flex;
      justify-content: center;
      align-items: center;
      margin: 12px 0 0;
      padding: 8px;
      border: 1px solid #ccc;
      background: #fff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .barcode svg {
      max-width: 100%;
      height: auto;
      display: block;
    }
    .page-break { page-break-after: always; break-after: page; height: 0; }
    @media print {
      body { padding: 0; }
      .label { margin: 0 auto 12px; }
    }
  </style>
</head>
<body>
  ${body}
  <script>
    (function () {
      function go() {
        window.focus();
        window.print();
      }
      if (document.readyState === 'complete') {
        setTimeout(go, 100);
      } else {
        window.addEventListener('load', function () { setTimeout(go, 100); });
      }
      window.addEventListener('afterprint', function () { window.close(); });
    })();
  </script>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();

  return {
    ok: true,
    mensaje: 'Impresión enviada. Confirme o cancele en el diálogo del navegador.',
  };
}
