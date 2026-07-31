# UI Parity Checklist: Flujo de recepción

**Purpose**: Validar paridad visual con HTML Stitch (sin panel_de_control)  
**Created**: 2026-07-30  
**Refs**: `Requerimientos/pantallas/*_consistente_premium_laundry/code.html` + `lujo_y_pureza/DESIGN.md`

## Shell (AppShell)

- [x] Sidebar fija w-64, surface-container, logo + PREMIUM LAUNDRY + tagline
- [x] Nav: Panel (disabled), Nuevo Pedido activo, Pedidos/Clientes/Config (disabled)
- [x] CTA Solicitar Recogida + Cerrar Sesión (stub)
- [x] Topbar sticky: search pill, notifications, settings, Nuevo Pedido, avatar
- [x] Main con ml-64 / margin-desktop / container-max

## Identificación

- [x] Header "Identificación" + "Acceso de Cliente" + reloj/fecha
- [x] Grid 7/5: keypad card + results card
- [x] Numpad 3x4 (backspace/limpiar), borde inferior teléfono
- [x] Estados vacío / encontrado / no registrado
- [x] Promo card "Cuidado Impecable"
- [x] Footer terminal

## Registro de prendas

- [x] Título + subtítulo artesanal
- [x] Columna izq: categorías radio-cards + detalles técnicos + servicios
- [x] Columna der: evidencias/daños, diagrama, incidencias, fotos FRONTAL/DETALLE/ETIQUETA
- [x] Footer acciones: Agregar Otra Prenda / Cancelar / Finalizar Registro

## Resumen

- [x] Título "Resumen y Personalización"
- [x] Entrega a domicilio (fecha + ventanas chip)
- [x] Fragancias de Autor + Empaque de Regalo + Seguro cortesía
- [x] Aside sticky "Resumen detallado" + total + Confirmar Pedido
- [x] Card asistencia conserje

## Confirmación

- [x] Pre-confirm: firma en card + CTA registrar
- [x] Post-confirm: check hero "Pedido Registrado Correctamente"
- [x] Grid de etiquetas con barcode visual + reimprimir
- [x] CTAs Imprimir Todo / Nueva recepción
- [x] Sin navegación a panel_de_control

## Notes

- Stepper discreto añadido (no en HTML Stitch) para navegación del flujo.
- Validar en http://localhost:5173 paso a paso.
