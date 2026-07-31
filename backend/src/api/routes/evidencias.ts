import { Router } from 'express';
import multer from 'multer';
import { AppError, asyncHandler } from '../errors.js';
import { evidenciaStorage } from '../../adapters/evidencia-storage.js';
import { db, nowIso } from '../../db/index.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024 } });

export const evidenciasRouter = Router();

evidenciasRouter.post(
  '/',
  upload.single('archivo'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError('Debe adjuntar un archivo de evidencia fotográfica.', 400, 'ARCHIVO_REQUERIDO');
    }
    const rol = req.body?.rol ? String(req.body.rol) : undefined;
    const stored = evidenciaStorage.saveStaging(req.file, rol);
    db.prepare(
      `INSERT INTO evidencia_staging (id, storage_key, rol, created_at) VALUES (?, ?, ?, ?)`,
    ).run(stored.id, stored.storage_key, rol ?? null, nowIso());
    res.status(201).json({ id: stored.id, storage_key: stored.storage_key, rol });
  }),
);
