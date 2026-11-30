# ADR 0001: stack

**Fecha:** 2026-11-30. **Estado:** aceptado para arrancar; se revisa si cambia alguna respuesta de la lista.

## Decisión

Next.js con TypeScript, FastAPI, PostgreSQL con migraciones de Alembic y Docker Compose.
Es el punto de partida de la Guía Ninja Dev para un sistema a medida.

## Por qué

- Pedidos, actividades, dependencias y avances son datos relacionados y necesitan transacciones al reprogramar (RF-04, RF-05).
- El reparto en el calendario es lógica de servidor que hay que probar sin pantalla.
- La hoja del día y el tablero son web: no hay que instalar nada en planta (RF-07, RF-08).
- Es el stack que Ninja Tech ya opera.

## Alternativas

| Opción | Por qué no ahora |
|---|---|
| Seguir con Excel | Es el problema que se quiere resolver |
| Programa de escritorio | Complica varios usuarios a la vez |
| Producto comercial de planificación | No se ha evaluado: compararlo antes de cotizar |

## Qué la cambiaría

Trabajar sin internet, que el ERP ya cubra la programación o un presupuesto que no sostenga un servidor.
