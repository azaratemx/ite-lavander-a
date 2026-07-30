<!--
Sync Impact Report
- Version change: (template placeholders) → 1.0.0
- Modified principles:
  - [PRINCIPLE_1_NAME] → I. Concierge Experience First
  - [PRINCIPLE_2_NAME] → II. Spec and Screen Traceability
  - [PRINCIPLE_3_NAME] → III. Domain Language Consistency (NON-NEGOTIABLE)
  - [PRINCIPLE_4_NAME] → IV. Reception Integrity
  - [PRINCIPLE_5_NAME] → V. Design System "Lujo y Pureza"
  - (added) VI. React / Node Modular Boundaries
  - (added) VII. Prototype Honesty with Production Discipline
- Added sections: Technology Constraints, Development Workflow (replacing generic SECTION_2/SECTION_3)
- Removed sections: none (template placeholders fully replaced)
- Templates requiring updates:
  - .specify/templates/plan-template.md ✅ updated (Constitution Check gates + preferred web structure)
  - .specify/templates/spec-template.md ✅ updated (scope classification + domain glossary)
  - .specify/templates/tasks-template.md ✅ updated (React/Node paths + reception/design gates)
  - .specify/templates/commands/*.md ⚠ pending (no commands directory in this install)
  - README.md / docs/quickstart.md ⚠ pending (not present yet)
  - .cursor/rules/specify-rules.mdc ✅ updated (constitution pointer)
- Follow-up TODOs: none deferred placeholders
-->

# Premium Laundry Constitution

## Core Principles

### I. Concierge Experience First
The product MUST feel like a digital concierge for a luxury laundry service,
not a generic retail POS. Every screen MUST prioritize calm, clarity, and
professional trust for desk staff. Copy MUST be in Spanish. Primary users
are concierge staff, operational managers, and technical specialists—not
end consumers browsing a storefront.

### II. Spec and Screen Traceability
Every implemented feature MUST map to an approved spec and, when UI is
involved, to a screen under `Requerimientos/pantallas/` (or an explicit
amendment). Phase 1 core flows MUST preserve this sequence:
1) Panel de Control → 2) Identificación de Cliente → 3) Registro de Prendas
→ 4) Resumen y Personalización → 5) Confirmación e Impresión.
Features from the requirements matrix (Clientes, POS) MUST be labeled as
**existing/improved** or **expansion** in the active spec before coding.

### III. Domain Language Consistency (NON-NEGOTIABLE)
Code, API, UI, and docs MUST use the same Spanish domain terms:
cliente, prenda, pedido/orden de servicio, sucursal, historial, lealtad,
evidencia fotográfica, daño, mancha, etiqueta, código (barras/QR),
estado de producción, carga de trabajo, devolución, prenda no reclamada.
WhatsApp number is the preferred global customer identifier when the
expansion is in scope. MUST NOT invent English synonyms in user-facing UI
(e.g. "order" vs "pedido") without an explicit glossary update.

### IV. Reception Integrity
A service order MUST associate cliente + prendas + servicios + cantidades
+ precios + fecha prometida + prioridad + observaciones. Garment capture
MUST support type, color, brand, size, material, photos, pre-existing
damage/stains, and other attributes required by the active spec.
Traceability identifiers (barcode/QR) MUST be assignable to order and/or
garment. Customer acceptance (signature/evidence) MUST be capturable before
the order is considered fully received. Guided sequential capture and
upselling modifiers MAY be added only when marked in-scope for that phase.

### V. Design System "Lujo y Pureza"
UI MUST follow `Requerimientos/pantallas/lujo_y_pureza/DESIGN.md`:
Libre Caslon Text for headings, Manrope for UI/body; navy/black primary,
crisp white surfaces, silver accents; generous whitespace; soft ambient
shadows; tailored radii (approx. 12–16px)—not full-pill chrome.
Primary actions MUST use solid navy with white text. Status colors MUST stay
muted (sage success, soft terracotta error). New screens MUST reuse the
application shell (sidebar/topbar) for consistency with the HTML references.
Desktop/POS desk is the primary target; mobile layouts MUST NOT break the
reception flow but MUST NOT drive architecture at the expense of desk UX.

### VI. React / Node Modular Boundaries
Frontend MUST be React with a modular component architecture (shell,
cards, steppers, domain forms). Backend MUST be Node.js with clear API
boundaries by domain module: Clientes and POS first; logistics/fleet only
as future expansion. Cross-cutting concerns (auth, logging, file storage
for evidence photos, label generation) MUST live behind thin adapters.
MUST NOT introduce microservices, event meshes, or multi-region complexity
in the prototype/MVP unless the constitution is amended.

### VII. Prototype Honesty with Production Discipline
Prefer the simplest stack that proves the concierge flow end-to-end.
Seed data MUST be reproducible. Photo upload and label printing MAY use
mocks/adapters in early phases, but contracts MUST match the real domain
(evidence linked to prenda/pedido; printable label payload). Silent data
loss is forbidden: failed uploads, print failures, and status transitions
MUST surface actionable Spanish errors.

## Technology Constraints

- **Frontend:** React.js, componentized UI aligned to Lujo y Pureza tokens.
- **Backend:** Node.js API (REST or equivalent clear resource model).
- **Platform focus:** Desktop concierge/POS; responsive without sacrificing desk density.
- **Source of truth for visuals:** Stitch/HTML screens in `Requerimientos/pantallas/`.
- **Source of truth for scope:** `Requerimientos/brief.md` + requirements matrix
  (Clientes: historial, lealtad, ID WhatsApp; POS: orden, prendas, trazabilidad,
  aceptación, captura guiada, etiquetas, fotos, estados, carga, devoluciones).
- **Out of Phase 1 by default:** fleet routing, consumer app, multi-tenant SaaS,
  and any expansion not listed in the active feature spec.

## Development Workflow

1. Constitution → Specify → (Clarify) → Plan → Tasks → Implement.
2. Reception flow changes MUST update all affected steps in the stepper,
   not a single orphan screen.
3. Domain model changes (cliente, prenda, pedido, estado) MUST update API
   and UI together in the same feature branch/spec.
4. Before "done": verify acceptance criteria and visual parity with the
   reference screens for the touched flow.
5. Expansion items (WhatsApp global ID, workload board, returns module)
   MUST NOT be half-implemented inside Phase 1 reception without a spec.

## Governance

This constitution supersedes informal preferences and ad-hoc agent advice.
Conflicts between brief, requirements matrix, and screens MUST be resolved
explicitly in the feature spec—never by silent exception.

Amendments MUST:
- Update this file with a semantic version bump
- Record rationale (Sync Impact Report)
- Propagate principle changes to plan/spec/tasks templates when needed

All human and agent reviews MUST check compliance with Core Principles.
Any deviation from Lujo y Pureza or Reception Integrity MUST be justified
in the plan.

**Version**: 1.0.0 | **Ratified**: 2026-07-30 | **Last Amended**: 2026-07-30
