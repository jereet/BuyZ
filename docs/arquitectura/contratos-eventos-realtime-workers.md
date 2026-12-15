# Contratos de Eventos de Dominio, Tiempo Real (WebSockets) y Workers (BullMQ)

> Define la comunicación asíncrona y orientada a eventos que garantiza el desacoplamiento entre módulos (**M4 ↔ M6 ↔ M7**, **M9 invertido**, **M10 tiempo real** y **workers de M9, M11, M12 y M13**).
>
> Ver [componentes-y-modulos.md](./componentes-y-modulos.md) para detalles sobre las reglas anti-acoplamiento circular. Ver [contratos-api.md](./contratos-api.md) para detalles sobre los endpoints HTTP asociados. Ver [modelo-de-datos.md](../datos/modelo-de-datos.md) para detalles sobre el store Redis de M9 y las tablas de captura y sincronización.

---

## 1. Eventos de Dominio Internos (`apps/api`)

Emitidos sobre el bus interno de NestJS (`EventEmitter2` o equivalente) **solo después de confirmar la transacción SQL** (excepto cuando un coordinador transaccional ejecuta pasos acoplados dentro de la misma transacción).

| Evento | Emisor | Consumidores | Fase | Payload mínimo |
| :--- | :--- | :--- | :--- | :--- |
| `group.join_requested` | **M2** | Adaptador **M9** (push inmediata al creador) | Fase 1 | `{ groupId, groupName, creatorUserId, requesterUserId, requesterName, memberId }` |
| `group.member_resolved` | **M2** | Adaptador **M9** (push al solicitante), **M10** (realtime) | Fase 1 | `{ groupId, userId, decision: 'APPROVED' \| 'REJECTED' }` |
| `shopping.item_added` | **M4** | Adaptador **M9** (cola agrupada 90s), **M10** (realtime) | Fase 1 | `{ groupId, itemId, itemName, categoryId, categoryName, storeAisleName, addedByUserId, addedByName, occurredAt }` |
| `shopping.item_updated` | **M4** | **M10** (realtime) | Fase 1 | `{ groupId, itemId, version, updatedByUserId }` |
| `shopping.item_deleted` | **M4** | **M10** (realtime) | Fase 1 | `{ groupId, itemId, deletedByUserId }` |
| `shopping.items_purchased` | **M4** / Coordinador | **M10** (realtime) | Fase 1 | `{ groupId, itemIds[], purchasedByUserId, purchasedAt }` |
| `shopping.item_purchased_with_price` | Coordinador (`ComprarItemsUseCase`) / **M12** | **M6** (si no se ejecutó in-tx), **M7** (registro de historial de precios) | Fase 1 / 2 | `{ groupId, expenseId, storeAisleId, purchasedAt, items: [{ itemId?, name, barcode?, quantity, unit?, priceCents }] }` |
| `coordination.shopping_started` | **M5** | Adaptador **M9** (push inmediata al grupo), **M10** (realtime) | Fase 2 | `{ groupId, groupName, userId, userName, storeAisleId?, storeAisleName?, startedAt }` |
| `coordination.shopping_ended` | **M5** | **M10** (realtime) | Fase 2 | `{ groupId, userId, endedAt }` |
| `coordination.item_assigned` | **M5** | **M10** (realtime) | Fase 2 | `{ groupId, itemId, assignedToUserId, assignedToName }` |
| `expense.changed` | **M6** | **M10** (realtime) | Fase 1 | `{ groupId, expenseId, action: 'CREATED' \| 'UPDATED' \| 'DELETED' }` |
| `settlement.period_closed` | **M8** | Adaptador **M9** (push inmediata al grupo), **M10** (realtime) | Fase 1 / 2 | `{ groupId, groupName, periodId, periodLabel, closedByUserId, closedByName }` |
| `settlement.transfer_updated` | **M8** | Adaptador **M9** (push a contraparte), **M10** (realtime) | Fase 2 | `{ groupId, periodId, transferId, fromUserId, toUserId, amountCents, status: 'SENT' \| 'CONFIRMED' }` |

---

## 2. Contratos de Tiempo Real — WebSockets (M10)

