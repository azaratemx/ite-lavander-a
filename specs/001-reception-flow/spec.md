# Feature Specification: Flujo de recepción (reception-flow)

**Feature Branch**: `001-reception-flow`

**Created**: 2026-07-30

**Status**: Draft

**Input**: User description: "Feature 1 — reception-flow (Flujo de recepción) de Premium Laundry: MVP del flujo de recepción en mostrador (concierge POS) con stepper Identificación → Registro de Prendas → Resumen y Personalización → Confirmación e Impresión; alcance POS de creación de orden, registro de prendas, trazabilidad, aceptación, captura secuencial/upselling, etiquetas y fotografías; cliente mínimo por teléfono; fuera de alcance panel, perfil/WhatsApp, producción, carga y devoluciones."

## Clarifications

### Session 2026-07-30

- Q: ¿Qué evidencia fotográfica es obligatoria para confirmar el pedido? → A: Mínimo 1 foto por cada prenda (opción B)
- Q: Al confirmar un pedido, ¿qué etiquetas MUST generarse? → A: Pedido + prenda + bolsa (tres niveles siempre) (opción C)
- Q: ¿Cómo MUST registrarse la aceptación del cliente para confirmar? → A: Firma digital obligatoria en pantalla (opción B)
- Q: ¿Hasta dónde MUST sobrevivir el borrador de recepción? → A: Local en el dispositivo (sin servidor); sobrevive recarga (opción D)
- Q: ¿Qué regla MUST aplicar al teléfono del cliente en recepción? → A: 10–15 dígitos (E.164 sin `+`); único en el sistema (opción C)
- Q: Además del numpad en pantalla, ¿MUST aceptarse teclado físico al capturar el teléfono en Identificación de Cliente? → A: Sí. Dígitos 0–9 (respetando 10–15), Backspace elimina el último dígito, Enter dispara buscar cliente si el teléfono es válido. Solo aplica mientras se captura el teléfono (no durante el nombre en alta). Mejora de UX de US1; no es user story nueva.
- Q: En Evidencias y Daños (Registro), ¿cómo MUST marcarse daños, incidencias y fotos? → A: (A) Marcado libre en cualquier punto del diagrama (coordenadas relativas), no solo hotspots fijos; se pueden eliminar marcadores. (B) N fotos de evidencia por prenda (mín. 1; sin techo artificial de 3). (C) Tipos de incidencia seleccionables y asociados a cada daño. (D) Múltiples daños por prenda (tipo + ubicación si hay diagrama + notas opcionales). Daños opcionales; fotos mín. 1. Mejora de US1 / FR-004+FR-012; no es user story nueva.
- Q: En Confirmación, ¿qué MUST imprimirse con Imprimir Todo / Reimprimir? → A: Solo el contenido de la(s) etiqueta(s) (sin chrome: sidebar, stepper, botones de la página). Reimprimir MUST disparar un job de esa etiqueta; MUST NOT indicar éxito si el job no se disparó. Éxito razonable en demo = job de impresión disparado (el usuario puede cancelar el diálogo del SO). Mejora de US2 / FR-011; no es user story nueva.
- Q: ¿Las etiquetas impresas MUST incluir código de barras real del código de trazabilidad? → A: Sí. CODE128 (o QR equivalente) visible en preview/impresión y en las cards de Confirmación; no bastan barras decorativas ni solo texto. Fallo de generación = error visible, no éxito. Mejora de US2 / FR-010+FR-020; no es user story nueva.
- Q: ¿El diagrama de daños MUST variar según el tipo de prenda? → A: Sí. Cada tipo/familia con diagrama habilitado MUST mostrar su silueta correspondiente. Sin diagrama (p. ej. Abrigo) mantiene flujo sin mapa. Al cambiar tipo se actualiza el diagrama y se limpian marcadores previos. Mejora US1 / FR-004; no es user story nueva.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Recepción end-to-end de pedido (Priority: P1)

