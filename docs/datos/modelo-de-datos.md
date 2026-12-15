# Modelo de Datos (PostgreSQL + SQLite Offline)

> Diseño relacional del backend (PostgreSQL) y esquema local del cliente móvil (SQLite — M10), estrictamente trazado a los 13 módulos y etiquetado por fase (`[Fase 1]`, `[Fase 2]`, `[Fase 3]`).

---

## 1. Convenciones Globales de Datos

- **Identificadores:** `UUID` (v7 recomendado para orden cronológico y generación offline sin colisiones en M10).
- **Montos monetarios:** `BIGINT` en centavos (`*_cents`) para evitar errores de punto flotante en cálculos de división y simplificación de deudas.
- **Timestamps:** `TIMESTAMPTZ` en UTC (`created_at`, `updated_at`, `deleted_at` para soft-delete necesario en sincronización offline M10).
- **Control de versiones optimista (M10):** Columna `version INTEGER NOT NULL DEFAULT 1` en entidades sincronizables (`shopping_items`, `expenses`).
- **Aislamiento multi-grupo:** Todas las tablas de negocio llevan `group_id UUID NOT NULL REFERENCES groups(id)` indexado.
- **Propiedad por módulo:** Cada tabla es accedida exclusivamente por el repositorio de su módulo dueño. Ver [componentes-y-modulos.md](../arquitectura/componentes-y-modulos.md) para detalles sobre la frontera de acceso a datos y las fachadas de cada módulo.

---

## 2. Diagrama Entidad-Relación (Núcleo M1–M8)

```mermaid
erDiagram
    users ||--o{ device_push_tokens : "tiene"
    users ||--o{ group_members : "pertenece"
    groups ||--o{ group_members : "contiene"
    groups ||--o{ categories : "define"
    groups ||--o{ stores_aisles : "define"
    groups ||--o{ shopping_items : "contiene"
    categories ||--o{ shopping_items : "clasifica"
    stores_aisles ||--o{ shopping_items : "ordena"
    groups ||--o{ shopping_sessions : "coordina"
    groups ||--o{ billing_periods : "cierra"
    groups ||--o{ expenses : "registra"
    billing_periods ||--o{ expenses : "agrupa"
    expenses ||--o{ expense_participants : "divide_entre"
    expenses ||--o{ expense_items : "origina_desde"
    shopping_items ||--o{ expense_items : "enlaza"
    groups ||--o{ price_history : "registra"
    stores_aisles ||--o{ price_history : "comercio"
    expenses ||--o{ price_history : "fuente"
    billing_periods ||--o{ settlement_transfers : "liquida"
```

---

## 3. Tablas por Módulo (PostgreSQL)

### M1 — Identidad y Perfiles
- **`users`** `[Fase 1]`
  - `id UUID PK`
  - `email VARCHAR(255) UNIQUE NOT NULL`
  - `password_hash TEXT NOT NULL`
  - `display_name VARCHAR(100) NOT NULL`
  - `avatar_url TEXT NULL`
  - `payment_alias VARCHAR(100) NULL` `[Fase 2]` — Alias bancario/billetera
  - `payment_cbu VARCHAR(30) NULL` `[Fase 2]` — CBU/CVU
  - `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`
- **`device_push_tokens`** `[Fase 1]`
  - `id UUID PK`
  - `user_id UUID FK -> users(id)`
  - `token TEXT UNIQUE NOT NULL`
  - `platform VARCHAR(16) NOT NULL` (`ios` | `android`)
  - `is_active BOOLEAN DEFAULT true`
  - `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`

### M2 — Grupos y Permisos
- **`groups`** `[Fase 1]`
  - `id UUID PK`
  - `name VARCHAR(80) NOT NULL` (ej. *"Casa"*, *"Pareja"*, *"Viaje con amigos"*)
  - `invite_code VARCHAR(16) UNIQUE NOT NULL` (ej. `BUYZ-492K`)
  - `created_by UUID FK -> users(id) NOT NULL`
  - `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`
