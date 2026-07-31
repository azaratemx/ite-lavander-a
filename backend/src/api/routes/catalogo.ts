import { Router } from 'express';
import { asyncHandler } from '../errors.js';
import * as catalogo from '../../modules/pos/catalogoService.js';

export const catalogoRouter = Router();

catalogoRouter.get(
  '/tipos-prenda',
  asyncHandler(async (_req, res) => {
    res.json(catalogo.listTiposPrenda());
  }),
);

catalogoRouter.get(
  '/servicios',
  asyncHandler(async (req, res) => {
    const familia_id = req.query.familia_id ? String(req.query.familia_id) : undefined;
    res.json(catalogo.listServicios(familia_id));
  }),
);

catalogoRouter.get(
  '/opciones-entrega',
  asyncHandler(async (_req, res) => {
    res.json(catalogo.opcionesEntrega());
  }),
);
