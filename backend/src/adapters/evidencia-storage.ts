import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { v4 as uuid } from 'uuid';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsRoot = path.resolve(__dirname, '../../uploads/evidencias');

export type EvidenciaStored = {
  id: string;
  storage_key: string;
};

export class EvidenciaStorageAdapter {
  constructor(private root = uploadsRoot) {
    fs.mkdirSync(this.root, { recursive: true });
  }

  saveStaging(file: Express.Multer.File, rol?: string): EvidenciaStored {
    const id = uuid();
    const dir = path.join(this.root, 'staging', id);
    fs.mkdirSync(dir, { recursive: true });
    const ext = path.extname(file.originalname) || '.jpg';
    const filename = `evidencia${ext}`;
    const dest = path.join(dir, filename);
    fs.writeFileSync(dest, file.buffer);
    const storage_key = path.relative(this.root, dest).replace(/\\/g, '/');
    void rol;
    return { id, storage_key };
  }

  promoteToPedido(storageKey: string, pedidoId: string, prendaId: string): string {
    const src = path.join(this.root, storageKey);
    if (!fs.existsSync(src)) {
      throw new Error('No se encontró el archivo de evidencia. Vuelva a capturar la foto.');
    }
    const destDir = path.join(this.root, pedidoId, prendaId);
    fs.mkdirSync(destDir, { recursive: true });
    const dest = path.join(destDir, path.basename(src));
    fs.copyFileSync(src, dest);
    return path.relative(this.root, dest).replace(/\\/g, '/');
  }
}

export const evidenciaStorage = new EvidenciaStorageAdapter();
