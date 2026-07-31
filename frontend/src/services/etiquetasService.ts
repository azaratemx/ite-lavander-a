import { apiGet, apiPostJson } from './apiClient';
import type { Etiqueta } from '@/domain/types';

export function listEtiquetas(pedidoId: string) {
  return apiGet<Etiqueta[]>(`/pedidos/${pedidoId}/etiquetas`);
}

export function reimprimir(pedidoId: string, etiquetaId: string) {
  return apiPostJson<{ exito: boolean; mensaje: string; etiqueta: Etiqueta }>(
    `/pedidos/${pedidoId}/etiquetas/${etiquetaId}/reimprimir`,
    {},
  );
}
