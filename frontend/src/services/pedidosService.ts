import { apiGet, apiPostJson } from './apiClient';
import type { PedidoConfirmado } from '@/domain/types';

export function confirmarPedido(body: unknown) {
  return apiPostJson<PedidoConfirmado>('/pedidos', body);
}

export function getPedido(id: string) {
  return apiGet<PedidoConfirmado>(`/pedidos/${id}`);
}
