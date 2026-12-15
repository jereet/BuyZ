# Sistema de Diseño y Componentes UI (App Móvil)

> Especificación visual, tokens de diseño, componentes base y pantallas de la aplicación móvil **Buyz**.
>
> Ver [componentes-y-modulos.md](./componentes-y-modulos.md) para detalles sobre los módulos funcionales M1–M13. Ver [contratos-api.md](./contratos-api.md) para detalles sobre los endpoints consumidos por cada pantalla.

---

## 1. Tokens de Diseño (`apps/mobile/src/core/theme`)

### 1.1 Paleta de Colores: Fresca y Confiable (Teal + Coral)
| Token | Modo Claro (Default) | Modo Oscuro (Tip de spec) | Uso en Buyz |
| :--- | :--- | :--- | :--- |
| `color.primary` | `#0F766E` | `#14B8A6` | Botón de agregar ítem, encabezados, barra activa, marca |
| `color.primaryPressed` | `#115E59` | `#0D9488` | Estado presionado (-10% luminancia) |
| `color.primarySoft` | `#CCFBF1` | `#134E4A` | Fondos de etiquetas seleccionadas, botón tonal, estado *"Comprando"* |
| `color.accent` | `#F97316` | `#F97316` | Botón flotante (`+`, escaneo/voz), avisos de coordinación |
| `color.bgApp` | `#F8FAFC` | `#0F172A` | Fondo general de pantallas |
| `color.bgCard` | `#FFFFFF` | `#1E293B` | Ítems de la lista, tarjetas de gastos y resúmenes |
| `color.borderSubtle` | `#E2E8F0` | `#334155` | Borde `1px solid` sutil de tarjetas |
| `color.borderInput` | `#CBD5E1` | `#475569` | Borde de inputs y chips inactivos |
| `color.textPrimary` | `#0F172A` | `#F8FAFC` | Nombres de productos, montos, títulos |
| `color.textSecondary` | `#64748B` | `#94A3B8` | Cantidades, comercios, fechas, productos tachados |

#### Colores Semánticos y Estados
| Token | Modo Claro | Modo Oscuro | Uso |
| :--- | :--- | :--- | :--- |
| `color.success` | `#16A34A` | `#22C55E` | Comprado / Saldo a favor |
| `color.danger` | `#EF4444` | `#F87171` | Urgente / Saldo en contra (deuda) / Destructivo sólido |
| `color.dangerSoftBg` | `#FEE2E2` | `#450A0A` | Fondo badge *"Urgente"* y destructivo suave |
| `color.dangerSoftText` | `#DC2626` | `#FCA5A5` | Texto destructivo suave |
| `color.warning` | `#F59E0B` | `#FBBF24` | *"Solo si está en oferta"* / Solicitudes pendientes |
| `color.disabledBg` | `#E2E8F0` | `#334155` | Fondo deshabilitado (sin usar opacidad sobre colores fuertes) |
| `color.disabledText` | `#94A3B8` | `#64748B` | Texto deshabilitado |

---

### 1.2 Escala Tipográfica
Prioriza lectura rápida con una sola mano y claridad numérica:

| Token | Familia | Peso | Tamaño / Interlineado | Uso en Buyz |
| :--- | :--- | :--- | :--- | :--- |
| `type.screenTitle` | Plus Jakarta Sans | Bold (700) | `24px / 32px` | Nombre del grupo activo, *"Gastos del mes"* |
| `type.sectionTitle` | Plus Jakarta Sans | SemiBold (600) | `18px / 24px` | Encabezados de categoría o comercio (ej. *Verdulería*) |
| `type.listItem` | Inter | Medium (500) | `16px / 22px` | Nombre del producto (*Leche entera 1L*) |
| `type.body` | Inter | Regular (400) | `14px / 20px` | Marca preferida, notas, *"Agregado por Sofía"* |
| `type.chip` | Inter | SemiBold (600) | `12px / 16px` | Badges de urgencia, cantidad (`x2`), pasillo |
| `type.amount` | Inter | Bold (700) | `16px` a `28px` | Precios, totales y deudas. **`tabular-nums` obligatorio** |

---

### 1.3 Geometría, Interacción e Iconografía
- **Border Radius:**
  - Botones rectangulares e Inputs: `12px`
  - Tarjetas de ítems y gastos: `16px` (`1px solid #E2E8F0`, sin sombras pesadas)
  - Chips, etiquetas y FAB: `9999px` (pill / círculo)
