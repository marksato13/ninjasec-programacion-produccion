# Plan por bloques

| # | Bloque | Depende de | Hecho cuando |
|---|---|---|---|
| 1 | Validar requisitos y reglas | Persona cliente | Versión aprobada en la plataforma |
| 2 | Pedidos y actividades (RF-02, RF-03) | 1 | Se registra un pedido inventado completo |
| 3 | Calendario y dependencias (RF-01, RF-04, RF-06, RF-18) | 2 y secuencia por producto | El programa respeta dependencias, con pruebas |
| 4 | Reprogramar (RF-05, RF-10) | 3 | Un urgente desplaza al resto sin mover filas |
| 5 | Hoja del día (RF-07, RF-17, RF-20) | 3 | Se imprime en A4 |
| 6 | Avance y avisos (RF-08, RF-09, RF-16, RF-19, RF-21) | 3 | El tablero muestra el estado de hoy |
| 7 | Prueba de aceptación | 2 a 6 | Casos aprobados por la persona cliente |
