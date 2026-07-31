type Props = {
  open: boolean;
  onResume: () => void;
  onDiscard: () => void;
};

export function ResumeOrDiscardDialog({ open, onResume, onDiscard }: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] bg-primary/40 flex items-center justify-center p-6">
      <div className="bg-white rounded-xl card-elevation max-w-md w-full p-8 fade-in">
        <h2 className="font-headline-md text-headline-md text-primary mb-3">
          Borrador de recepción
        </h2>
        <p className="text-on-surface-variant font-body-md mb-8 leading-relaxed">
          Hay una recepción en curso en este dispositivo. ¿Desea retomarla o descartarla?
        </p>
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={onResume}
            className="w-full bg-primary text-on-primary py-3 rounded-lg font-label-md text-label-md uppercase tracking-[0.15em] hover:opacity-90"
          >
            Retomar borrador
          </button>
          <button
            type="button"
            onClick={onDiscard}
            className="w-full border border-outline-variant py-3 rounded-lg font-label-md text-label-md text-secondary uppercase tracking-[0.15em] hover:bg-surface-container"
          >
            Descartar y empezar de nuevo
          </button>
        </div>
      </div>
    </div>
  );
}
