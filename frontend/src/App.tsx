import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RecepcionLayout, RecepcionIndexRedirect } from '@/pages/recepcion/RecepcionLayout';
import { IdentificacionClientePage } from '@/pages/recepcion/IdentificacionClientePage';
import { RegistroPrendasPage } from '@/pages/recepcion/RegistroPrendasPage';
import { ResumenPedidoPage } from '@/pages/recepcion/ResumenPedidoPage';
import { ConfirmacionPedidoPage } from '@/pages/recepcion/ConfirmacionPedidoPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/recepcion/identificacion" replace />} />
        <Route path="/recepcion" element={<RecepcionLayout />}>
          <Route index element={<RecepcionIndexRedirect />} />
          <Route path="identificacion" element={<IdentificacionClientePage />} />
          <Route path="registro" element={<RegistroPrendasPage />} />
          <Route path="resumen" element={<ResumenPedidoPage />} />
          <Route path="confirmacion" element={<ConfirmacionPedidoPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/recepcion/identificacion" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
