import { Link } from 'react-router-dom';
import type { PasoRecepcion } from '@/domain/types';

const steps: { id: PasoRecepcion; label: string; path: string }[] = [
  { id: 'identificacion', label: 'Identificación', path: '/recepcion/identificacion' },
  { id: 'registro', label: 'Registro', path: '/recepcion/registro' },
  { id: 'resumen', label: 'Resumen', path: '/recepcion/resumen' },
  { id: 'confirmacion', label: 'Confirmación', path: '/recepcion/confirmacion' },
];

/** Indicador discreto alineado a label-md (no existe en HTML Stitch; no compite con el hero). */
export function RecepcionStepper({ current }: { current: PasoRecepcion }) {
  const idx = steps.findIndex((s) => s.id === current);
  return (
    <ol className="flex flex-wrap gap-2 mb-stack-md">
      {steps.map((s, i) => {
        const active = i === idx;
        const done = i < idx;
        return (
          <li key={s.id}>
            <Link
              to={s.path}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 font-label-sm text-label-sm tracking-wide border transition-standard ${
                active
                  ? 'bg-primary-container text-on-primary-container border-primary-container'
                  : done
                    ? 'bg-secondary-container/40 text-primary border-outline-variant'
                    : 'bg-surface-container-lowest text-secondary border-outline-variant'
              }`}
            >
              <span className="opacity-70">{i + 1}.</span>
              {s.label}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
