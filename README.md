# Premium Laundry — Prototipo

Flujo de recepción (feature `001-reception-flow`). React + Node.

## Desarrollo

```bash
npm install
npm run seed
npm run dev
```

- API: http://localhost:3001
- UI: http://localhost:5173 → `/recepcion/identificacion`

Cliente seed: teléfono `5512345678`, nombre `Ana Concierge Demo`.

Ver `specs/001-reception-flow/quickstart.md`.

## Deploy en Render (gratis)

Requisito: el repo debe estar en GitHub (público o privado).

1. Sube el código a GitHub (incluye `render.yaml`).
2. Entra a [dashboard.render.com](https://dashboard.render.com) → **New** → **Blueprint**.
3. Conecta el repositorio y confirma el Blueprint.
4. Render creará:
   - `premium-laundry-api` (Web Service Node)
   - `premium-laundry-web` (Static Site)
5. Cuando ambos estén *Live*, abre la URL del sitio estático (no la del API).

Comprobaciones:

- API: `https://<api>.onrender.com/api/health` → `{ "ok": true, ... }`
- UI: `https://<web>.onrender.com` → `/recepcion/identificacion`
- Cliente demo: `5512345678`

Notas del plan free:

- El API se duerme tras ~15 min sin tráfico; la primera petición puede tardar ~1 min.
- El disco es efímero: al reiniciar se pierde SQLite/uploads y el seed se vuelve a aplicar al arrancar.