Un miembro del personal de concierge en mostrador inicia una recepción, identifica o crea un cliente por teléfono, registra una o más prendas de forma guiada (atributos, daños, evidencias fotográficas y servicios/modificadores), completa datos del pedido y personalización de entrega, obtiene la aceptación del cliente y confirma el pedido generando etiquetas con códigos de seguimiento. El pedido queda en estado inicial de recepción ("Recibido").

**Why this priority**: Es el valor central del aplicativo tienda; sin este flujo no hay operación de recepción premium.

**Independent Test**: Completar una recepción demo con seed data desde identificación hasta confirmación e impresión, verificando que el pedido persiste con cliente, prendas, servicios, aceptación y etiquetas.

**Acceptance Scenarios**:

1. **Given** el concierge abre el flujo de recepción, **When** ingresa un teléfono válido (10–15 dígitos) de un cliente existente y selecciona continuar, **Then** el cliente queda asociado a la sesión de recepción y avanza al registro de prendas.
2. **Given** el concierge está capturando el teléfono en Identificación (numpad en pantalla disponible), **When** usa el teclado físico (dígitos 0–9, Backspace y Enter con teléfono válido), **Then** el teléfono se actualiza igual que con el numpad y Enter dispara la búsqueda de cliente; esto no aplica mientras escribe el nombre en el alta.
3. **Given** el teléfono válido no corresponde a un cliente existente, **When** el concierge completa los datos mínimos de alta y continúa, **Then** se crea el cliente con teléfono único y avanza al registro de prendas.
4. **Given** hay un cliente seleccionado, **When** el concierge registra al menos una prenda con tipo, atributos relevantes, al menos una evidencia fotográfica por prenda y servicio(s) (incluyendo modificadores ofrecidos por familia de prenda cuando apliquen), **Then** la(s) prenda(s) quedan en el pedido en borrador.
5. **Given** el concierge está en Evidencias y Daños con diagrama disponible, **When** selecciona un tipo de incidencia, marca uno o más puntos libres en el diagrama y agrega más de tres fotos, **Then** cada daño queda listado con su tipo/ubicación, las fotos se acumulan sin límite artificial de tres, y al agregar la prenda el borrador conserva daños y evidencias.
6. **Given** el concierge está en Registro, **When** selecciona Camisa, luego Traje y luego Vestido, **Then** el diagrama de daños mostrado es distinto en cada caso; si tenía marcadores al cambiar de tipo, se limpian y el mapa corresponde al nuevo tipo.
7. **Given** hay prendas en el pedido, **When** el concierge define cantidades/precios efectivos, fecha prometida, prioridad, observaciones y opciones de personalización de entrega (ventana, fragancia, empaque según pantallas de referencia), **Then** el resumen refleja esos datos antes de confirmar.
8. **Given** el resumen está completo, **When** el cliente captura su firma digital en pantalla y el concierge confirma, **Then** el pedido se registra en estado "Recibido", se generan etiquetas de pedido, de cada prenda y de bolsa, y se muestra la confirmación de pedido registrado.
9. **Given** falla la captura de una foto o la impresión de una etiqueta, **When** ocurre el error, **Then** el sistema muestra un mensaje accionable en español y no pierde en silencio el resto de datos ya capturados en la sesión.

---

### User Story 2 - Trazabilidad e impresión de etiquetas (Priority: P2)

Tras (o como parte de) confirmar un pedido, el concierge puede ver los códigos asignados a pedido y/o prenda y reimprimir la etiqueta del pedido recién creado.

**Why this priority**: La trazabilidad operativa y el etiquetado son requisitos explícitos de la matriz POS y habilitan el seguimiento interno.

**Independent Test**: Sobre un pedido recién confirmado, visualizar códigos de pedido/prenda y ejecutar reimpresión de etiqueta con resultado visible (éxito o error en español).

**Acceptance Scenarios**:

