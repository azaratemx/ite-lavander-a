import { apiGet, apiPostJson } from './apiClient';
import type { Cliente } from '@/domain/types';

export function buscarCliente(telefono: string) {
  return apiGet<Cliente>(`/clientes/buscar?telefono=${encodeURIComponent(telefono)}`);
}

export function crearCliente(telefono: string, nombre: string) {
  return apiPostJson<Cliente>('/clientes', { telefono, nombre });
}
