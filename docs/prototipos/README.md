# Prototipos

Wireframes de **baja fidelidad** de las seis pantallas del sistema. Sirven para validar con la persona cliente el flujo, la información de cada pantalla y las [preguntas abiertas](../02-preguntas.md) (bloque 1 del [plan](../03-plan.md)).

No son el sistema ni su diseño final: escala de grises, cajas y etiquetas, sin colores, logotipo ni imágenes. Todos los datos son inventados.

## Cómo abrirlos

Doble clic en [`wireframes/index.html`](wireframes/index.html). Se abre en el navegador sin instalar nada ni conectarse a internet. El menú de arriba lleva a cada pantalla.

| # | Pantalla | Requisitos | Usuario |
|---|---|---|---|
| 1 | [Programa de la semana](wireframes/01-programa-semana.html) | RF-01, RF-04 | Supervisión |
| 2 | [Registro de pedido](wireframes/02-registro-pedido.html) | RF-02, RF-03, RN-01, RN-06 | Planificación |
| 3 | [Reprogramar](wireframes/03-reprogramar.html) | RF-05, RF-10, RN-04, RN-05 | Supervisión |
| 4 | [Asignación de personas](wireframes/04-asignacion-personas.html) | RF-06 | Producción |
| 5 | [Hoja del día siguiente](wireframes/05-hoja-dia.html) | RF-07 | Líderes de área |
| 6 | [Tablero de avance](wireframes/06-tablero-avance.html) | RF-08, RF-09 | Todos |

Capturas en [`wireframes/capturas/`](wireframes/capturas/). La hoja del día se puede imprimir en A4 desde el navegador.

## Cómo usarlos en la reunión

Cada pantalla tiene una caja **«Preguntas para validar»** con las preguntas abiertas que le tocan y con lo que la pantalla supone. Las respuestas se pasan a [requisitos](../01-requisitos.md) y a [preguntas](../02-preguntas.md); los wireframes se corrigen si algo cambia.

Suposiciones comunes que hay que confirmar:

- Secuencia de áreas igual para todos los productos: Corte → Armado → Pintura → Empaque (P2, RN-03).
- Un turno de 8 h, de lunes a viernes, sin horas extra (P4).
- Personas por área: Corte 4, Armado 6, Pintura 3, Empaque 3 (P4).
- Un área empieza un pedido el día siguiente a que la anterior lo termina.
- Se asigna un número de personas por actividad, no nombres (RF-06).