1. **Given** un pedido confirmado, **When** el concierge consulta la confirmación, **Then** ve identificadores con código de barras/QR real (no decorativo) a nivel pedido, prenda y bolsa, coherente con el código de cada etiqueta.
2. **Given** un pedido confirmado, **When** solicita reimprimir una etiqueta (pedido, prenda o bolsa), **Then** el sistema dispara un job de impresión de esa etiqueta concreta (sin chrome de la app) incluyendo barcode/QR del código de trazabilidad, actualiza el estado de reimpresión cuando aplique, e indica éxito o fallo de forma visible; MUST NOT indicar éxito si el job no se disparó o si falla la generación del barcode.
3. **Given** un pedido confirmado con varias etiquetas, **When** usa Imprimir Todo, **Then** el job/preview de impresión contiene solo el contenido de las etiquetas del pedido (no sidebar, stepper ni botones) y cada etiqueta muestra barcode/QR además del código en texto.
4. **Given** un pedido con N prendas se confirma, **When** finaliza la confirmación, **Then** existen N etiquetas de prenda, 1 etiqueta de pedido y 1 etiqueta de bolsa disponibles para impresión/reimpresión.

---

### User Story 3 - Retomar o descartar borrador de recepción (Priority: P3)

Si el concierge interrumpe el stepper a mitad del flujo, puede retomar la sesión de recepción en curso o descartarla de forma explícita, sin pérdida silenciosa de lo capturado.

**Why this priority**: El mostrador se interrumpe con frecuencia; preservar el borrador evita retrabajo y pérdida de evidencias.

**Independent Test**: Iniciar una recepción, capturar cliente y al menos una prenda, recargar el navegador, reabrir el flujo y elegir retomar (datos intactos) o descartar (sesión limpia).

**Acceptance Scenarios**:

1. **Given** existe un borrador de recepción con cliente y al menos una prenda guardado localmente, **When** el concierge recarga el navegador y reabre el flujo de recepción, **Then** se le ofrece retomar o descartar el borrador.
2. **Given** elige retomar, **When** continúa, **Then** recupera el mismo paso lógico del stepper y los datos ya capturados.
3. **Given** elige descartar, **When** confirma el descarte, **Then** la sesión queda limpia para una nueva recepción y no se crea un pedido confirmado a partir del borrador descartado.

---

### Edge Cases

- Teléfono inválido o incompleto (fuera de 10–15 dígitos): no se avanza; se indica corrección en español. Enter en teclado físico no dispara búsqueda si el teléfono aún no es válido.
- Teclado físico fuera del contexto de captura de teléfono (p. ej. escribiendo el nombre en alta): las teclas 0–9 / Backspace / Enter MUST NOT alterar el buffer del teléfono ni disparar búsqueda.
- Teclado físico con teléfono ya en el máximo (15 dígitos): dígitos adicionales MUST ignorarse; Backspace sigue eliminando el último dígito.
- Teléfono duplicado al crear cliente: no se crea otro registro; se ofrece usar el cliente existente.
- Cliente encontrado pero datos mínimos incompletos para operación: se solicita completar antes de continuar.
- Intento de confirmar sin prendas, sin servicio, sin fecha prometida, sin firma digital de aceptación o con alguna prenda sin al menos una foto: bloqueado con mensaje claro.
- Firma vacía o trazo insuficiente: no se acepta; se solicita volver a firmar.
- Múltiples prendas con distintas familias: el upselling/modificadores se ofrecen según la prenda en captura, no de forma genérica incorrecta.
- Fallo de almacenamiento de evidencia fotográfica: mensaje accionable; la prenda no se marca como “con evidencia completa” hasta que la foto quede asociada.
- Daños en diagrama: cero daños es válido (daños opcionales); mínimo una foto sigue siendo obligatorio. Eliminar un marcador no debe afectar fotos ni notas generales. Clic en un marcador existente lo elimina (o acción explícita de borrar). Sin diagrama para la categoría: no se obliga mapeo; se informa claramente.
- Cambio de tipo de prenda con marcadores previos: MUST limpiar marcadores del diagrama anterior y mostrar el diagrama del nuevo tipo. Tipo con diagrama habilitado pero sin asset específico: fallback a diagrama genérico sin romper el flujo.
- Más de tres fotos: permitidas; quitar una foto del borrador local no debe borrar las demás.
- Fallo de impresión: el pedido puede quedar confirmado si ya se registró, pero el fallo de impresión debe ser visible y permitir reintento (US2).
- Impresión bloqueada (p. ej. ventanas emergentes): mensaje accionable en español; no indicar “impresa correctamente”.
- Reimprimir una etiqueta: el job MUST contener solo esa etiqueta; Imprimir Todo incluye todas las del pedido en un job aislado del chrome.
- Cancelación del diálogo de impresión del SO: el sistema puede reportar que el job fue disparado; MUST NOT afirmar “completada en impresora” si no hay confirmación del dispositivo.
- Código de barras en impresión: MUST permanecer visible aunque “gráficos de fondo” estén desactivados (p. ej. SVG, no solo backgrounds CSS). Fallo o código vacío/inválido para generar barcode → error en español; no éxito.
- Dos borradores: solo un borrador activo de recepción por dispositivo/navegador; al iniciar otro se ofrece resolver el existente.
- Cambio de equipo o borrado de datos locales del navegador: el borrador no está disponible (comportamiento esperado al ser solo local).
- Pedido confirmado no debe poder editarse como borrador en este feature (cambios de producción/excepciones son otros features).

