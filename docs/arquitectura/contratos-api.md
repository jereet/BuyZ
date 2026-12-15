# Contratos de API REST (`packages/contracts` ↔ `apps/api`)

> Especificación de endpoints HTTP, autorización, DTOs y errores del monolito modular (`apps/api`). Todas las rutas se versionan bajo `/api/v1` y los tipos viven en `packages/contracts`.
>
> Ver [componentes-y-modulos.md](./componentes-y-modulos.md) para detalles sobre las responsabilidades de cada módulo. Ver [modelo-de-datos.md](../datos/modelo-de-datos.md) para detalles sobre las entidades persistidas. Ver [contratos-eventos-realtime-workers.md](./contratos-eventos-realtime-workers.md) para detalles sobre eventos de dominio, WebSockets y jobs asíncronos disparados por la API.

---

## 1. Convenciones Generales

- **Autenticación:** Header `Authorization: Bearer <accessToken>`.
- **Autorización por grupo:** En toda ruta `/groups/:groupId/*`, el guard verifica que el usuario autenticado tenga membresía `ACTIVE` en `:groupId`. Las rutas administrativas (aprobar/rechazar solicitudes) requieren rol `CREATOR`.
- **Formato de dinero:** Entero en centavos (`totalCents: number`).
- **Formato de error estándar:**
```json
{
  "error": {
    "code": "GROUP_MEMBERSHIP_REQUIRED",
    "message": "No pertenecés como miembro activo a este grupo.",
    "details": {}
  }
}
```
- **Códigos HTTP usados:** `200`, `201`, `202` (jobs async Fase 3), `204`, `400`, `401`, `403`, `404`, `409` (conflictos de versión / código duplicado / cierre inválido), `422`.

---

## 2. M1 — Identidad y Perfiles

| Método | Ruta | Fase | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Fase 1 | Crea cuenta y devuelve tokens + perfil. |
| `POST` | `/auth/login` | Fase 1 | Autentica usuario y devuelve tokens + perfil. |
| `POST` | `/auth/refresh` | Fase 1 | Renueva `accessToken`. |
| `GET` | `/users/me` | Fase 1 | Obtiene perfil actual (incluye `paymentAlias` / `paymentCbu` en Fase 2). |
| `PATCH` | `/users/me` | Fase 1 / 2 | Actualiza nombre/avatar (`Fase 1`) y `paymentAlias` / `paymentCbu` (`Fase 2`). |
| `POST` | `/users/me/push-tokens` | Fase 1 | Registra token push del dispositivo (`token`, `platform`). |
| `DELETE` | `/users/me/push-tokens/:token` | Fase 1 | Desactiva token push al cerrar sesión. |

**Ejemplo `PATCH /users/me` (`[Fase 2]` datos de pago):**
```json
// Request
{
  "displayName": "Sofía",
  "paymentAlias": "sofia.casa.mp",
  "paymentCbu": "0000003100012345678901"
}
```

---

## 3. M2 — Grupos y Permisos

| Método | Ruta | Rol | Fase | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/groups` | Auth | Fase 1 | Lista todos los grupos del usuario (activos y solicitudes pendientes propias) para soporte multi-grupo. |
| `POST` | `/groups` | Auth | Fase 1 | Crea grupo, asigna al usuario como `CREATOR`/`ACTIVE`, genera `inviteCode` y crea período abierto inicial + taxonomía base. |
| `POST` | `/groups/join` | Auth | Fase 1 | Solicita ingreso por `inviteCode` (código o extraído del enlace). Crea membresía en estado `PENDING`. |
| `GET` | `/groups/:groupId` | `ACTIVE` | Fase 1 | Detalle del grupo, `inviteCode`, integrantes activos y (si es `CREATOR`) solicitudes pendientes. |
| `POST` | `/groups/:groupId/requests/:memberId/approve` | `CREATOR` | Fase 1 | Aprueba ingreso (`PENDING` → `ACTIVE`). |
| `POST` | `/groups/:groupId/requests/:memberId/reject` | `CREATOR` | Fase 1 | Rechaza ingreso (`PENDING` → `REJECTED`). |
| `POST` | `/groups/:groupId/leave` | `ACTIVE` | Fase 1 | Permite al integrante salir del grupo (`status = 'LEFT'`). |

**Ejemplo `GET /groups/:groupId` (Response):**
```json
{
  "id": "019...",
  "name": "Casa",
  "inviteCode": "BUYZ-492K",
  "inviteLink": "https://buyz.app/join/BUYZ-492K",
  "myRole": "CREATOR",
  "members": [
    { "userId": "u1", "displayName": "Sofía", "avatarUrl": null, "role": "CREATOR" },
    { "userId": "u2", "displayName": "Lucas", "avatarUrl": null, "role": "MEMBER" }
  ],
  "pendingRequests": [
    { "memberId": "m3", "userId": "u3", "displayName": "Martín", "requestedAt": "2026-12-14T22:00:00Z" }
  ]
}
```

---

## 4. M3 — Organización y Taxonomía

| Método | Ruta | Rol | Fase | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/groups/:groupId/taxonomy` | `ACTIVE` | Fase 1 | Devuelve `categories[]` y `storesAisles[]` ordenados del grupo. |
| `POST` | `/groups/:groupId/categories` | `ACTIVE` | Fase 1 | Crea categoría personalizable (`name`, `icon`, `sortOrder`). |
| `PATCH` | `/groups/:groupId/categories/:categoryId` | `ACTIVE` | Fase 1 | Edita nombre, ícono, orden o archiva categoría. |
| `POST` | `/groups/:groupId/stores-aisles` | `ACTIVE` | Fase 1 | Crea comercio o pasillo (`name`, `sortOrder`). |
| `PATCH` | `/groups/:groupId/stores-aisles/:storeAisleId` | `ACTIVE` | Fase 1 | Edita o archiva comercio/pasillo. |

