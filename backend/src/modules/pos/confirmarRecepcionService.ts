import { v4 as uuid } from 'uuid';
import { z } from 'zod';
import { AppError } from '../../api/errors.js';
import { evidenciaStorage } from '../../adapters/evidencia-storage.js';
import { etiquetaPrint } from '../../adapters/etiqueta-print.js';
import { db, nowIso } from '../../db/index.js';
import { findById as findCliente } from '../clientes/clientesRepo.js';

const prendaSchema = z.object({
  tipo_prenda_id: z.string(),
  color: z.string().min(1),
  marca: z.string().optional(),
  talla: z.string().optional(),
  material: z.string().optional(),
  danos: z.unknown().optional(),
  manchas: z.array(z.string()).optional(),
  servicios: z
    .array(
      z.object({
        servicio_id: z.string(),
        cantidad: z.number().positive(),
        precio_unitario: z.number().nonnegative(),
      }),
    )
    .min(1),
  evidencias_staging_ids: z.array(z.string()).min(1),
});

const bodySchema = z.object({
  cliente_id: z.string(),
  fecha_prometida: z.string().min(1),
  prioridad: z.enum(['Normal', 'Urgente', 'Express']),
  observaciones: z.string().optional(),
  ventana_entrega: z.string().optional(),
  fragancia: z.string().optional(),
  empaque_regalo: z.boolean().optional(),
  aceptacion: z.object({
    firma_imagen_base64: z.string().min(20),
  }),
  prendas: z.array(prendaSchema).min(1),
});

function codigo(prefix: string) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

function firmaValida(b64: string) {
  // Reject tiny/empty placeholders
  if (!b64.includes('base64') && b64.length < 100) return false;
  if (b64.length < 80) return false;
  return true;
}

