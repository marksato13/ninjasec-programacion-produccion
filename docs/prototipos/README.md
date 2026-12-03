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

## Prototipo de alta fidelidad

Seis pantallas con el aspecto final propuesto, a partir de los wireframes y en el orden en que trabaja la planta: [`alta-fidelidad/index.html`](alta-fidelidad/index.html). Se abren con doble clic, sin servidor; con internet cargan las fuentes Barlow y Barlow Condensed y sin internet usan las del sistema. Se puede hacer clic (pestañas, filtros, panel de la O.P.P., simular y confirmar un cambio, poner una actividad en espera, registrar avance, corregir filas pegadas desde Excel, repartir personas, ver la hoja en vista de impresión), pero **nada se guarda**.

| # | Pantalla | Qué muestra | Requisitos |
|---|---|---|---|
| 1 | [Registro de pedido](alta-fidelidad/01-registro-pedido.html) | Pedido de venta con una O.P.P. por línea; desglose pegado desde Excel con vista previa y errores marcados (O.P.P. vacía, cantidad distinta del pedido, área no válida) y corrección en un clic | RF-02, RF-03, RN-01, RN-06, RN-07 |
| 2 | [Programa de la semana](alta-fidelidad/02-programa-semana.html) | Lunes a sábado por área con carga diaria, aviso «no cabe» con tres salidas y vista agrupada por pedido con la ruta de cada O.P.P. | RF-01, RF-04, RN-02, RN-03, RN-07 |
| 3 | [Reprogramar](alta-fidelidad/03-reprogramar.html) | Marcar urgente o poner en espera con motivo; antes y después del área, qué se mueve, qué se atrasa y confirmación | RF-05, RF-10, RN-04, RN-05 |
| 4 | [Asignación de personas](alta-fidelidad/04-asignacion-personas.html) | Personas por actividad y día con la duración resultante, capacidad restante por área y la alerta de Pintura del jueves (161 %) | RF-06, RN-01 |
| 5 | [Hoja del día](alta-fidelidad/05-hoja-dia.html) | Hoja del miércoles por área para imprimir en A4; al imprimir queda en blanco y negro con columnas para anotar a mano | RF-07 |
| 6 | [Tablero de avance](alta-fidelidad/06-tablero-avance.html) | Indicadores, planificado vs. real acumulado, avance por pedido y carga por área como gráficos de barras (con selector de día, detalle al pasar el ratón y vista de tabla), alerta de sobrecarga y atrasadas al corte con registro en la fila | RF-08, RF-09, RN-08 |

Lenguaje visual tomado del tablero que el cliente ya usa: franja de peligro amarilla y negra, títulos condensados en mayúsculas, fondo gris claro con tarjetas blancas, pestañas subrayadas en ámbar, botón principal negro y estados con punto (verde en plazo, ámbar en riesgo, rojo atrasado). El ámbar solo se usa como fondo, borde o subrayado, nunca como color de texto sobre blanco. La barra superior, la portada y la hoja del día llevan el logo del cliente (`alta-fidelidad/img/logo-cliente.png`).

El logo del cliente se usa solo en este prototipo para presentarlo; falta su autorización escrita para otros usos.

Mejoras respecto al tablero actual:

- Gráfico planificado vs. real con pocas marcas en el eje y la línea planificada que crece cada día.
- Alerta roja cuando un área pasa del 100 % en un día (Pintura al 161 % el jueves), con sugerencia y enlace a simular.
- «Cumplimiento del plan» y «Horas ganadas» en lugar de SPI y EV; la sigla queda pequeña al lado.
- Textos de actividad completos, con salto de línea.
- Varias personas por actividad y dependencias por la ruta del producto («Sigue en la ruta»), no por el orden de las filas.

Los datos son inventados y los mismos en las seis pantallas: el programa, las cargas por área y la curva planificada salen de una sola lista de actividades en `app.js`. Semana de ejemplo del lunes 30/11 al sábado 05/12/2026, «hoy» martes 01/12, corte a las 15:40.

El tablero acepta parámetros para presentar o capturar un estado concreto: `?dia=3` (jueves), `?area=pin` (resalta los pedidos de Pintura), `?orden=fin`, `?abrir=PV-0412` y `?vista=tabla`.

La portada incluye un recorrido «Cómo presentarlo» de seis pasos. Capturas a 1366 px (escritorio, la hoja del día en vista de impresión y el tablero con el jueves seleccionado) y algunas a 820 px (tablet) en [`alta-fidelidad/capturas/`](alta-fidelidad/capturas/).

Qué validar con el cliente, además de las preguntas de cada pantalla:

- Que reconozca el aspecto como suyo y cómo se ve su logo.
- Umbrales de los estados: en plazo desde 0,95, en riesgo de 0,90 a 0,94 y atrasado por debajo de 0,90.
- Si las tres salidas de «no cabe» (adelantar y horas extra, sin horas extra, mover la fecha) son las que usan, y quién aprueba las horas extra.
- Si registrar el avance en porcentaje (0, 25, 50, 75, 100 %) por actividad les basta o prefieren unidades terminadas.
- Si les sirve ver 2 actividades por celda y abrir el resto, o prefieren otra densidad.

## Recorrido verificado con Playwright en Chrome

Prueba local de las seis pantallas de alta fidelidad con los datos ficticios incluidos.

| Pantalla | Interacción y resultado |
|---|---|
| Registro | «Añadir línea» mostró el aviso de simulación. Para la reunión, usar las líneas de ejemplo. |
| Semana | Filtrar por área redujo los controles visibles; al quitar el filtro se recuperó la cantidad inicial. |
| Reprogramación | Simular mostró la confirmación y descartar la ocultó. |
| Asignación | Seleccionar jueves cambió el contenido visible. |
| Hoja del día | El filtro de área redujo las filas. Entrar y salir de la vista de impresión recuperó el control inicial. |
| Avance | Cambiar de gráfico a tabla modificó la vista. |

El recorrido terminó sin errores de JavaScript detectados por Playwright. La prueba cubre interacciones visuales. Persistencia, cálculos del motor e impresión física quedan fuera de esta comprobación.
