import { Router } from 'express';
import { clientesRouter } from './clientes.js';
import { catalogoRouter } from './catalogo.js';
import { evidenciasRouter } from './evidencias.js';
import { pedidosRouter } from './pedidos.js';
import { etiquetasRouter } from './etiquetas.js';

export const apiRouter = Router();

apiRouter.use('/clientes', clientesRouter);
apiRouter.use('/catalogo', catalogoRouter);
apiRouter.use('/evidencias', evidenciasRouter);
apiRouter.use('/pedidos', pedidosRouter);
apiRouter.use('/pedidos/:pedidoId/etiquetas', etiquetasRouter);

apiRouter.get('/health', (_req, res) => {
  res.json({ ok: true, servicio: 'premium-laundry-api' });
});
