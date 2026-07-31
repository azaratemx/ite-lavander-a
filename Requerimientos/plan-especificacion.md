# Plan de especificación — Premium Laundry

Guía para especificar e implementar el aplicativo tienda (concierge POS) en slices
trazables a `requerimientos.png`, `brief.md`, pantallas en `pantallas/` y la
constitución en `.specify/memory/constitution.md`.

---

## 1. Objetivo

Cubrir **todos** los requerimientos de la matriz (Clientes + POS), más el panel
del brief, sin un mega-spec. Cada feature es un ciclo Spec Kit independiente,
con alcance explícito y dependencias claras.

---

## 2. Features (orden de entrega)

| # | Short name | Nombre | Cubre de la matriz / brief |
|---|------------|--------|----------------------------|
| 1 | `reception-flow` | Flujo de recepción | POS: orden, prendas, trazabilidad, aceptación, captura secuencial/upselling, fotos de venta, etiquetas/códigos. Stepper: Identificación → Registro → Resumen → Confirmación/Impresión. Cliente mínimo para asociar el pedido. |
| 2 | `control-panel` | Panel de control | Brief: métricas del día, actividad reciente con estados, salud operativa básica, navegación al flujo de recepción y vistas posteriores. |
| 3 | `client-profile` | Perfil e identidad de cliente | Clientes: historial, lealtad/beneficios, identificador global WhatsApp multi-sucursal. |
| 4 | `production-status` | Estados y producción | POS: ciclo de vida del pedido (recepción → producción → terminado → listo → entrega) y excepciones (cancelación, devolución como estado, incidencia). |
| 5 | `workload` | Carga de trabajo | POS: vista de carga por área, proceso, sucursal o tipo de servicio. |
| 6 | `returns` | Devoluciones y no reclamadas | POS: control de devoluciones, prendas abandonadas/no reclamadas y acciones administrativas. |

### Cobertura de la matriz

| Requerimiento | Origen | Feature |
|---------------|--------|---------|
| Historial del cliente | Existente | 3 |
| Lealtad y beneficios | Existente | 3 |
| Identificador global WhatsApp | Ampliación | 3 |
| Creación de orden de servicio | Existente | 1 |
| Registro detallado de prendas | Existente | 1 |
| Identificación y trazabilidad | Existente | 1 |
| Aceptación del cliente | Existente | 1 |
| Captura secuencial y upselling | Ampliación | 1 |
| Etiquetas y códigos | Ampliación | 1 |
| Fotografías de venta | Ampliación | 1 |
| Estados y flujo de producción | Ampliación | 4 |
| Carga de trabajo | Ampliación | 5 |
| Devoluciones y prendas no reclamadas | Ampliación | 6 |
| Panel de control (brief) | Brief | 2 |

---

## 3. Dependencias

```text
1 reception-flow          ← base (cliente mínimo + pedido + prenda + evidencia + etiqueta)
        ↓
2 control-panel           ← necesita pedidos/estados básicos para actividad y métricas
        ↓
3 client-profile          ← enriquece identificación (historial, lealtad, WhatsApp)
        ↓
4 production-status       ← amplía estados más allá de la recepción
        ↓
5 workload                ← opera sobre pedidos ya en flujo de producción
        ↓
6 returns                 ← opera sobre pedidos/prendas en excepción o abandono
```

Reglas:

- No iniciar el feature *N+1* en implementación hasta que el *N* tenga spec + plan
  aprobados (idealmente también tasks e implementación mínima demoable).
- El feature 3 puede planificarse en paralelo al 2 a nivel de documento, pero la
  implementación conviene **después** de tener cliente + pedido reales del feature 1.
- Los features 5 y 6 dependen de estados de producción (4); no adelantarlos.

---

## 4. Ciclo Spec Kit (por cada feature)

Ejecutar en Agent mode, en este orden:

| Paso | Comando | Propósito |
|------|---------|-----------|
| A | `/speckit-specify` | Crear `specs/<NNN>-<short-name>/spec.md` con el alcance solo de ese feature |
| B | `/speckit-clarify` *(recomendado)* | Cerrar ambigüedades antes de planear |
| C | `/speckit-plan` | Plan técnico React + Node, Constitution Check |
| D | `/speckit-tasks` | Lista de tareas por user story |
| E | `/speckit-analyze` *(opcional)* | Consistencia spec/plan/tasks |
| F | `/speckit-implement` | Implementar según tasks |
| G | Verificación | Criterios de aceptación + paridad con pantallas cuando aplique |

Repetir A→G para el siguiente feature de la tabla.

### Checklist anti-fuga de alcance

En **cada** `spec.md`:

1. Sección **Out of scope** listando explícitamente los otros 5 features.
2. Tabla **Scope Classification** con origen `existing/improved` o `expansion`.
3. Referencia a pantallas bajo `Requerimientos/pantallas/` cuando haya UI.
4. Lenguaje de dominio en español (constitución III).
5. No romper el stepper de recepción si se toca ese flujo (constitución II / IV).

---

## 5. Criterios de “feature listo”

Un feature se considera cerrado para pasar al siguiente cuando:

- [ ] Spec aprobado (sin `NEEDS CLARIFICATION` críticos)
- [ ] Plan pasa Constitution Check (o violaciones justificadas)
- [ ] Tasks generados y mapeados a user stories
- [ ] Demo reproducible con seed data del slice
- [ ] Errores visibles en español en los flujos tocados
- [ ] UI alineada a Lujo y Pureza / pantallas de referencia (si aplica)

---

## 6. Fuera de producto (no son features de esta hoja)

Aunque aparezcan en el brief como expansión futura, **no** entran en los 6 specs:

- App consumidor final
- Flota / ruteo logístico avanzado
- Chat concierge
- Multi-tenant SaaS comercial (sí hay multi-sucursal para WhatsApp/historial en feature 3)

---

## 7. Cómo empezar ahora

1. Abrir Agent mode.
2. Ejecutar `/speckit-specify` solo para **feature 1 — reception-flow**.
3. Seguir clarify → plan → tasks → implement.
4. Continuar con feature 2, etc., según la sección 2.

Textos listos para pegar en cada `/speckit-specify` pueden vivir en un anexo o
generarse al momento; el contrato de alcance está definido en la tabla de features.

---

## 8. Referencias

| Documento | Ruta |
|-----------|------|
| Constitución | `.specify/memory/constitution.md` |
| Brief | `Requerimientos/brief.md` |
| Matriz de requerimientos | `Requerimientos/requerimientos.png` |
| Pantallas / diseño | `Requerimientos/pantallas/` |
| Design system | `Requerimientos/pantallas/lujo_y_pureza/DESIGN.md` |

**Versión del plan:** 1.0.0 | **Fecha:** 2026-07-30
