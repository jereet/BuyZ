# AGENTS.md — Guía de Arquitectura y Trabajo para Buyz

## 1. Resumen del Proyecto

**Buyz** es una aplicación móvil colaborativa para grupos familiares, convivientes o de amigos que unifica la gestión de listas de compras y la administración de gastos compartidos (alta de necesidades, coordinación en vivo, registro de compras y precios, historial de precios, división de gastos y cierre de períodos).

### Stack Tecnológico
- **Lenguaje:** TypeScript (strict) en todo el monorepo (`pnpm workspaces`).
- **App Móvil (`apps/mobile`):** React Native (Expo), SQLite (`expo-sqlite`) para modo offline, WebSockets, `lucide-react-native`, tipografía `Plus Jakarta Sans` + `Inter`.
- **API Backend (`apps/api`):** Node.js + NestJS estructurado como **monolito modular** sobre **PostgreSQL**, Redis Pub/Sub (WebSockets) y S3/MinIO (archivos).
- **Workers en Segundo Plano (`apps/worker`):** NestJS Worker + **BullMQ** sobre Redis para notificaciones agrupadas (`M9`) y procesamiento asíncrono de captura inteligente (`M11`, `M12`, `M13`).
- **Contratos Compartidos (`packages/contracts`):** DTOs, enums, esquemas de validación y payloads de eventos compartidos entre `mobile`, `api` y `worker`.

### Módulos Funcionales (`M1–M13`)
- **Capa Base:** `M1` Identidad y Perfiles, `M2` Grupos y Permisos, `M3` Organización y Taxonomía.
- **Capa de Compras y Colaboración:** `M4` Lista de Compras, `M5` Coordinación en Vivo.
- **Capa Financiera:** `M6` Registro de Gastos, `M7` Historial de Precios, `M8` Cierres y Liquidación de Deudas.
- **Capa Transversal:** `M9` Motor de Notificaciones, `M10` Sincronización Offline y Tiempo Real.
- **Capa de Captura Inteligente:** `M11` Reconocimiento Híbrido de Envases, `M12` Escaneo de Tickets, `M13` Carga por Voz.

---

## 2. Reglas Arquitectónicas No Negociables

1. **Alcance estricto de la especificación:** No agregar funcionalidades, pantallas, entidades ni integraciones fuera de los módulos y fases definidos sin consultarlo explícitamente.
2. **Monolito modular y frontera de acceso a datos:**
   - Ningún servicio ni caso de uso ejecuta SQL ni accede directamente al cliente de base de datos; todo acceso pasa por el **puerto de repositorio** propio del módulo (`12` repositorios en PostgreSQL, `1` store en Redis para `M9`, `4` repositorios locales SQLite en `M10`).
   - Cada módulo es dueño exclusivo de sus tablas. Ningún módulo puede leer ni escribir tablas ajenas; la colaboración entre módulos ocurre únicamente mediante **fachadas públicas** o **eventos de dominio**.
   - Los flujos compuestos que atraviesan varios módulos (ej. tachar ítems en `M4` + crear gasto en `M6` + registrar precio en `M7`) se ejecutan dentro de una **única transacción SQL** coordinada por `UnitOfWork` desde `apps/api/src/application/`.
3. **Prohibición de dependencias circulares:**
   - **`M4` vs. `M6`:** `M4` nunca importa lógica de `M6` y `M6` nunca muta directamente `M4`. El flujo de compra con precio se resuelve mediante el coordinador `ComprarItemsUseCase` o el evento `shopping.item_purchased_with_price`.
   - **`M9` invertido:** Ningún módulo de negocio (`M2`, `M4`, `M5`, `M8`) conoce a `M9`, tokens push ni la ventana anti-fatiga de 90 segundos. `M9` se suscribe a eventos de dominio.
   - **`M12` como orquestador superior:** Ni `M4` ni `M6` pueden importar nada de `M12`. `M12` consulta `M3`/`M4`, arma un borrador editable y, al confirmarse, delega en `M4`, `M6` y `M7`.
