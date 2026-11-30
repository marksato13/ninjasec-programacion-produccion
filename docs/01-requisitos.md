# Requisitos, borrador 1

Sin validar con la persona cliente, cuyo nombre completo y cargo están por confirmar. La prioridad es una propuesta, salvo RF-01.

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
| RN-01 | Los minutos son por unidad y por una persona; después se decide cuántas se asignan |
| RN-02 | Un pedido largo se reparte por días |
| RN-03 | Unas áreas dependen de otras; la secuencia de cada producto está por definir |
| RN-04 | Si falta material, se espera y cuenta como tiempo muerto |
| RN-05 | Un pedido urgente puede desplazar a otro |
| RN-06 | El código interno del pedido debe coincidir entre documentos |

## Funciones

| Código | Requisito | Prioridad |
|---|---|---|
| RF-01 | Ver el programa de la semana por día | Imprescindible |
| RF-02 | Registrar pedidos con código, producto, cantidad y fecha de entrega | Imprescindible |
| RF-03 | Cargar el desglose de actividades y minutos | Imprescindible |
| RF-04 | Repartir actividades en el calendario respetando dependencias y fechas | Imprescindible |
| RF-05 | Cambiar prioridades y reprogramar sin mover filas a mano | Imprescindible |
| RF-06 | Asignar número de personas por actividad | Imprescindible |
| RF-07 | Generar la hoja imprimible del día siguiente | Imprescindible |
| RF-08 | Registrar avance y ver el tablero con la fecha de hoy | Imprescindible |
| RF-09 | Comparar planificado y real, y avisar si el pedido va tarde | Imprescindible |
| RF-10 | Marcar falta de material o retraso de un área, con motivo | Imprescindible |
| RF-11 | Gráficos por pedido | Para después |
| RF-12 | Importar registros de horas en Excel, con validación | Para después |
| RF-13 | Horas reales por pedido | Para después |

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