export function confirmarRecepcion(raw: unknown) {
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    throw new AppError('Datos de recepción incompletos o inválidos. Revise el formulario.', 400, 'VALIDACION');
  }
  const data = parsed.data;
  if (!firmaValida(data.aceptacion.firma_imagen_base64)) {
    throw new AppError('La firma digital es obligatoria y no puede estar vacía.', 400, 'FIRMA_INVALIDA');
  }

  const cliente = findCliente(data.cliente_id);
  if (!cliente) {
    throw new AppError('El cliente seleccionado no existe.', 400, 'CLIENTE_INVALIDO');
  }

  for (const p of data.prendas) {
    const tipo = db.prepare(`SELECT id FROM tipo_prenda WHERE id = ?`).get(p.tipo_prenda_id);
    if (!tipo) {
      throw new AppError('Tipo de prenda no válido.', 400, 'TIPO_PRENDA');
    }
    for (const sid of p.evidencias_staging_ids) {
      const st = db.prepare(`SELECT id FROM evidencia_staging WHERE id = ?`).get(sid);
      if (!st) {
        throw new AppError('Falta evidencia fotográfica. Capture al menos una foto por prenda.', 400, 'EVIDENCIA');
      }
    }
  }

  const pedidoId = uuid();
  const codigoPedido = codigo('PED');
  const created_at = nowIso();
  let total = 0;
  for (const p of data.prendas) {
    for (const s of p.servicios) total += s.cantidad * s.precio_unitario;
  }

  const tx = db.transaction(() => {
    db.prepare(
      `INSERT INTO pedido (id, codigo_trazabilidad, cliente_id, estado, fecha_prometida, prioridad, observaciones, ventana_entrega, fragancia, empaque_regalo, total, created_at)
       VALUES (?, ?, ?, 'Recibido', ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      pedidoId,
      codigoPedido,
      data.cliente_id,
      data.fecha_prometida,
      data.prioridad,
      data.observaciones ?? null,
      data.ventana_entrega ?? null,
      data.fragancia ?? null,
      data.empaque_regalo ? 1 : 0,
      total,
      created_at,
    );

    const prendasOut: { id: string; codigo_trazabilidad: string }[] = [];
    const etiquetasOut: Record<string, unknown>[] = [];

    data.prendas.forEach((p, idx) => {
      const prendaId = uuid();
      const codigoPrenda = codigo('PRD');
      db.prepare(
        `INSERT INTO prenda (id, pedido_id, codigo_trazabilidad, tipo_prenda_id, color, marca, talla, material, danos_json, manchas_json, orden)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        prendaId,
        pedidoId,
        codigoPrenda,
        p.tipo_prenda_id,
        p.color,
        p.marca ?? null,
        p.talla ?? null,
        p.material ?? null,
        JSON.stringify(p.danos ?? {}),
        JSON.stringify(p.manchas ?? []),
        idx + 1,
      );

      for (const s of p.servicios) {
        db.prepare(
          `INSERT INTO linea_servicio (id, prenda_id, servicio_id, cantidad, precio_unitario) VALUES (?, ?, ?, ?, ?)`,
        ).run(uuid(), prendaId, s.servicio_id, s.cantidad, s.precio_unitario);
      }

      for (const sid of p.evidencias_staging_ids) {
        const staging = db
          .prepare(`SELECT id, storage_key, rol FROM evidencia_staging WHERE id = ?`)
          .get(sid) as { id: string; storage_key: string; rol: string | null };
        const newKey = evidenciaStorage.promoteToPedido(staging.storage_key, pedidoId, prendaId);
        db.prepare(
          `INSERT INTO evidencia_fotografica (id, prenda_id, rol, storage_key, created_at) VALUES (?, ?, ?, ?, ?)`,
        ).run(uuid(), prendaId, staging.rol, newKey, created_at);
      }

      const etiqPrendaId = uuid();
      const payloadPrenda = etiquetaPrint.buildPayload('prenda', codigoPrenda, [
        `Prenda ${idx + 1}`,
        `Pedido ${codigoPedido}`,
        p.color,
      ]);
      db.prepare(
        `INSERT INTO etiqueta (id, pedido_id, nivel, referencia_id, codigo, payload_json, last_print_status) VALUES (?, ?, 'prenda', ?, ?, ?, 'pendiente')`,
      ).run(etiqPrendaId, pedidoId, prendaId, codigoPrenda, JSON.stringify(payloadPrenda));
      etiquetasOut.push({
        id: etiqPrendaId,
        nivel: 'prenda',
        codigo: codigoPrenda,
        referencia_id: prendaId,
        last_print_status: 'pendiente',
      });
      prendasOut.push({ id: prendaId, codigo_trazabilidad: codigoPrenda });
    });

    const bolsaId = uuid();
    const codigoBolsa = codigo('BOL');
    db.prepare(`INSERT INTO bolsa (id, pedido_id, codigo_trazabilidad) VALUES (?, ?, ?)`).run(
      bolsaId,
      pedidoId,
      codigoBolsa,
    );

    const etiqPedidoId = uuid();
    const payloadPedido = etiquetaPrint.buildPayload('pedido', codigoPedido, [
      `Cliente ${cliente.nombre}`,
      `Tel ${cliente.telefono}`,
      `Total $${total.toFixed(2)}`,
    ]);
    db.prepare(
      `INSERT INTO etiqueta (id, pedido_id, nivel, referencia_id, codigo, payload_json, last_print_status) VALUES (?, ?, 'pedido', ?, ?, ?, 'pendiente')`,
    ).run(etiqPedidoId, pedidoId, pedidoId, codigoPedido, JSON.stringify(payloadPedido));
    etiquetasOut.unshift({
      id: etiqPedidoId,
      nivel: 'pedido',
      codigo: codigoPedido,
      referencia_id: pedidoId,
      last_print_status: 'pendiente',
    });

    const etiqBolsaId = uuid();
    const payloadBolsa = etiquetaPrint.buildPayload('bolsa', codigoBolsa, [
      `Bolsa pedido ${codigoPedido}`,
      `${data.prendas.length} prenda(s)`,
    ]);
    db.prepare(
      `INSERT INTO etiqueta (id, pedido_id, nivel, referencia_id, codigo, payload_json, last_print_status) VALUES (?, ?, 'bolsa', ?, ?, ?, 'pendiente')`,
    ).run(etiqBolsaId, pedidoId, bolsaId, codigoBolsa, JSON.stringify(payloadBolsa));
    etiquetasOut.push({
      id: etiqBolsaId,
      nivel: 'bolsa',
      codigo: codigoBolsa,
      referencia_id: bolsaId,
      last_print_status: 'pendiente',
    });

    // Auto-print attempt on confirm (non-blocking for pedido)
    for (const e of etiquetasOut) {
      const payload = JSON.parse(
        (
          db.prepare(`SELECT payload_json FROM etiqueta WHERE id = ?`).get(e.id as string) as {
            payload_json: string;
          }
        ).payload_json,
      );
      const result = etiquetaPrint.imprimir(payload);
      db.prepare(`UPDATE etiqueta SET last_print_status = ?, last_print_at = ? WHERE id = ?`).run(
        result.exito ? 'exito' : 'error',
        created_at,
        e.id,
      );
      e.last_print_status = result.exito ? 'exito' : 'error';
    }

    db.prepare(
      `INSERT INTO aceptacion (id, pedido_id, firma_imagen, aceptado_at) VALUES (?, ?, ?, ?)`,
    ).run(uuid(), pedidoId, data.aceptacion.firma_imagen_base64, created_at);

    return {
      id: pedidoId,
      codigo_trazabilidad: codigoPedido,
      estado: 'Recibido',
      cliente,
      prendas: prendasOut,
      bolsa: { id: bolsaId, codigo_trazabilidad: codigoBolsa },
      etiquetas: etiquetasOut,
      aceptacion: { aceptado_at: created_at },
      total,
    };
  });

  return tx();
}

export function getPedido(pedidoId: string) {
  const pedido = db
    .prepare(
      `SELECT p.*, c.telefono, c.nombre FROM pedido p JOIN cliente c ON c.id = p.cliente_id WHERE p.id = ?`,
    )
    .get(pedidoId) as Record<string, unknown> | undefined;
  if (!pedido) {
    throw new AppError('Pedido no encontrado.', 404, 'PEDIDO_NO_ENCONTRADO');
  }
  const prendas = db
    .prepare(`SELECT id, codigo_trazabilidad FROM prenda WHERE pedido_id = ? ORDER BY orden`)
    .all(pedidoId);
  const bolsa = db
    .prepare(`SELECT id, codigo_trazabilidad FROM bolsa WHERE pedido_id = ?`)
    .get(pedidoId);
  const etiquetas = db
    .prepare(
      `SELECT id, nivel, codigo, referencia_id, last_print_status FROM etiqueta WHERE pedido_id = ?`,
    )
    .all(pedidoId);
  const aceptacion = db
    .prepare(`SELECT aceptado_at FROM aceptacion WHERE pedido_id = ?`)
    .get(pedidoId);
  return {
    id: pedido.id,
    codigo_trazabilidad: pedido.codigo_trazabilidad,
    estado: pedido.estado,
    cliente: { id: pedido.cliente_id, telefono: pedido.telefono, nombre: pedido.nombre },
    prendas,
    bolsa,
    etiquetas,
    aceptacion,
    total: pedido.total,
  };
}
