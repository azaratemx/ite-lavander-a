import { db } from '../../db/index.js';

export function listTiposPrenda() {
  const rows = db
    .prepare(
      `SELECT id, nombre, familia_id, tiene_diagrama_dano FROM tipo_prenda ORDER BY nombre`,
    )
    .all() as Record<string, unknown>[];
  return rows.map((r) => ({
    ...r,
    tiene_diagrama_dano: Boolean(r.tiene_diagrama_dano),
  }));
}

export function listServicios(familiaId?: string) {
  if (familiaId) {
    const rows = db
      .prepare(
        `SELECT id, nombre, precio_base, familia_id, es_modificador FROM servicio
         WHERE familia_id IS NULL OR familia_id = ?
         ORDER BY es_modificador, nombre`,
      )
      .all(familiaId) as Record<string, unknown>[];
    return rows.map((r) => ({
      ...r,
      es_modificador: Boolean(r.es_modificador),
    }));
  }
  const rows = db
    .prepare(
      `SELECT id, nombre, precio_base, familia_id, es_modificador FROM servicio ORDER BY es_modificador, nombre`,
    )
    .all() as Record<string, unknown>[];
  return rows.map((r) => ({
    ...r,
    es_modificador: Boolean(r.es_modificador),
  }));
}

export function opcionesEntrega() {
  const ventanas = db.prepare(`SELECT nombre FROM opcion_ventana ORDER BY nombre`).all() as {
    nombre: string;
  }[];
  const fragancias = db.prepare(`SELECT nombre FROM opcion_fragancia ORDER BY nombre`).all() as {
    nombre: string;
  }[];
  return {
    ventanas: ventanas.map((v) => v.nombre),
    fragancias: fragancias.map((f) => f.nombre),
  };
}