### Conexión y Canales
- **Namespace:** `/realtime`
- **Autenticación en handshake:** `auth: { token: "<accessToken>" }`.
- **Aislamiento por grupo:** Cada grupo tiene una sala dedicada `group:{groupId}` (respaldada por Redis Pub/Sub para escalar instancias de `apps/api`).
- Al suscribirse (`group:join`), el servidor valida membresía `ACTIVE` en **M2** antes de unir el socket a la sala.

### Mensajes Cliente → Servidor
| Evento WS | Fase | Payload | Acción |
| :--- | :--- | :--- | :--- |
| `group:join` | Fase 1 | `{ groupId: string }` | Une el socket a `group:{groupId}` y abandona el grupo anterior si el usuario cambió de grupo activo. |
| `group:leave` | Fase 1 | `{ groupId: string }` | Sale de la sala `group:{groupId}`. |

### Mensajes Servidor → Cliente (Broadcast en `group:{groupId}`)
Todos los mensajes incluyen `{ eventId, groupId, serverTimestamp, payload }` para reconciliación con SQLite en Fase 2.

| Evento WS | Fase | Payload | Efecto en UI |
| :--- | :--- | :--- | :--- |
| `shopping:item_upserted` | Fase 1 | `ShoppingItemDTO` | Inserta o actualiza la tarjeta del ítem en tiempo real. |
| `shopping:item_removed` | Fase 1 | `{ itemId: string }` | Quita el ítem de la lista en vivo. |
| `shopping:items_purchased` | Fase 1 | `{ items: ShoppingItemDTO[] }` | Mueve ítems a *"Comprados hoy"* en vivo. |
| `taxonomy:updated` | Fase 1 | `{ categories, storesAisles }` | Refresca chips de filtros y selectores. |
| `coordination:session_changed` | Fase 2 | `{ activeSessions: ShoppingSessionDTO[] }` | Muestra/oculta banner *"Estoy comprando"*. |
| `coordination:item_assignment_changed` | Fase 2 | `{ itemId, assignedTo }` | Actualiza badge *"Me encargo yo"* en la tarjeta. |
| `expenses:updated` | Fase 1 | `{ periodId, action, expenseId }` | Refresca resumen financiero e historial de movimientos. |
| `group:members_updated` | Fase 1 | `{ groupId }` | Actualiza integrantes o solicitudes pendientes. |
| `capture:job_updated` | Fase 3 | `{ jobId, type, status }` | Notifica a la app que el borrador de IA/OCR/Voz está listo para revisar (`READY_FOR_REVIEW` o `FAILED`). |

---

## 3. Contratos de Colas y Workers (`apps/worker` — BullMQ sobre Redis)

### 3.1 Cola `notifications-immediate` (M9 — Alertas Inmediatas) `[Fase 1 / Fase 2]`
Procesa notificaciones que requieren entrega instantánea sin agrupación:
- Solicitud de ingreso al grupo (`JOIN_REQUEST`, enviada al `CREATOR`) `[Fase 1]`
- Resultado de solicitud (`JOIN_APPROVED` / `JOIN_REJECTED`, enviada al solicitante) `[Fase 1]`
- Inicio de modo *"Estoy comprando"* (`SHOPPING_MODE_STARTED`, enviada al resto del grupo) `[Fase 2]`
- Cierre de período (`PERIOD_CLOSED`, enviada al resto del grupo) `[Fase 1 / 2]`
- Transferencia marcada como *"Enviada"* o *"Confirmada"* (`TRANSFER_SENT` / `TRANSFER_CONFIRMED`, enviada a la contraparte) `[Fase 2]`

```ts
interface ImmediateNotificationJob {
  kind:
    | 'JOIN_REQUEST'
    | 'JOIN_RESOLVED'
    | 'SHOPPING_MODE_STARTED'
    | 'PERIOD_CLOSED'
    | 'TRANSFER_STATUS_CHANGED';
  groupId: string;
  recipientUserIds: string[];
  title: string;
  body: string;
  data: Record<string, string>; // Para deep-link dentro de la app (ej. pantalla Grupos o Lista)
}
```

### 3.2 Cola `notifications-batched` (M9 — Agrupación Anti-Fatiga ~90s) `[Fase 1]`
Implementa exactamente la regla de la especificación: evitar saturar al grupo cuando un integrante agrega varios productos seguidos (ej. *"Sofía agregó 5 productos a Supermercado"*).

