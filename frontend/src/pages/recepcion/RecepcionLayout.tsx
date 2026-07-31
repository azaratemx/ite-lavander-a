import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { AppShell } from '@/components/shell/AppShell';
import { RecepcionStepper } from '@/components/stepper/RecepcionStepper';
import { ResumeOrDiscardDialog } from '@/components/forms/ResumeOrDiscardDialog';
import { RecepcionProvider, useRecepcion } from './RecepcionContext';
import type { PasoRecepcion } from '@/domain/types';

function pasoFromPath(pathname: string): PasoRecepcion {
  if (pathname.includes('/registro')) return 'registro';
  if (pathname.includes('/resumen')) return 'resumen';
  if (pathname.includes('/confirmacion')) return 'confirmacion';
  return 'identificacion';
}

function Inner() {
  const { setPaso, pendingResume, acceptResume, rejectResume } = useRecepcion();
  const location = useLocation();
  const navigate = useNavigate();
  const current = pasoFromPath(location.pathname);

  useEffect(() => {
    setPaso(current);
  }, [current]); // eslint-disable-line react-hooks/exhaustive-deps

  function onResume() {
    const paso = pendingResume?.paso || 'identificacion';
    acceptResume();
    const map: Record<PasoRecepcion, string> = {
      identificacion: '/recepcion/identificacion',
      registro: '/recepcion/registro',
      resumen: '/recepcion/resumen',
      confirmacion: '/recepcion/confirmacion',
    };
    navigate(map[paso]);
  }

  return (
    <AppShell>
      <ResumeOrDiscardDialog
        open={Boolean(pendingResume)}
        onResume={onResume}
        onDiscard={rejectResume}
      />
      <div className="px-margin-desktop pt-stack-md max-w-container-max mx-auto w-full">
        <RecepcionStepper current={current} />
      </div>
      <Outlet />
    </AppShell>
  );
}

export function RecepcionLayout() {
  return (
    <RecepcionProvider>
      <Inner />
    </RecepcionProvider>
  );
}

export function RecepcionIndexRedirect() {
  return <Navigate to="/recepcion/identificacion" replace />;
}
