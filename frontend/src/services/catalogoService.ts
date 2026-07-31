import { apiGet } from './apiClient';
import type { Servicio, TipoPrenda } from '@/domain/types';

export function getTiposPrenda() {
  return apiGet<TipoPrenda[]>('/catalogo/tipos-prenda');
}

export function getServicios(familiaId?: string) {
  const q = familiaId ? `?familia_id=${encodeURIComponent(familiaId)}` : '';
  return apiGet<Servicio[]>(`/catalogo/servicios${q}`);
}

export function getOpcionesEntrega() {
  return apiGet<{ ventanas: string[]; fragancias: string[] }>('/catalogo/opciones-entrega');
}