- **`group_members`** `[Fase 1]`
  - `id UUID PK`
  - `group_id UUID FK -> groups(id) NOT NULL`
  - `user_id UUID FK -> users(id) NOT NULL`
  - `role VARCHAR(16) NOT NULL` (`CREATOR` | `MEMBER`)
  - `status VARCHAR(16) NOT NULL` (`PENDING` | `ACTIVE` | `REJECTED` | `LEFT`)
  - `requested_at TIMESTAMPTZ NOT NULL`
  - `resolved_at TIMESTAMPTZ NULL`
  - `resolved_by UUID FK -> users(id) NULL`
  - `UNIQUE (group_id, user_id)`

### M3 — Organización y Taxonomía
- **`categories`** `[Fase 1]`
  - `id UUID PK`
  - `group_id UUID FK -> groups(id) NOT NULL`
  - `name VARCHAR(60) NOT NULL` (ej. Supermercado, Limpieza, Farmacia, Gastos de la casa)
  - `icon VARCHAR(40) NULL` (identificador de ícono Lucide)
  - `sort_order INTEGER NOT NULL DEFAULT 0`
  - `is_archived BOOLEAN NOT NULL DEFAULT false`
  - `UNIQUE (group_id, name)`
- **`stores_aisles`** `[Fase 1]`
  - `id UUID PK`
  - `group_id UUID FK -> groups(id) NOT NULL`
  - `name VARCHAR(60) NOT NULL` (ej. Verdulería, Carnicería, Lácteos, Almacén, Supermercado)
  - `sort_order INTEGER NOT NULL DEFAULT 0`
  - `is_archived BOOLEAN NOT NULL DEFAULT false`
  - `UNIQUE (group_id, name)`

### M4 — Lista de Compras
- **`shopping_items`** `[Fase 1]` + campos `[Fase 2]` + vínculo `[Fase 3]`
  - `id UUID PK`
  - `group_id UUID FK -> groups(id) NOT NULL`
  - `name VARCHAR(160) NOT NULL`
  - `quantity NUMERIC(10,2) NOT NULL DEFAULT 1`
  - `unit VARCHAR(24) NULL` (ej. `u`, `L`, `kg`, `g`)
  - `category_id UUID FK -> categories(id) NULL`
  - `store_aisle_id UUID FK -> stores_aisles(id) NULL`
  - `urgency VARCHAR(16) NOT NULL DEFAULT 'NORMAL'` (`NORMAL` | `URGENT` | `OFFER_ONLY`)
  - `status VARCHAR(16) NOT NULL DEFAULT 'PENDING'` (`PENDING` | `PURCHASED`)
  - `created_by UUID FK -> users(id) NOT NULL`
  - `updated_by UUID FK -> users(id) NULL`
  - `purchased_by UUID FK -> users(id) NULL`
  - `purchased_at TIMESTAMPTZ NULL`
  - `preferred_brand VARCHAR(80) NULL` `[Fase 2]`
  - `notes TEXT NULL` `[Fase 2]`
  - `reference_photo_key TEXT NULL` `[Fase 2]` (objeto en S3/MinIO)
  - `assigned_to UUID FK -> users(id) NULL` `[Fase 2]` (M5 *"Me encargo yo"*)
  - `assigned_at TIMESTAMPTZ NULL` `[Fase 2]`
  - `barcode VARCHAR(64) NULL` `[Fase 3]` (M11, para trazabilidad y M7)
  - `version INTEGER NOT NULL DEFAULT 1`
  - `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`, `deleted_at TIMESTAMPTZ NULL`

### M5 — Coordinación en Vivo `[Fase 2]`
- **`shopping_sessions`** `[Fase 2]`
  - `id UUID PK`
  - `group_id UUID FK -> groups(id) NOT NULL`
  - `user_id UUID FK -> users(id) NOT NULL`
  - `store_aisle_id UUID FK -> stores_aisles(id) NULL` (opcional si indica dónde está comprando)
  - `status VARCHAR(16) NOT NULL` (`ACTIVE` | `ENDED`)
  - `started_at TIMESTAMPTZ NOT NULL`
  - `ended_at TIMESTAMPTZ NULL`
  - Índice único parcial: `(group_id, user_id) WHERE status = 'ACTIVE'`

