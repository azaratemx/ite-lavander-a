import { v4 as uuid } from 'uuid';
import { AppError } from '../../api/errors.js';
import * as repo from './clientesRepo.js';

const TELEFONO_RE = /^\d{10,15}$/;

export function validateTelefono(telefono: string) {
  if (!TELEFONO_RE.test(telefono)) {
    throw new AppError('El teléfono debe tener entre 10 y 15 dígitos (sin +).', 400, 'TELEFONO_INVALIDO');
  }
}

export function buscarPorTelefono(telefono: string) {
  validateTelefono(telefono);
  const cliente = repo.findByTelefono(telefono);
  if (!cliente) {
    throw new AppError('No se encontró un cliente con ese teléfono.', 404, 'CLIENTE_NO_ENCONTRADO');
  }
  return cliente;
}

export function crearCliente(telefono: string, nombre: string) {
  validateTelefono(telefono);
  if (!nombre?.trim()) {
    throw new AppError('El nombre del cliente es obligatorio.', 400, 'NOMBRE_REQUERIDO');
  }
  const existente = repo.findByTelefono(telefono);
  if (existente) {
    throw new AppError('Ya existe un cliente con ese teléfono.', 409, 'TELEFONO_DUPLICADO', {
      cliente: existente,
    });
  }
  return repo.insertCliente(uuid(), telefono, nombre.trim());
}
