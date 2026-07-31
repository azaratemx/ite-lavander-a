import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useRecepcion } from './RecepcionContext';
import { FirmaCanvas } from '@/components/forms/FirmaCanvas';
import { confirmarPedido } from '@/services/pedidosService';
import { reimprimir } from '@/services/etiquetasService';
import { clearBorrador } from '@/drafts/borradorRecepcionStore';
import type { Etiqueta, PedidoConfirmado } from '@/domain/types';
import { ApiError } from '@/services/apiClient';
import { BarcodeDisplay } from '@/components/forms/BarcodeDisplay';
import { printEtiquetas, type PrintEtiquetaItem } from '@/utils/printEtiquetas';

function etiquetaPrintItem(
  etiqueta: Etiqueta,
  confirmado: PedidoConfirmado,
): PrintEtiquetaItem {
  const subtitle =
    etiqueta.nivel === 'pedido'
      ? `Cliente ${confirmado.cliente.nombre}`
      : etiqueta.nivel === 'bolsa'
        ? `Bolsa · ${confirmado.prendas.length} prenda(s)`
        : 'Prenda etiquetada';
  return { nivel: etiqueta.nivel, codigo: etiqueta.codigo, subtitle };
}

function LabelCard({
  etiqueta,
  pedidoId,
  confirmado,
  subtitle,
}: {
  etiqueta: Etiqueta;
  pedidoId: string;
  confirmado: PedidoConfirmado;
  subtitle?: string;
}) {
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onReprint() {
    setMsg(null);
    setErr(null);
    setBusy(true);
    try {
      try {
        await reimprimir(pedidoId, etiqueta.id);
      } catch (e) {
        // El job de impresión del mostrador es obligatorio; el API actualiza status.
        if (!(e instanceof ApiError)) {
          /* continue to print */
        }
      }
      const result = printEtiquetas([etiquetaPrintItem(etiqueta, confirmado)]);
      if (!result.ok) {
        setErr(result.mensaje);
        return;
      }
      setMsg('Etiqueta enviada a impresión. Confirme en el diálogo del navegador.');
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Error al reimprimir');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-white border border-outline-variant p-stack-md rounded-xl card-elevation fade-in hover:-translate-y-1 transition-standard">
      <div className="flex justify-between items-start mb-base">
        <div>
          <p className="font-label-sm text-secondary uppercase tracking-widest">
            ID {etiqueta.nivel.toUpperCase()}
          </p>
          <p className="font-headline-md text-primary">{etiqueta.codigo}</p>
        </div>
        <span className="px-3 py-1 bg-secondary-container text-on-surface text-xs font-bold rounded-full uppercase">
          {etiqueta.nivel}
        </span>
      </div>
      {subtitle && (
        <div className="space-y-1 mb-stack-md">
          <p className="font-body-md text-on-surface-variant font-semibold">{subtitle}</p>
        </div>
      )}
      <div className="bg-surface-container-lowest border border-outline-variant py-4 flex flex-col items-center justify-center rounded-lg px-2">
        <BarcodeDisplay value={etiqueta.codigo} height={52} />
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={onReprint}
        className="mt-4 w-full text-sm border border-outline-variant py-2 rounded-lg hover:border-primary transition-standard font-label-md disabled:opacity-50"
      >
        {busy ? 'Imprimiendo…' : 'Reimprimir'}
      </button>
      {msg && <p className="text-sage text-xs mt-2">{msg}</p>}
      {err && <p className="text-error text-xs mt-2">{err}</p>}
    </div>
  );
}

export function ConfirmacionPedidoPage() {
  const { draft, discard } = useRecepcion();
  const navigate = useNavigate();
  const [firma, setFirma] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirmado, setConfirmado] = useState<PedidoConfirmado | null>(null);
  const [printMsg, setPrintMsg] = useState<string | null>(null);
  const [printErr, setPrintErr] = useState<string | null>(null);
  const [printingAll, setPrintingAll] = useState(false);

  async function onConfirm() {
    setError(null);
    if (!draft.cliente) {
      setError('Falta asociar un cliente.');
      return;
    }
    if (!draft.prendas.length) {
      setError('Debe registrar al menos una prenda con servicio.');
      return;
    }
    for (const p of draft.prendas) {
      if (!p.evidencias.length) {
        setError('Cada prenda requiere al menos una evidencia fotográfica.');
        return;
      }
      if (!p.servicios.length) {
        setError('Cada prenda requiere al menos un servicio.');
        return;
      }
    }
    if (!draft.pedido.fecha_prometida) {
      setError('Indique la fecha prometida.');
      return;
    }
    if (!firma || firma.length < 80) {
      setError('La firma digital del cliente es obligatoria.');
      return;
    }

    setLoading(true);
    try {
      const body = {
        cliente_id: draft.cliente.id,
        fecha_prometida: draft.pedido.fecha_prometida,
        prioridad: draft.pedido.prioridad,
        observaciones: draft.pedido.observaciones,
        ventana_entrega: draft.pedido.ventana_entrega,
        fragancia: draft.pedido.fragancia,
        empaque_regalo: draft.pedido.empaque_regalo,
        aceptacion: { firma_imagen_base64: firma },
        prendas: draft.prendas.map((p) => ({
          tipo_prenda_id: p.tipo_prenda_id,
          color: p.color,
          marca: p.marca,
          talla: p.talla,
          material: p.material,
          danos: p.danos,
          manchas: p.manchas,
          servicios: p.servicios.map((s) => ({
            servicio_id: s.servicio_id,
            cantidad: s.cantidad,
            precio_unitario: s.precio_unitario,
          })),
          evidencias_staging_ids: p.evidencias.map((e) => e.staging_id),
        })),
      };
      const pedido = await confirmarPedido(body);
      clearBorrador();
      setConfirmado(pedido);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo confirmar el pedido.');
    } finally {
      setLoading(false);
    }
  }

  async function imprimirTodo() {
    if (!confirmado) return;
    setPrintMsg(null);
    setPrintErr(null);
    setPrintingAll(true);
    try {
      for (const e of confirmado.etiquetas) {
        try {
          await reimprimir(confirmado.id, e.id);
        } catch {
          /* status best-effort; print job is required */
        }
      }
      const result = printEtiquetas(
        confirmado.etiquetas.map((e) => etiquetaPrintItem(e, confirmado)),
      );
      if (!result.ok) {
        setPrintErr(result.mensaje);
        return;
      }
      setPrintMsg('Etiquetas enviadas a impresión. Confirme en el diálogo del navegador.');
    } finally {
      setPrintingAll(false);
    }
  }

  if (confirmado) {
    return (
      <main className="flex-grow px-margin-desktop py-stack-lg max-w-container-max mx-auto w-full">
        <section className="text-center mb-stack-lg fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary mb-stack-md">
            <span
              className="material-symbols-outlined text-on-primary text-4xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              check_circle
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-primary mb-2">
            Pedido Registrado Correctamente
          </h1>
          <p className="font-body-lg text-secondary max-w-xl mx-auto">
            La solicitud {confirmado.codigo_trazabilidad} ha sido procesada (estado Recibido). Por
            favor, imprima las etiquetas y adjúntelas a las fundas de transporte.
          </p>
        </section>

        <section className="w-full grid grid-cols-1 lg:grid-cols-3 gap-stack-md mb-stack-lg">
          {confirmado.etiquetas.map((e) => (
            <LabelCard
              key={e.id}
              etiqueta={e}
              pedidoId={confirmado.id}
              confirmado={confirmado}
              subtitle={
                e.nivel === 'pedido'
                  ? `Cliente ${confirmado.cliente.nombre}`
                  : e.nivel === 'bolsa'
                    ? `Bolsa · ${confirmado.prendas.length} prenda(s)`
                    : 'Prenda etiquetada'
              }
            />
          ))}
        </section>

        {(printMsg || printErr) && (
          <p
            className={`text-center text-sm mb-4 ${printErr ? 'text-error' : 'text-sage'}`}
          >
            {printErr || printMsg}
          </p>
        )}

        <div className="flex flex-col md:flex-row gap-stack-md w-full max-w-xl mx-auto fade-in">
          <button
            type="button"
            disabled={printingAll}
            onClick={imprimirTodo}
            className="flex-1 bg-primary text-on-primary py-4 rounded-lg font-label-md hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-60"
          >
            <span className="material-symbols-outlined">print</span>
            {printingAll ? 'Imprimiendo…' : 'Imprimir Todo'}
          </button>
          <button
            type="button"
            onClick={() => {
              discard();
              navigate('/recepcion/identificacion');
            }}
            className="flex-1 border border-primary text-primary py-4 rounded-lg font-label-md hover:bg-surface-container-high active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined">add_circle</span>
            Nueva recepción
          </button>
        </div>
        <footer className="mt-stack-lg py-stack-md text-center text-secondary font-label-sm">
          © 2024 PREMIUM LAUNDRY - Cuidado excepcional para prendas excepcionales.
        </footer>
      </main>
    );
  }

  return (
    <main className="flex-grow px-margin-desktop py-stack-lg max-w-container-max mx-auto w-full">
      <div className="mb-stack-lg max-w-2xl mx-auto text-center">
        <h1 className="font-headline-lg text-headline-lg text-primary mb-2">
          Confirmación e impresión
        </h1>
        <p className="font-body-lg text-secondary">
          El cliente debe firmar en pantalla. Al confirmar se generan etiquetas de pedido, prenda y
          bolsa.
        </p>
      </div>

      <div className="max-w-2xl mx-auto bg-white border border-outline-variant rounded-xl p-8 card-elevation mb-stack-md">
        <p className="mb-2">
          <span className="font-label-sm text-secondary uppercase tracking-widest">Cliente</span>
          <br />
          <strong className="font-headline-md text-headline-md">
            {draft.cliente?.nombre}
          </strong>{' '}
          · {draft.cliente?.telefono}
        </p>
        <p className="mb-6 text-sm text-on-surface-variant">
          {draft.prendas.length} prenda(s) · Prioridad {draft.pedido.prioridad} · Entrega{' '}
          {draft.pedido.fecha_prometida}
        </p>
        <label className="font-label-md text-label-md text-primary uppercase tracking-wider block mb-3">
          Firma del cliente
        </label>
        <FirmaCanvas onChange={setFirma} />
      </div>

      {error && (
        <p className="text-center text-error text-sm mb-4 max-w-2xl mx-auto">{error}</p>
      )}

      <div className="flex flex-col md:flex-row gap-stack-md w-full max-w-xl mx-auto">
        <button
          type="button"
          disabled={loading}
          onClick={onConfirm}
          className="flex-1 bg-primary text-on-primary py-4 rounded-lg font-label-md hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-60"
        >
          <span className="material-symbols-outlined">check_circle</span>
          {loading ? 'Registrando…' : 'Registrar pedido e imprimir'}
        </button>
        <Link
          to="/recepcion/resumen"
          className="flex-1 border border-primary text-primary py-4 rounded-lg font-label-md hover:bg-surface-container-high active:scale-[0.98] transition-all flex items-center justify-center gap-2"
        >
          Volver
        </Link>
      </div>
    </main>
  );
}