## Requirements *(mandatory)*

### Scope Classification *(mandatory for Premium Laundry)*

| ID | Module (Clientes / POS / Other) | Class (existing/improved \| expansion) | Screen ref (`Requerimientos/pantallas/...` or N/A) |
|----|----------------------------------|----------------------------------------|-----------------------------------------------------|
| FR-001 | Clientes (mínimo) | existing/improved | `identificaci_n_de_cliente_consistente_premium_laundry/` |
| FR-002 | Clientes (mínimo) | existing/improved | `identificaci_n_de_cliente_consistente_premium_laundry/` |
| FR-003 | POS | existing/improved | `registro_de_prendas_consistente_premium_laundry/` |
| FR-004 | POS | existing/improved | `registro_de_prendas_consistente_premium_laundry/` |
| FR-005 | POS | expansion | `registro_de_prendas_consistente_premium_laundry/` |
| FR-006 | POS | expansion | `registro_de_prendas_consistente_premium_laundry/` |
| FR-007 | POS | existing/improved | `resumen_de_orden_consistente_premium_laundry/` |
| FR-008 | POS | existing/improved | `resumen_de_orden_consistente_premium_laundry/` |
| FR-009 | POS | existing/improved | `confirmaci_n_e_impresi_n_consistente_premium_laundry/` |
| FR-010 | POS | existing/improved | `confirmaci_n_e_impresi_n_consistente_premium_laundry/` |
| FR-011 | POS | expansion | `confirmaci_n_e_impresi_n_consistente_premium_laundry/` |
| FR-012 | POS | expansion | N/A (comportamiento de sesión) |
| FR-013 | Other (shell mínimo) | existing/improved | pantallas del flujo (shell compartido) |
| FR-014 | POS | existing/improved | N/A |
| FR-018 | Clientes (mínimo) | existing/improved | `identificaci_n_de_cliente_consistente_premium_laundry/` |
| FR-019 | POS | existing/improved | `registro_de_prendas_consistente_premium_laundry/` |
| FR-020 | POS | existing/improved | `confirmaci_n_e_impresi_n_consistente_premium_laundry/` |
| FR-021 | POS | existing/improved | `confirmaci_n_e_impresi_n_consistente_premium_laundry/` |
| FR-022 | POS | existing/improved | `registro_de_prendas_consistente_premium_laundry/` |

### Functional Requirements

