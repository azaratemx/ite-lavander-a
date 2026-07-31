import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { BorradorRecepcion, Cliente, PedidoDraftFields, PrendaDraft, PasoRecepcion } from '@/domain/types';
import {
  clearBorrador,
  emptyBorrador,
  hasMeaningfulDraft,
  loadBorrador,
  saveBorrador,
} from '@/drafts/borradorRecepcionStore';

type Ctx = {
  draft: BorradorRecepcion;
  setPaso: (p: PasoRecepcion) => void;
  setCliente: (c: Cliente | null) => void;
  setPrendas: (p: PrendaDraft[]) => void;
  setPedidoFields: (f: Partial<PedidoDraftFields>) => void;
  discard: () => void;
  pendingResume: BorradorRecepcion | null;
  acceptResume: () => void;
  rejectResume: () => void;
};

const RecepcionCtx = createContext<Ctx | null>(null);

export function RecepcionProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<BorradorRecepcion>(() => emptyBorrador());
  const [pendingResume, setPendingResume] = useState<BorradorRecepcion | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const existing = loadBorrador();
    if (hasMeaningfulDraft(existing)) {
      setPendingResume(existing);
    } else if (existing) {
      setDraft(existing);
    }
    setReady(true);
  }, []);

  const persist = useCallback((next: BorradorRecepcion) => {
    setDraft(next);
    saveBorrador(next);
  }, []);

  const setPaso = useCallback(
    (paso: PasoRecepcion) => persist({ ...draft, paso }),
    [draft, persist],
  );

  const setCliente = useCallback(
    (cliente: Cliente | null) => persist({ ...draft, cliente }),
    [draft, persist],
  );

  const setPrendas = useCallback(
    (prendas: PrendaDraft[]) => persist({ ...draft, prendas }),
    [draft, persist],
  );

  const setPedidoFields = useCallback(
    (f: Partial<PedidoDraftFields>) =>
      persist({ ...draft, pedido: { ...draft.pedido, ...f } }),
    [draft, persist],
  );

  const discard = useCallback(() => {
    clearBorrador();
    setDraft(emptyBorrador());
    setPendingResume(null);
  }, []);

  const acceptResume = useCallback(() => {
    if (pendingResume) {
      setDraft(pendingResume);
      saveBorrador(pendingResume);
    }
    setPendingResume(null);
  }, [pendingResume]);

  const rejectResume = useCallback(() => {
    clearBorrador();
    setDraft(emptyBorrador());
    setPendingResume(null);
  }, []);

  const value = useMemo(
    () => ({
      draft,
      setPaso,
      setCliente,
      setPrendas,
      setPedidoFields,
      discard,
      pendingResume,
      acceptResume,
      rejectResume,
    }),
    [
      draft,
      setPaso,
      setCliente,
      setPrendas,
      setPedidoFields,
      discard,
      pendingResume,
      acceptResume,
      rejectResume,
    ],
  );

  if (!ready) return null;

  return <RecepcionCtx.Provider value={value}>{children}</RecepcionCtx.Provider>;
}

export function useRecepcion() {
  const ctx = useContext(RecepcionCtx);
  if (!ctx) throw new Error('useRecepcion fuera de provider');
  return ctx;
}
