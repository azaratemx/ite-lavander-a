import { db, nowIso } from '../../db/index.js';

export type ClienteRow = {
  id: string;
  telefono: string;
  nombre: string;
  created_at: string;
};

export function findByTelefono(telefono: string): ClienteRow | undefined {
  return db
    .prepare(`SELECT id, telefono, nombre, created_at FROM cliente WHERE telefono = ?`)
    .get(telefono) as ClienteRow | undefined;
}

export function findById(id: string): ClienteRow | undefined {
  return db
    .prepare(`SELECT id, telefono, nombre, created_at FROM cliente WHERE id = ?`)
    .get(id) as ClienteRow | undefined;
}

export function insertCliente(id: string, telefono: string, nombre: string): ClienteRow {
  const created_at = nowIso();
  db.prepare(
    `INSERT INTO cliente (id, telefono, nombre, created_at) VALUES (?, ?, ?, ?)`,
  ).run(id, telefono, nombre, created_at);
  return { id, telefono, nombre, created_at };
}