- **FR-001** *[existing/improved]*: El sistema MUST permitir buscar y seleccionar un cliente por número de teléfono (entrada tipo teclado numérico en pantalla) para asociarlo a la recepción. El teléfono MUST validarse como 10–15 dígitos numéricos (formato E.164 sin prefijo `+`).
- **FR-002** *[existing/improved]*: El sistema MUST permitir crear un cliente con datos mínimos (al menos teléfono y nombre) cuando no exista coincidencia, antes de continuar el flujo. El teléfono MUST ser único en el sistema; al crear, un teléfono ya existente MUST rechazarse o resolverse ofreciendo seleccionar el cliente existente.
- **FR-003** *[existing/improved]*: El sistema MUST permitir registrar prendas con tipo, color, marca, talla, material, daños previos, manchas y demás atributos definidos en el formulario de recepción.
- **FR-004** *[existing/improved]*: El sistema MUST soportar mapeo de daños sobre diagrama de prenda cuando la categoría lo contemple, permitiendo marcar cualquier punto del área del diagrama (coordenadas libres), no solo puntos predefinidos. El diagrama mostrado MUST corresponder al tipo/familia según FR-022.
- **FR-005** *[expansion]*: El sistema MUST guiar la captura de prenda/servicio de forma secuencial (paso a paso) dentro del stepper de recepción.
- **FR-006** *[expansion]*: El sistema MUST ofrecer modificadores o servicios adicionales (upselling) según la prenda o familia de prenda en captura.
- **FR-007** *[existing/improved]*: El sistema MUST crear un pedido (orden de servicio) asociando cliente, prendas, servicios, cantidades, precios, fecha prometida, prioridad y observaciones.
- **FR-008** *[existing/improved]*: El sistema MUST permitir personalizar la entrega del pedido con ventana de entrega, fragancia exclusiva y empaque de regalo según las pantallas de resumen.
- **FR-009** *[existing/improved]*: El sistema MUST registrar la aceptación del cliente mediante firma digital obligatoria capturada en pantalla antes de considerar la recepción completamente confirmada. Un checkbox u otra evidencia sin firma MUST NOT bastar por sí solos.
- **FR-010** *[existing/improved]*: El sistema MUST asignar identificadores de trazabilidad (código de barras/QR u equivalente) al pedido, a cada prenda y a la bolsa del pedido. La representación visual/impresa de esos identificadores MUST cumplir FR-021.
- **FR-011** *[expansion]*: Al confirmar, el sistema MUST generar siempre tres niveles de etiquetas imprimibles: (1) etiqueta de pedido, (2) una etiqueta por cada prenda y (3) etiqueta de bolsa. MUST permitir reimpresión de cualquiera de estos niveles tras la confirmación; fallos de impresión MUST mostrarse en español de forma accionable. La impresión/reimpresión MUST limitarse al contenido de etiqueta(s) según FR-020.
- **FR-012** *[expansion]*: El sistema MUST capturar y asociar fotografías de evidencia a cada prenda (roles sugeridos: frontal, detalle, etiqueta/tag, daños/manchas). MUST exigir como mínimo una foto asociada por cada prenda antes de permitir confirmar el pedido; MUST NOT limitar artificialmente a tres fotos por prenda. Fallos de captura/almacenamiento MUST ser visibles y accionables en español.
- **FR-013** *[existing/improved]*: El flujo MUST presentarse como stepper obligatorio Identificación → Registro de Prendas → Resumen y Personalización → Confirmación e Impresión, dentro del shell de aplicación (navegación lateral/superior) consistente con las pantallas de referencia.
- **FR-014** *[existing/improved]*: Al confirmar la recepción, el pedido MUST quedar en estado inicial "Recibido" (o etiqueta equivalente en español de negocio); este feature MUST NOT implementar el ciclo completo de producción ni excepciones operativas posteriores.
- **FR-015** *[expansion]*: El sistema MUST permitir retomar o descartar explícitamente un borrador de recepción en curso. El borrador MUST persistirse de forma local en el dispositivo (sin requerir servidor para su supervivencia) y MUST sobrevivir recarga del navegador. MUST NOT perder en silencio datos ya capturados en el borrador activo. El pedido confirmado SÍ MUST persistirse en el sistema de negocio (servidor).
- **FR-016**: Toda la interfaz orientada al concierge MUST usar copy en español y términos de dominio: cliente, prenda, pedido, evidencia fotográfica, daño, mancha, etiqueta, código, aceptación.
- **FR-017**: El sistema MUST impedir confirmar un pedido sin cliente asociado, sin al menos una prenda con servicio, sin fecha prometida, sin firma digital de aceptación del cliente, o si alguna prenda del pedido carece de al menos una evidencia fotográfica asociada.
- **FR-018** *[existing/improved]*: Además del numpad en pantalla, mientras el concierge está capturando el teléfono en Identificación de Cliente, el sistema MUST aceptar entrada por teclado físico: dígitos 0–9 (respetando el límite de 10–15 dígitos), Backspace para eliminar el último dígito, y Enter para disparar la búsqueda de cliente cuando el teléfono sea válido. Esta entrada MUST NOT aplicarse mientras se escribe el nombre (u otros campos) en el alta de cliente.
- **FR-019** *[existing/improved]*: En Evidencias y Daños, el sistema MUST permitir marcar daños en cualquier punto del diagrama (coordenadas libres), asociar un tipo de incidencia seleccionable a cada daño, y registrar múltiples daños por prenda (cada uno con tipo, ubicación si hay diagrama y notas opcionales). MUST permitir asociar más de tres fotografías de evidencia por prenda (mínimo una). Los daños son opcionales; las fotografías no.
- **FR-020** *[existing/improved]*: En Confirmación e Impresión, al usar Imprimir Todo el sistema MUST generar un job de impresión limitado al contenido de las etiquetas del pedido (sin chrome de la aplicación: navegación, stepper ni botones de la pantalla). Al usar Reimprimir en una etiqueta, MUST generar un job de impresión de esa etiqueta concreta y MUST NOT indicar éxito de impresión si el job no se disparó. Fallos MUST mostrarse en español de forma accionable. En demo, “éxito” significa que el job de impresión fue disparado (el usuario puede cancelar el diálogo del sistema operativo).
- **FR-021** *[existing/improved]*: Cada etiqueta impresa (Imprimir Todo / Reimprimir) MUST incluir un código de barras o QR escaneable/legible que represente el código de trazabilidad de esa etiqueta, visible en el preview de impresión. MUST NOT usar solo decoración visual de barras ni depender únicamente de fondos CSS. La UI de Confirmación MUST mostrar el mismo tipo de representación. Fallos de generación MUST mostrarse en español y MUST NOT indicarse como éxito de impresión.
- **FR-022** *[existing/improved]*: En Evidencias y Daños, el sistema MUST mostrar el diagrama de daños correspondiente al tipo (o familia) de prenda seleccionado cuando el tipo tenga diagrama habilitado. Tipos distintos MUST NOT compartir la misma silueta genérica si existen diagramas específicos. Al cambiar el tipo, MUST actualizar el diagrama y MUST NOT conservar marcadores del diagrama anterior. Tipos sin diagrama MUST informar claramente y permitir registrar daños sin mapa.

