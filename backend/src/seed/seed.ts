import { db, nowIso } from '../db/index.js';

function clear() {
  const tables = [
    'aceptacion',
    'etiqueta',
    'bolsa',
    'evidencia_fotografica',
    'linea_servicio',
    'prenda',
    'pedido',
    'evidencia_staging',
    'opcion_fragancia',
    'opcion_ventana',
    'servicio',
    'tipo_prenda',
    'cliente',
  ];
  for (const t of tables) db.exec(`DELETE FROM ${t}`);
}

export function runSeed(options: { force?: boolean } = {}) {
  const count = (db.prepare(`SELECT COUNT(*) as c FROM cliente`).get() as { c: number }).c;
  if (count > 0 && !options.force) {
    return { skipped: true };
  }
  clear();
  const ts = nowIso();

  db.prepare(
    `INSERT INTO cliente (id, telefono, nombre, created_at) VALUES (?, ?, ?, ?)`,
  ).run('cli-demo-1', '5512345678', 'Ana Concierge Demo', ts);

  const tipos = [
    ['tp-camisa', 'Camisa', 'fam-camisas', 1],
    ['tp-traje', 'Traje', 'fam-trajes', 1],
    ['tp-vestido', 'Vestido', 'fam-vestidos', 1],
    ['tp-abrigo', 'Abrigo', 'fam-abrigos', 0],
  ] as const;

  for (const [id, nombre, familia, diagrama] of tipos) {
    db.prepare(
      `INSERT INTO tipo_prenda (id, nombre, familia_id, tiene_diagrama_dano) VALUES (?, ?, ?, ?)`,
    ).run(id, nombre, familia, diagrama);
  }

  const servicios = [
    ['svc-lavado', 'Lavado premium', 180, null, 0],
    ['svc-tintoreria', 'Tintorería', 320, null, 0],
    ['svc-planchado', 'Planchado fino', 90, null, 0],
    ['svc-mod-seda', 'Tratamiento seda', 120, 'fam-vestidos', 1],
    ['svc-mod-almidon', 'Almidonado', 45, 'fam-camisas', 1],
    ['svc-mod-imper', 'Impermeabilizado', 150, 'fam-abrigos', 1],
    ['svc-mod-traje', 'Prensa de traje', 80, 'fam-trajes', 1],
  ] as const;

  for (const [id, nombre, precio, familia, mod] of servicios) {
    db.prepare(
      `INSERT INTO servicio (id, nombre, precio_base, familia_id, es_modificador) VALUES (?, ?, ?, ?, ?)`,
    ).run(id, nombre, precio, familia, mod);
  }

  for (const [id, nombre] of [
    ['ven-manana', 'Mañana (9–13 h)'],
    ['ven-tarde', 'Tarde (14–18 h)'],
    ['ven-noche', 'Noche (18–21 h)'],
  ] as const) {
    db.prepare(`INSERT INTO opcion_ventana (id, nombre) VALUES (?, ?)`).run(id, nombre);
  }

  for (const [id, nombre] of [
    ['frag-lino', 'Lino fresco'],
    ['frag-algodon', 'Algodón blanco'],
    ['frag-neutro', 'Sin fragancia'],
  ] as const) {
    db.prepare(`INSERT INTO opcion_fragancia (id, nombre) VALUES (?, ?)`).run(id, nombre);
  }

  return { skipped: false };
}

const isMain = process.argv[1]?.includes('seed');
if (isMain) {
  runSeed({ force: true });
  console.log('Seed OK — cliente demo teléfono 5512345678');
}
