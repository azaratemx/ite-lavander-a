import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecepcion } from './RecepcionContext';
import { getServicios, getTiposPrenda } from '@/services/catalogoService';
import { subirEvidencia } from '@/services/evidenciasService';
import type { DanoMarcador, EvidenciaDraft, PrendaDraft, Servicio, TipoPrenda } from '@/domain/types';
import { resolverDiagramaPrenda } from '@/domain/diagramasPrenda';
import { ApiError } from '@/services/apiClient';

const COLOR_SWATCHES = [
  { id: 'blanco', hex: '#ffffff', label: 'Blanco' },
  { id: 'gris', hex: '#e5e7eb', label: 'Gris' },
  { id: 'negro', hex: '#000000', label: 'Negro' },
  { id: 'navy', hex: '#1e3a8a', label: 'Azul' },
  { id: 'beige', hex: '#F5F5DC', label: 'Beige' },
];

const INCIDENCIAS = ['Mancha', 'Descosido', 'Desgaste', 'Botón Faltante'];
const ROLES_FOTO = ['frontal', 'detalle', 'tag', 'daño'] as const;

export function RegistroPrendasPage() {
  const { draft, setPrendas } = useRecepcion();
  const navigate = useNavigate();
  const [tipos, setTipos] = useState<TipoPrenda[]>([]);
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [tipoId, setTipoId] = useState('');
  const [color, setColor] = useState('Blanco');
  const [material, setMaterial] = useState('Algodón Egipcio');
  const [marca, setMarca] = useState('');
  const [talla, setTalla] = useState('');
  const [incidencia, setIncidencia] = useState(INCIDENCIAS[0]);
  const [marcadores, setMarcadores] = useState<DanoMarcador[]>([]);
  const [notas, setNotas] = useState('');
  const [svcIds, setSvcIds] = useState<string[]>([]);
  const [evidencias, setEvidencias] = useState<EvidenciaDraft[]>([]);
  const [rolFoto, setRolFoto] = useState<(typeof ROLES_FOTO)[number]>('frontal');
  const [subiendo, setSubiendo] = useState(false);
  const diagramRef = useRef<HTMLDivElement>(null);
  const addPhotoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!draft.cliente) {
      navigate('/recepcion/identificacion');
      return;
    }
    getTiposPrenda()
      .then((t) => {
        setTipos(t);
        if (t[0]) setTipoId(t[0].id);
      })
      .catch(() => setError('No se pudo cargar el catálogo.'));
  }, [draft.cliente, navigate]);

  const tipo = tipos.find((t) => t.id === tipoId);
  const diagrama = resolverDiagramaPrenda(tipo);

  function seleccionarTipo(nextId: string) {
    if (nextId === tipoId) return;
    const prev = resolverDiagramaPrenda(tipos.find((t) => t.id === tipoId));
    const next = resolverDiagramaPrenda(tipos.find((t) => t.id === nextId));
    setTipoId(nextId);
    if (prev.assetKey !== next.assetKey || prev.usaMapa !== next.usaMapa) {
      setMarcadores([]);
    }
  }

  useEffect(() => {
    if (!tipo) return;
    getServicios(tipo.familia_id)
      .then((list) => {
        setServicios(list);
        const base = list.find((s) => !s.es_modificador);
        if (base) setSvcIds([base.id]);
      })
      .catch(() => setError('Error al cargar servicios.'));
  }, [tipo]);

  async function onPhoto(file: File | null) {
    if (!file) return;
    setError(null);
    setSubiendo(true);
    try {
      const res = await subirEvidencia(file, rolFoto);
      setEvidencias((prev) => [
        ...prev,
        { staging_id: res.id, rol: rolFoto, previewUrl: URL.createObjectURL(file) },
      ]);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo subir la foto.');
    } finally {
      setSubiendo(false);
      if (addPhotoRef.current) addPhotoRef.current.value = '';
    }
  }

  function quitarFoto(stagingId: string) {
    setEvidencias((prev) => {
      const target = prev.find((e) => e.staging_id === stagingId);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((e) => e.staging_id !== stagingId);
    });
  }

  function onDiagramClick(e: MouseEvent<HTMLDivElement>) {
    if (!diagrama.usaMapa) return;
    const el = diagramRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const xPct = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    const nuevo: DanoMarcador = {
      id: crypto.randomUUID(),
      xPct,
      yPct,
      tipo_incidencia: incidencia,
      notas: notas.trim() || undefined,
    };
    setMarcadores((prev) => [...prev, nuevo]);
  }

  function eliminarMarcador(id: string) {
    setMarcadores((prev) => prev.filter((m) => m.id !== id));
  }

  function agregarDanoSinMapa() {
    setMarcadores((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        xPct: null,
        yPct: null,
        tipo_incidencia: incidencia,
        notas: notas.trim() || undefined,
      },
    ]);
  }

  function toggleSvc(id: string) {
    setSvcIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function resetForm() {
    setMarca('');
    setTalla('');
    setNotas('');
    setMarcadores([]);
    setEvidencias([]);
    setIncidencia(INCIDENCIAS[0]);
    setRolFoto('frontal');
  }

  function agregarPrenda() {
    setError(null);
    if (!tipo || !color.trim()) {
      setError('Seleccione tipo de prenda y color.');
      return;
    }
    if (!svcIds.length) {
      setError('Seleccione al menos un servicio o modificador.');
      return;
    }
    if (!evidencias.length) {
      setError('Capture al menos una foto de evidencia para la prenda.');
      return;
    }
    const lineas = svcIds.map((id) => {
      const s = servicios.find((x) => x.id === id)!;
      return {
        servicio_id: s.id,
        nombre: s.nombre,
        cantidad: 1,
        precio_unitario: s.precio_base,
      };
    });
    const manchas = marcadores
      .filter((m) => m.tipo_incidencia === 'Mancha')
      .map((m) => m.notas || 'Mancha documentada');
    const prenda: PrendaDraft = {
      localId: crypto.randomUUID(),
      tipo_prenda_id: tipo.id,
      tipo_nombre: tipo.nombre,
      familia_id: tipo.familia_id,
      color,
      marca,
      talla,
      material,
      danos: { marcadores: [...marcadores] },
      manchas,
      servicios: lineas,
      evidencias,
    };
    setPrendas([...draft.prendas, prenda]);
    resetForm();
  }

  function continuar() {
    if (!draft.prendas.length) {
      setError('Agregue al menos una prenda al pedido.');
      return;
    }
    navigate('/recepcion/resumen');
  }

  return (
    <>
      <div className="px-margin-desktop py-stack-lg max-w-container-max mx-auto w-full flex-1">
        <div className="mb-stack-lg border-b border-outline-variant pb-stack-md">
          <h1 className="font-headline-lg text-headline-lg text-primary">Registro de Prendas</h1>
          <p className="text-secondary font-body-lg mt-2">
            Identifique la categoría y documente el estado de cada prenda con precisión artesanal.
          </p>
          {draft.cliente && (
            <p className="font-label-sm text-label-sm text-on-surface-variant mt-2">
              Cliente: {draft.cliente.nombre} · {draft.cliente.telefono}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-stack-lg">
          <div className="lg:col-span-4 space-y-stack-md">
            <section className="bg-white p-stack-md rounded-xl card-elevation">
              <h2 className="font-label-md text-label-md text-primary mb-stack-sm uppercase tracking-widest">
                Categoría de Prenda
              </h2>
              <div className="grid grid-cols-1 gap-3">
                {tipos.map((t) => {
                  const selected = tipoId === t.id;
                  return (
                    <label
                      key={t.id}
                      className={`flex items-center p-4 rounded-lg cursor-pointer transition-all ${
                        selected
                          ? 'border-2 border-primary bg-primary-container/10'
                          : 'border border-outline-variant hover:bg-surface-container-low group'
                      }`}
                    >
                      <input
                        className="hidden"
                        type="radio"
                        name="category"
                        checked={selected}
                        onChange={() => seleccionarTipo(t.id)}
                      />
                      <span
                        className={`material-symbols-outlined mr-3 ${selected ? 'text-primary' : 'text-outline group-hover:text-primary'}`}
                        style={selected ? { fontVariationSettings: "'FILL' 1" } : undefined}
                      >
                        check_circle
                      </span>
                      <div className="flex flex-col">
                        <span
                          className={`font-label-md text-label-md ${selected ? 'text-primary' : 'text-secondary'}`}
                        >
                          {t.nombre}
                        </span>
                        <span className="text-xs text-on-surface-variant">{t.familia_id}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>

            <section className="bg-white p-stack-md rounded-xl card-elevation">
              <h2 className="font-label-md text-label-md text-primary mb-stack-sm uppercase tracking-widest">
                Detalles Técnicos
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="font-label-sm text-label-sm text-secondary block mb-1">
                    Material
                  </label>
                  <select
                    className="w-full bg-white border border-outline-variant rounded-lg focus:ring-0 focus:border-primary py-2 px-3 font-body-md text-on-surface"
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                  >
                    <option>Seda 100% Natural</option>
                    <option>Algodón Egipcio</option>
                    <option>Mezcla Sintética</option>
                    <option>Lino</option>
                  </select>
                </div>
                <div>
                  <label className="font-label-sm text-label-sm text-secondary block mb-1">
                    Color Predominante
                  </label>
                  <div className="flex gap-2">
                    {COLOR_SWATCHES.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        title={c.label}
                        onClick={() => setColor(c.label)}
                        className={`w-8 h-8 rounded-full border-2 ${color === c.label ? 'border-primary' : 'border-outline-variant'}`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    className="border border-outline-variant rounded-lg px-3 py-2 text-sm"
                    placeholder="Marca"
                    value={marca}
                    onChange={(e) => setMarca(e.target.value)}
                  />
                  <input
                    className="border border-outline-variant rounded-lg px-3 py-2 text-sm"
                    placeholder="Talla"
                    value={talla}
                    onChange={(e) => setTalla(e.target.value)}
                  />
                </div>
              </div>
            </section>

            <section className="bg-white p-stack-md rounded-xl card-elevation">
              <h2 className="font-label-md text-label-md text-primary mb-stack-sm uppercase tracking-widest">
                Servicios y upselling
              </h2>
              <ul className="space-y-2 max-h-48 overflow-auto">
                {servicios.map((s) => (
                  <li key={s.id}>
                    <label className="flex items-center gap-3 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={svcIds.includes(s.id)}
                        onChange={() => toggleSvc(s.id)}
                      />
                      <span>
                        {s.nombre}
                        {s.es_modificador ? ' · extra' : ''} — ${s.precio_base}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="lg:col-span-8 space-y-stack-md">
            <section className="bg-white p-stack-md rounded-xl card-elevation">
              <div className="flex justify-between items-center mb-stack-md">
                <h2 className="font-headline-md text-headline-md text-primary">Evidencias y Daños</h2>
                <span className="bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                  Item #{draft.prendas.length + 1}: {tipo?.nombre || 'Prenda'} {color}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-stack-lg">
                <div className="relative">
                  <div
                    ref={diagramRef}
                    role={diagrama.usaMapa ? 'button' : undefined}
                    tabIndex={diagrama.usaMapa ? 0 : undefined}
                    onClick={onDiagramClick}
                    className={`aspect-[4/5] bg-surface-container flex items-center justify-center rounded-lg overflow-hidden relative border border-outline-variant ${
                      diagrama.usaMapa ? 'cursor-crosshair' : 'cursor-default'
                    }`}
                  >
                    {diagrama.url ? (
                      <img
                        key={diagrama.assetKey ?? diagrama.url}
                        className="max-h-[90%] opacity-100 pointer-events-none select-none"
                        src={diagrama.url}
                        alt={diagrama.alt}
                        draggable={false}
                      />
                    ) : (
                      <div className="text-center px-6 pointer-events-none">
                        <span className="material-symbols-outlined text-[48px] text-outline-variant">
                          checkroom
                        </span>
                        <p className="font-label-md text-outline-variant mt-3 uppercase tracking-widest text-xs">
                          Sin diagrama para {tipo?.nombre || 'esta prenda'}
                        </p>
                      </div>
                    )}
                    {diagrama.usaMapa &&
                      marcadores.map(
                        (m, idx) =>
                          m.xPct != null &&
                          m.yPct != null && (
                            <button
                              key={m.id}
                              type="button"
                              title={`${m.tipo_incidencia} — clic para eliminar`}
                              onClick={(ev) => {
                                ev.stopPropagation();
                                eliminarMarcador(m.id);
                              }}
                              className="damage-point absolute w-7 h-7 -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center text-white text-[10px] font-bold bg-error ring-4 ring-primary/20 z-10"
                              style={{ left: `${m.xPct}%`, top: `${m.yPct}%` }}
                            >
                              {idx + 1}
                            </button>
                          ),
                      )}
                    <div className="absolute bottom-4 left-4 right-4 pointer-events-none bg-white/80 backdrop-blur-sm p-3 rounded-lg border border-outline-variant text-[10px] uppercase tracking-widest text-center text-secondary z-20">
                      {diagrama.usaMapa
                        ? 'Pulsa cualquier punto del diagrama para marcar un daño'
                        : 'Esta categoría no tiene diagrama de daños; use “Agregar daño”'}
                    </div>
                  </div>
                </div>

                <div className="space-y-stack-md relative z-10">
                  <div>
                    <label className="font-label-md text-label-md text-primary block mb-3">
                      Tipo de Incidencia
                    </label>
                    <p className="text-xs text-on-surface-variant mb-2">
                      Seleccione el tipo; se asociará al próximo daño marcado.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {INCIDENCIAS.map((inc) => (
                        <button
                          key={inc}
                          type="button"
                          onClick={() => setIncidencia(inc)}
                          className={`px-4 py-2 rounded-lg font-label-sm border transition-all ${
                            incidencia === inc
                              ? 'bg-error-container text-on-error-container border-error'
                              : 'bg-surface-container text-on-surface-variant border-outline-variant hover:border-primary'
                          }`}
                        >
                          {inc}
                        </button>
                      ))}
                    </div>
                    {!diagrama.usaMapa && (
                      <button
                        type="button"
                        onClick={agregarDanoSinMapa}
                        className="mt-3 text-sm font-label-md text-primary underline underline-offset-4"
                      >
                        Agregar daño ({incidencia}) sin mapa
                      </button>
                    )}
                  </div>

                  {marcadores.length > 0 && (
                    <div>
                      <label className="font-label-md text-label-md text-primary block mb-2">
                        Daños registrados ({marcadores.length})
                      </label>
                      <ul className="space-y-2 max-h-36 overflow-auto">
                        {marcadores.map((m, idx) => (
                          <li
                            key={m.id}
                            className="flex items-center justify-between gap-2 p-2 bg-surface rounded-lg border border-outline-variant/40 text-sm"
                          >
                            <span>
                              #{idx + 1} · {m.tipo_incidencia}
                              {m.xPct != null && m.yPct != null
                                ? ` · ${Math.round(m.xPct)}%, ${Math.round(m.yPct)}%`
                                : ' · sin mapa'}
                              {m.notas ? ` · ${m.notas}` : ''}
                            </span>
                            <button
                              type="button"
                              onClick={() => eliminarMarcador(m.id)}
                              className="text-error shrink-0"
                              title="Eliminar daño"
                            >
                              <span className="material-symbols-outlined text-[18px]">delete</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div>
                    <label className="font-label-md text-label-md text-primary block mb-3">
                      Fotografías de Evidencia
                    </label>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {ROLES_FOTO.map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setRolFoto(r)}
                          className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${
                            rolFoto === r
                              ? 'bg-primary text-on-primary border-transparent'
                              : 'bg-surface-container text-on-surface-variant border-outline-variant'
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {evidencias.map((ev, i) => (
                        <div
                          key={ev.staging_id}
                          className="aspect-square bg-surface-container border border-outline-variant rounded-lg relative overflow-hidden group"
                        >
                          {ev.previewUrl ? (
                            <img
                              src={ev.previewUrl}
                              alt={ev.rol || `Foto ${i + 1}`}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-outline text-xs">
                              Foto {i + 1}
                            </div>
                          )}
                          <span className="absolute bottom-1 left-1 bg-black/50 text-white text-[9px] px-1.5 py-0.5 rounded uppercase">
                            {ev.rol || 'foto'}
                          </span>
                          <button
                            type="button"
                            onClick={() => quitarFoto(ev.staging_id)}
                            className="absolute top-1 right-1 w-7 h-7 rounded-full bg-white/90 text-error flex items-center justify-center shadow"
                            title="Quitar foto"
                          >
                            <span className="material-symbols-outlined text-[16px]">close</span>
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        disabled={subiendo}
                        onClick={() => addPhotoRef.current?.click()}
                        className="aspect-square bg-surface-container border-2 border-dashed border-outline-variant rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-surface-variant transition-colors group disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined text-outline group-hover:text-primary">
                          add_a_photo
                        </span>
                        <span className="text-[10px] text-outline mt-1 font-bold">
                          {subiendo ? 'SUBIENDO…' : 'AÑADIR'}
                        </span>
                      </button>
                    </div>
                    <input
                      ref={addPhotoRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => onPhoto(e.target.files?.[0] || null)}
                    />
                    <p className="text-xs text-on-surface-variant mt-2">
                      Mínimo 1 foto. Puede agregar tantas como necesite.
                    </p>
                  </div>

                  <div>
                    <label className="font-label-md text-label-md text-primary block mb-1">
                      Anotaciones del Especialista
                    </label>
                    <textarea
                      className="w-full bg-white border border-outline-variant rounded-lg focus:ring-0 focus:border-primary p-3 font-body-md text-on-surface text-sm"
                      placeholder="Describa el estado detallado o requerimientos especiales de tratamiento..."
                      rows={4}
                      value={notas}
                      onChange={(e) => setNotas(e.target.value)}
                    />
                    <p className="text-xs text-on-surface-variant mt-1">
                      Las notas actuales se adjuntan al próximo daño marcado.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {draft.prendas.length > 0 && (
              <section className="bg-white p-stack-md rounded-xl card-elevation">
                <h3 className="font-label-md text-label-md uppercase tracking-widest mb-3">
                  Prendas en borrador ({draft.prendas.length})
                </h3>
                <ul className="space-y-2">
                  {draft.prendas.map((p) => (
                    <li
                      key={p.localId}
                      className="flex justify-between items-center p-3 bg-surface rounded-lg border border-outline-variant/30"
                    >
                      <span className="font-label-md">
                        {p.tipo_nombre} · {p.color}
                        {p.danos.marcadores?.length
                          ? ` · ${p.danos.marcadores.length} daño(s)`
                          : ''}
                      </span>
                      <span className="text-label-sm text-outline">
                        {p.evidencias.length} foto(s)
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {error && <p className="text-error text-sm">{error}</p>}

            <div className="flex flex-col md:flex-row justify-between items-center gap-4 py-stack-md">
              <button
                type="button"
                onClick={agregarPrenda}
                className="w-full md:w-auto flex items-center justify-center gap-2 px-8 py-3 border border-primary text-primary rounded-lg font-label-md hover:bg-primary hover:text-on-primary transition-all group"
              >
                <span className="material-symbols-outlined group-hover:rotate-90 transition-transform">
                  add
                </span>
                Agregar Otra Prenda
              </button>
              <div className="flex gap-4 w-full md:w-auto">
                <button
                  type="button"
                  onClick={() => navigate('/recepcion/identificacion')}
                  className="flex-1 md:flex-none px-8 py-3 text-secondary font-label-md hover:underline decoration-1 underline-offset-4"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={continuar}
                  className="flex-1 md:flex-none px-12 py-3 bg-primary text-on-primary rounded-lg font-label-md hover:opacity-90 shadow-lg shadow-primary/10 active:scale-[0.98] transition-all"
                >
                  Finalizar Registro
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <footer className="bg-surface-container-low py-stack-md border-t border-outline-variant mt-auto">
        <div className="max-w-container-max mx-auto px-margin-desktop flex justify-between items-center text-on-surface-variant">
          <span className="text-xs uppercase tracking-widest font-semibold opacity-60">
            © 2024 Premium Laundry Concierge
          </span>
          <div className="flex gap-6">
            <span className="text-xs">Términos de Servicio</span>
            <span className="text-xs">Protocolo de Cuidado</span>
          </div>
        </div>
      </footer>
    </>
  );
}