### Key Entities *(include if feature involves data)*

- **cliente**: Persona atendida en mostrador; identificador de negocio en este feature: teléfono único de 10–15 dígitos (E.164 sin `+`) más nombre; se asocia al pedido. Historial, lealtad y WhatsApp global quedan fuera de alcance.
- **prenda**: Artículo recibido; atributos (tipo, color, marca, talla, material), daños/manchas, evidencias fotográficas, servicios/modificadores y código de trazabilidad opcional/requerido según reglas de etiquetado.
- **pedido / orden de servicio**: Agrupa cliente, prendas, importes, fecha prometida, prioridad, observaciones, personalización de entrega, aceptación, etiquetas e identificadores; estado inicial "Recibido" al confirmar.
- **servicio / modificador**: Prestación o adicional aplicable a una prenda o familia; incluye precio y cantidad.
- **evidencia fotográfica**: Foto asociada a una prenda con tipo/rol opcional (frontal, detalle, tag, daño/mancha); mínimo una por prenda para confirmar.
- **etiqueta**: Artefacto imprimible con código (barras/QR); al confirmar siempre existen niveles pedido, prenda (una por prenda) y bolsa.
- **bolsa**: Unidad de empaque del pedido en recepción; tiene identificador y etiqueta propia además del pedido y las prendas.
- **aceptación**: Registro de conformidad del cliente mediante firma digital en pantalla, asociada al pedido y a las condiciones de recepción.
- **borrador de recepción**: Sesión no confirmada del stepper con datos parciales recuperables o descartables; almacenamiento local en el dispositivo (sobrevive recarga); no depende del servidor hasta la confirmación del pedido.