---

## 5. M4 — Lista de Compras (y Coordinación de Compra Transaccional)

| Método | Ruta | Rol | Fase | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/groups/:groupId/items` | `ACTIVE` | Fase 1 | Lista ítems pendientes y *"Comprados hoy"*. Filtros query: `categoryId`, `storeAisleId`, `includePurchasedToday=true`. |
| `POST` | `/groups/:groupId/items` | `ACTIVE` | Fase 1 / 2 | Agrega ítem. En Fase 1: `name`, `quantity`, `unit`, `categoryId`, `storeAisleId`, `urgency?` (default `NORMAL`). En Fase 2: `preferredBrand?`, `notes?`, `referencePhotoKey?`. |
| `PATCH` | `/groups/:groupId/items/:itemId` | `ACTIVE` | Fase 1 / 2 | Edita atributos del ítem (soporta `version` para concurrencia). |
| `DELETE` | `/groups/:groupId/items/:itemId` | `ACTIVE` | Fase 1 | Elimina (soft-delete) un ítem. |
| `POST` | `/groups/:groupId/items/purchase` | `ACTIVE` | Fase 1 / 2 | **Caso de uso coordinador (`ComprarItemsUseCase`)**: marca 1 ítem, varios o *"todos los pendientes"* (`purchaseAllPending: true`) como comprados y, si se envía precio opcional, crea el gasto (M6) y registra historial de precios (M7 en Fase 2) dentro de una **única transacción SQL**. |
| `POST` | `/groups/:groupId/items/:itemId/unpurchase` | `ACTIVE` | Fase 1 | Deshace un tachado accidental (`PURCHASED` → `PENDING`). |
| `POST` | `/groups/:groupId/uploads/presign` | `ACTIVE` | Fase 2 / 3 | Devuelve URL firmada de S3/MinIO para subir foto de referencia (M4), comprobante (M8) o captura (M11/M12/M13). |

**Contrato `POST /groups/:groupId/items/purchase`:**
```json
// Request
{
  "itemIds": ["item-1", "item-2"],
  "purchaseAllPending": false,
  "expense": {
    "totalCents": 1450000,
    "storeAisleId": "store-super",
    "categoryId": "cat-super",
    "itemPrices": [
      { "itemId": "item-1", "priceCents": 650000 },
      { "itemId": "item-2", "priceCents": 800000 }
    ]
  }
}
// Nota: el objeto "expense" es completamente opcional (si se omite, solo tacha los ítems).
```

---

## 6. M5 — Coordinación en Vivo `[Fase 2]`

| Método | Ruta | Rol | Fase | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/groups/:groupId/coordination` | `ACTIVE` | Fase 2 | Devuelve sesiones activas de *"Estoy comprando"* en el grupo. |
| `POST` | `/groups/:groupId/coordination/shopping-mode/start` | `ACTIVE` | Fase 2 | Activa modo *"Estoy comprando"* (`storeAisleId?`), emite evento para notificación inmediata (M9) y WebSocket (M10). |
| `POST` | `/groups/:groupId/coordination/shopping-mode/stop` | `ACTIVE` | Fase 2 | Finaliza modo *"Estoy comprando"*. |
| `POST` | `/groups/:groupId/items/:itemId/assign` | `ACTIVE` | Fase 2 | Asigna un ítem pendiente al usuario actual (*"Me encargo yo"*). |
| `DELETE` | `/groups/:groupId/items/:itemId/assign` | `ACTIVE` | Fase 2 | Libera la asignación del ítem. |

---

## 7. M6 — Registro de Gastos

