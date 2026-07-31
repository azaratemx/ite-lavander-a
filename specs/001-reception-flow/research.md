# Research: Flujo de recepción (001-reception-flow)

## 1. Frontend stack

**Decision**: React 18 + Vite + TypeScript + React Router + Tailwind CSS.

**Rationale**: Cumple constitución VI; Vite acelera el prototipo; Tailwind facilita
mapear tokens de `lujo_y_pureza/DESIGN.md` (colores, radii, tipografía vía
`@fontsource` Libre Caslon Text + Manrope).

**Alternatives considered**: Next.js (SSR innecesario en POS local); CSS Modules
puros (más lento para paridad con HTML de referencia basado en utilidades).

## 2. UI parity strategy

**Decision**: Reimplementar en React las **cuatro** pantallas del Scope
Classification + shell compartido; **no** portar `panel_de_control_*`.

**Rationale**: Instrucción explícita del plan; feature 2 posee el panel; el
stepper de recepción es Independiente vía `/recepcion/*`.

**Alternatives considered**: Embeber HTML estático (rompe React/estado);
implementar panel stub (alcance fuera de spec).

**Mapping**:
1. `identificaci_n_de_cliente_consistente_premium_laundry/code.html`
2. `registro_de_prendas_consistente_premium_laundry/code.html`
3. `resumen_de_orden_consistente_premium_laundry/code.html`
4. `confirmaci_n_e_impresi_n_consistente_premium_laundry/code.html`
5. Tokens: `lujo_y_pureza/DESIGN.md`

## 3. Backend & persistence

**Decision**: Node.js 20 + Express + Zod + better-sqlite3.

**Rationale**: Prototype honesty (VII); SQLite reproducible con seed; sin
microservicios. Dominio en módulos `clientes` y `pos`.

**Alternatives considered**: PostgreSQL (overkill demo); JSON files only (débil
para unicidad teléfono/transacciones de confirmación).

## 4. Borrador local

**Decision**: Persistencia en `localStorage` con clave estable por puesto
(`premium-laundry:borrador-recepcion`); fotos en borrador como ObjectURLs o
base64 ligeros / IndexedDB si > quota.

**Rationale**: Clarificación D — sobrevive recarga sin servidor; un borrador
activo; al confirmar se POSTea al API y se limpia el local.

**Alternatives considered**: Solo memoria React (falla SC-003); borrador server
(contradice clarify).

## 5. Evidencia fotográfica

**Decision**: Adapter `EvidenciaStorageAdapter` — filesystem bajo
`backend/uploads/evidencias/{pedidoId}/{prendaId}/`; upload multipart al
confirmar o endpoint de staging ligado al draft id cliente.

**Rationale**: Contrato real evidencia↔prenda; mock de cloud OK después.

**Alternatives considered**: Solo base64 en SQLite (pesa); S3 (complejidad).

## 6. Etiquetas e impresión

**Decision**: Adapter `EtiquetaPrintAdapter` genera payload
`{ nivel: pedido|prenda|bolsa, codigo, texto[], barcodeValue }` y en demo
“imprime” abriendo/descargando representación imprimible + log de resultado;
flag para forzar fallo en pruebas SC-004.

**Rationale**: Tres niveles siempre (clarify C); reimpresión vía
`POST /pedidos/{id}/etiquetas/{etiquetaId}/reimprimir`.

## 7. Firma digital

**Decision**: Canvas en paso Confirmación; export PNG/base64; persistir en
pedido como `aceptacion.firma_imagen` + timestamp.

**Rationale**: Clarify B — firma obligatoria; trazo vacío rechazado en cliente
y servidor.

## 8. Auth

**Decision**: Stub `X-Concierge-Id: demo` / usuario fijo seed; sin login UI en
este feature.

**Rationale**: Spec asume auth básica diferida; no bloquea recepción.

## 9. Teléfono

**Decision**: Validar `/^\d{10,15}$/`; unicidad UNIQUE en SQLite.

**Rationale**: Clarify C (E.164 sin `+`).

## 10. Entry routing

**Decision**: App default route → `/recepcion/identificacion` (o wizard index);
shell muestra marca PREMIUM LAUNDRY y nav mínima **sin** ítem Panel activo de
métricas. Enlaces a panel se omiten o deshabilitan (“Próximamente”) sin
implementar la página.

**Rationale**: Excluir `panel_de_control` sin romper shell visual de las refs.