### M6 — Registro de Gastos
- **`expenses`** `[Fase 1]` + campos `[Fase 2]`
  - `id UUID PK`
  - `group_id UUID FK -> groups(id) NOT NULL`
  - `period_id UUID FK -> billing_periods(id) NULL` (se asigna al período abierto o al cerrar un rango)
  - `paid_by UUID FK -> users(id) NOT NULL`
  - `category_id UUID FK -> categories(id) NULL`
  - `store_aisle_id UUID FK -> stores_aisles(id) NULL`
  - `description VARCHAR(200) NOT NULL`
  - `total_cents BIGINT NOT NULL CHECK (total_cents >= 0)`
  - `split_type VARCHAR(16) NOT NULL DEFAULT 'EQUAL'` (`EQUAL` `[Fase 1]` | `CUSTOM_EXCLUSION` `[Fase 2]` | `PERSONAL` `[Fase 2]`)
  - `incurred_at TIMESTAMPTZ NOT NULL`
  - `version INTEGER NOT NULL DEFAULT 1`
  - `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`, `deleted_at TIMESTAMPTZ NULL`
- **`expense_items`** `[Fase 1]` — Tabla puente desacoplada entre gasto (M6) e ítems tachados (M4)
  - `id UUID PK`
  - `expense_id UUID FK -> expenses(id) ON DELETE CASCADE`
  - `shopping_item_id UUID FK -> shopping_items(id) NULL`
  - `item_name_snapshot VARCHAR(160) NOT NULL`
  - `quantity_snapshot NUMERIC(10,2) NOT NULL DEFAULT 1`
  - `unit_snapshot VARCHAR(24) NULL`
  - `price_cents BIGINT NULL` (precio individual si se cargó por producto o desde ticket)
- **`expense_participants`** `[Fase 2]` — Excepciones y gastos personales
  - `id UUID PK`
  - `expense_id UUID FK -> expenses(id) ON DELETE CASCADE`
  - `user_id UUID FK -> users(id) NOT NULL`
  - `share_cents BIGINT NOT NULL CHECK (share_cents >= 0)`
  - `UNIQUE (expense_id, user_id)`
  - *Regla:* En Fase 1 (`split_type = 'EQUAL'`), el gasto se divide automáticamente en partes iguales entre todos los miembros `ACTIVE` del grupo al momento del cierre; en Fase 2 `expense_participants` permite excluir miembros o marcar un gasto 100% personal (`share_cents = total_cents` para el propio pagador).

### M7 — Historial de Precios `[Fase 2]`
- **`price_history`** `[Fase 2]`
  - `id UUID PK`
  - `group_id UUID FK -> groups(id) NOT NULL`
  - `normalized_product_name VARCHAR(160) NOT NULL` (normalizado en minúsculas sin acentos para agrupar)
  - `display_product_name VARCHAR(160) NOT NULL`
  - `barcode VARCHAR(64) NULL` `[Fase 3]` (vinculación precisa cuando viene de M11)
  - `store_aisle_id UUID FK -> stores_aisles(id) NOT NULL`
  - `expense_id UUID FK -> expenses(id) NOT NULL`
  - `price_cents BIGINT NOT NULL CHECK (price_cents > 0)`
  - `quantity NUMERIC(10,2) NOT NULL DEFAULT 1`
  - `unit VARCHAR(24) NULL`
  - `recorded_at TIMESTAMPTZ NOT NULL`
  - Índice compuesto: `(group_id, normalized_product_name, recorded_at DESC)` y `(group_id, barcode, recorded_at DESC)`.