| Método | Ruta | Rol | Fase | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/groups/:groupId/expenses` | `ACTIVE` | Fase 1 | Historial cronológico de gastos filtrable por `periodId` o rango `from`/`to`. Incluye resumen del período (total grupal, aportes por integrante y balance personal del usuario autenticado). |
| `POST` | `/groups/:groupId/expenses` | `ACTIVE` | Fase 1 / 2 | Crea gasto suelto (sin pasar por lista). Fase 1: `splitType = 'EQUAL'`. Fase 2: `CUSTOM_EXCLUSION` (con `participantUserIds[]` o `shares[]`) o `PERSONAL`. |
| `PATCH` | `/groups/:groupId/expenses/:expenseId` | `ACTIVE` | Fase 1 / 2 | Edita monto, descripción, categoría, comercio o participantes (si el período sigue `OPEN`). |
| `DELETE` | `/groups/:groupId/expenses/:expenseId` | `ACTIVE` | Fase 1 | Elimina gasto erróneo (si el período sigue `OPEN`). |

---

## 8. M7 — Historial de Precios `[Fase 2]`

| Método | Ruta | Rol | Fase | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/groups/:groupId/price-history` | `ACTIVE` | Fase 2 | Consulta evolución de precios filtrando por `query` (nombre normalizado), `barcode` (`[Fase 3]`) y opcionalmente `storeAisleId`. Devuelve serie ordenada cronológicamente + último precio + mínimo/máximo por comercio. |

---

## 9. M8 — Cierres y Liquidación de Deudas

| Método | Ruta | Rol | Fase | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/groups/:groupId/periods` | `ACTIVE` | Fase 1 | Lista período activo (`OPEN`) y períodos cerrados (`CLOSED`). |
| `POST` | `/groups/:groupId/periods/preview-close` | `ACTIVE` | Fase 1 / 2 | Calcula en vivo el resumen de cierre para el período actual o un rango libre (`from`, `to`): total por integrante, saldos netos y transferencias sugeridas (partes iguales en Fase 1; algoritmo de mínima cantidad de transferencias + excepciones/personales en Fase 2). |
| `POST` | `/groups/:groupId/periods/close` | `ACTIVE` | Fase 1 / 2 | Confirma el cierre del período, genera las `settlement_transfers`, archiva el período y abre uno nuevo en `$0`. |
| `GET` | `/groups/:groupId/periods/:periodId/settlements` | `ACTIVE` | Fase 1 / 2 | Lista transferencias del período cerrado. En Fase 2 incluye `toUser.paymentAlias`, `toUser.paymentCbu`, estado (`PENDING`/`SENT`/`CONFIRMED`) y `receiptProofUrl`. |
| `POST` | `/groups/:groupId/settlements/:transferId/mark-sent` | Deudor | Fase 2 | Marca transferencia como *"Enviada"* con `receiptProofKey?` opcional. |
| `POST` | `/groups/:groupId/settlements/:transferId/confirm` | Acreedor | Fase 2 | Marca transferencia como *"Confirmada"*. |

---

## 10. M10 — Sincronización Offline (Batch Sync) `[Fase 2]`

| Método | Ruta | Rol | Fase | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/groups/:groupId/sync/push` | `ACTIVE` | Fase 2 | Recibe un lote ordenado de mutaciones generadas sin conexión (`mutations[]` con `mutationId`, `operation`, `baseVersion`, `payload`) y devuelve por cada una `APPLIED`, `DUPLICATE` o `CONFLICT` + estado autoritativo. |
| `GET` | `/groups/:groupId/sync/pull` | `ACTIVE` | Fase 2 | Devuelve cambios delta desde `since` (cursor `lastSyncedAt`) para `shopping_items`, `categories`, `stores_aisles`, `expenses` y `shopping_sessions`. |

---

## 11. M11, M12, M13 — Captura Inteligente e IA `[Fase 3]`

| Método | Ruta | Rol | Fase | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/groups/:groupId/capture/barcode` | `ACTIVE` | Fase 3 | Busca un código de barras escaneado en catálogo local/externo y sugiere nombre, marca y `categoryId` válida de M3. Si no existe, devuelve `{ found: false }` para ofrecer respaldo por foto IA. |
| `POST` | `/groups/:groupId/capture/package-vision` | `ACTIVE` | Fase 3 | Recibe `mediaKey` de foto de envase; encola job `PACKAGE_VISION` (`202 Accepted` + `jobId`). |
| `POST` | `/groups/:groupId/capture/receipt-ocr` | `ACTIVE` | Fase 3 | Recibe `mediaKey` de foto de ticket; encola job `RECEIPT_OCR` (`202 Accepted` + `jobId`). |
| `POST` | `/groups/:groupId/capture/voice-nlp` | `ACTIVE` | Fase 3 | Recibe `mediaKey` de audio dictado; encola job `VOICE_NLP` (`202 Accepted` + `jobId`). |
| `GET` | `/groups/:groupId/capture/jobs/:jobId` | `ACTIVE` | Fase 3 | Consulta estado del job (`QUEUED`, `PROCESSING`, `READY_FOR_REVIEW`, `FAILED`) y el borrador estructurado (`draftPayload`). |
| `POST` | `/groups/:groupId/capture/receipt-ocr/:jobId/confirm` | `ACTIVE` | Fase 3 | **Orquestador M12:** recibe el borrador confirmado/editado por el usuario y en una transacción SQL delega tachado a M4, crea el gasto en M6 y alimenta M7. |
| `POST` | `/groups/:groupId/capture/voice-nlp/:jobId/confirm` | `ACTIVE` | Fase 3 | **Orquestador M13:** inserta en lote en M4 los ítems, cantidades y categorías confirmadas del dictado. |
