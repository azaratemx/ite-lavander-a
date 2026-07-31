import { apiPostForm } from './apiClient';

export function subirEvidencia(file: File, rol?: string) {
  const form = new FormData();
  form.append('archivo', file);
  if (rol) form.append('rol', rol);
  return apiPostForm<{ id: string; storage_key: string; rol?: string }>('/evidencias', form);
}
