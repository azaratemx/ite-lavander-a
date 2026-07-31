import type { TipoPrenda } from './types';
import camisaUrl from '@/assets/diagramas/camisa.svg';
import trajeUrl from '@/assets/diagramas/traje.svg';
import vestidoUrl from '@/assets/diagramas/vestido.svg';
import genericoUrl from '@/assets/diagramas/generico.svg';

/** Asset por id de tipo (seed actual). */
const POR_TIPO_ID: Record<string, string> = {
  'tp-camisa': camisaUrl,
  'tp-traje': trajeUrl,
  'tp-vestido': vestidoUrl,
};

/** Asset por familia (fallback si hay tipos nuevos de la misma familia). */
const POR_FAMILIA: Record<string, string> = {
  'fam-camisas': camisaUrl,
  'fam-trajes': trajeUrl,
  'fam-vestidos': vestidoUrl,
};

export type DiagramaPrendaInfo = {
  /** URL del asset, o null si no hay mapa (p. ej. Abrigo). */
  url: string | null;
  /** true si se puede marcar daños sobre el diagrama. */
  usaMapa: boolean;
  /** Clave de asset para detectar cambio de silueta. */
  assetKey: string | null;
  alt: string;
};

function assetKeyFromUrl(url: string): string {
  const clean = url.split('?')[0] ?? url;
  const part = clean.split('/').pop() ?? 'generico.svg';
  if (part.includes('camisa')) return 'camisa';
  if (part.includes('traje')) return 'traje';
  if (part.includes('vestido')) return 'vestido';
  if (part.includes('generico')) return 'generico';
  return part;
}

/**
 * Resuelve el diagrama de daños para un tipo de prenda.
 * - sin `tiene_diagrama_dano` → sin mapa
 * - con diagrama y asset conocido → silueta específica
 * - con diagrama sin asset → generico
 */
export function resolverDiagramaPrenda(tipo: TipoPrenda | undefined): DiagramaPrendaInfo {
  if (!tipo) {
    return { url: null, usaMapa: false, assetKey: null, alt: 'Diagrama de prenda' };
  }

  if (!tipo.tiene_diagrama_dano) {
    return {
      url: null,
      usaMapa: false,
      assetKey: null,
      alt: `Sin diagrama de daños — ${tipo.nombre}`,
    };
  }

  const url = POR_TIPO_ID[tipo.id] ?? POR_FAMILIA[tipo.familia_id] ?? genericoUrl;

  return {
    url,
    usaMapa: true,
    assetKey: assetKeyFromUrl(url),
    alt: `Diagrama de daños — ${tipo.nombre}`,
  };
}