### Out of Scope

- Feature 2 `control-panel`: métricas, actividad reciente rica, salud de maquinaria.
- Feature 3 `client-profile`: historial completo, lealtad/beneficios, identificador global WhatsApp multi-sucursal.
- Feature 4 `production-status`: ciclo producción → listo → entrega y excepciones.
- Feature 5 `workload`: carga de trabajo por área/proceso/sucursal.
- Feature 6 `returns`: devoluciones y prendas no reclamadas.
- Flota/ruteo, chat concierge, app consumidor, multi-tenant SaaS.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un concierge entrenado completa una recepción típica (1 cliente, 1–3 prendas con evidencia y aceptación) en menos de 8 minutos en ambiente de demostración.
- **SC-002**: El 100% de los pedidos confirmados en prueba tienen cliente, al menos una prenda con servicio, fecha prometida, firma digital de aceptación, estado "Recibido", al menos una foto por cada prenda, y etiquetas generadas de pedido, de cada prenda y de bolsa.
- **SC-003**: En pruebas de interrupción con recarga del navegador, el 100% de los borradores locales con datos capturados ofrecen retomar o descartar; no se observa pérdida silenciosa de prendas o fotos ya aceptadas en el borrador del mismo dispositivo.
- **SC-004**: En escenarios de fallo forzado de foto o impresión, el usuario recibe mensaje en español y puede reintentar la acción fallida sin reinstaurar todo el pedido desde cero.
- **SC-005**: Revisores de negocio reconocen paridad visual razonable (layout, stepper y shell) con las pantallas de identificación, registro, resumen y confirmación en `Requerimientos/pantallas/` en al menos 4 de 5 criterios de revisión acordados.
- **SC-006**: Una demo con datos semilla permite ejecutar de punta a punta Identificación → Confirmación sin configuración manual adicional más allá de iniciar el entorno de demo.

## Assumptions

- El usuario actor es personal de concierge/mostrador autenticado de forma básica (mecanismo exacto de auth se define en planificación; no bloquea el flujo funcional descrito).
- Existe un catálogo mínimo semilla de tipos de prenda, servicios, modificadores, fragancias y opciones de empaque para demo.
- Precios pueden provenir de tarifas semilla; no se requiere motor complejo de promociones ni lealtad en este feature.
- La impresión física puede simularse (adaptador) siempre que el contenido de la etiqueta y el resultado (éxito/error) sean reales a nivel de negocio.
- El almacenamiento de fotos puede usar un adaptador de demo siempre que la asociación evidencia↔prenda/pedido sea real.
- Solo un borrador activo de recepción por puesto/navegador de mostrador; el borrador es local al dispositivo (p. ej. almacenamiento del navegador) y sobrevive recarga; no se sincroniza entre equipos distintos en este feature.
- Fotos capturadas en borrador pueden guardarse como referencias/local stubs compatibles con el adaptador de evidencia; al confirmar deben quedar asociadas de forma durable al pedido/prenda en el sistema.
- La entrada al flujo puede ser una ruta directa o acción “Nueva recepción”; el panel ejecutivo completo es otro feature.
- Multi-sucursal avanzada e identidad WhatsApp global no se requieren para cerrar este feature; el teléfono (10–15 dígitos, único) identifica al cliente en el sistema actual.
- Las pantallas HTML en `Requerimientos/pantallas/` y el design system Lujo y Pureza son la referencia de UX/UI para paridad visual.
