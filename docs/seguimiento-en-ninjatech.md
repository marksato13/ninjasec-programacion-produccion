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

## Que cada persona vea sus tareas

Lo de arriba es el **porcentaje por fase**, que ve el cliente. Esto es otra
cosa: **«Mis tareas»**, donde cada persona del equipo ve lo suyo. Usa otra
cadena y falla por otros motivos.

### La cadena, entera

```
contributor de GitHub  →  pedido de acceso con su login  →  aprobado por un admin
         ↓
  el issue tiene a esa persona asignada
         ↓
  «Mis tareas» se lo muestra
```

La plataforma filtra así (`github_sync.py`):

```python
if github_user is not None and github_user.lower() not in {x.lower() for x in responsables}:
    continue
```

Es decir: **un issue sin persona asignada no aparece en «Mis tareas» de nadie.**
No es un fallo; es que ese tablero responde «¿qué me toca a mí?», y sin
asignación no hay respuesta.

### Los dos sincronizados no dependen el uno del otro

| | Porcentaje por fase | «Mis tareas» |
|---|---|---|
| Quién lo ve | El cliente | Cada persona del equipo |
| De dónde sale | Los **hitos** | Los **assignees** |
| ¿Necesita assignees? | **No** | **Sí** |
| ¿Necesita el manifiesto? | Ayuda, no obliga | No |

Un issue sin asignar sigue contando para el porcentaje de su fase. Por eso se
puede trabajar con los hitos al día y «Mis tareas» vacío, o al revés.

### Dónde se declara el login de GitHub

En el **pedido de acceso al repositorio**, no en la ficha de la persona:
`RepositoryAccessRequest.github_user`, hasta 39 caracteres, que es el máximo de
un nombre de usuario de GitHub. Lo aprueba un administrador.

Esa es la unión entre una persona de la plataforma y un contributor de GitHub.
**No se importa sola desde la lista de contributors**: alguien con commits no
tiene por qué tener acceso al tablero, y al revés.

Si la persona tiene rol *colaborador*, además debe ser miembro del proyecto;
si no, el filtro la deja fuera aunque el pedido esté aprobado.

### Qué falla, y cómo se distingue

| Síntoma | Causa probable |
|---|---|
| El cliente ve «sin dato» en una fase | Esa fase no tiene hito, o el hito está vacío |
| «Mis tareas» vacío para todos | Ningún issue tiene persona asignada |
| «Mis tareas» vacío para una persona | Su pedido de acceso no está aprobado, o el login no coincide |
| Una persona *colaboradora* no ve nada | No es miembro del proyecto |
| Nada sincroniza | La GitHub App no está instalada, o falta su clave en el servidor |

El login distingue mayúsculas al escribirlo pero no al comparar: el filtro usa
`.lower()` en ambos lados.
