import type { BorradorRecepcion, PasoRecepcion, PedidoDraftFields } from '@/domain/types';

const KEY = 'premium-laundry:borrador-recepcion';

export function defaultPedidoFields(): PedidoDraftFields {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  return {
    fecha_prometida: d.toISOString().slice(0, 10),
    prioridad: 'Normal',
    observaciones: '',
    ventana_entrega: 'Tarde (14–18 h)',
    fragancia: 'Lino fresco',
    empaque_regalo: false,
  };
}

export function emptyBorrador(paso: PasoRecepcion = 'identificacion'): BorradorRecepcion {
  return {
    version: 1,
    paso,
    cliente: null,
    prendas: [],
    pedido: defaultPedidoFields(),
    updated_at: new Date().toISOString(),
  };
}

export function loadBorrador(): BorradorRecepcion | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as BorradorRecepcion;
    if (data.version !== 1) return null;
    return data;
  } catch {
    return null;
  }
}

export function saveBorrador(data: BorradorRecepcion) {
  const next = { ...data, updated_at: new Date().toISOString() };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function clearBorrador() {
  localStorage.removeItem(KEY);
}

export function hasMeaningfulDraft(d: BorradorRecepcion | null) {
  if (!d) return false;
  return Boolean(d.cliente || d.prendas.length > 0);
}
