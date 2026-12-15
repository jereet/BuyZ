# Stack Tecnológico y Estructura del Proyecto

> Documento base de arquitectura tecnológica y estructura del monorepo de **Buyz**.
>
> Ver [BuyZ-diagrama.jpg](../diagramas/BuyZ-diagrama.jpg) para detalles sobre las dependencias entre módulos. Ver [componentes-y-modulos.md](./componentes-y-modulos.md) para detalles sobre la arquitectura interna de los 13 módulos.

---

## 1. Stack Tecnológico Aprobado

| Capa / Pieza | Tecnología Elegida | Justificación alineada a la especificación |
| :--- | :--- | :--- |
| **Lenguaje transversal** | **TypeScript** (strict) | Unifica cliente móvil, API, workers y `packages/contracts` evitando divergencias de DTOs y eventos. |
| **App Móvil (Cliente)** | **React Native (Expo)** + TypeScript | Multiplataforma (iOS/Android), soporte directo para SQLite local (`expo-sqlite`), cámara y escaneo de códigos de barras (`expo-camera`), notificaciones push (`expo-notifications`), fuentes personalizadas (`Plus Jakarta Sans` + `Inter`) e íconos lineales (`lucide-react-native`). |
| **API Backend (Monolito Modular)** | **Node.js + NestJS** + TypeScript | Estructura modular nativa que espeja los módulos **M1–M8** y el servidor de **M10**, con inyección de dependencias, frontera HTTP única (controllers + guards) y bus de eventos internos para evitar acoplamiento circular. |
| **Workers en Segundo Plano** | **NestJS Worker + BullMQ** (sobre Redis) | Procesamiento diferido y asíncrono desacoplado de la API: ventana anti-fatiga de ~90s para notificaciones agrupadas (**M9**) y tareas pesadas de IA/OCR/Voz (**M11, M12, M13**). |
| **Base de Datos Relacional** | **PostgreSQL** | Requerida por la especificación para ejecutar actualizaciones compuestas (**M4 + M6 + M7**) dentro de una **única transacción SQL** sin inconsistencias. |
| **Persistencia Local (Offline)** | **SQLite** (`expo-sqlite`) | Requerida por **M10** (Fase 2) para consultar la lista, tachar productos y cargar precios sin señal dentro del supermercado con sincronización posterior. |
| **Tiempo Real** | **WebSockets** (`@nestjs/websockets` + Redis Pub/Sub) | Canales aislados por grupo (`group:{groupId}`) para edición colaborativa en tiempo real (**M4**) y coordinación en vivo (**M5**). |
| **Cola y Caché** | **Redis** | Respaldo para colas BullMQ (delays, debouncing de 90s y reintentos) y adaptador Pub/Sub para WebSockets. |
| **Almacenamiento de Archivos** | **S3 / MinIO** (MinIO en Docker local) | Almacenamiento de fotos de referencia de ítems (**M4**, Fase 2), comprobantes de transferencia (**M8**, Fase 2) e imágenes temporales de envases/tickets (**M11/M12**, Fase 3). |
| **Infraestructura Local** | **Docker Compose** | Levanta PostgreSQL, Redis y MinIO de forma reproducible para desarrollo. |
| **Monorepo** | **pnpm workspaces** | Gestión de dependencias compartidas entre `apps/*` y `packages/contracts`. |

### Puertos de Infraestructura Desacoplados
Para evitar acoplamiento con proveedores o drivers específicos, las siguientes integraciones se encapsulan detrás de interfaces/puertos:
1. **Capa de persistencia SQL (`apps/api`):** Repositorios por módulo sobre PostgreSQL con `UnitOfWork` transaccional.
2. **Autenticación (`M1`):** Servicio de identidad basado en tokens JWT (`access` / `refresh`).
3. **Entrega de Push Notifications (`M9`):** Adaptador `IPushNotificationProvider` sobre FCM/APNs o Expo Push Service.
4. **Servicios de Captura Inteligente (`M11`, `M12`, `M13`):** Puertos `IBarcodeCatalogProvider`, `IPackageVisionProvider`, `IReceiptOcrProvider` e `IVoiceNlpProvider` en `apps/worker/src/providers/`.

---

## 2. Distribución Física de los 13 Módulos

Siguiendo exactamente la arquitectura física definida en la especificación, el sistema corre en **3 piezas ejecutables** más un paquete compartido de contratos dentro del mismo monorepo:

```mermaid
flowchart LR
    subgraph Mobile["apps/mobile (App Móvil - Expo)"]
        UI["Pantallas M1–M13"]
        LocalM10["M10 Cliente (SQLite + Cola Offline)"]
        BarcodeM11["M11 Local (Escáner Código de Barras)"]
    end

    subgraph API["apps/api (Monolito Modular - NestJS)"]
        Entry["Capa HTTP/WS (Controllers + Guards Auth/Grupo)"]
        CoreMods["M1–M8 (Casos de Uso + Fachadas Públicas)"]
        Repos["Capa de Repositorios (Acceso aislado a tablas por módulo)"]
        ServerM10["M10 Servidor (Sync + WebSockets)"]
        EventBus["Bus de Eventos de Dominio"]
        Entry --> CoreMods
        Entry --> ServerM10
        CoreMods --> Repos
        CoreMods --> EventBus
    end

    subgraph Worker["apps/worker (Workers - NestJS + BullMQ)"]
        M9["M9 Notificaciones (Inmediatas + Ventana 90s)"]
        AI["M11 IA Imagen / M12 OCR Tickets / M13 Voz NLP"]
    end

    PG[("PostgreSQL")]
    Redis[("Redis (BullMQ + Pub/Sub)")]
    S3[("S3 / MinIO")]

    Mobile <-->|"REST + WebSockets"| Entry
    Mobile -->|"Upload firmado"| S3
    Repos <--> PG
    API <--> Redis
    API <--> S3
    EventBus -->|"Encola jobs"| Redis
    Redis --> Worker
    Worker <--> PG
    Worker <--> S3
```

