import { Router } from 'express';
import { asyncHandler } from '../errors.js';
import * as pos from '../../modules/pos/confirmarRecepcionService.js';

export const pedidosRouter = Router();

pedidosRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const pedido = pos.confirmarRecepcion(req.body);
    res.status(201).json(pedido);
  }),
);

pedidosRouter.get(
  '/:pedidoId',
  asyncHandler(async (req, res) => {
    const pedido = pos.getPedido(req.params.pedidoId);
    res.json(pedido);
  }),
);
