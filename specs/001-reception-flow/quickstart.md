# Quickstart: Validar recepción (001-reception-flow)

Guía de validación end-to-end. No implementa el panel de control.

## Prerequisites

- Node.js 20+
- Dependencias instaladas en `frontend/` y `backend/` (tras scaffold en implement)
- Seed cargado (clientes, tipos de prenda, servicios, opciones de entrega)

## Start (esperado tras implement)

```bash
# terminal 1
cd backend && npm run dev

# terminal 2
cd frontend && npm run dev
```

- API: `http://localhost:3001`
- UI: `http://localhost:5173` → debe abrir **`/recepcion/identificacion`**
  (no `panel_de_control`)

## Screen refs a verificar (paridad visual)

1. Identificación — `Requerimientos/pantallas/identificaci_n_de_cliente_consistente_premium_laundry/`
2. Registro — `Requerimientos/pantallas/registro_de_prendas_consistente_premium_laundry/`
3. Resumen — `Requerimientos/pantallas/resumen_de_orden_consistente_premium_laundry/`
4. Confirmación — `Requerimientos/pantallas/confirmaci_n_e_impresi_n_consistente_premium_laundry/`
5. Tokens — `Requerimientos/pantallas/lujo_y_pureza/DESIGN.md`

**No verificar**: `panel_de_control_premium_laundry/`.

## Scenario A — Recepción end-to-end (P1)

1. Buscar teléfono seed válido (10–15 dígitos) **o** crear cliente nuevo.
2. Registrar 1–2 prendas con atributos, ≥1 foto cada una, servicio + modificador.
3. Completar fecha prometida, prioridad, ventana/fragancia/empaque.
4. Firmar en canvas; confirmar.
5. **Expect**: estado `Recibido`; etiquetas pedido + N prenda + bolsa; mensaje éxito en español.

## Scenario B — Trazabilidad / reimpresión (P2)

1. Desde confirmación, listar códigos.
2. Reimprimir etiqueta de pedido, una de prenda y la de bolsa.
3. **Expect**: éxito visible; con flag de fallo forzado, error en español y reintento.

## Scenario C — Borrador local (P3)

1. Avanzar hasta tener cliente + 1 prenda en borrador.
2. Recargar el navegador; reabrir `/recepcion`.
3. **Expect**: diálogo retomar/descartar; retomar restaura paso y datos; descartar limpia.

## Scenario D — Validaciones

- Teléfono `<10` o `>15` dígitos → no avanza.
- Confirmar sin foto / sin firma / sin prenda → bloqueado con mensaje ES.
- Teléfono duplicado al crear → ofrece cliente existente.

## Contract smoke

```bash
curl -s "http://localhost:3001/api/clientes/buscar?telefono=5512345678"
# o el teléfono del seed
```

Ver `contracts/openapi.yaml` para el resto de paths.

## Done when

- [ ] A–D pasan
- [ ] Ninguna ruta navega a panel de control
- [ ] Shell/tipografía coherentes con Lujo y Pureza
- [ ] SC-001…SC-006 del spec razonablemente demostrables
