# Componentes y Módulos del Sistema

> Define los **13 módulos funcionales (M1–M13)**, su matriz de dependencias, la frontera de acceso a datos por módulo y las reglas anti-acoplamiento circular de **Buyz**.
>
> Ver [BuyZ-diagrama.jpg](../diagramas/BuyZ-diagrama.jpg) para detalles sobre el diagrama visual de dependencias. Ver [diseno-ui.md](./diseno-ui.md) para detalles sobre el sistema de diseño y los componentes de interfaz móvil. Ver [modelo-de-datos.md](../datos/modelo-de-datos.md) para detalles sobre el modelo relacional, el almacenamiento local y el inventario de repositorios de datos.

---

## 1. Mapa de Módulos del Sistema (M1 a M13)

### Capa Base (Núcleo y Contexto)
| ID | Módulo | Fase | Responsabilidad exacta (según especificación) |
| :--- | :--- | :--- | :--- |
| **M1** | **Identidad y Perfiles** | Fase 1 (base) / Fase 2 (Alias/CBU) | Registro, autenticación, perfil de usuario, tokens push de dispositivos y almacenamiento de datos de pago personales (Alias / CBU). |
| **M2** | **Grupos y Permisos** | Fase 1 | Soporte multi-grupo, alternancia rápida sin cerrar sesión, generación/validación de código único o enlace de invitación, roles (*Creador* / *Miembro*) y flujo de aprobación/rechazo de solicitudes pendientes por el creador. |
| **M3** | **Organización y Taxonomía** | Fase 1 | Gestión por grupo de categorías personalizables (ej. supermercado, limpieza, farmacia, gastos de la casa) y comercios/pasillos (ej. verdulería, carnicería, lácteos, almacén) para ordenar y filtrar listas y clasificar gastos. |

### Capa de Compras y Colaboración
| ID | Módulo | Fase | Responsabilidad exacta (según especificación) |
| :--- | :--- | :--- | :--- |
| **M4** | **Lista de Compras** | Fase 1 (core) / Fase 2 (detalles) | CRUD colaborativo en tiempo real de ítems, cantidad/unidad, categoría/comercio, nivel de urgencia opcional (*Normal* por defecto, *Urgente*, *Solo si está en oferta*), marcado individual o *"Marcar todo como comprado"*, sección *"Comprados hoy"*. En Fase 2 suma marca preferida, notas breves y foto de referencia. |
| **M5** | **Coordinación en Vivo** | Fase 2 | Activación/desactivación del modo *"Estoy comprando"* acotado al grupo activo y asignación puntual de ítems pendientes (*"Me encargo yo"*) para evitar compras duplicadas. |

### Capa Financiera
| ID | Módulo | Fase | Responsabilidad exacta (según especificación) |
| :--- | :--- | :--- | :--- |
| **M6** | **Registro de Gastos** | Fase 1 (básico) / Fase 2 (avanzado) | Registro de montos pagados (desde lista o como gasto suelto), historial cronológico editable/eliminable. En Fase 1 división en partes iguales; en Fase 2 suma excepciones y gastos personales. |
| **M7** | **Historial de Precios** | Fase 2 | Registro automático de la evolución del precio de cada producto por comercio a partir de compras confirmadas (manuales o tickets), con vinculación por nombre de producto y código de barras (cuando exista). |
| **M8** | **Cierres y Liquidación de Deudas** | Fase 1 (básico) / Fase 2 (completo) | Cierre por período mensual o rango libre, cálculo de balances por integrante y archivo del período (reinicio en `$0`). En Fase 2 suma algoritmo de simplificación de deudas (mínima cantidad de transferencias), muestra de Alias/CBU con copia en un toque, adjunto opcional de comprobante y ciclo de estados *"Enviada"* → *"Confirmada"*. |

