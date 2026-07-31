import { Router } from 'express';
import { AppError, asyncHandler } from '../errors.js';
import { etiquetaPrint } from '../../adapters/etiqueta-print.js';
import { db, nowIso } from '../../db/index.js';

export const etiquetasRouter = Router({ mergeParams: true });

etiquetasRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const pedidoId = req.params.pedidoId;
    const rows = db
      .prepare(
        `SELECT id, nivel, codigo, referencia_id, last_print_status FROM etiqueta WHERE pedido_id = ?`,
      )
      .all(pedidoId);
    if (!rows.length) {
      const pedido = db.prepare(`SELECT id FROM pedido WHERE id = ?`).get(pedidoId);
      if (!pedido) throw new AppError('Pedido no encontrado.', 404, 'PEDIDO_NO_ENCONTRADO');
    }
    res.json(rows);
  }),
);

etiquetasRouter.post(
  '/:etiquetaId/reimprimir',
  asyncHandler(async (req, res) => {
    const { pedidoId, etiquetaId } = req.params;
    const row = db
      .prepare(
        `SELECT id, nivel, codigo, referencia_id, payload_json FROM etiqueta WHERE id = ? AND pedido_id = ?`,
      )
      .get(etiquetaId, pedidoId) as
      | { id: string; nivel: string; codigo: string; referencia_id: string; payload_json: string }
      | undefined;
    if (!row) {
      throw new AppError('Etiqueta no encontrada.', 404, 'ETIQUETA_NO_ENCONTRADA');
    }
    const payload = JSON.parse(row.payload_json);
    const result = etiquetaPrint.imprimir(payload);
    const status = result.exito ? 'exito' : 'error';
    db.prepare(`UPDATE etiqueta SET last_print_status = ?, last_print_at = ? WHERE id = ?`).run(
      status,
      nowIso(),
      row.id,
    );
    if (!result.exito) {
      throw new AppError(result.mensaje, 502, 'IMPRESION_FALLIDA');
    }
    res.json({
      exito: true,
      mensaje: result.mensaje,
      etiqueta: {
        id: row.id,
        nivel: row.nivel,
        codigo: row.codigo,
        referencia_id: row.referencia_id,
        last_print_status: status,
      },
    });
  }),
);
