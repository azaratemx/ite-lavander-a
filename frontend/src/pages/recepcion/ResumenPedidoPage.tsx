import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecepcion } from './RecepcionContext';
import { getOpcionesEntrega } from '@/services/catalogoService';

const VENTANAS_UI = [
  '09:00 - 11:00',
  '14:00 - 16:00',
  '16:00 - 18:00',
  '18:00 - 20:00',
];

export function ResumenPedidoPage() {
  const { draft, setPedidoFields } = useRecepcion();
  const navigate = useNavigate();
  const [fragancias, setFragancias] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [fraganciaOn, setFraganciaOn] = useState(true);

  useEffect(() => {
    if (!draft.cliente || !draft.prendas.length) {
      navigate('/recepcion/identificacion');
      return;
    }
    getOpcionesEntrega().then((o) => {
      setFragancias(o.fragancias.length ? o.fragancias : ['Lino fresco', 'Lavanda Real', 'Cedro Japonés']);
      if (!draft.pedido.ventana_entrega) {
        setPedidoFields({ ventana_entrega: VENTANAS_UI[0] });
      }
    });
  }, [draft.cliente, draft.prendas.length, navigate]); // eslint-disable-line react-hooks/exhaustive-deps

  const subtotal = useMemo(
    () =>
      draft.prendas.reduce(
        (acc, p) => acc + p.servicios.reduce((a, s) => a + s.cantidad * s.precio_unitario, 0),
        0,
      ),
    [draft.prendas],
  );
  const delivery = 15;
  const tax = +(subtotal * 0.16).toFixed(2);
  const total = +(subtotal + delivery + tax).toFixed(2);

  function continuar() {
    if (!draft.pedido.fecha_prometida) {
      setError('Indique la fecha prometida.');
      return;
    }
    navigate('/recepcion/confirmacion');
  }

  return (
    <div className="px-margin-desktop py-stack-lg max-w-container-max mx-auto w-full">
      <div className="mb-stack-lg">
        <h1 className="font-headline-lg text-headline-lg mb-2">Resumen y Personalización</h1>
        <p className="text-on-surface-variant font-body-md">
          Personalice su experiencia de cuidado y confirme los detalles finales de su pedido.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
        <div className="lg:col-span-8 space-y-stack-lg">
          <section className="bg-white border border-outline-variant rounded-xl p-8 card-elevation">
            <div className="flex items-center gap-3 mb-6">
              <span className="material-symbols-outlined text-primary text-3xl">local_shipping</span>
              <h2 className="font-headline-md text-headline-md">Entrega a Domicilio</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-stack-md">
              <div className="space-y-4">
                <label className="block font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                  Fecha prometida
                </label>
                <input
                  className="w-full p-4 bg-surface border-none border-b-2 border-outline-variant focus:border-primary focus:ring-0 outline-none transition-all font-body-md rounded-t-lg"
                  type="date"
                  value={draft.pedido.fecha_prometida}
                  onChange={(e) => setPedidoFields({ fecha_prometida: e.target.value })}
                />
                <label className="block font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                  Prioridad
                </label>
                <select
                  className="w-full p-3 border border-outline-variant rounded-lg"
                  value={draft.pedido.prioridad}
                  onChange={(e) =>
                    setPedidoFields({
                      prioridad: e.target.value as 'Normal' | 'Urgente' | 'Express',
                    })
                  }
                >
                  <option>Normal</option>
                  <option>Urgente</option>
                  <option>Express</option>
                </select>
              </div>
              <div className="space-y-4">
                <label className="block font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                  Ventana de Horario
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {VENTANAS_UI.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setPedidoFields({ ventana_entrega: v })}
                      className={`p-3 border rounded-lg font-label-md text-center text-sm transition-all ${
                        draft.pedido.ventana_entrega === v
                          ? 'border-primary bg-primary-container text-on-primary-container'
                          : 'border-outline-variant hover:border-primary'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="font-headline-md text-headline-md px-2">Servicios Exclusivos</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 group relative overflow-hidden bg-white border border-outline-variant rounded-xl p-8 card-elevation transition-all hover:border-primary">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-secondary-container rounded-full">
                    <span className="material-symbols-outlined text-primary text-2xl">sanitizer</span>
                  </div>
                  <input
                    checked={fraganciaOn}
                    onChange={(e) => {
                      setFraganciaOn(e.target.checked);
                      if (!e.target.checked) setPedidoFields({ fragancia: 'Sin fragancia' });
                    }}
                    className="w-6 h-6 text-primary border-outline-variant rounded"
                    type="checkbox"
                  />
                </div>
                <h3 className="font-headline-md text-xl mb-2">Fragancias de Autor</h3>
                <p className="text-on-surface-variant text-sm mb-6">
                  Elija un aroma exclusivo para sus prendas.
                </p>
                <div className="flex flex-wrap gap-2">
                  {fragancias.map((f) => (
                    <button
                      key={f}
                      type="button"
                      disabled={!fraganciaOn}
                      onClick={() => setPedidoFields({ fragancia: f })}
                      className={`px-4 py-1 rounded-full text-xs font-label-md transition-colors ${
                        draft.pedido.fragancia === f && fraganciaOn
                          ? 'bg-primary text-white'
                          : 'bg-surface-container-high text-on-surface-variant hover:bg-secondary-container'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className="group relative overflow-hidden bg-white border border-outline-variant rounded-xl p-8 card-elevation transition-all hover:border-primary flex flex-col justify-between cursor-pointer"
                onClick={() => setPedidoFields({ empaque_regalo: !draft.pedido.empaque_regalo })}
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-secondary-container rounded-full">
                      <span className="material-symbols-outlined text-primary text-2xl">
                        featured_seasonal_and_gifts
                      </span>
                    </div>
                    <input
                      checked={draft.pedido.empaque_regalo}
                      readOnly
                      className="w-6 h-6 text-primary border-outline-variant rounded"
                      type="checkbox"
                    />
                  </div>
                  <h3 className="font-headline-md text-xl mb-2">Empaque de Regalo</h3>
                  <p className="text-on-surface-variant text-sm">
                    Presentación en caja artesanal de seda y papel de arroz.
                  </p>
                </div>
                <div className="mt-6 text-primary font-bold text-lg">Opcional</div>
              </div>

              <div className="md:col-span-3 flex items-center justify-between bg-surface-container border border-outline-variant border-dashed rounded-xl p-6 transition-all hover:bg-white">
                <div className="flex items-center gap-4">
                  <span className="material-symbols-outlined text-primary">verified</span>
                  <div>
                    <p className="font-label-md text-primary">Seguro Premium Incluido</p>
                    <p className="text-xs text-on-surface-variant">
                      Protección total para prendas de alta costura.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-primary uppercase">Cortesía</span>
              </div>
            </div>

            <div>
              <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider block mb-2">
                Observaciones
              </label>
              <textarea
                className="w-full border border-outline-variant rounded-xl p-4 min-h-[100px] card-elevation bg-white"
                value={draft.pedido.observaciones}
                onChange={(e) => setPedidoFields({ observaciones: e.target.value })}
                placeholder="Notas para el taller…"
              />
            </div>
          </section>
        </div>

        <aside className="lg:col-span-4 sticky top-24">
          <div className="bg-white border border-outline-variant rounded-xl p-8 card-elevation">
            <h2 className="font-headline-md text-headline-md mb-8">Resumen detallado</h2>
            <p className="text-xs text-on-surface-variant mb-4">
              {draft.cliente?.nombre} · {draft.cliente?.telefono}
            </p>
            <div className="space-y-6 mb-8 border-b border-outline-variant pb-8">
              {draft.prendas.map((p) => (
                <div key={p.localId} className="flex justify-between items-center">
                  <div>
                    <p className="font-label-md">
                      {p.tipo_nombre} · {p.color}
                    </p>
                    <p className="text-xs text-on-surface-variant">
                      {p.servicios.map((s) => s.nombre).join(', ')}
                    </p>
                  </div>
                  <span className="font-body-md">
                    $
                    {p.servicios
                      .reduce((a, s) => a + s.cantidad * s.precio_unitario, 0)
                      .toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-on-surface-variant text-sm">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-on-surface-variant text-sm">
                <span>Recogida y Entrega</span>
                <span>${delivery.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-on-surface-variant text-sm">
                <span>Impuestos (estim.)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
            </div>
            <div className="flex justify-between items-end mb-10">
              <span className="font-headline-md text-lg">Total Pedido</span>
              <span className="block text-3xl font-headline-md font-bold text-primary">
                ${total.toFixed(2)}
              </span>
            </div>
            {error && <p className="text-error text-sm mb-3">{error}</p>}
            <button
              type="button"
              onClick={continuar}
              className="w-full bg-primary text-white py-5 rounded-lg font-label-md text-label-md hover:opacity-90 active:scale-95 transition-all duration-200 shadow-xl shadow-primary/10 flex items-center justify-center gap-2"
            >
              Confirmar Pedido
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
            <p className="mt-6 text-center text-xs text-on-surface-variant">
              Al confirmar, acepta nuestros{' '}
              <span className="underline">Términos de Servicio Especializados</span>.
            </p>
          </div>
          <div className="mt-gutter p-6 bg-secondary-container/30 rounded-xl border border-outline-variant flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-primary">support_agent</span>
            </div>
            <div>
              <p className="font-label-md text-sm">¿Necesita asistencia?</p>
              <p className="text-xs text-on-surface-variant">Su conserje personal está disponible.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
