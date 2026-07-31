PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS cliente (
  id TEXT PRIMARY KEY,
  telefono TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tipo_prenda (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  familia_id TEXT NOT NULL,
  tiene_diagrama_dano INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS servicio (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  precio_base REAL NOT NULL,
  familia_id TEXT,
  es_modificador INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS opcion_ventana (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS opcion_fragancia (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS evidencia_staging (
  id TEXT PRIMARY KEY,
  storage_key TEXT NOT NULL,
  rol TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS pedido (
  id TEXT PRIMARY KEY,
  codigo_trazabilidad TEXT NOT NULL UNIQUE,
  cliente_id TEXT NOT NULL REFERENCES cliente(id),
  estado TEXT NOT NULL,
  fecha_prometida TEXT NOT NULL,
  prioridad TEXT NOT NULL,
  observaciones TEXT,
  ventana_entrega TEXT,
  fragancia TEXT,
  empaque_regalo INTEGER NOT NULL DEFAULT 0,
  total REAL NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS prenda (
  id TEXT PRIMARY KEY,
  pedido_id TEXT NOT NULL REFERENCES pedido(id),
  codigo_trazabilidad TEXT NOT NULL UNIQUE,
  tipo_prenda_id TEXT NOT NULL REFERENCES tipo_prenda(id),
  color TEXT NOT NULL,
  marca TEXT,
  talla TEXT,
  material TEXT,
  danos_json TEXT,
  manchas_json TEXT,
  orden INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS linea_servicio (
  id TEXT PRIMARY KEY,
  prenda_id TEXT NOT NULL REFERENCES prenda(id),
  servicio_id TEXT NOT NULL REFERENCES servicio(id),
  cantidad REAL NOT NULL,
  precio_unitario REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS evidencia_fotografica (
  id TEXT PRIMARY KEY,
  prenda_id TEXT NOT NULL REFERENCES prenda(id),
  rol TEXT,
  storage_key TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS bolsa (
  id TEXT PRIMARY KEY,
  pedido_id TEXT NOT NULL UNIQUE REFERENCES pedido(id),
  codigo_trazabilidad TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS etiqueta (
  id TEXT PRIMARY KEY,
  pedido_id TEXT NOT NULL REFERENCES pedido(id),
  nivel TEXT NOT NULL,
  referencia_id TEXT NOT NULL,
  codigo TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  last_print_status TEXT NOT NULL DEFAULT 'pendiente',
  last_print_at TEXT
);

CREATE TABLE IF NOT EXISTS aceptacion (
  id TEXT PRIMARY KEY,
  pedido_id TEXT NOT NULL UNIQUE REFERENCES pedido(id),
  firma_imagen TEXT NOT NULL,
  aceptado_at TEXT NOT NULL
);