### M8 — Cierres y Liquidación de Deudas
- **`billing_periods`** `[Fase 1]`
  - `id UUID PK`
  - `group_id UUID FK -> groups(id) NOT NULL`
  - `label VARCHAR(80) NOT NULL` (ej. *"Diciembre 2026"* o *"15/11 - 15/12"*)
  - `starts_at TIMESTAMPTZ NOT NULL`
  - `ends_at TIMESTAMPTZ NULL`
  - `status VARCHAR(16) NOT NULL` (`OPEN` | `CLOSED`)
  - `total_cents BIGINT NOT NULL DEFAULT 0`
  - `closed_by UUID FK -> users(id) NULL`
  - `closed_at TIMESTAMPTZ NULL`
- **`settlement_transfers`** `[Fase 1]` (calculadas) + seguimiento `[Fase 2]`
  - `id UUID PK`
  - `period_id UUID FK -> billing_periods(id) NOT NULL`
  - `group_id UUID FK -> groups(id) NOT NULL`
  - `from_user_id UUID FK -> users(id) NOT NULL` (deudor)
  - `to_user_id UUID FK -> users(id) NOT NULL` (acreedor)
  - `amount_cents BIGINT NOT NULL CHECK (amount_cents > 0)`
  - `status VARCHAR(16) NOT NULL DEFAULT 'PENDING'` (`PENDING` | `SENT` `[Fase 2]` | `CONFIRMED` `[Fase 2]`)
  - `receipt_proof_key TEXT NULL` `[Fase 2]` (comprobante opcional en S3/MinIO)
  - `marked_sent_at TIMESTAMPTZ NULL` `[Fase 2]`
  - `confirmed_at TIMESTAMPTZ NULL` `[Fase 2]`

### M11 / M12 / M13 — Tablas de Soporte de Captura Inteligente `[Fase 3]`
- **`product_barcode_catalog`** `[Fase 3]` (M11 — caché local de códigos de barras resueltos)
  - `barcode VARCHAR(64) PK`
  - `name VARCHAR(160) NOT NULL`
  - `brand VARCHAR(80) NULL`
  - `default_unit VARCHAR(24) NULL`
  - `suggested_category_hint VARCHAR(60) NULL`
  - `source VARCHAR(32) NOT NULL` (`EXTERNAL_CATALOG` | `AI_FALLBACK` | `USER_CONFIRMED`)
  - `updated_at TIMESTAMPTZ NOT NULL`
- **`capture_jobs`** `[Fase 3]` (trazabilidad asíncrona de M11 respaldo IA, M12 OCR tickets, M13 voz)
  - `id UUID PK`
  - `group_id UUID FK -> groups(id) NOT NULL`
  - `user_id UUID FK -> users(id) NOT NULL`
  - `type VARCHAR(24) NOT NULL` (`PACKAGE_VISION` | `RECEIPT_OCR` | `VOICE_NLP`)
  - `status VARCHAR(16) NOT NULL` (`QUEUED` | `PROCESSING` | `READY_FOR_REVIEW` | `CONFIRMED` | `FAILED`)
  - `input_media_key TEXT NOT NULL` (imagen o audio en S3/MinIO)
  - `draft_payload JSONB NULL` (borrador editable devuelto por el worker)
  - `error_message TEXT NULL`
  - `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`

---

## 4. Esquema Local en el Dispositivo (SQLite — M10 `[Fase 2]`)

En `apps/mobile`, SQLite almacena una réplica liviana del grupo activo (y grupos recientes) para operar sin conexión dentro del supermercado:

- **`local_shopping_items`**: espejo de `shopping_items` + `sync_status` (`SYNCED` | `DIRTY`).
- **`local_categories`** y **`local_stores_aisles`**: catálogo en caché del grupo para filtrar y crear ítems sin conexión.
- **`local_expenses`**: espejo de gastos creados offline pendientes de sincronizar.
- **`offline_mutation_queue`**:
  - `mutation_id TEXT PK` (UUID idempotente generado en el teléfono)
  - `group_id TEXT NOT NULL`
  - `entity_type TEXT NOT NULL` (`SHOPPING_ITEM` | `EXPENSE` | `PURCHASE_WITH_PRICE`)
  - `operation TEXT NOT NULL` (`CREATE` | `UPDATE` | `PURCHASE` | `UNPURCHASE` | `DELETE`)
  - `entity_id TEXT NOT NULL`
  - `base_version INTEGER NULL`
  - `payload_json TEXT NOT NULL`
  - `created_at TEXT NOT NULL`
  - `retry_count INTEGER DEFAULT 0`
  - `status TEXT NOT NULL` (`PENDING` | `IN_FLIGHT` | `CONFLICT` | `FAILED`)
