# Contexto para agentes

Vale para Codex, OpenCode y Claude. Léelo entero antes de tocar nada.

## Qué es

Un sistema para programar la producción de la semana, repartir el trabajo del día y seguir el avance. Lo usan supervisión y planificación; producción recibe la hoja del día impresa.

## Dónde está cada cosa

| Necesitas | Lee |
|---|---|
| Reglas (RN) y funciones (RF) | `docs/01-requisitos.md` |
| Lo que no se sabe todavía | `docs/02-preguntas.md` |
| Orden de construcción | `docs/03-plan.md` |
| Stack y por qué | `docs/adr/` |
| Pantallas | `docs/prototipos/` |
| Decisiones del equipo | `docs/acuerdos/` |
| Ramas y CI | `CONTRIBUTING.md` |

Los requisitos no están validados por la persona cliente. Una respuesta provisional se trata como parámetro, nunca como constante en el código. Si tu tarea depende de una pregunta abierta, no la respondas tú: cítala por su número en «Dudas».

## Tu tarea es un issue

- Toca solo los archivos de su lista. Si necesitas otro, dilo en «Dudas» y no lo toques.
- Cumple sus criterios y nada más.
- Los agentes no hacen merge, no publican y no cambian permisos ni secretos.

| Carril | Suele tocar | No toca |
|---|---|---|
| Roxwell | `docs/prototipos/`, `frontend/` | |
| Codex | `backend/app/motor/`, sus pruebas | `frontend/`, migraciones |
| OpenCode | `backend/tests/` | El código que prueba |
| Claude | Datos, migraciones, permisos, revisión | |

## Motor de programación

`backend/app/motor/` son funciones puras: sin base de datos, red, reloj ni aleatoriedad; la fecha de hoy llega como argumento. Minutos en enteros. Fechas con `datetime.date`.

## Datos que no entran

Audios, transcripciones, archivos de la empresa, nombres de personas, DNI, precios y datos del ERP. Las pruebas usan datos inventados. No los pongas tampoco en commits, issues, búsquedas ni consultas a servicios externos; a context7, solo preguntas sobre librerías.

## Convenciones

- Español en documentación, comentarios y commits; inglés en identificadores.
- Python 3.12, tipos en las funciones públicas. Sin dependencias nuevas si el issue no las pide.
- Cada regla comprobada lleva su código en el nombre o la descripción de la prueba, por ejemplo `test_rn02_…`.

## Cómo probar

```bash
cd backend && python -m pytest -q
```

Informa cada puerta como pasó, falló o no se ejecutó y por qué, con la salida real. Sin salida no hay evidencia.