4. **Aislamiento multi-grupo obligatorio:** Toda operación y entidad de negocio (`M3` a `M13`) y todo canal WebSocket (`group:{groupId}`) debe estar acotado por `group_id` y validar membresía en estado `ACTIVE`. Aprobar o rechazar solicitudes de ingreso es exclusivo del rol `CREATOR`.
5. **Precisión financiera y usabilidad móvil:**
   - Todos los montos se persisten y operan en **centavos enteros (`BIGINT`)**, nunca en punto flotante.
   - En UI, los montos usan `Inter Bold` con `tabular-nums`, todo elemento interactivo respeta un área táctil mínima de `44x44px` y el estado `Disabled` nunca usa opacidad sobre colores fuertes.
6. **Proveedores externos desacoplados:** Push (`M9`) y servicios de catálogo/IA/OCR/NLP (`M11–M13`) se integran siempre detrás de puertos/interfaces en `apps/worker/src/providers/`.

---

## 3. Mapa de Documentación

> **Regla previa obligatoria:** Antes de diseñar o implementar cualquier módulo, leé los documentos relevantes en [docs/README.md](docs/README.md).

- Ver [README.md](docs/README.md) para detalles sobre el índice completo de documentación y qué documento consultar según la tarea.
- Ver [stack-y-estructura.md](docs/arquitectura/stack-y-estructura.md) para detalles sobre el stack tecnológico, la distribución física en 3 piezas y la estructura del monorepo.
- Ver [componentes-y-modulos.md](docs/arquitectura/componentes-y-modulos.md) para detalles sobre los 13 módulos (`M1–M13`), dependencias, frontera de repositorios y reglas anti-acoplamiento.
- Ver [diseno-ui.md](docs/arquitectura/diseno-ui.md) para detalles sobre paleta de colores, tipografía, componentes base y pantallas por feature.
- Ver [contratos-api.md](docs/arquitectura/contratos-api.md) para detalles sobre endpoints REST `/api/v1`, permisos, DTOs y errores.
- Ver [contratos-eventos-realtime-workers.md](docs/arquitectura/contratos-eventos-realtime-workers.md) para detalles sobre eventos de dominio, WebSockets por grupo y colas BullMQ.
- Ver [modelo-de-datos.md](docs/datos/modelo-de-datos.md) para detalles sobre tablas PostgreSQL, esquema local SQLite (M10) e inventario de repositorios.
- Ver [BuyZ-diagrama.jpg](docs/diagramas/BuyZ-diagrama.jpg) para detalles sobre el diagrama visual de dependencias entre módulos.

---

## 4. Convenciones de Trabajo por Módulo

### Orden de implementación de un módulo
1. **Contratos primero (`packages/contracts`):** Definir DTOs, esquemas de validación, enums y payloads de eventos antes de implementar API, worker o cliente móvil.
2. **Backend (`apps/api/src/modules/<modulo>`):**
   - Separar explícitamente `controller` (frontera HTTP/validación), `service` / casos de uso (lógica de negocio), `facade` (contrato público para otros módulos) y `repository` (puerto + implementación SQL aislada).
   - Emitir eventos de dominio únicamente después de confirmar la transacción SQL.
   - Proteger rutas con guards de autenticación y membresía de grupo (`ACTIVE` / `CREATOR`).
3. **Workers (`apps/worker/src/queues/<cola>`):** Implementar consumidores idempotentes con política de reintentos acotada y adaptadores externos detrás de interfaces.
4. **App Móvil (`apps/mobile/src/features/<feature>`):** Respetar el espejo de features (`auth`, `groups`, `shopping-list`, `expenses`, `capture`) y reutilizar tokens y componentes de `core/theme` y `core/ui`.
5. **Verificación:** Todo módulo debe incorporar pruebas unitarias de su lógica de negocio (especialmente cálculos financieros, permisos, agrupación anti-fatiga y resolución de conflictos offline) y pruebas de integración de sus contratos.

### Documentación del repositorio
- La documentación describe siempre el **estado final objetivo del sistema** (evitar referencias al estado transitorio del repositorio).
- **No commitear archivos de herramientas de planificación temporal** (por ejemplo `tasks.md`, que debe permanecer en `.gitignore`).
- Al agregar referencias cruzadas entre documentos, usar el formato exacto: `Ver [<archivo>](<ruta>) para detalles sobre <tema>.`
- **Idioma:** documentación, mensajes de UI y commits en **español**, siguiendo **Conventional Commits** (ejemplos: `feat(shopping-list): agregar filtro por pasillo`, `fix(settlements): corregir redondeo en división de gastos`, `docs(arquitectura): actualizar contratos de sincronización`).
