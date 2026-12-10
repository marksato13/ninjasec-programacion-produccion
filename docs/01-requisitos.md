# Requisitos, borrador 4

## Revisión del flujo con la persona cliente

Esta revisión conserva los identificadores del borrador 3. Cruza su síntesis de audios (A), archivos de trabajo (X) y conversación sobre el tablero de Claude (C) con las [respuestas provisionales y preguntas](02-preguntas.md). La cobertura de los originales sigue pendiente de cotejo directo.

| Paso | Qué comprobar en una demostración | Qué falta confirmar |
|---|---|---|
| Registrar pedido y desglose (RF-02/03/15) | Dos líneas generan dos órdenes identificables. Una carga con cantidades discordantes señala la línea afectada. | Quién crea el correlativo y si Planificación carga directamente o entrega Excel (preguntas 1 y 7). |
| Programar la semana (RF-01/04/06/18/21) | Para una actividad por unidad, comprobar cantidad × minutos. Probar aparte una actividad por lote. Un cambio de dotación futuro conserva la capacidad histórica. | Rutas por familia, solape por lotes, tiempos de curado, embalaje, feriados y horas extra (2–5, 15–18). |
| Distribuir mañana (RF-07/17/20) | Comprobar que la hoja imprimible, el texto para mensajería y el Excel coinciden en orden, actividad y duración. | El uso de papel en planta es provisional. Acordar asignación nominal y operación sin conexión (11 y 21). |
| Registrar ejecución y bloqueo (RF-08/09/10/16/19) | Registrar por separado minutos reales, avance y motivo de espera. Ante un tiempo ilegible, conservar el último valor válido. | Quién registra y revisa, cómo tratar actividades imprevistas y qué medida alimenta el cumplimiento (10, 20, 22 y 23). |
| Reprogramar (RF-05, RN-11/13) | Introducir un urgente con otra orden parcialmente ejecutada. Mostrar desde cuándo cambia el plan y qué trabajo queda pendiente. | Acordar si el indicador se compara con el plan original, el nuevo o ambos (19). |
| Entregar a almacén (RF-14, RN-08) | Terminar diez unidades y entregar seis. Registrar fecha y cantidad de esa entrega y mostrar cuatro pendientes de recepción. | Validar con almacén el registro de parciales (9). |

La importación de horas desde Excel (RF-12) quedó aplazada en la conversación sobre el tablero. La exportación de la hoja de trabajo (RF-17/20) sigue en el alcance propuesto. Para aceptar la revisión, registrar con la persona cliente qué ejemplos representan su operación y qué decisiones requieren corregir las filas correspondientes.

Sin validar con la persona cliente, cuyo nombre completo y cargo están por confirmar. La prioridad es una propuesta, salvo RF-01. Borrador 2: RN-01 corregida, RN-07 y RN-08 nuevas, RF-02, RF-03 y RF-06 ampliados y RF-14 y RF-15 nuevos, a partir de la estructura de los archivos de trabajo del cliente (sin copiar sus datos). Borrador 3: RN-09 a RN-13 y RF-16 a RF-21, de la conversación en la que la persona cliente armó su tablero actual con Claude («Programa de Producción Semanal»). Origen de cada fila: **A** = audios, **X** = archivos de trabajo, **C** = esa conversación.

### Contraste con las fuentes locales

- **Prioridad y dependencias.** El cotejo automático de los tres audios refuerza la vista semanal como prioridad (A2, 06:10). La conversación no fija cómo deducir la secuencia entre áreas (A3, 24:06). Validar las rutas con ejemplos antes de automatizarlas.
- **Identificación de órdenes.** Dos pasajes discrepan sobre el correlativo (A1, 04:27 y A3, 14:41). RN-06 recoge la correspondencia entre línea y orden; el origen y la asignación del código siguen abiertos en la pregunta 7.
- **Carga repetida desde Excel.** El resumen del tablero registra dos modos, agregar y reemplazar, y sustitución de una orden repetida. Ampliación propuesta de RF-03: demostrar una segunda carga con el mismo código y acordar qué se conserva si la orden ya tiene avance real.
- **Inicio del programa.** El tablero permitía indicar fecha y hora iniciales y ordenar prioridades manualmente. En RF-04/05, distinguir esa programación inicial de reprogramar únicamente lo pendiente.
- **Límite de la evidencia.** El cotejo compara dos transcripciones automáticas sin separar voces. El resumen del tablero conserva los hallazgos, no la conversación completa. Cifras, secuencias y comportamientos heredados requieren validación con la persona cliente.

## Problema

Los pedidos cambian de prioridad y rehacer la programación a mano lleva demasiado. El tablero actual no se actualiza con los avances.

## Quién participa

| Rol | Qué hace |
|---|---|
| Supervisión | Programa, sigue el avance y decide el personal con producción |
| Planificación | Entrega actividades con minutos |
| Producción | Reparte el trabajo del día a los líderes |
| Líderes y operarios | Ejecutan y registran sus horas |
| Compras y almacén | Compran lo que falta y reciben el producto |

## Reglas

