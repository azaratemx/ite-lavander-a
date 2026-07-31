# Implementation Plan: Flujo de recepción (reception-flow)

**Branch**: `001-reception-flow` | **Date**: 2026-07-30 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-reception-flow/spec.md`

**Plan guidance**: Seguir Screen refs del Scope Classification y
`Requerimientos/pantallas/lujo_y_pureza/DESIGN.md`; **excluir**
`panel_de_control_premium_laundry` (feature 2).

## Summary

Implementar el MVP de recepción en mostrador: stepper
**Identificación → Registro de Prendas → Resumen y Personalización → Confirmación e Impresión**,
con paridad visual respecto a las cuatro pantallas HTML referenciadas y tokens
Lujo y Pureza. Backend Node.js (módulos Clientes + POS) confirma pedidos en
estado `Recibido`, genera etiquetas pedido/prenda/bolsa, almacena evidencias y
firma digital. El borrador de recepción vive en almacenamiento local del
navegador. Entrada por ruta directa `/recepcion` (sin panel de control).

## Technical Context

**Language/Version**: TypeScript 5.x; Node.js 20 LTS; React 18

**Primary Dependencies**:
- Frontend: Vite, React Router, Tailwind CSS (tokens desde DESIGN.md),
  componentes propios (shell/stepper/forms); captura de firma en canvas
- Backend: Express (o Fastify equivalente), Zod para validación,
  better-sqlite3 (persistencia demo), multer/fs para evidencias
- Adapters: ` EvidenciaStorageAdapter`, `EtiquetaPrintAdapter` (mock imprimible +
  payload real)

**Storage**: SQLite en `backend/data/` para cliente/pedido/prenda/etiqueta/
aceptación; filesystem local para evidencias confirmadas; `localStorage` (o
IndexedDB si el payload de fotos en borrador lo requiere) para borrador

**Testing**: Vitest (unit frontend/backend); smoke manual vía `quickstart.md`;
pruebas de contrato opcionales contra OpenAPI

**Target Platform**: Desktop concierge/POS (Chrome/Edge); responsive sin
priorizar mobile-first

**Project Type**: Web application (frontend + backend)

**Performance Goals**: Recepción tipica 1–3 prendas completable en <8 min (SC-001);
búsqueda de cliente por teléfono <1 s en demo local

**Constraints**:
- UI/copy en español; dominio canónico del spec
- Screen refs obligatorias (ver UI Screen Map); excluir panel
- Mín. 1 foto/prenda; firma digital; etiquetas pedido+prenda+bolsa
- Borrador solo local; pedido confirmado en servidor
- Auth básica diferida: stub de concierge único en demo (sin IdP)

**Scale/Scope**: 4 pantallas de flujo + shell; catálogo semilla pequeño;
1 sucursal demo; sin multi-tenant

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Pre-design | Post-design | Notes |
|-----------|------------|-------------|-------|
| I. Concierge Experience First | PASS | PASS | Copy ES; UX mostrador |
| II. Spec and Screen Traceability | PASS* | PASS* | *Secuencia sin Panel — ver Complexity Tracking |
| III. Domain Language Consistency | PASS | PASS | API/UI en español de dominio |
| IV. Reception Integrity | PASS | PASS | Campos, evidencia, trazabilidad, firma |
| V. Design System Lujo y Pureza | PASS | PASS | DESIGN.md + 4 HTML refs |
| VI. React / Node Modular Boundaries | PASS | PASS | `frontend/` + `backend/` módulos |
| VII. Prototype Honesty | PASS | PASS | SQLite, seeds, adapters mock |

## UI Screen Map (in scope)

| Stepper | Screen ref | Implementar como |
|---------|------------|------------------|
| 1 Identificación | `Requerimientos/pantallas/identificaci_n_de_cliente_consistente_premium_laundry/` | `frontend/src/pages/recepcion/IdentificacionClientePage.tsx` |
| 2 Registro de prendas | `Requerimientos/pantallas/registro_de_prendas_consistente_premium_laundry/` | `.../RegistroPrendasPage.tsx` |
| 3 Resumen y personalización | `Requerimientos/pantallas/resumen_de_orden_consistente_premium_laundry/` | `.../ResumenPedidoPage.tsx` |
| 4 Confirmación e impresión | `Requerimientos/pantallas/confirmaci_n_e_impresi_n_consistente_premium_laundry/` | `.../ConfirmacionPedidoPage.tsx` |
| Shell (sidebar/topbar) | Extraído del shell común de las 4 pantallas anteriores | `frontend/src/components/shell/*` |
| Tokens / tipografía | `Requerimientos/pantallas/lujo_y_pureza/DESIGN.md` | `frontend/src/styles/tokens.css` + Tailwind theme |

**Explicitly excluded**

- `Requerimientos/pantallas/panel_de_control_premium_laundry/` — feature 2
  `control-panel`. No rutas, métricas ni widgets de panel en este plan.
- Entrada: redirect/`/` → `/recepcion` o CTA “Nueva recepción” en shell mínimo
  (sin dashboard).

## Project Structure

### Documentation (this feature)

```text
specs/001-reception-flow/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── openapi.yaml
└── tasks.md             # /speckit-tasks (not this command)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── modules/
│   │   ├── clientes/
│   │   └── pos/
│   ├── adapters/
│   │   ├── evidencia-storage.ts
│   │   └── etiqueta-print.ts
│   ├── db/
│   ├── seed/
│   └── api/
└── tests/

frontend/
├── src/
│   ├── components/
│   │   ├── shell/
│   │   ├── stepper/
│   │   └── forms/
│   ├── pages/
│   │   └── recepcion/     # 4 steps only — no panel
│   ├── domain/
│   ├── services/
│   ├── drafts/            # local borrador persistence
│   └── styles/
└── tests/
```

**Structure Decision**: React + Node split per constitution VI. Pages limited to
reception stepper; shell chrome only (no panel page).

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Constitución II lista Panel como paso 1 del flujo Phase 1; este feature omite implementar `panel_de_control` | Spec + plan-especificacion asignan panel a feature 2; usuario ordenó excluirlo | Implementar un panel vacío/stub añadiría alcance fuera de Screen refs de este feature y retrasaría recepción |

## Phase 0 / Phase 1 outputs

- [research.md](./research.md) — decisiones de stack y UX
- [data-model.md](./data-model.md) — entidades y validaciones
- [contracts/openapi.yaml](./contracts/openapi.yaml) — API REST
- [quickstart.md](./quickstart.md) — validación end-to-end