| Pieza física | Ubicación en monorepo | Módulos que aloja | Responsabilidad principal |
| :--- | :--- | :--- | :--- |
| **App Móvil (Cliente)** | `apps/mobile` | Pantallas de **M1–M13**, parte local de **M10** (SQLite/offline) y escáner local de códigos de barras de **M11**. | Interacción de usuario con una mano, funcionamiento sin señal, acceso a cámara/micrófono y notificaciones locales/push. |
| **API Backend (Monolito Modular)** | `apps/api` | **M1** a **M8** + sincronización y tiempo real servidor de **M10**. | Punto único de entrada HTTP/WS (guards de auth y grupo), reglas de negocio desacopladas mediante repositorios propios por módulo, transacciones SQL atómicas (ej. `M4 + M6 + M7`), emisión de eventos de dominio y despacho de jobs. |
| **Workers en segundo plano** | `apps/worker` | **M9** (alertas inmediatas y agrupación de 90s) + procesamiento pesado de **M11** (IA visual), **M12** (OCR + matching) y **M13** (NLP voz). | Tareas diferidas o computacionalmente pesadas que no deben bloquear el ciclo HTTP/WebSocket de la API. |
| **Contratos Compartidos** | `packages/contracts` | Schemas/DTOs, enums, payloads de eventos y contratos de sincronización. | Fuente única de verdad de tipos entre `mobile`, `api` y `worker`. |

---

## 3. Estructura del Monorepo

```text
BuyZ/
├── README.md
├── AGENTS.md
├── docs/
│   ├── README.md
│   ├── arquitectura/
│   │   ├── stack-y-estructura.md
│   │   ├── componentes-y-modulos.md
│   │   ├── diseno-ui.md
│   │   ├── contratos-api.md
│   │   └── contratos-eventos-realtime-workers.md
│   ├── datos/
│   │   └── modelo-de-datos.md
│   └── diagramas/
│       └── BuyZ-diagrama.jpg
├── packages/
│   └── contracts/
│       └── src/
│           ├── auth/              # M1
│           ├── groups/            # M2
│           ├── taxonomy/          # M3
│           ├── shopping-list/     # M4
│           ├── coordination/      # M5
│           ├── expenses/          # M6
│           ├── price-history/     # M7
│           ├── settlements/       # M8
│           ├── notifications/     # M9
│           ├── sync/              # M10
│           ├── capture/           # M11, M12, M13
│           └── events/            # Eventos de dominio y realtime
├── apps/
│   ├── api/
│   │   └── src/
│   │       ├── modules/
│   │       │   ├── identity/          # M1 (controller + service + repository)
│   │       │   ├── groups/            # M2
│   │       │   ├── taxonomy/          # M3
│   │       │   ├── shopping-list/     # M4
│   │       │   ├── coordination/      # M5
│   │       │   ├── expenses/          # M6
│   │       │   ├── price-history/     # M7
│   │       │   ├── settlements/       # M8
│   │       │   ├── sync/              # M10 (servidor)
│   │       │   └── capture/           # Endpoints/orquestación hacia workers (M11–M13)
│   │       ├── application/           # Casos de uso coordinadores (ej. ComprarItemsUseCase)
│   │       └── shared/                # DB/UnitOfWork, EventBus, AuthGuards, Storage, QueueProducer
│   ├── worker/
│   │   └── src/
│   │       ├── queues/
│   │       │   ├── notifications/     # M9 (inmediatas + debounce 90s)
│   │       │   ├── package-vision/    # M11 (respaldo IA imagen)
│   │       │   ├── receipt-ocr/       # M12 (OCR + normalización + matching)
│   │       │   └── voice-nlp/         # M13 (NLP dictado multi-ítem)
│   │       └── providers/             # Adaptadores externos (Push, IA/OCR/NLP)
│   └── mobile/
│       └── src/
│           ├── features/              # Espejo exacto de la especificación
│           │   ├── auth/              # M1: Login, registro, perfil, Alias/CBU
│           │   ├── groups/            # M2: Mis Grupos, invitación, aprobar solicitudes
│           │   ├── shopping-list/     # M3, M4, M5: Lista, filtros pasillo, modal alta, Estoy comprando
│           │   ├── expenses/          # M6, M7, M8: Gastos, historial precios, cierre y transferencias
│           │   └── capture/           # M11, M12, M13: Cámara envases/tickets y dictado por voz
│           └── core/                  # Núcleo compartido transversal de la app
│               ├── theme/             # Tokens de paleta (Teal + Coral), tipografía, spacing
│               ├── ui/                # Componentes base del sistema de diseño
│               ├── api/               # Cliente HTTP + interceptores de auth/grupo activo
│               ├── realtime/          # Cliente WebSocket por grupo activo (M10)
│               ├── offline/           # SQLite + cola de mutaciones (M10 - Fase 2)
│               ├── session/           # Estado de sesión y contexto de grupo activo
│               └── navigation/        # Bottom Tab Bar (Lista, Gastos, Grupos) + modales
├── infra/
│   └── docker-compose.yml             # PostgreSQL, Redis, MinIO
└── pnpm-workspace.yaml
```
