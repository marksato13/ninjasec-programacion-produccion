# ADR 0002: arquitectura y crecimiento

**Fecha:** 2026-12-01. **Estado:** propuesto; lo acepta Mark. Completa el [ADR 0001](0001-stack.md).

## Decisión

Un solo sistema dividido en módulos, con una base de datos por empresa. No se usan microservicios.

```mermaid
flowchart LR
  P["Supervisión y planificación<br/>navegador"] --> N["Next.js 16<br/>TypeScript"]
  N -->|REST, OpenAPI| A["FastAPI<br/>Python 3.12"]
  A --> M["Motor de programación<br/>funciones puras"]
  A --> D[("PostgreSQL 18")]
  A --> H["Hoja del día<br/>imprimible A4"]
  A -. "más adelante" .-> W["Proceso de tareas largas"]
  W -.-> D
  E["Excel del ERP<br/>pegado o archivo"] --> A
```

| Pieza | Se usa | Por qué esta |
|---|---|---|
| Pantallas | Next.js 16 con TypeScript, TanStack Query | El equipo ya lo opera; el calendario y el tablero piden mucha interacción |
| Servidor | FastAPI, Pydantic, SQLAlchemy 2, Alembic | El motor y las librerías de optimización están en Python: el servidor queda en el mismo lenguaje |
| Base de datos | PostgreSQL 18 | Reprogramar cambia muchas filas a la vez y debe guardarse todo o nada. Con soporte hasta noviembre de 2030 |
| Motor | Funciones puras, ya en `backend/app/motor/` | Se prueba sin base ni pantallas; se cambia por dentro sin tocar el resto |
| Hoja del día | HTML con estilos de impresión | Producción no usa computadora |
| Despliegue | Docker Compose detrás de Caddy, en un servidor | Vale igual en la nube o en un equipo dentro de la planta |
| Cuentas | Usuario y contraseña propios, sesión en cookie `HttpOnly`, roles | Dos perfiles conocidos hoy; no depende de terceros |

## Qué está hecho y qué no

Hecho: calendario, carga pegada desde Excel y reparto, con sus pruebas. Sin hacer: base de datos, cuentas, API y pantallas. El modelo de datos espera las respuestas del cliente.

## Cómo se suman áreas

Hay dos casos distintos:

1. **Un área que produce** (pintura, ensamble, otra). Es una fila en la tabla de áreas, con su gente, horario y rutas. No se programa nada nuevo.
2. **Un área de la empresa** (almacén, compras, calidad, mantenimiento, costos). Es un módulo nuevo.

Cada módulo tiene su carpeta en `backend/app/modules/<nombre>/`, sus tablas, sus rutas y sus permisos. Reglas:

- Un módulo no lee ni escribe las tablas de otro. Le pide el dato a su servicio.
- Todos comparten un núcleo pequeño: empresa, personas, áreas, producto, O.P.P. y registro de cambios.
- Cuando un módulo debe enterarse de algo («O.P.P. culminada»), el que lo hace deja un evento en una tabla, en la misma transacción. Así no se pierde.
- Una prueba del CI impide que un módulo importe el interior de otro.

Orden propuesto, por dependencia: pedidos y planificación, avance, almacén y entregas, horas reales, costos. Compras, calidad y mantenimiento, cuando se pidan. Nada de esto amplía lo contratado: los módulos fuera de `docs/01-requisitos.md` se acuerdan aparte.

## Una base por empresa

Este sistema nace para una empresa. Si otra lo contrata, se le levanta su propia copia con su propia base. Así un fallo de permisos no puede mostrar los datos de una a otra, y cada respaldo es de un solo cliente. Se revisa si llega a más de cinco empresas, porque actualizar cada copia empieza a costar.

## Cuándo se agrega cada cosa

Se agrega cuando se mide la señal, no antes. Los umbrales son propuestas para revisar con datos reales.

| Señal | Se agrega |
|---|---|
| Reprogramar tarda más de 5 s o el reparto sencillo deja pedidos tarde que a mano sí entran | Optimización con OR-Tools CP-SAT dentro del motor, con límite de tiempo y el reparto actual como respaldo |
| Hay tareas de más de 10 s (importar, informes) | Un proceso aparte que lee trabajos de PostgreSQL |
| Fotos o planos por O.P.P. | Almacenamiento compatible con S3; en la base solo la referencia |
| El tablero necesita cambios al instante en varias pantallas | Eventos enviados por el servidor (SSE) |
| Producción registra desde el teléfono | La misma web, adaptada e instalable; sin conexión solo si el cliente lo pide |
| El ERP puede exportar o tiene API | Un módulo de integración aparte; el resto no conoce el ERP |
| El servidor pasa de 70 % de CPU o memoria de forma sostenida | Base de datos gestionada y dos copias del servidor |
| Un módulo necesita escalar o publicarse por su cuenta | Se separa ese módulo, ya aislado |

Con unas 30 O.P.P. nuevas por semana, un servidor pequeño alcanza; la cifra es provisional.

## Alternativas descartadas

| Opción | Por qué no |
|---|---|
| Microservicios | Más servidores y fallos de red para un equipo pequeño y poco volumen |
| Solo Next.js, sin FastAPI | El motor quedaría en otro lenguaje o en un segundo servicio igualmente |
| Django | Trae administración hecha, pero el equipo y las plantillas están en FastAPI |
| MongoDB | Los datos son relaciones: pedido, línea, actividad, dependencia |
| Odoo u otro ERP | El cliente ya tiene ERP; sustituirlo no está pedido. Comparar antes de cotizar, como dice el ADR 0001 |
| Kubernetes y Redis desde el inicio | Nada medido los pide |

## Qué la cambiaría

Trabajar siempre sin internet, que el ERP ya programe, o tener que cumplir una norma que exija otra cosa.

## Pendiente

- Mark acepta este documento.
- `docker-compose.yml` pasa de PostgreSQL 16 a 18 al crear el modelo de datos. No hay datos que migrar.
- Respaldo diario y restauración probada (RNF-02) antes de la primera prueba con el cliente.
- Dónde se despliega y quién lo paga: sin decidir.
