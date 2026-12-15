# Documentación de Buyz

Índice central de la documentación técnica y de diseño del sistema **Buyz**. Antes de diseñar o implementar cualquier módulo, consultá los documentos correspondientes a tu área de trabajo.

---

## Arquitectura

- Ver [stack-y-estructura.md](./arquitectura/stack-y-estructura.md) para detalles sobre el stack tecnológico, la distribución física en 3 piezas (`apps/mobile`, `apps/api`, `apps/worker`) y la estructura del monorepo.
- Ver [componentes-y-modulos.md](./arquitectura/componentes-y-modulos.md) para detalles sobre los 13 módulos funcionales (`M1–M13`), su matriz de dependencias, el aislamiento de acceso a datos y las reglas anti-acoplamiento circular.
- Ver [diseno-ui.md](./arquitectura/diseno-ui.md) para detalles sobre la paleta de colores (Teal + Coral), tipografía, tokens, componentes base y pantallas de la app móvil.
- Ver [contratos-api.md](./arquitectura/contratos-api.md) para detalles sobre endpoints REST `/api/v1`, permisos por rol, DTOs y respuestas de error.
- Ver [contratos-eventos-realtime-workers.md](./arquitectura/contratos-eventos-realtime-workers.md) para detalles sobre eventos de dominio internos, WebSockets por grupo (`M10`) y colas/workers BullMQ (`M9`, `M11`, `M12`, `M13`).

## Datos

- Ver [modelo-de-datos.md](./datos/modelo-de-datos.md) para detalles sobre el modelo relacional PostgreSQL, el esquema local SQLite para modo offline (`M10`) y el catálogo de repositorios de datos.

## Diagramas

- Ver [BuyZ-diagrama.jpg](./diagramas/BuyZ-diagrama.jpg) para detalles sobre el diagrama de dependencias funcionales entre módulos.

---

## Guía rápida: qué leer según el módulo

| Si trabajás en... | Documentos obligatorios |
| :--- | :--- |
| **Setup / Monorepo / Infra** | `stack-y-estructura.md`, `componentes-y-modulos.md` |
| **M1–M8 (API Backend y Datos)** | `componentes-y-modulos.md`, `modelo-de-datos.md`, `contratos-api.md`, `contratos-eventos-realtime-workers.md` |
| **M9 (Notificaciones)** | `componentes-y-modulos.md`, `contratos-eventos-realtime-workers.md`, `modelo-de-datos.md` |
| **M10 (Tiempo Real y Offline)** | `modelo-de-datos.md`, `contratos-api.md`, `contratos-eventos-realtime-workers.md` |
| **M11–M13 (Captura Inteligente e IA)** | `componentes-y-modulos.md`, `contratos-api.md`, `contratos-eventos-realtime-workers.md`, `modelo-de-datos.md` |
| **App Móvil (UI y Pantallas)** | `diseno-ui.md`, `contratos-api.md`, `contratos-eventos-realtime-workers.md` |
