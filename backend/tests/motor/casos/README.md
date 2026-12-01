# Casos del reparto

Cada JSON contiene `description`, `input`, `expected` y, si aplica,
`depende_de_pregunta` (números de `docs/02-preguntas.md`). Todos los datos son inventados.

- `input.capacity`: área → fecha `AAAA-MM-DD` → minutos-persona enteros no negativos. Una fecha omitida no aporta capacidad.
- `input.orders`: ID → `priority` (`normal` o `urgent`) y `due_date` (entrega inclusive).
- `input.activities`: ID → `order`, `area`, `total_minutes` (total de planificación para una persona), `type` (`unit` o `batch`), `people` y `depends_on` (lista de IDs de actividades previas).
- `expected.allocation`: actividad → fecha → minutos de **duración** asignados. Se omiten las actividades y fechas sin asignación. Estos casos solo describen el reparto hasta la entrega.
- `expected.warnings`: lista vacía si todo cabe; `insufficient_capacity` lleva `activity` y `remaining_minutes` (duración pendiente a la entrega). El caso aislado `dependency_cycle` espera un solo aviso de ese código y ninguna asignación.

Para `unit` se divide el total entre las personas y se redondea hacia arriba una sola vez antes de repartir. Para `batch` se conserva el total como duración. En ambos casos el consumo de capacidad es la duración de cada tramo multiplicada por las personas asignadas.

Las dependencias se entregan explícitas (pregunta 2). Una actividad no empieza antes de que la previa esté completa; la misma fecha no permite inferir el orden horario. El ejemplo de solape pasa cada lote como actividad separada y enlaza solo su lote previo (pregunta 3). El test comprueba la consistencia de los casos, sin calcular un calendario.