- **Área táctil mínima:** Ningún botón ni checkbox puede medir menos de `44x44px` de área tocable.
- **Estado Pressed:** Oscurecer fondo ~10% (`#0F766E` → `#115E59`) + `scale(0.98)`.
- **Estado Disabled:** Fondo `#E2E8F0` y texto `#94A3B8`.
- **Inputs:** Altura `48px`, `border-radius: 12px`, borde `#CBD5E1` que cambia a `#0F766E` (`2px`) al enfocar.
- **Íconos:** Estilo lineal (*outline*), trazo `1.75px` o `2px` (`lucide-react-native`).

---

## 2. Catálogo de Componentes Base (`apps/mobile/src/core/ui`)

| Componente | Variantes / Medidas | Cuándo usarlo |
| :--- | :--- | :--- |
| `BuyzButton` | **Primario (Solid):** `#0F766E` / `#FFFFFF`, `48px` alto, `20px` padding H.<br>**Secundario (Tonal):** `#CCFBF1` / `#0F766E`, `44px` alto, `16px` padding H.<br>**Terciario (Outline/Ghost):** sin fondo o borde `1px #CBD5E1`, `40px` alto (`>=44px` hitSlop), `12px` padding H.<br>**Destructivo:** suave (`#FEE2E2`/`#DC2626`) o sólido (`#EF4444`/`#FFFFFF`), `44–48px` alto. | Primario: *"Guardar producto"*, *"Cerrar período"*, *"Unirse al grupo"*.<br>Secundario: *"Estoy comprando"*, *"Marcar todo comprado"*, *"Copiar Alias"*.<br>Terciario: *"Cancelar"*, *"Ver historial de precios"*, *"Omitir precio"*.<br>Destructivo: eliminar, rechazar solicitud, salir del grupo. |
| `BuyzFab` | Círculo `56x56px` o pill `48px` con texto; fondo `#F97316`, ícono `#FFFFFF`, sombra `0 6px 16px rgba(249,115,22,0.3)`. | Sumar ítem (`+`) en MVP; acceso a cámara/escáner y carga por voz en Fase 3. |
| `BuyzCard` | `border-radius: 16px`, fondo `#FFFFFF` (oscuro `#1E293B`), borde `1px solid #E2E8F0`. | Ítems de lista, movimientos de gasto, tarjetas de resumen e invitación. |
| `BuyzInput` | Altura `48px`, `border-radius: 12px`, foco `2px #0F766E`. | Formularios, búsqueda, carga rápida de producto y precios. |
| `BuyzChip` | Pill `9999px`; activo `#0F766E`/`#FFFFFF`, inactivo `#FFFFFF` borde `#CBD5E1`; variantes semánticas (`urgent`, `offer`, `active`, `role`). | Filtros horizontales por comercio/pasillo o categoría, badges de urgencia y roles. |
| `BuyzCheckbox` | Circular con área táctil mínima `44x44px`. | Tachado rápido de ítems con una sola mano. |
| `BuyzSnackbar` | Barra inferior efímera con botón de acción opcional. | *"Agregar precio"* tras tachar un producto (desaparece sola si no se toca). |
| `BuyzBottomSheet` | Panel inferior con apertura automática del teclado y autofoco. | Alta rápida de producto, edición de gasto y carga de precio. |
| `MoneyText` | `Inter Bold` + `tabular-nums`, variantes `neutral`, `positive` (`#16A34A`), `negative` (`#EF4444`). | Todos los precios, totales y saldos de la app. |
| `Avatar` | Imagen o iniciales circulares del integrante. | Aportes, deudas, solicitudes pendientes y lista de miembros. |

---

## 3. Pantallas y Componentes por Feature

### Navegación Principal (MVP)
- **`BottomTabBar`**: 3 pestañas fijas — **Lista**, **Gastos**, **Grupos**.

### `features/auth` (M1)
- `LoginScreen`, `RegisterScreen` `[Fase 1]`
- `ProfileScreen`: datos básicos `[Fase 1]` + sección **Alias / CBU** `[Fase 2]`

### `features/shopping-list` (M3, M4, M5)
- **`ShoppingListScreen`** `[Fase 1]`:
  - `GroupSwitcherHeader`: izquierda selector desplegable del grupo activo (**Casa ▾**, `Plus Jakarta Sans Bold 24px`); derecha botón tonal `#CCFBF1` o acción rápida **"Marcar todo comprado"** si hay pendientes.
  - `TaxonomyFilterBar`: chips horizontales pill por Comercio/Pasillo (*Todos*, *Supermercado*, *Verdulería*, *Farmacia*) o Categoría.
  - `ShoppingSectionList`: secciones agrupadas con encabezado (`18px SemiBold`) + contador de ítems pendientes.
  - `ShoppingItemCard`: checkbox circular `44x44px` a la izquierda; nombre (`16px Medium`) + línea secundaria (`14px #64748B` con cantidad/unidad y quién lo agregó) al centro; badge de urgencia a la derecha solo si fue cargado. *(Fase 2: marca, notas, miniatura foto de referencia y asignación "Me encargo yo")*.
  - `PurchasedTodaySection`: sección colapsable al final con ítems tachados en `#64748B`, precio si fue cargado y acción deshacer.
  - `BuyzFab` coral (`#F97316`, `56x56px`) con ícono `+`.
