# Prototipos

Wireframes de **baja fidelidad** de las seis pantallas del sistema. Sirven para validar con la persona cliente el flujo, la información de cada pantalla y las [preguntas abiertas](../02-preguntas.md) (bloque 1 del [plan](../03-plan.md)).

No son el sistema ni su diseño final: escala de grises, cajas y etiquetas, sin colores, logotipo ni imágenes. Todos los datos son inventados.

## Cómo abrirlos

Doble clic en [`wireframes/index.html`](wireframes/index.html). Se abre en el navegador sin instalar nada ni conectarse a internet. El menú de arriba lleva a cada pantalla.

| # | Pantalla | Requisitos | Usuario |
|---|---|---|---|
| 1 | [Programa de la semana](wireframes/01-programa-semana.html) | RF-01, RF-04 | Supervisión |
| 2 | [Registro de pedido](wireframes/02-registro-pedido.html) | RF-02, RF-03, RN-01, RN-06, RN-07 | Planificación o supervisión |
| 3 | [Reprogramar](wireframes/03-reprogramar.html) | RF-05, RF-10, RN-04, RN-05 | Supervisión |
| 4 | [Asignación de personas](wireframes/04-asignacion-personas.html) | RF-06 | Supervisión, con producción |
| 5 | [Hoja del día siguiente](wireframes/05-hoja-dia.html) | RF-07 | Supervisión imprime; producción la reparte |
| 6 | [Tablero de avance](wireframes/06-tablero-avance.html) | RF-08, RF-09, RN-08 | Supervisión y planificación |

Capturas en [`wireframes/capturas/`](wireframes/capturas/). La hoja del día se puede imprimir en A4 desde el navegador.

## Cómo usarlos en la reunión

Cada pantalla tiene una caja **«Preguntas para validar»** con las preguntas abiertas que le tocan y con lo que la pantalla supone. Las respuestas se pasan a [requisitos](../01-requisitos.md) y a [preguntas](../02-preguntas.md); los wireframes se corrigen si algo cambia.

Borrador 2: las pantallas siguen el proceso real (áreas, rutas por familia, horario de lunes a sábado, volumen de 20 a 45 O.P.P. abiertas, una O.P.P. por línea del pedido de venta, SPI y motivos de espera tipificados). Los ejemplos siguen siendo inventados.

Suposiciones comunes que hay que confirmar (números de [preguntas](../02-preguntas.md)):

- Áreas: concreto, carpintería metálica, carpintería de madera, fibra de vidrio, pintura, impresión, ensamble y generales (embalaje). Serigrafía y diseño, por confirmar (P2).
- Rutas por familia: señal en fibra, señal en ACP, poste metálico, señal grande con estructura y concreto independiente (P2).
- Una actividad puede empezar con un lote de la anterior y tener varias personas (P3).
- Minutos de una persona, por unidad o por lote según la actividad (P4, RN-01).
- Lunes a jueves 8–18, viernes 8–17, sábado 8–12, refrigerio 13–14; horas extra aparte. Personas por área de ejemplo (P5).
- Se asigna un número de personas, no nombres (RF-06).
