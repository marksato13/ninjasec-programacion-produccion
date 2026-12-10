# Cómo se ve el avance en NinjaTech

La persona cliente no entra a GitHub. Ve el avance del proyecto en
`/dashboard/projects/2/centro` de la plataforma, y ese porcentaje **sale de este
repositorio**: no se escribe a mano.

## De dónde sale el número

NinjaTech lee los **hitos** (milestones) y, por cada etapa, calcula
`issues cerrados / issues totales` del hito que la mide. Lo hace su GitHub App, de
solo lectura, cuando alguien pulsa «Sincronizar con GitHub».

El mapeo lo declara este repositorio, en `ninjatech.json`:

```json
"etapas": {
  "diagnostico":    { "hito": "Descubrimiento" },
  "planificacion":  { "hito": "Diseño" },
  "implementacion": { "hito": "Desarrollo" },
  "transferencia":  { "hito": "Entrega" },
  "acompanamiento": { "hito": "Soporte" }
}
```

Se declara explícito y no se deja al automático a propósito. Sin el bloque, la
plataforma empareja por el rótulo de la etapa, que cambia según el proyecto esté
categorizado como desarrollo o como infraestructura. Declarado, el mapeo es nuestro
y no depende de eso.

## Qué va en cada hito

Las cinco claves de etapa son fijas: las define la plataforma y no se inventan otras.
Lo que sí decidimos es qué trabajo cae en cada una.

| Hito | Qué entra | Bloque del plan |
|---|---|---|
| **Descubrimiento** | Validar requisitos y reglas con la persona cliente | 1 |
| **Diseño** | Wireframes, alta fidelidad y los ADR | — |
| **Desarrollo** | Pedidos, calendario, reprogramar, hoja del día y avance | 2 a 6 |
| **Entrega** | Prueba de aceptación y puesta en línea | 7 |
| **Soporte** | Correcciones y mejoras después de salir | — |

Los siete bloques de [`03-plan.md`](03-plan.md) no son cinco, así que los bloques 2 a 6
comparten el hito **Desarrollo**. No se pierde detalle: en GitHub cada bloque sigue
siendo sus propios issues. Lo que se agrupa es solo el porcentaje que ve el cliente, y
cinco barras le dicen más que siete.

## Qué se queda fuera, y por qué

Los issues de herramienta interna **no llevan hito**: el contexto para los agentes, el
piloto de Mis tareas, el arreglo del validador del manifiesto. No son avance del
producto, y meterlos inflaría el porcentaje con trabajo que a la persona cliente no le
entrega nada.

Un hito que no aparece en `etapas` la plataforma lo ignora, así que «Piloto de
sincronización de Mis tareas» puede seguir existiendo sin ensuciar el cálculo.

## Si el número se ve raro

- **«Sin dato» en una etapa**: su hito no tiene ningún issue. La plataforma distingue
  eso de un 0 %, que sí significa que hay trabajo y nada cerrado.
- **Un porcentaje que no se mueve**: el avance se cuenta por issues cerrados, no por
  commits. Un issue grande a medias cuenta como cero hasta que se cierra.
- **Lo que un administrador escribe a mano en la plataforma gana** sobre lo leído de
  GitHub.

## Mis tareas

El mismo manifiesto declara `tareas`, que hace que cada persona vea en su panel los
issues que tiene asignados. Solo salen los que están **asignados** a su usuario de
GitHub; un issue sin responsable no aparece en el panel de nadie.

## Lo que falta para que esto funcione

1. ✅ Los cinco hitos existen y los issues están repartidos.
2. ✅ `ninjatech.json` declara las etapas.
3. ⏳ Registrar la URL de este repositorio en el proyecto 2 de la plataforma.
4. ⏳ Instalar la GitHub App de NinjaTech en este repositorio.

Hasta que estén los dos últimos, el centro del proyecto no muestra porcentajes: los
hitos están bien, pero nadie los está leyendo.