- **`AddItemBottomSheet`** `[Fase 1]`:
  1. Campo nombre del producto (foco automático + teclado desplegado).
  2. Fila rápida de chips: stepper cantidad (`- 1 +`), selector **Categoría / Comercio** y botón opcional **Urgencia** (sin marcar por defecto).
  3. Botón primario (`#0F766E`): *"Agregar a la lista"*.
  *(Fase 2: campos opcionales de marca preferida, notas y adjuntar foto de referencia)*.
- **`QuickPriceSnackbar` + `QuickPriceModal`** `[Fase 1]`: carga opcional de precio tras tachar uno o todos los ítems.
- **`ShoppingActiveBanner`** `[Fase 2 — M5]`: estado tonal `#CCFBF1` mostrando quién activó *"Estoy comprando"* + botón de activación/desactivación.
- **`OfflineSyncIndicator`** `[Fase 2 — M10]`: aviso discreto cuando opera sin señal o sincronizando cambios pendientes.

### `features/expenses` (M6, M7, M8)
- **`ExpensesScreen`** `[Fase 1]`:
  - `PeriodSelectorHeader`: título *"Gastos"* + selector pill de período (**Diciembre 2026 ▾** o **Rango personalizado**).
  - `FinancialSummaryCard` (Hero Card): total gastado por el grupo (`28px Inter Bold tabular-nums`), balance personal destacado (`#16A34A` a favor / `#EF4444` debe), barra/lista de aportes por integrante (avatar, nombre, total pagado) y botón primario *"Calcular división / Cerrar período"*.
  - `ExpenseHistoryList` + `ExpenseMovementCard`: orden cronológico (hoy, ayer, fecha), ícono de categoría, descripción, quién pagó y monto alineado a la derecha; tap abre edición/eliminación.
- **`PeriodCloseSummaryModal`** `[Fase 1 / 2]`:
  - Tarjetas simples de transferencia: *"[Avatar] Lucas le debe $6.200 a [Avatar] Sofía"*.
  - Botón primario *"Confirmar cierre de período"* (archiva período actual y abre uno nuevo en `$0`).
  - *(Fase 2)*: botón tonal *"Copiar Alias/CBU"*, adjunto opcional de comprobante y botones de estado *"Enviada"* / *"Confirmada"*.
- **`PriceHistoryModal`** `[Fase 2 — M7]`: evolución de precios por producto y comercio.

### `features/groups` (M2 + acceso a M3)
- **`GroupsScreen`** `[Fase 1]`:
  - Header *"Mis Grupos"* + botón Ghost/Outline **"+ Crear o unirse"**.
  - `GroupSelectorList`: tarjetas compactas de todos los grupos del usuario; grupo activo con borde `#0F766E` (`2px`) y etiqueta *"Activo"*.
  - `InviteCodeCard`: código grande espaciado (`BUYZ-492K`) + botones tonales *"Copiar código"* y *"Compartir enlace"*.
  - `PendingRequestsBanner` *(solo Creador)*: banner borde ámbar `#F59E0B` con filas de solicitantes y botones **Aprobar** (`#0F766E`) y **Rechazar** (`#FEE2E2`).
  - `ActiveMembersList`: avatar, nombre y badge de rol (*Creador* / *Miembro*).
  - `GroupQuickSettings`: acceso a `TaxonomyManagerScreen` (categorías y comercios del grupo) + botón destructivo *"Salir del grupo"*.
- **`CreateOrJoinGroupModal`** `[Fase 1]`: crear grupo o ingresar código/enlace de invitación.

### `features/capture` `[Fase 3 — M11, M12, M13]`
- `CaptureActionSheet` (integrado al FAB coral `#F97316`)
- `BarcodeAndPackageScannerScreen` (M11)
- `ReceiptScanAndReviewScreen` (M12 — foto + borrador editable antes de confirmar)
- `VoiceDictationSheet` (M13 — dictado + vista previa editable antes de agregar)
