import { Link, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';

const LOGO =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAXhyjcWoSxvxMrkIynfcUk-XRSnlFKQ1jKKwi6XM_6RVQ3t96lwvI3QN7IScSsGuTNR03edTe_M8zSEhSrb8qtQY-FHuYfFI1IMu-OLBiIaaQ_6dh4LnF3qWD9YCIWzQ_2_LyQzw8s7B6OwyE2p5t0Uns24FCzg7Kkh5Lb4duYFMmnXRqltiBvo_klDUxV2_YPOgF1TWF_zm6sha60V_-ushlatQZYWPf_ha-4O9s5uDEa1X3SHjVZ';
const AVATAR =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCv3DhA7ALa0TeHJ77sNTHWezBYNuWS05urg-TzmffvZZgYIPE9NiRe7s292q3MefhPvcM92oXL9BEkIvlLqvGZ-lTGV7Q1FJNTI9XERpKXN_VDuNyB4GX7rQvTXzfAQZhbnvGbQ6LpyRJ7F5ocJmpTP-Xskk2HIUSmDULkAMTKANIULbPvVbG0F6Pe4qCf0a1o2uKnBlGoMa3mcf1BELE9DrOQw0p70X8fbApqJS8kp1PCHLnce6Iz';

const navInactive =
  'flex items-center gap-4 px-4 py-3 text-on-surface-variant hover:bg-surface-container-high rounded-lg transition-standard';
const navActive =
  'flex items-center gap-4 px-4 py-3 bg-primary-container text-on-primary-container rounded-lg font-semibold transition-standard';

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const onRecepcion = pathname.startsWith('/recepcion');

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="fixed left-0 top-0 h-screen w-64 bg-surface-container border-r border-outline-variant flex flex-col py-stack-lg px-base z-50">
        <div className="px-base mb-stack-lg flex flex-col items-start">
          <img alt="Premium Laundry Logo" className="w-16 h-16 object-contain mb-stack-sm" src={LOGO} />
          <h1 className="font-headline-md text-headline-md text-primary font-bold leading-tight">
            PREMIUM LAUNDRY
          </h1>
          <p className="font-label-sm text-label-sm text-secondary uppercase tracking-widest mt-1">
            Servicio de Conserjería
          </p>
        </div>
        <nav className="flex-grow space-y-2">
          <span className={`${navInactive} opacity-50 cursor-not-allowed`} title="Feature 2 — control-panel">
            <span className="material-symbols-outlined">dashboard</span>
            <span className="font-label-md text-label-md">Panel</span>
          </span>
          <Link to="/recepcion/identificacion" className={onRecepcion ? navActive : navInactive}>
            <span className="material-symbols-outlined">add_circle</span>
            <span className="font-label-md text-label-md">Nuevo Pedido</span>
          </Link>
          <span className={`${navInactive} opacity-50 cursor-not-allowed`}>
            <span className="material-symbols-outlined">local_laundry_service</span>
            <span className="font-label-md text-label-md">Pedidos</span>
          </span>
          <span className={`${navInactive} opacity-50 cursor-not-allowed`}>
            <span className="material-symbols-outlined">group</span>
            <span className="font-label-md text-label-md">Clientes</span>
          </span>
          <span className={`${navInactive} opacity-50 cursor-not-allowed`}>
            <span className="material-symbols-outlined">settings</span>
            <span className="font-label-md text-label-md">Configuración</span>
          </span>
        </nav>
        <div className="mt-auto border-t border-outline-variant pt-stack-md">
          <button
            type="button"
            className="w-full bg-primary text-on-primary py-3 px-6 rounded-lg font-label-md text-label-md hover:opacity-90 active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-2 mb-stack-md"
          >
            Solicitar Recogida
          </button>
          <span className={`${navInactive} opacity-50 cursor-not-allowed`}>
            <span className="material-symbols-outlined">logout</span>
            <span className="font-label-md text-label-md">Cerrar Sesión</span>
          </span>
        </div>
      </aside>

      <div className="ml-64 min-h-screen flex flex-col w-full">
        <header className="sticky top-0 z-40 bg-surface shadow-sm flex justify-between items-center w-full px-margin-desktop py-base max-w-container-max mx-auto">
          <div className="flex items-center bg-surface-container px-4 py-2 rounded-full w-96 border border-outline-variant">
            <span className="material-symbols-outlined text-secondary mr-2">search</span>
            <input
              className="bg-transparent border-none outline-none focus:ring-0 w-full text-body-md font-body-md placeholder:text-secondary"
              placeholder="Buscar pedidos o clientes..."
              type="text"
              readOnly
            />
          </div>
          <div className="flex items-center gap-6">
            <button type="button" className="relative p-2 text-primary hover:text-secondary transition-colors">
              <span className="material-symbols-outlined">notifications</span>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error rounded-full" />
            </button>
            <button type="button" className="p-2 text-primary hover:text-secondary transition-colors">
              <span className="material-symbols-outlined">settings</span>
            </button>
            <Link
              to="/recepcion/identificacion"
              className="bg-primary text-on-primary font-label-md text-label-md px-6 py-2.5 rounded-lg hover:opacity-90 transition-standard"
            >
              Nuevo Pedido
            </Link>
            <div className="w-10 h-10 rounded-full border border-outline-variant overflow-hidden">
              <img alt="User Profile Avatar" className="w-full h-full object-cover" src={AVATAR} />
            </div>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