### Capa Transversal (Infraestructura Funcional)
| ID | Módulo | Fase | Responsabilidad exacta (según especificación) |
| :--- | :--- | :--- | :--- |
| **M9** | **Motor de Notificaciones** | Fase 1 (core) / Fase 2 (eventos M5/M8) | Alertas push inmediatas (solicitudes de ingreso, modo *"Estoy comprando"*, cierres/confirmaciones) y agrupación anti-fatiga en ventana breve (~90s) cuando alguien carga varios ítems seguidos (ej. *"Sofía agregó 5 productos a Supermercado"*). |
| **M10** | **Sincronización Offline y Tiempo Real** | Fase 1 (realtime) / Fase 2 (offline) | Canales de actualización en vivo separados por grupo activo. En Fase 2 suma persistencia local SQLite en el teléfono, cola de operaciones sin señal (consultar, tachar, cargar precios) y resolución de conflictos al reconectar. |

### Capa de Captura Inteligente y Accesos Rápidos
| ID | Módulo | Fase | Responsabilidad exacta (según especificación) |
| :--- | :--- | :--- | :--- |
| **M11** | **Reconocimiento Híbrido de Envases** | Fase 3 | Escaneo de código de barras en el dispositivo (cruce con catálogo local/externo) + respaldo por reconocimiento de imágenes con IA cuando no tiene código o no está registrado; sugiere categoría válida de M3 e inserta el ítem en M4. |
| **M12** | **Escaneo de Tickets (OCR + Matching)** | Fase 3 | Foto del ticket para extraer precios, interpretar abreviaturas de comercios, identificar comercio en M3, cruzar líneas con ítems pendientes de M4, presentar borrador editable al usuario y al confirmar delegar tachado a M4 y creación de gasto a M6. |
| **M13** | **Carga por Voz (NLP)** | Fase 3 | Dictado en lenguaje natural de múltiples productos en una frase, separando ítems, cantidades y cruzando categorías/comercios existentes en M3 para crearlos en M4. |

---

## 2. Matriz de Dependencias entre Módulos

```mermaid
flowchart BT
    M1["M1 Identidad y Perfiles"]
    M2["M2 Grupos y Permisos"]
    M3["M3 Organización y Taxonomía"]
    M4["M4 Lista de Compras"]
    M5["M5 Coordinación en Vivo"]
    M6["M6 Registro de Gastos"]
    M7["M7 Historial de Precios"]
    M8["M8 Cierres y Liquidación"]
    M9["M9 Notificaciones (Invertido)"]
    M10["M10 Sync / Realtime"]
    M11["M11 Envases Híbrido"]
    M12["M12 Escaneo Tickets (Orquestador)"]
    M13["M13 Carga por Voz"]

    M2 --> M1
    M3 --> M2
    M4 --> M1
    M4 --> M2
    M4 --> M3
    M5 --> M1
    M5 --> M2
    M5 --> M4
    M6 --> M1
    M6 --> M2
    M6 --> M3
    M6 -.->|"Opcional / Evento"| M4
    M7 --> M3
    M7 --> M6
    M7 -.->|"Por eventos"| M4
    M7 -.->|"Por eventos"| M11
    M8 --> M1
    M8 --> M2
    M8 --> M6
    M9 --> M1
    M9 --> M2
    M9 -.->|"Escucha eventos"| M4
    M9 -.->|"Escucha eventos"| M5
    M9 -.->|"Escucha eventos"| M8
    M10 --> M2
    M10 -.->|"Transversal"| M4
    M10 -.->|"Transversal"| M5
    M10 -.->|"Transversal"| M6
    M11 --> M3
    M11 --> M4
    M12 --> M3
    M12 --> M4
    M12 --> M6
    M13 --> M3
    M13 --> M4
```

---

## 3. Frontera de Entrada (API) y Aislamiento de Acceso a Datos

Para mantener desacoplado el monolito modular (`apps/api`) sin sumar latencia de red innecesaria ni permitir que la lógica de negocio toque SQL directamente, cada módulo sigue una estructura interna en capas estrictas:

```mermaid
flowchart TB
    Client["App Móvil (apps/mobile)"] -->|"HTTPS / WSS"| Entry["Frontera API (Controllers, WS Gateway, Guards Auth/Grupo, Validación DTO)"]
    Entry --> UseCases["Servicios / Casos de Uso del Módulo (Lógica de negocio pura)"]
    UseCases -->|"Solo su propio contrato"| RepoPort["Puerto de Repositorio (ej. IShoppingItemRepository)"]
    UseCases -->|"Datos de otro módulo"| Facade["Fachada Pública del otro Módulo (ej. TaxonomyFacade)"]
    RepoPort --> RepoImpl["Implementación de Repositorio (SQL / ORM + UnitOfWork transaccional)"]
    RepoImpl --> PG[("PostgreSQL (Tablas exclusivas del módulo)")]
```

### Reglas de Frontera y Persistencia
1. **Frontera API (Punto único de entrada):** Al ser un **monolito modular** (como marca la especificación para soportar transacciones SQL únicas entre `M4`, `M6` y `M7`), la capa HTTP/WS de NestJS actúa como punto de entrada unificado (autenticación JWT, validación de DTOs, rate limiting y verificación de membresía `ACTIVE` en el grupo). No se introduce un API Gateway de microservicios separado entre módulos porque los módulos corren en el mismo proceso y se comunican por interfaces en memoria o eventos.
2. **Desacoplamiento de la Base de Datos mediante Repositorios:** Ningún servicio ni caso de uso ejecuta queries SQL ni usa directamente el cliente de base de datos. Cada módulo define su **puerto de repositorio** (ej. `IGroupRepository`, `IShoppingItemRepository`, `IExpenseRepository`) y delega las consultas en su implementación de infraestructura.
3. **Propiedad exclusiva de tablas por módulo:** Un repositorio de un módulo **solo puede leer y escribir las tablas que pertenecen a su módulo** (ej. el repositorio de `M4` solo opera sobre `shopping_items`; el de `M6` sobre `expenses`, `expense_items`, `expense_participants`). Si `M8` necesita los gastos del período, consume el contrato público (`ExpensesFacade`) de `M6`, nunca hace `SELECT` directo sobre tablas ajenas.
4. **Transacciones SQL compartidas (`UnitOfWork`):** Cuando un flujo coordina varios módulos (ej. tachar ítems en `M4` + crear gasto en `M6` + registrar precio en `M7`), el caso de uso coordinador en `apps/api/src/application/` abre un contexto transaccional (`TransactionContext`) y se lo pasa a las fachadas de cada módulo para garantizar atomicidad sin violar la propiedad de tablas.

---

## 4. Reglas Estrictas Anti-Acoplamiento Circular

1. **Desacoplamiento M4 (Lista) vs. M6 (Gastos):**
   - `M4` nunca importa servicios ni repositorios de `M6`, y `M6` nunca muta directamente tablas o estado interno de `M4`.
   - Para el flujo compuesto *"marcar comprado(s) + cargar precio"*, el coordinador `apps/api/src/application/comprar-items.use-case.ts` abre **una única transacción SQL**, invoca la fachada de `M4` (tachado), luego la de `M6` (creación de gasto) y finalmente la de `M7` (historial de precios en Fase 2) o emite `shopping.item_purchased_with_price`.
2. **Inversión de dependencias en M9 (Notificaciones):**
   - Ningún módulo de negocio (`M2`, `M4`, `M5`, `M8`) conoce la existencia de `M9`, de tokens push ni de la ventana anti-fatiga de 90 segundos.
   - Los módulos emiten eventos de dominio (`group.join_requested`, `shopping.item_added`, `coordination.shopping_started`, `settlement.period_closed`, `settlement.transfer_updated`); un adaptador suscriptor traduce esos eventos en jobs para el worker `M9`.
3. **M12 (Escaneo de Tickets) estrictamente como Orquestador de capa superior:**
   - Ni `M4` ni `M6` pueden importar nada de `M12`.
   - `M12` consulta catálogo de `M3` e ítems pendientes de `M4` a través de sus fachadas, produce un borrador confirmable por el usuario y, al confirmarse, delega en una transacción el tachado a `M4`, la creación del gasto a `M6` y el registro a `M7`.
4. **Aislamiento multi-grupo (M2):**
   - Toda entidad de negocio de `M3` a `M8` y todo canal de `M10` incluye `group_id` obligatorio y valida membresía en estado `ACTIVE` mediante un guard transversal de autorización.
