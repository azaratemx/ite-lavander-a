import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecepcion } from './RecepcionContext';
import { buscarCliente, crearCliente } from '@/services/clientesService';
import { ApiError } from '@/services/apiClient';
import type { Cliente } from '@/domain/types';

const CLIENT_AVATAR =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuB_955fHUigbxXtuyBdM3erDY09vJf4MrlyFzVj_DdNAyFGlwTVosX-FQ_bAoyH1H2HL_ewLr6u2mYGRcBiigYDWOzLheBo7CZHlzLhZbNvcMKvTSE-uGVQxzIatOUB2qSvYOmJT1joe4CzoeUTumEJrS_TkEZEJLDfbJSOGwRHom9LknLTxe-qMVZhnEYoxTiT-vIg8So3D80LD8O_Hh0AHJRJ2VVtKIOhWSf7SOJBfe5DNNEzBrSa';

function formatPhone(digits: string) {
  if (digits.length > 6) return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  if (digits.length > 3) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  return digits;
}

/** True when the event target is a real text field (not readOnly phone display). */
function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target instanceof HTMLTextAreaElement) return !target.readOnly && !target.disabled;
  if (target instanceof HTMLInputElement) {
    if (target.readOnly || target.disabled) return false;
    const type = (target.type || 'text').toLowerCase();
    return !['button', 'submit', 'checkbox', 'radio', 'file', 'hidden', 'reset', 'image'].includes(
      type,
    );
  }
  return false;
}

