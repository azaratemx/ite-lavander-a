import { Router } from 'express';
import { asyncHandler } from '../errors.js';
import * as clientes from '../../modules/clientes/clientesService.js';

export const clientesRouter = Router();

clientesRouter.get(
  '/buscar',
  asyncHandler(async (req, res) => {
    const telefono = String(req.query.telefono || '');
    const cliente = clientes.buscarPorTelefono(telefono);
    res.json(cliente);
  }),
);

clientesRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const { telefono, nombre } = req.body ?? {};
    const cliente = clientes.crearCliente(String(telefono || ''), String(nombre || ''));
    res.status(201).json(cliente);
  }),
);
