# Buyz

**Buyz** es una aplicación móvil colaborativa para grupos familiares, convivientes o de amigos que unifica la gestión de listas de compras y la administración de gastos compartidos. Cubre el ciclo completo: registrar necesidades al instante, coordinar compras en vivo sin duplicados, operar sin conexión dentro del supermercado, cargar precios, consultar el historial de costos y liquidar deudas al cerrar cada período.

---

## Ejecución

### Prerrequisitos
- Node.js (LTS) y `pnpm`
- Docker y Docker Compose (para PostgreSQL, Redis y MinIO)
- Entorno Expo / React Native (Expo Go o emulador Android/iOS)

### Flujo de inicio local

```bash
# 1. Levantar infraestructura local (PostgreSQL, Redis, MinIO)
docker compose -f infra/docker-compose.yml up -d

# 2. Instalar dependencias del monorepo
pnpm install

# 3. Ejecutar migraciones de base de datos
pnpm --filter api db:migrate

# 4. Iniciar API, Worker y App Móvil
pnpm --filter api dev
pnpm --filter worker dev
pnpm --filter mobile start
```

---

## Alcance Funcional por Fases

- **Fase 1 — MVP (Núcleo usable):** Cuentas y soporte multi-grupo con invitaciones y aprobación por el creador, listas colaborativas en tiempo real con categorías/comercios y urgencia opcional, marcado individual o masivo con carga manual de precios, notificaciones inmediatas y agrupadas (~90s) y cierre básico de período en partes iguales.
- **Fase 2 — Coordinación, Finanzas Avanzadas y Comodidad:** Modo *"Estoy comprando"* y asignación de ítems (*"Me encargo yo"*), marca preferida/notas/foto de referencia, modo offline completo (SQLite + sincronización), excepciones y gastos personales, simplificación de deudas (mínimas transferencias), Alias/CBU con comprobante y estados *"Enviada"* / *"Confirmada"*, e historial de precios por producto y comercio.
- **Fase 3 — Carga Inteligente e IA:** Reconocimiento híbrido de envases vacíos (código de barras local + respaldo IA por foto), escaneo inteligente de tickets (OCR + normalización de abreviaturas + cruce con la lista) y carga por voz en lenguaje natural multi-ítem.

---

## Arquitectura

Buyz se organiza como un **monorepo TypeScript** dividido en **3 piezas ejecutables** y un paquete compartido de contratos:

| Pieza | Ruta | Stack | Responsabilidad |
| :--- | :--- | :--- | :--- |
| **App Móvil** | `apps/mobile` | React Native (Expo), TypeScript, SQLite (`expo-sqlite`), WebSockets | Interfaz móvil (diseño Teal + Coral), modo offline local (`M10`), escáner de códigos de barras (`M11`) y pantallas de `M1–M13`. |
| **API Backend** | `apps/api` | Node.js, NestJS, PostgreSQL, Redis Pub/Sub, S3/MinIO | Monolito modular (`M1–M8` + sincronización/WebSockets `M10`), frontera HTTP/WS única, repositorios aislados por módulo y transacciones SQL atómicas (`M4 + M6 + M7`). |
| **Workers** | `apps/worker` | NestJS Worker, BullMQ (Redis) | Notificaciones inmediatas y agrupación anti-fatiga de ~90s (`M9`), y procesamiento asíncrono desacoplado de IA/OCR/Voz (`M11`, `M12`, `M13`). |
| **Contratos** | `packages/contracts` | TypeScript | DTOs, enums, esquemas de validación y payloads de eventos compartidos. |

### Módulos (`M1–M13`) y Principios Clave
- **Capa Base:** `M1` Identidad y Perfiles, `M2` Grupos y Permisos, `M3` Organización y Taxonomía.
- **Capa de Compras y Colaboración:** `M4` Lista de Compras, `M5` Coordinación en Vivo.
- **Capa Financiera:** `M6` Registro de Gastos, `M7` Historial de Precios, `M8` Cierres y Liquidación de Deudas.
- **Capa Transversal:** `M9` Motor de Notificaciones (invertido, suscrito a eventos de dominio), `M10` Sincronización Offline y Tiempo Real.
- **Capa de Captura Inteligente:** `M11` Reconocimiento Híbrido de Envases, `M12` Escaneo de Tickets (orquestador superior), `M13` Carga por Voz.

Cada módulo es propietario exclusivo de sus tablas mediante su **puerto de repositorio** (`12` en PostgreSQL, `1` store en Redis y `4` repositorios locales SQLite), evitando acceso directo a tablas ajenas y dependencias circulares.

---

## Estructura del Repositorio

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
│   └── contracts/              # DTOs, enums y payloads compartidos
├── apps/
│   ├── api/                    # Monolito modular NestJS (M1–M8 + M10 servidor)
│   ├── worker/                 # Workers BullMQ (M9, M11, M12, M13)
│   └── mobile/                 # App móvil React Native / Expo (features + core)
├── infra/
│   └── docker-compose.yml      # PostgreSQL, Redis y MinIO
└── pnpm-workspace.yaml
```

---

## Documentación

- Ver [README.md](docs/README.md) para detalles sobre el índice completo de documentación y la guía de lectura por módulo.
- Ver [AGENTS.md](AGENTS.md) para detalles sobre las reglas arquitectónicas no negociables y las convenciones de trabajo del repositorio.
- Ver [stack-y-estructura.md](docs/arquitectura/stack-y-estructura.md) para detalles sobre el stack tecnológico, la distribución física y la estructura del monorepo.
- Ver [componentes-y-modulos.md](docs/arquitectura/componentes-y-modulos.md) para detalles sobre los 13 módulos (`M1–M13`), dependencias, repositorios y reglas anti-acoplamiento.
- Ver [diseno-ui.md](docs/arquitectura/diseno-ui.md) para detalles sobre la paleta de colores, tipografía, componentes base y pantallas.
- Ver [contratos-api.md](docs/arquitectura/contratos-api.md) para detalles sobre los endpoints REST `/api/v1`, permisos y DTOs.
- Ver [contratos-eventos-realtime-workers.md](docs/arquitectura/contratos-eventos-realtime-workers.md) para detalles sobre eventos de dominio, WebSockets por grupo y colas BullMQ.
- Ver [modelo-de-datos.md](docs/datos/modelo-de-datos.md) para detalles sobre el esquema PostgreSQL, SQLite offline (`M10`) y el catálogo de repositorios.
- Ver [BuyZ-diagrama.jpg](docs/diagramas/BuyZ-diagrama.jpg) para detalles sobre el diagrama de dependencias entre módulos.