export function IdentificacionClientePage() {
  const { draft, setCliente } = useRecepcion();
  const [telefono, setTelefono] = useState(draft.cliente?.telefono || '');
  const [nombre, setNombre] = useState('');
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [encontrado, setEncontrado] = useState<Cliente | null>(draft.cliente);
  const [modoAlta, setModoAlta] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const [now, setNow] = useState(new Date());
  const navigate = useNavigate();

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const timeStr = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const display = useMemo(() => formatPhone(telefono), [telefono]);

  function pressDigit(d: string) {
    setMensaje(null);
    setModoAlta(false);
    if (telefono.length < 15) setTelefono((t) => t + d);
  }

  function clearLast() {
    setMensaje(null);
    setTelefono((t) => t.slice(0, -1));
    setEncontrado(null);
    setModoAlta(false);
  }

  function clearAll() {
    setMensaje(null);
    setTelefono('');
    setEncontrado(null);
    setModoAlta(false);
    setCliente(null);
  }

  async function onBuscar() {
    setMensaje(null);
    setModoAlta(false);
    setBuscando(true);
    try {
      const c = await buscarCliente(telefono);
      setEncontrado(c);
      setCliente(c);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        setEncontrado(null);
        setModoAlta(true);
      } else {
        setMensaje(e instanceof ApiError ? e.message : 'Error al buscar');
      }
    } finally {
      setBuscando(false);
    }
  }

  // FR-018: teclado físico mientras se captura el teléfono (no en inputs editables / alta).
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (isEditableTarget(e.target)) return;

      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        pressDigit(e.key);
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        clearLast();
        return;
      }
      if (e.key === 'Enter') {
        if (buscando || telefono.length < 10 || telefono.length > 15) return;
        e.preventDefault();
        void onBuscar();
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // pressDigit / clearLast / onBuscar cierran sobre telefono/buscando del mismo render.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- handlers estables vía deps de estado
  }, [telefono, buscando]);

  async function onAlta() {
    try {
      const c = await crearCliente(telefono, nombre);
      setCliente(c);
      setEncontrado(c);
      setModoAlta(false);
      navigate('/recepcion/registro');
    } catch (e) {
      if (e instanceof ApiError && e.status === 409 && e.extra?.cliente) {
        const c = e.extra.cliente as Cliente;
        setMensaje('Ese teléfono ya existe. Se seleccionó el cliente existente.');
        setCliente(c);
        setEncontrado(c);
        setModoAlta(false);
      } else {
        setMensaje(e instanceof ApiError ? e.message : 'Error al crear cliente');
      }
    }
  }

  function continuar() {
    if (!encontrado && !draft.cliente) {
      setMensaje('Seleccione o cree un cliente antes de continuar.');
      return;
    }
    if (encontrado) setCliente(encontrado);
    navigate('/recepcion/registro');
  }

  const showEmpty = !encontrado && !modoAlta && !mensaje;

  return (
    <section className="px-margin-desktop py-stack-lg max-w-container-max mx-auto w-full flex-1">
      <header className="mb-stack-lg flex justify-between items-end">
        <div>
          <span className="font-label-md text-label-md text-secondary tracking-[0.2em] uppercase mb-2 block">
            Identificación
          </span>
          <h2 className="font-headline-lg text-headline-lg text-primary">Acceso de Cliente</h2>
        </div>
        <div className="text-right">
          <p className="font-label-md text-label-md text-outline">{timeStr}</p>
          <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mt-1 capitalize">
            {dateStr}
          </p>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-gutter items-stretch">
        <div className="col-span-12 lg:col-span-7 bg-white p-stack-lg rounded-xl card-elevation flex flex-col justify-center">
          <div className="max-w-md mx-auto w-full">
            <div className="mb-stack-md relative">
              <label className="font-label-md text-label-md text-primary mb-2 block uppercase tracking-wider">
                Número de Teléfono
              </label>
              <div className="flex items-center border-b-2 border-primary py-4">
                <span className="text-headline-md font-headline-md text-secondary mr-4">+</span>
                <input
                  className="bg-transparent border-none outline-none focus:ring-0 w-full text-headline-lg font-headline-lg text-primary tracking-[0.15em] placeholder:text-outline-variant"
                  placeholder="___ ___ ___"
                  readOnly
                  value={display}
                  type="text"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-8">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
                <button
                  key={n}
                  type="button"
                  className="numpad-btn h-20 rounded-xl bg-surface-container flex items-center justify-center text-headline-md font-label-md text-primary transition-all duration-200"
                  onClick={() => pressDigit(n)}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                className="numpad-btn h-20 rounded-xl bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-error transition-all duration-200"
                onClick={clearLast}
              >
                <span className="material-symbols-outlined">backspace</span>
              </button>
              <button
                type="button"
                className="numpad-btn h-20 rounded-xl bg-surface-container flex items-center justify-center text-headline-md font-label-md text-primary transition-all duration-200"
                onClick={() => pressDigit('0')}
              >
                0
              </button>
              <button
                type="button"
                className="numpad-btn h-20 rounded-xl bg-surface-container flex items-center justify-center text-label-md font-label-md text-secondary hover:text-primary transition-all duration-200 uppercase tracking-tighter"
                onClick={clearAll}
              >
                Limpiar
              </button>
            </div>
            <button
              type="button"
              onClick={onBuscar}
              disabled={buscando || telefono.length < 10}
              className="w-full mt-8 bg-primary text-on-primary font-label-md text-label-md py-4 rounded-lg hover:opacity-90 transition-opacity uppercase tracking-[0.2em] disabled:opacity-40"
            >
              {buscando ? 'Buscando…' : 'Buscar Cliente'}
            </button>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-5 flex flex-col gap-gutter">
          <div className="bg-white rounded-xl card-elevation p-8 flex-1 flex flex-col relative overflow-hidden min-h-[360px]">
            {showEmpty && (
              <div className="h-full flex flex-col items-center justify-center text-center fade-in">
                <div className="w-24 h-24 bg-surface-container rounded-full flex items-center justify-center mb-6">
                  <span className="material-symbols-outlined text-[48px] text-outline-variant">
                    person_search
                  </span>
                </div>
                <p className="font-headline-md text-headline-md text-outline-variant italic">
                  Ingrese el número del cliente para ver los detalles
                </p>
              </div>
            )}

            {encontrado && !modoAlta && (
              <div className="fade-in h-full flex flex-col">
                <div className="flex items-start justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full overflow-hidden bg-primary-container">
                      <img alt="Cliente" className="w-full h-full object-cover" src={CLIENT_AVATAR} />
                    </div>
                    <div>
                      <h3 className="font-headline-md text-headline-md text-primary">
                        {encontrado.nombre}
                      </h3>
                      <p className="font-label-sm text-label-sm text-secondary flex items-center gap-1">
                        <span
                          className="material-symbols-outlined text-[14px]"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          stars
                        </span>
                        {encontrado.telefono}
                      </p>
                    </div>
                  </div>
                  <span className="bg-primary text-on-primary px-3 py-1 rounded-full text-[10px] uppercase font-bold tracking-widest">
                    Activo
                  </span>
                </div>
                <div className="space-y-6 flex-1">
                  <div>
                    <label className="font-label-md text-label-md text-outline uppercase tracking-[0.15em] mb-3 block">
                      Cliente listo para recepción
                    </label>
                    <div className="p-3 bg-surface rounded-lg border border-outline-variant/30 flex items-center gap-3">
                      <span className="material-symbols-outlined text-secondary">check_circle</span>
                      <span className="font-label-md">Asociar a nuevo pedido</span>
                    </div>
                  </div>
                </div>
                {mensaje && <p className="text-sm text-error mb-3">{mensaje}</p>}
                <button
                  type="button"
                  onClick={continuar}
                  className="w-full mt-6 bg-primary text-on-primary font-label-md text-label-md py-4 rounded-lg hover:opacity-90 transition-opacity uppercase tracking-[0.2em]"
                >
                  Seleccionar y Continuar
                </button>
              </div>
            )}

            {modoAlta && (
              <div className="fade-in h-full flex flex-col items-center justify-center text-center">
                <span className="material-symbols-outlined text-[64px] text-error mb-6">person_off</span>
                <h3 className="font-headline-md text-headline-md text-primary mb-2">
                  Cliente no registrado
                </h3>
                <p className="font-body-md text-on-surface-variant max-w-xs mb-6">
                  No hemos encontrado ningún cliente con el número ingresado. ¿Deseas registrarlo
                  ahora?
                </p>
                <input
                  className="w-full border border-outline-variant rounded-lg px-4 py-3 mb-4 text-left"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Nombre completo"
                />
                {mensaje && <p className="text-sm text-error mb-3">{mensaje}</p>}
                <button
                  type="button"
                  onClick={onAlta}
                  className="bg-primary text-on-primary font-label-md text-label-md px-10 py-4 rounded-lg hover:opacity-90 transition-opacity uppercase tracking-[0.2em]"
                >
                  Nuevo Cliente
                </button>
              </div>
            )}
          </div>

          <div className="bg-primary-container text-on-primary-container rounded-xl card-elevation p-6 relative overflow-hidden h-40 flex items-center group">
            <div className="relative z-10">
              <h4 className="font-headline-md text-headline-md text-primary-fixed mb-1">
                Cuidado Impecable
              </h4>
              <p className="font-label-sm text-label-sm text-on-primary-container opacity-80 max-w-[200px]">
                Tratamiento especializado para tejidos de alta gama.
              </p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-10 group-hover:scale-110 transition-transform duration-500 transform translate-x-4 translate-y-4">
              <span className="material-symbols-outlined text-[140px]">laundry</span>
            </div>
          </div>
        </div>
      </div>

      <footer className="mt-stack-lg flex justify-between items-center text-label-sm text-outline border-t border-outline-variant pt-base">
        <div>Terminal: POS-DEMO-01</div>
        <div>PREMIUM LAUNDRY © 2024 - Sistema de Gestión de Conserjería</div>
      </footer>
    </section>
  );
}
