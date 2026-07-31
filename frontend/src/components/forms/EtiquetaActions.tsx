import { useState } from 'react';
import type { Etiqueta } from '@/domain/types';
import { reimprimir } from '@/services/etiquetasService';
import { ApiError } from '@/services/apiClient';
import { printEtiquetas } from '@/utils/printEtiquetas';

export function EtiquetaActions({
  pedidoId,
  etiquetas,
}: {
  pedidoId: string;
  etiquetas: Etiqueta[];
}) {
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function onReprint(e: Etiqueta) {
    setMsg(null);
    setError(null);
    setBusyId(e.id);
    try {
      try {
        await reimprimir(pedidoId, e.id);
      } catch {
        /* status best-effort */
      }
      const result = printEtiquetas([{ nivel: e.nivel, codigo: e.codigo }]);
      if (!result.ok) {
        setError(result.mensaje);
        return;
      }
      setMsg('Etiqueta enviada a impresión. Confirme en el diálogo del navegador.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Error al reimprimir');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <ul className="space-y-2">
        {etiquetas.map((e) => (
          <li
            key={e.id}
            className="flex items-center justify-between gap-4 border border-outline/60 rounded-soft px-4 py-3 bg-surface"
          >
            <div>
              <p className="text-xs uppercase tracking-widest text-secondary">{e.nivel}</p>
              <p className="font-semibold">{e.codigo}</p>
            </div>
            <button
              type="button"
              disabled={busyId === e.id}
              onClick={() => onReprint(e)}
              className="text-sm border border-primary text-primary px-3 py-2 rounded-soft hover:bg-primary hover:text-on-primary transition disabled:opacity-50"
            >
              {busyId === e.id ? 'Imprimiendo…' : 'Reimprimir'}
            </button>
          </li>
        ))}
      </ul>
      {msg && <p className="text-sage text-sm">{msg}</p>}
      {error && <p className="text-terracotta text-sm">{error}</p>}
    </div>
  );
}
