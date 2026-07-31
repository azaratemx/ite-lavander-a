# Data Model: Flujo de recepción (001-reception-flow)

## Entities

### cliente

| Field | Type | Rules |
|-------|------|-------|
| id | string (uuid) | PK |
| telefono | string | UNIQUE, `/^\d{10,15}$/` |
| nombre | string | required, non-empty |
| created_at | datetime | auto |

Relations: 1 cliente → N pedidos.

### catalogo_tipo_prenda / familia

Seed: camisa, traje, vestido, etc. Fields: `id`, `nombre`, `familia_id`,
`tiene_diagrama_dano` (bool).

### servicio / modificador

| Field | Type | Rules |
|-------|------|-------|
| id | string | PK |
| nombre | string | |
| precio_base | number | ≥ 0 |
| familia_id | string? | null = global; else upselling por familia |
| es_modificador | bool | |

### pedido

| Field | Type | Rules |
|-------|------|-------|
| id | string | PK |
| codigo_trazabilidad | string | UNIQUE, generado al confirmar |
| cliente_id | string | FK required |
| estado | enum | solo `Recibido` en este feature |
| fecha_prometida | date | required |
| prioridad | enum | `Normal` \| `Urgente` \| `Express` (seed) |
| observaciones | string? | |
| ventana_entrega | string | from seed options |
| fragancia | string? | |
| empaque_regalo | bool | |
| total | number | computed |
| created_at | datetime | |

Relations: N prendas; 1 aceptación; N etiquetas; 1 bolsa.

### prenda

| Field | Type | Rules |
|-------|------|-------|
| id | string | PK |
| pedido_id | string | FK |
| codigo_trazabilidad | string | UNIQUE |
| tipo_prenda_id | string | FK |
| color | string | |
| marca | string? | |
| talla | string? | |
| material | string? | |
| danos | json | puntos/zonas diagrama o lista |
| manchas | json | lista descriptiva |
| orden | int | captura secuencial |

Relations: N lineas_servicio; N evidencias_fotograficas; 1 etiqueta nivel prenda.

### linea_servicio

| Field | Type | Rules |
|-------|------|-------|
| id | string | PK |
| prenda_id | string | FK |
| servicio_id | string | FK |
| cantidad | number | ≥ 1 |
| precio_unitario | number | ≥ 0 |

Al menos una línea por prenda para confirmar.

### evidencia_fotografica

| Field | Type | Rules |
|-------|------|-------|
| id | string | PK |
| prenda_id | string | FK |
| rol | enum? | `frontal` \| `detalle` \| `tag` \| `dano` \| `mancha` \| `otro` |
| storage_key | string | path adapter |
| created_at | datetime | |

Constraint: ≥ 1 evidencia por prenda antes de confirmar.

### bolsa

| Field | Type | Rules |
|-------|------|-------|
| id | string | PK |
| pedido_id | string | FK UNIQUE (1 bolsa/pedido en MVP) |
| codigo_trazabilidad | string | UNIQUE |

### etiqueta

| Field | Type | Rules |
|-------|------|-------|
| id | string | PK |
| pedido_id | string | FK |
| nivel | enum | `pedido` \| `prenda` \| `bolsa` |
| referencia_id | string | id de pedido/prenda/bolsa |
| codigo | string | valor barras/QR |
| payload_json | json | texto imprimible |
| last_print_status | enum | `pendiente` \| `exito` \| `error` |
| last_print_at | datetime? | |

Al confirmar: 1 etiqueta pedido + N prenda + 1 bolsa.

### aceptacion

| Field | Type | Rules |
|-------|------|-------|
| id | string | PK |
| pedido_id | string | FK UNIQUE |
| firma_imagen | blob/base64 | required, non-empty stroke |
| aceptado_at | datetime | |

### borrador_recepcion (cliente — local only)

No tabla servidor. Shape en `localStorage`:

```json
{
  "version": 1,
  "paso": "identificacion|registro|resumen|confirmacion",
  "cliente": { "id|null", "telefono", "nombre" },
  "prendas": [ /* atributos + evidencias locales + servicios */ ],
  "pedido": { "fecha_prometida", "prioridad", "observaciones", "ventana_entrega", "fragancia", "empaque_regalo" },
  "updated_at": "ISO-8601"
}
```

## State transitions (pedido)

```text
[borrador local] --confirmar válido--> Recibido
```

Sin otras transiciones en este feature.

## Validation summary (confirm)

- cliente.telefono válido y existente/creado
- ≥1 prenda con ≥1 linea_servicio y ≥1 evidencia
- fecha_prometida, prioridad
- firma digital no vacía
- generación etiquetas 1+N+1