**Mecanismo en Redis + BullMQ:**
1. Cuando `M4` emite `shopping.item_added`:
   - Se acumula el ítem en una clave Redis por ventana: `notif:batch:{groupId}:{addedByUserId}` (lista con `{ itemId, itemName, categoryName, storeAisleName }`, TTL de seguridad 10 min).
   - Se encola un job BullMQ con `jobId: "batch:${groupId}:${addedByUserId}"` y `delay: 90_000` (90 segundos).
   - Si ya existía un job pendiente para el mismo usuario y grupo, se mantiene la ventana acotada de 90s desde el primer ítem para no postergar indefinidamente.
2. Al dispararse el worker tras los 90 segundos:
   - Lee y limpia atómicamente `notif:batch:{groupId}:{addedByUserId}`.
   - Si hay 1 producto: *"Sofía agregó Leche entera 1L a Supermercado"*.
   - Si hay N productos en la misma categoría/comercio: *"Sofía agregó 5 productos a Supermercado"*.
   - Si hay N productos en varias categorías: *"Sofía agregó 5 productos a la lista de Casa"*.
   - Resuelve los `device_push_tokens` activos de todos los miembros `ACTIVE` del grupo **excepto** `addedByUserId`, y envía la notificación push.

```ts
interface BatchedItemsNotificationJob {
  groupId: string;
  groupName: string;
  actorUserId: string;
  actorName: string;
}
```

---

### 3.3 Colas de Captura Inteligente `[Fase 3]`

Todas reciben el `captureJobId` ya persistido en `capture_jobs`, descargan el archivo desde S3/MinIO, invocan un **puerto/interfaz desacoplado de proveedor externo**, guardan el `draft_payload` estructurado en PostgreSQL y emiten `capture:job_updated` por WebSocket.

| Cola BullMQ | Módulo | Entrada del Job | Salida (`draft_payload` para revisión del usuario) |
| :--- | :--- | :--- | :--- |
| `capture-package-vision` | **M11** | `{ captureJobId, groupId, mediaKey, availableCategories[] }` | `{ name, preferredBrand?, suggestedUnit?, suggestedCategoryId?, confidence }` |
| `capture-receipt-ocr` | **M12** | `{ captureJobId, groupId, mediaKey, availableStores[], availableCategories[], pendingItems[] }` | `{ detectedStoreName, matchedStoreAisleId?, receiptDate?, totalCents, lines: [{ rawText, normalizedName, quantity, priceCents, matchedShoppingItemId?, confidence }] }` |
| `capture-voice-nlp` | **M13** | `{ captureJobId, groupId, mediaKey, availableCategories[], availableStores[] }` | `{ transcript, items: [{ name, quantity, unit?, suggestedCategoryId?, suggestedStoreAisleId?, urgency?: 'NORMAL' \| 'URGENT' \| 'OFFER_ONLY' }] }` |

#### Puertos de Abstracción de Proveedores (`apps/worker/src/providers`)
Los servicios externos de notificaciones y captura inteligente se integran detrás de puertos desacoplados:
- `IPushNotificationProvider` (`M9`, Fase 1): `sendBatch(messages: PushMessage[]): Promise<PushReceipt[]>`
- `IBarcodeCatalogProvider` (`M11`, Fase 3): `lookup(barcode: string): Promise<BarcodeProduct | null>`
- `IPackageVisionProvider` (`M11`, Fase 3): `identifyPackage(imageBuffer: Buffer, categories: string[]): Promise<PackageVisionResult>`
- `IReceiptOcrProvider` (`M12`, Fase 3): `parseReceipt(imageBuffer: Buffer, context: ReceiptContext): Promise<ReceiptDraft>`
- `IVoiceNlpProvider` (`M13`, Fase 3): `parseVoiceCommand(audioBuffer: Buffer, context: VoiceContext): Promise<VoiceDraft>`

#### Políticas de Reintento y Fallo (BullMQ)
- **Notificaciones (`M9`):** `attempts: 3`, backoff exponencial (`2s`, `10s`, `30s`). Tokens push inválidos se marcan `is_active = false` en `device_push_tokens`.
- **Captura IA/OCR/Voz (`M11–M13`):** `attempts: 2`, timeout acotado (30s–45s). Si falla, actualiza `capture_jobs.status = 'FAILED'` con mensaje amigable y notifica al cliente por WebSocket para permitir reintento o carga manual.
