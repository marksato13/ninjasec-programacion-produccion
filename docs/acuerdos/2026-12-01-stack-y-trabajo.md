# Stack y forma de trabajo

**Estado:** acordado por Mark; falta la lectura de Roxwell.

**Quiénes:** Mark, con Claude. Roxwell, por confirmar.

**Decisión:**

- Se confirma el [ADR 0001](../adr/0001-stack.md): Next.js con TypeScript, FastAPI y PostgreSQL.
- Las tareas son issues de este repositorio, en un GitHub Project. No se usa ClickUp ni Jira.
- Codex y OpenCode pueden leer este repositorio con el modelo de pago. Audios, transcripciones y datos de la empresa no entran aquí ni se les pasan.
- Claude reparte, revisa y fusiona a `develop` con el CI en verde y una revisión de quien no escribió el cambio. A `main`, solo con la autorización de Mark.

**Por qué:** una sola lista de tareas, unida a ramas, PR y CI.

**Qué cambia:** los issues del 3 al 10 son el primer lote.