| Código | Regla |
|---|---|
| RN-01 | Los minutos de planificación son de una persona y llegan como total de la línea (minutos por unidad × cantidad). Se guardan como minutos por unidad o por lote, con su tipo: en las actividades por lote el total no depende de la cantidad. Cuántas personas se asignan se decide después |
| RN-02 | Un pedido largo se reparte por días |
| RN-03 | Unas áreas dependen de otras; la secuencia de cada producto está por definir |
| RN-04 | Si falta material, se espera y cuenta como tiempo muerto |
| RN-05 | Un pedido urgente puede desplazar a otro |
| RN-06 | El código interno del pedido debe coincidir entre documentos. Cada línea del pedido de venta es una O.P.P.; su código lo pone planificación como correlativo |
| RN-07 | La fecha de entrega puede quedar a pocos días de la emisión: el sistema avisa en cuanto se carga o cambia un pedido si una fecha no cabe en la capacidad |
| RN-08 | Estados de la O.P.P.: pendiente, en proceso, culminado (producción terminó) y entregado (todo pasó a almacén) |
| RN-09 | Horario: lunes a jueves 8:00–18:00, viernes 8:00–17:00, sábado 8:00–12:00, refrigerio 13:00–14:00 y domingo no laborable (C) |
| RN-10 | El personal de cada área cambia con el tiempo: cada cambio rige desde una fecha y no altera la capacidad de días pasados (C) |
| RN-11 | La prioridad la fija supervisión. Un pedido de menor prioridad puede usar huecos libres, pero nunca retrasa a uno de mayor prioridad (C) |
| RN-12 | Un pedido al 100 % sale de la cola de prioridad y se muestra al final, como terminado (C) |
| RN-13 | Reprogramar toma el avance registrado y programa solo lo pendiente desde una fecha y hora; una actividad parcial cuenta solo lo que le falta, y el indicador parte de una línea base nueva (C) |

## Funciones

| Código | Requisito | Prioridad |
|---|---|---|
| RF-01 | Ver el programa de la semana por día | Imprescindible |
| RF-02 | Registrar pedidos de venta con varias líneas (una O.P.P. por línea): número de pedido, cotización, prioridad, fecha comercial y fecha planeada; por línea, O.P.P., producto, cantidad y estado | Imprescindible |
| RF-03 | Cargar el desglose de actividades y minutos, también pegando columnas desde Excel, con validación al cargar: O.P.P. vacía, cantidad distinta de la del pedido y área no válida | Imprescindible |
| RF-04 | Repartir actividades en el calendario respetando dependencias y fechas | Imprescindible |
| RF-05 | Cambiar prioridades y reprogramar sin mover filas a mano | Imprescindible |
| RF-06 | Asignar número de personas por actividad, una o varias; la duración baja en proporción salvo en actividades por lote | Imprescindible |
| RF-07 | Generar la hoja imprimible del día siguiente | Imprescindible |
| RF-08 | Registrar avance y ver el tablero con la fecha de hoy | Imprescindible |
| RF-09 | Comparar planificado y real, y avisar si el pedido va tarde | Imprescindible |
| RF-10 | Marcar falta de material o retraso de un área, con motivo | Imprescindible |
| RF-11 | Gráficos por pedido | Para después |
| RF-12 | Importar registros de horas en Excel, con validación, y cruzarlos por O.P.P. con lo programado. La persona cliente lo pidió y luego lo retiró de su tablero (C) | Para después |
| RF-13 | Horas reales por pedido | Para después |
| RF-14 | Registrar entregas parciales a almacén por O.P.P., con fecha y cantidad | Importante |
| RF-15 | Catálogo de actividades con código, por área, común al desglose y al registro de horas | Importante |
| RF-16 | Indicador SPI global, por pedido y por área, a una fecha de corte, con curva de planificado contra ganado y lista de atrasadas (C) | Imprescindible |
| RF-17 | Programación del día por área y persona: horario, O.P.P., actividad y minutos; copiar como texto para mensajería, descargar en Excel con columnas para llenar en planta y marcar una actividad como terminada (C; amplía RF-07) | Imprescindible |
| RF-18 | Personal por área editable, con la fecha desde la que rige (RN-10) (C) | Imprescindible |
| RF-19 | Registrar minutos reales aceptando 45, 12,5, 12.5 o 1:30; si no se puede leer, avisar sin borrar el valor anterior (C) | Imprescindible |
| RF-20 | Exportar el programa a Excel con lo planificado y columnas para lo real (C) | Importante |
| RF-21 | Ver la capacidad libre por área y persona, para saber dónde caben pedidos nuevos (C) | Importante |

## Fuera de esta entrega

| Código | Requisito |
|---|---|
| FA-01 | Costo de mano de obra por pedido |
| FA-02 | Conexión con el ERP |
| FA-03 | Registro de horas desde el teléfono de cada operario |
| FA-04 | Lectura de registros en foto con IA |

## Calidad, por confirmar

| Código | Condición |
|---|---|
| RNF-01 | Usable sin depender de una herramienta de IA |
| RNF-02 | Respaldo diario con restauración probada |
| RNF-03 | Usuarios con permisos y registro de cambios |
| RNF-04 | Lo que registra una persona lo ven las demás al momento; el tablero actual no lo garantizaba (C) |