- **`sync_cursors`**:
  - `group_id TEXT PK`
  - `last_synced_at TEXT NOT NULL`

### Estrategia de Resolución de Conflictos (M10)
1. **Idempotencia:** Cada mutación lleva `mutation_id`; si el cliente reenvía por corte de señal, el servidor devuelve el resultado ya aplicado sin duplicar ítems ni gastos.
2. **Tachado concurrente:** Si dos integrantes tachan el mismo ítem offline, prevalece el primer timestamp confirmado en servidor; si ambos cargaron precio por separado, el segundo recibe respuesta de conflicto para evitar duplicar el gasto.
3. **Edición concurrente de metadatos (nombre/cantidad/urgencia):** Last-Write-Wins (LWW) por campo usando `updated_at` del cliente acotado, devolviendo siempre el estado autoritativo del servidor al cliente para reconciliar SQLite.

---

## 5. Catálogo de Repositorios de Datos

Ver [componentes-y-modulos.md](../arquitectura/componentes-y-modulos.md) para detalles sobre las reglas de aislamiento entre repositorios y fachadas.

### 5.1 Repositorios Backend — PostgreSQL (`12`)
| Repositorio | Módulo dueño | Fase | Tablas que administra |
| :--- | :--- | :--- | :--- |
| `IUserRepository` | **M1** Identidad | Fase 1 / 2 | `users` |
| `IDevicePushTokenRepository` | **M1** Identidad | Fase 1 | `device_push_tokens` |
| `IGroupRepository` | **M2** Grupos y Permisos | Fase 1 | `groups`, `group_members` |
| `ITaxonomyRepository` | **M3** Taxonomía | Fase 1 | `categories`, `stores_aisles` |
| `IShoppingItemRepository` | **M4** Lista de Compras | Fase 1 / 2 | `shopping_items` |
| `IShoppingSessionRepository` | **M5** Coordinación en Vivo | Fase 2 | `shopping_sessions` |
| `IExpenseRepository` | **M6** Registro de Gastos | Fase 1 / 2 | `expenses`, `expense_items`, `expense_participants` |
| `IPriceHistoryRepository` | **M7** Historial de Precios | Fase 2 | `price_history` |
| `IBillingPeriodRepository` | **M8** Cierres y Liquidación | Fase 1 | `billing_periods` |
| `ISettlementTransferRepository` | **M8** Cierres y Liquidación | Fase 1 / 2 | `settlement_transfers` |
| `IBarcodeCatalogRepository` | **M11** Envases Híbrido | Fase 3 | `product_barcode_catalog` |
| `ICaptureJobRepository` | **M11–M13** Captura IA | Fase 3 | `capture_jobs` |

### 5.2 Store Temporal en Worker — Redis (`1`)
| Store | Módulo dueño | Fase | Uso |
| :--- | :--- | :--- | :--- |
| `INotificationBatchStore` | **M9** Notificaciones | Fase 1 | Acumulador temporal de la ventana anti-fatiga de ~90s (`notif:batch:{groupId}:{userId}`). |

### 5.3 Repositorios Locales en App Móvil — SQLite (`4`, Fase 2 — M10)
| Repositorio local | Módulo | Tablas SQLite que administra |
| :--- | :--- | :--- |
| `LocalShoppingItemRepository` | **M10 / M4** | `local_shopping_items` |
| `LocalTaxonomyRepository` | **M10 / M3** | `local_categories`, `local_stores_aisles` |
| `LocalExpenseRepository` | **M10 / M6** | `local_expenses` |
| `OfflineSyncQueueRepository` | **M10** | `offline_mutation_queue`, `sync_cursors` |
