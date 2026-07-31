export type Cliente = {
  id: string;
  telefono: string;
  nombre: string;
};

export type TipoPrenda = {
  id: string;
  nombre: string;
  familia_id: string;
  tiene_diagrama_dano: boolean;
};

export type Servicio = {
  id: string;
  nombre: string;
  precio_base: number;
  familia_id: string | null;
  es_modificador: boolean;
};

export type LineaServicioDraft = {
  servicio_id: string;
  nombre: string;
  cantidad: number;
  precio_unitario: number;
};

export type EvidenciaDraft = {
  staging_id: string;
  rol?: string;
  previewUrl?: string;
};

/** Marcador de daño en diagrama (coordenadas relativas 0–100) o sin mapa. */
export type DanoMarcador = {
  id: string;
  xPct: number | null;
  yPct: number | null;
  tipo_incidencia: string;
  notas?: string;
};

export type PrendaDraft = {
  localId: string;
  tipo_prenda_id: string;
  tipo_nombre: string;
  familia_id: string;
  color: string;
  marca: string;
  talla: string;
  material: string;
  danos: { marcadores: DanoMarcador[] };
  manchas: string[];
  servicios: LineaServicioDraft[];
  evidencias: EvidenciaDraft[];
};

export type PedidoDraftFields = {
  fecha_prometida: string;
  prioridad: 'Normal' | 'Urgente' | 'Express';
  observaciones: string;
  ventana_entrega: string;
  fragancia: string;
  empaque_regalo: boolean;
};

export type PasoRecepcion = 'identificacion' | 'registro' | 'resumen' | 'confirmacion';

export type BorradorRecepcion = {
  version: 1;
  paso: PasoRecepcion;
  cliente: Cliente | null;
  prendas: PrendaDraft[];
  pedido: PedidoDraftFields;
  updated_at: string;
};

export type Etiqueta = {
  id: string;
  nivel: 'pedido' | 'prenda' | 'bolsa';
  codigo: string;
  referencia_id: string;
  last_print_status?: string;
};

export type PedidoConfirmado = {
  id: string;
  codigo_trazabilidad: string;
  estado: string;
  cliente: Cliente;
  prendas: { id: string; codigo_trazabilidad: string }[];
  bolsa: { id: string; codigo_trazabilidad: string };
  etiquetas: Etiqueta[];
  total?: number;
};
