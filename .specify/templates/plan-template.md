# Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link]

**Input**: Feature specification from `/specs/[###-feature-name]/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

[Extract from feature spec: primary requirement + technical approach from research]

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: [e.g., Python 3.11, Swift 5.9, Rust 1.75 or NEEDS CLARIFICATION]

**Primary Dependencies**: [e.g., FastAPI, UIKit, LLVM or NEEDS CLARIFICATION]

**Storage**: [if applicable, e.g., PostgreSQL, CoreData, files or N/A]

**Testing**: [e.g., pytest, XCTest, cargo test or NEEDS CLARIFICATION]

**Target Platform**: [e.g., Linux server, iOS 15+, WASM or NEEDS CLARIFICATION]

**Project Type**: [e.g., library/cli/web-service/mobile-app/compiler/desktop-app or NEEDS CLARIFICATION]

**Performance Goals**: [domain-specific, e.g., 1000 req/s, 10k lines/sec, 60 fps or NEEDS CLARIFICATION]

**Constraints**: [domain-specific, e.g., <200ms p95, <100MB memory, offline-capable or NEEDS CLARIFICATION]

**Scale/Scope**: [domain-specific, e.g., 10k users, 1M LOC, 50 screens or NEEDS CLARIFICATION]

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Verify against `.specify/memory/constitution.md` (Premium Laundry v1.0.0):

- **I. Concierge Experience First**: Spanish copy; desk/concierge UX (not consumer storefront).
- **II. Spec and Screen Traceability**: Feature maps to approved spec; UI maps to
  `Requerimientos/pantallas/` (or explicit amendment). Reception sequence preserved when touched:
  Panel → Identificación → Registro de Prendas → Resumen → Confirmación/Impresión.
  Requirements labeled **existing/improved** or **expansion**.
- **III. Domain Language Consistency**: Spanish domain terms in API/UI/docs
  (cliente, prenda, pedido, etc.); no unglossaried English UI synonyms.
- **IV. Reception Integrity**: Pedido associates required fields; prenda attributes,
  evidencia, trazabilidad, and aceptación as scoped; no unscoped upselling/capture extras.
- **V. Design System "Lujo y Pureza"**: Tokens/typography/shell per
  `Requerimientos/pantallas/lujo_y_pureza/DESIGN.md`; desktop/POS primary.
- **VI. React / Node Modular Boundaries**: React frontend + Node API; Clientes/POS modules;
  thin adapters for auth/storage/labels; no microservices/event mesh unless justified below.
- **VII. Prototype Honesty**: Simplest end-to-end path; reproducible seeds; mocks OK with
  real domain contracts; actionable Spanish errors (no silent failures).

Violations MUST be listed in Complexity Tracking with justification.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
# Preferred (Constitution VI): React + Node web application
backend/
├── src/
│   ├── modules/
│   │   ├── clientes/
│   │   └── pos/
│   ├── adapters/          # auth, storage (evidencia), labels/print
│   └── api/
└── tests/

frontend/
├── src/
│   ├── components/        # shell (sidebar/topbar), cards, steppers, forms
│   ├── pages/             # panel, identificación, registro, resumen, confirmación
│   ├── domain/            # Spanish domain types aligned to glossary
│   └── services/
└── tests/
```

**Structure Decision**: Prefer the React/Node layout above unless Complexity Tracking
justifies a simpler monolith for a throwaway spike. Document real directories here.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
