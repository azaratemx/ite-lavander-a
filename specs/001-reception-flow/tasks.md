---
description: "Task list for reception-flow implementation"
---

# Tasks: Flujo de recepciÃ³n (reception-flow)

**Input**: Design documents from `/specs/001-reception-flow/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/openapi.yaml, quickstart.md

**Tests**: No solicitados en el spec â€” omitidos (solo validaciÃ³n manual vÃ­a quickstart).

**Organization**: Tasks grouped by user story for independent delivery.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: US1 / US2 / US3
- Exact file paths in every task

## Path Conventions

- `backend/src/`, `frontend/src/` (React + Node per plan)

## Constitution Gates

- Stepper: IdentificaciÃ³n â†’ Registro â†’ Resumen â†’ ConfirmaciÃ³n (sin panel).
- Dominio en espaÃ±ol en API/UI.
- Evidencia e impresiÃ³n vÃ­a adapters.
- Paridad visual vs Screen refs + `lujo_y_pureza/DESIGN.md`.
- Excluir `panel_de_control`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Scaffold frontend/backend and design tokens

- [x] T001 Create monorepo folders `backend/` and `frontend/` per `specs/001-reception-flow/plan.md` structure
- [x] T002 Initialize Node/Express TypeScript app with Zod and better-sqlite3 in `backend/package.json` and `backend/tsconfig.json`
- [x] T003 [P] Initialize Vite React TypeScript app in `frontend/package.json`, `frontend/vite.config.ts`, `frontend/tsconfig.json`
- [x] T004 [P] Configure Tailwind and Lujo y Pureza tokens from `Requerimientos/pantallas/lujo_y_pureza/DESIGN.md` in `frontend/tailwind.config.js` and `frontend/src/styles/tokens.css`
- [x] T005 [P] Add root scripts/README stubs for `npm run dev` (API :3001, UI :5173) in `package.json` (root) or document in `README.md`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared infra before any user story â€” MUST complete first

**âš ï¸ CRITICAL**: No user story work until this phase is done

- [x] T006 Create SQLite schema for cliente, pedido, prenda, linea_servicio, evidencia, bolsa, etiqueta, aceptacion, catalog tables in `backend/src/db/schema.sql` and `backend/src/db/index.ts`
- [x] T007 Implement seed data (clientes, tipos de prenda, servicios/modificadores, opciones entrega) in `backend/src/seed/seed.ts`
- [x] T008 [P] Implement Spanish error helper middleware in `backend/src/api/errors.ts`
- [x] T009 [P] Implement stub concierge header middleware in `backend/src/api/middleware/concierge.ts`
- [x] T010 Wire Express app entry and `/api` router shell in `backend/src/api/server.ts` and `backend/src/api/routes/index.ts`
- [x] T011 [P] Implement `EvidenciaStorageAdapter` filesystem staging in `backend/src/adapters/evidencia-storage.ts`
- [x] T012 [P] Implement `EtiquetaPrintAdapter` mock printable payload in `backend/src/adapters/etiqueta-print.ts`
- [x] T013 Define shared TypeScript domain types (cliente, prenda, pedido, etiqueta, borrador) in `frontend/src/domain/types.ts`
- [x] T014 Implement API client base (`fetch` + error `mensaje` ES) in `frontend/src/services/apiClient.ts`
- [x] T015 Implement AppShell (sidebar/topbar from reception HTML refs, no panel metrics) in `frontend/src/components/shell/AppShell.tsx`
- [x] T016 Implement reception Stepper component in `frontend/src/components/stepper/RecepcionStepper.tsx`
- [x] T017 Configure React Router: `/` â†’ `/recepcion/identificacion`; routes under `/recepcion/*` only in `frontend/src/App.tsx` and `frontend/src/main.tsx`
- [x] T018 Implement local draft store (localStorage key `premium-laundry:borrador-recepcion`) in `frontend/src/drafts/borradorRecepcionStore.ts`

**Checkpoint**: API boots with seed; UI shell + empty stepper routes; no panel page

---

## Phase 3: User Story 1 â€” RecepciÃ³n end-to-end (Priority: P1) ðŸŽ¯ MVP

**Goal**: Identificar/crear cliente â†’ capturar prendas (foto mÃ­n. 1, servicios/upselling) â†’ resumen/personalizaciÃ³n â†’ firma digital â†’ confirmar pedido `Recibido` + etiquetas pedido/prenda/bolsa

**Independent Test**: Completar recepciÃ³n demo 1â€“3 prendas per `quickstart.md` Scenario A

### Implementation for User Story 1

- [x] T019 [P] [US1] Implement clientes module (buscar + crear, telÃ©fono `/^\d{10,15}$/`, UNIQUE) in `backend/src/modules/clientes/clientesService.ts` and `backend/src/modules/clientes/clientesRepo.ts`
- [x] T020 [P] [US1] Expose `GET /api/clientes/buscar` and `POST /api/clientes` in `backend/src/api/routes/clientes.ts`
- [x] T021 [P] [US1] Implement catalog endpoints tipos-prenda, servicios, opciones-entrega in `backend/src/modules/pos/catalogoService.ts` and `backend/src/api/routes/catalogo.ts`
- [x] T022 [P] [US1] Implement `POST /api/evidencias` multipart staging via adapter in `backend/src/api/routes/evidencias.ts`
- [x] T023 [US1] Implement confirm recepciÃ³n transaction (pedido Recibido, prendas, lÃ­neas, evidencias link, bolsa, 1+N+1 etiquetas, aceptaciÃ³n firma) in `backend/src/modules/pos/confirmarRecepcionService.ts`
- [x] T024 [US1] Expose `POST /api/pedidos` and `GET /api/pedidos/{pedidoId}` per `contracts/openapi.yaml` in `backend/src/api/routes/pedidos.ts`
- [x] T025 [P] [US1] Implement IdentificacionClientePage (teclado telÃ©fono, buscar/crear) aligned to `identificaci_n_de_cliente_consistente_premium_laundry/` in `frontend/src/pages/recepcion/IdentificacionClientePage.tsx`
- [x] T026 [P] [US1] Implement clientes API service in `frontend/src/services/clientesService.ts`
- [x] T027 [US1] Implement RegistroPrendasPage sequential capture, diagrama daÃ±o when flagged, upselling by familia, min 1 photo/prenda in `frontend/src/pages/recepcion/RegistroPrendasPage.tsx`
- [x] T028 [P] [US1] Implement garment form pieces (atributos, servicios, photo upload) in `frontend/src/components/forms/PrendaForm.tsx` and `frontend/src/components/forms/EvidenciaUpload.tsx`
- [x] T029 [US1] Implement ResumenPedidoPage (fecha prometida, prioridad, ventana/fragancia/empaque, totales) aligned to `resumen_de_orden_consistente_premium_laundry/` in `frontend/src/pages/recepcion/ResumenPedidoPage.tsx`
- [x] T030 [US1] Implement ConfirmacionPedidoPage with canvas firma digital and confirm call in `frontend/src/pages/recepcion/ConfirmacionPedidoPage.tsx` and `frontend/src/components/forms/FirmaCanvas.tsx`
- [x] T031 [US1] Implement pedidos + evidencias frontend services in `frontend/src/services/pedidosService.ts` and `frontend/src/services/evidenciasService.ts`
- [x] T032 [US1] Wire stepper navigation + draft autosave on each step (cliente/prendas/pedido fields) in `frontend/src/pages/recepcion/RecepcionLayout.tsx`
- [x] T033 [US1] Block confirm without cliente, prenda+servicio, fecha, firma, â‰¥1 foto/prenda; show Spanish messages in `frontend/src/pages/recepcion/ConfirmacionPedidoPage.tsx`
- [x] T034 [US1] On confirm success show codes and clear or mark draft confirmed; display etiquetas summary in `frontend/src/pages/recepcion/ConfirmacionPedidoPage.tsx`

**Checkpoint**: Scenario A quickstart passes; estado `Recibido`; etiquetas 1+N+1 creadas

---

## Phase 4: User Story 2 â€” Trazabilidad e impresiÃ³n (Priority: P2)

**Goal**: Ver cÃ³digos pedido/prenda/bolsa y reimprimir con Ã©xito/error visible

**Independent Test**: quickstart Scenario B

### Implementation for User Story 2

- [x] T035 [P] [US2] Implement `GET /api/pedidos/{pedidoId}/etiquetas` in `backend/src/api/routes/etiquetas.ts`
- [x] T036 [US2] Implement `POST .../etiquetas/{etiquetaId}/reimprimir` using print adapter + force-fail flag in `backend/src/api/routes/etiquetas.ts` and `backend/src/adapters/etiqueta-print.ts`
- [x] T037 [P] [US2] Add etiquetas service client in `frontend/src/services/etiquetasService.ts`
- [x] T038 [US2] Add labels list + reprint actions (pedido/prenda/bolsa) with Spanish success/error toasts on confirm view in `frontend/src/pages/recepcion/ConfirmacionPedidoPage.tsx` and `frontend/src/components/forms/EtiquetaActions.tsx`

**Checkpoint**: ReimpresiÃ³n OK y fallo forzado muestran mensaje ES; reintento posible

---

## Phase 5: User Story 3 â€” Borrador retomar/descartar (Priority: P3)

**Goal**: Borrador local sobrevive reload; diÃ¡logo retomar/descartar

**Independent Test**: quickstart Scenario C (reload)

### Implementation for User Story 3

- [x] T039 [US3] Extend draft store with versioning, single-active draft, and photo stub handling in `frontend/src/drafts/borradorRecepcionStore.ts`
- [x] T040 [US3] Implement ResumeOrDiscardDialog on recepcion entry after reload in `frontend/src/components/forms/ResumeOrDiscardDialog.tsx`
- [x] T041 [US3] Hook dialog into `RecepcionLayout` / router: restore `paso` + state or clear draft in `frontend/src/pages/recepcion/RecepcionLayout.tsx`
- [x] T042 [US3] Ensure discard does not create server pedido; confirm path still clears local draft only after success in `frontend/src/drafts/borradorRecepcionStore.ts`

**Checkpoint**: Reload offers retomar/descartar; retomar restores step; discard yields clean session

---

## Phase 6: Polish & Cross-Cutting

**Purpose**: Visual parity, seed polish, quickstart validation

- [x] T043 [P] Visual parity pass IdentificaciÃ³n vs HTML ref in `frontend/src/pages/recepcion/IdentificacionClientePage.tsx`
- [x] T044 [P] Visual parity pass Registro vs HTML ref in `frontend/src/pages/recepcion/RegistroPrendasPage.tsx`
- [x] T045 [P] Visual parity pass Resumen vs HTML ref in `frontend/src/pages/recepcion/ResumenPedidoPage.tsx`
- [x] T046 [P] Visual parity pass ConfirmaciÃ³n vs HTML ref in `frontend/src/pages/recepcion/ConfirmacionPedidoPage.tsx`
- [x] T047 Verify no routes/links implement panel_de_control; default entry `/recepcion/identificacion` in `frontend/src/App.tsx`
- [x] T048 Run through `specs/001-reception-flow/quickstart.md` scenarios Aâ€“D and fix gaps in seed/adapters as needed under `backend/src/seed/seed.ts`
- [x] T049 [P] Align OpenAPI-implemented paths checklist note in `specs/001-reception-flow/contracts/openapi.yaml` (comment or short `contracts/README.md` if drift)

---

## Dependencies & Execution Order

### Phase dependencies

```text
Phase 1 Setup
    â†“
Phase 2 Foundational
    â†“
Phase 3 US1 (MVP) â”€â”€â”€ required before demo value
    â†“
Phase 4 US2 (etiquetas UI/API) â”€â”€â”€ builds on confirmed pedido
    â†“
Phase 5 US3 (borrador UX) â”€â”€â”€ can start after T018; full integration after US1 nav
    â†“
Phase 6 Polish
```

### User story dependencies

- **US1**: Depends on Foundational only â€” MVP
- **US2**: Needs US1 confirm + etiquetas persisted
- **US3**: Draft store (T018) early; dialog UX after RecepcionLayout (US1)

### Parallel opportunities

- T003â€“T005 after T001
- T008â€“T012 during foundational
- T019â€“T022 backend in parallel; T025â€“T026 frontend in parallel once T014/T017 ready
- T035 â€– T037; T043â€“T046 polish in parallel

### Parallel example: User Story 1

```text
# After Foundational:
T019 + T021 + T022 (backend modules)
T025 + T026 (identificaciÃ³n UI)
# Then:
T023 â†’ T024 (confirm API)
T027 â†’ T029 â†’ T030 (UI flow)
```

---

## Implementation Strategy

### MVP first

1. Complete Phase 1â€“2  
2. Complete Phase 3 (US1) only  
3. Demo Scenario A  
4. Add US2 â†’ US3 â†’ Polish  

### Suggested MVP scope

**US1 only** (T001â€“T034): recepciÃ³n confirmada con firma, fotos y etiquetas generadas.

---

## Summary

| Metric | Value |
|--------|-------|
| Total tasks | 49 |
| Setup | 5 |
| Foundational | 13 |
| US1 | 16 |
| US2 | 4 |
| US3 | 4 |
| Polish | 7 |
| Parallel marked [P] | 22 |
| Test tasks | 0 (not requested) |

