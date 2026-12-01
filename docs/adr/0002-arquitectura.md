# ADR 0002: arquitectura y crecimiento

**Fecha:** 2026-12-01. **Estado:** propuesto; lo acepta Mark. Completa el [ADR 0001](0001-stack.md).

## Decisión

Un solo sistema dividido en módulos, con una base de datos por empresa. No se usan microservicios. El dibujo y la tabla son el objetivo; lo que ya existe está más abajo.

```mermaid
flowchart LR
  P["Supervisión y planificación<br/>navegador"] --> N["Next.js 16<br/>TypeScript"]
  N -->|REST, OpenAPI| A["FastAPI<br/>Python 3.12"]
  A --> M["Motor de programación<br/>funciones puras"]
  A --> D[("PostgreSQL 18")]
  A --> H["Hoja del día<br/>imprimible A4"]
  A -. "más adelante" .-> W["Proceso de tareas largas"]
  W -.-> D
  E["Desglose de actividades<br/>pegado desde Excel"] --> N
```

| Pieza | Se usa | Por qué esta |
|---|---|---|
| Pantallas | Next.js 16 con TypeScript, TanStack Query | El equipo ya lo opera; el calendario y el tablero piden mucha interacción |
| Servidor | FastAPI, Pydantic, SQLAlchemy 2, Alembic | El motor y las librerías de optimización están en Python: el servidor queda en el mismo lenguaje |
| Base de datos | PostgreSQL 18 | Reprogramar cambia muchas filas a la vez y debe guardarse todo o nada. Con soporte hasta noviembre de 2030 |
| Motor | Funciones puras en `backend/app/motor/` | Se prueba sin base ni pantallas |
| Hoja del día | HTML con estilos de impresión | Provisional: producción no usa computadora |
| Despliegue | Docker Compose detrás de Caddy, en un servidor | Vale igual en la nube o en un equipo dentro de la planta |
| Cuentas | Usuario y contraseña propios, sesión en cookie `HttpOnly`, roles | Dos perfiles provisionales (supervisión y planificación); no depende de terceros |

## Qué existe y qué no

| Existe, con pruebas | Falta |
|---|---|
| Funciones puras de calendario, lectura de texto pegado desde Excel y reparto | Modelo de datos, cuentas, API de negocio, pantallas, Caddy |
| `GET /health` y PostgreSQL 16 en `docker-compose.yml` | PostgreSQL 18 y la puerta de CI entre módulos |

Las tres funciones del motor aún no encajan entre sí: el calendario devuelve fechas y el reparto espera texto, la lectura dice `unidad`/`lote` y el reparto `unit`/`batch`, y el tope por persona que pide el reparto no lo da nadie. Antes de usarlas desde la API se crea **una sola entrada pública de programación**, con tipos, unidades, fechas y avisos definidos. El reparto actual queda detrás de ella. Cualquier sustituto pasa las mismas pruebas de contrato; hasta entonces el motor no es intercambiable.

## Cómo se suman áreas

Hay dos casos distintos:

1. **Un área que produce** (pintura, ensamble, otra). Es una fila en la tabla de áreas, con su gente, si comparte el horario y las reglas vigentes. Un horario propio o el solape por lotes sí se programan, y dependen de las preguntas 2, 3 y 5.
2. **Un área de la empresa** (almacén, compras, calidad, mantenimiento, costos). Es un módulo nuevo.

Cada módulo tiene su carpeta en `backend/app/modules/<nombre>/`, sus tablas, sus rutas y sus permisos. Reglas:

- Un módulo no lee ni escribe las tablas de otro. Le pide el dato a su servicio.
- Todos comparten un núcleo pequeño: personas, áreas, producto y registro de cambios.
- Cada dato compartido tiene un solo dueño:

| Dato | Dueño | Quién más lo usa |
|---|---|---|
| O.P.P. y su estado (RN-08) | Pedidos | Planificación, avance y almacén piden el cambio a su servicio |
| Catálogo de actividades (RF-15) | Planificación | Horas y avance guardan el mismo identificador |
| Entregas parciales (RF-14) | Almacén | Pedidos consulta el total entregado |

- Si dos módulos deben cambiar juntos, uno llama al servicio del otro **en la misma transacción**. Caso que lo prueba: una O.P.P. culminada de 10 con parciales de 6 y 4; al guardar la última, queda «entregada» o no se guarda ninguna de las dos cosas
- Los avisos que pueden esperar (informes, notificaciones) van como evento en una tabla, escrito en la misma transacción.
- Una prueba del CI impedirá que un módulo importe el interior de otro. Se crea con el segundo módulo.

Orden propuesto, por dependencia: pedidos y planificación, avance, almacén y entregas, horas reales, costos. Compras, calidad y mantenimiento, cuando se pidan. Nada de esto amplía el alcance del borrador, que falta aprobar. Costos, conexión con el ERP y registro desde el teléfono siguen fuera (FA-01 a FA-03) y se acuerdan aparte.

## Una base por empresa

Este sistema nace para una empresa. Si otra lo contrata, se le levanta su propia copia con su propia base. Reduce el riesgo de mezclar datos, pero no lo elimina. Antes de la segunda empresa es obligatorio:

- Servidor de base de datos o clúster propio por empresa, con su usuario y clave.
- Comprobar al instalar que la copia apunta a su base y no a otra.
- Restaurar el respaldo de una sola empresa, probado.

Se revisa la decisión según el tiempo real de actualizar y restaurar cada copia.

## Cuándo se agrega cada cosa

Primero se mide qué parte es lenta (cálculo, lectura o escritura) con una carga parecida a la real; después se escala esa parte. Las cifras son propuestas.

| Señal medida | Se evalúa |
|---|---|
| El cálculo pasa de 5 s, o planes hechos a mano cumplen fechas que el reparto no logra | OR-Tools CP-SAT detrás de la entrada del motor, con límite de tiempo y el reparto actual como respaldo |
| La lectura o la escritura es lo lento | Índices y consultas, antes que otra cosa |
| Una tarea dura más de 10 s | Un proceso aparte que lee trabajos de PostgreSQL |
| Fotos o planos por O.P.P. | Almacenamiento compatible con S3; en la base, la referencia |
| El tablero debe cambiar al instante en varias pantallas | Eventos enviados por el servidor (SSE) |
| La base se satura o exige alta disponibilidad | Base gestionada |
| El servidor de la API se satura | Otra copia de la API |
| Un módulo necesita publicarse por su cuenta | Separar ese módulo |

Solo con acuerdo aparte: registro desde el teléfono e integración con el ERP, en un módulo propio, si el ERP puede exportar (pregunta 8).

Se estiman unas 30 O.P.P. nuevas por semana. Es volumen provisional, no una medición de carga: el tamaño del servidor se confirma con pruebas.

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
- `docker-compose.yml` pasa de PostgreSQL 16 a 18 al crear el modelo de datos. Antes se mira cada volumen existente: si tiene datos, se migra; no se borra.
- Respaldo diario y restauración probada (RNF-02) antes de la primera prueba con el cliente.
- Dónde se despliega y quién lo paga: sin decidir.
