# Cómo trabajamos

## Ramas

| Rama | Sale de | Vuelve a |
|---|---|---|
| `main` | | Lo acordado y entregable. Sin cambios directos |
| `develop` | `main` | `main`, por PR, cuando Mark lo autoriza |
| `feature/…`, `fix/…`, `docs/…`, `chore/…` | `develop` | `develop`, por PR |
| `hotfix/…` | `main` | `main` y `develop` |

Si `main` recibió un cambio que `develop` no tiene, se trae con un PR de `main` a `develop`.

Un issue, una rama, un PR. Commits: `tipo(ámbito): descripción en español`.

## Para no pisarnos

1. Antes de empezar, asígnate el issue. Si otra persona lo tiene, elige otro.
2. El issue lista sus archivos. Dos issues en curso no comparten archivo; si hace falta, el segundo espera.
3. Un PR lo revisa quien no lo escribió. Lo que escribe un agente lo revisa una persona o Claude antes de fusionar.
4. Los PR son pequeños y duran poco. Si `develop` avanzó, actualiza tu rama antes de pedir revisión.

## Acuerdos

Lo que se decide queda en [`docs/acuerdos/`](docs/acuerdos/README.md); las decisiones técnicas, en `docs/adr/`.
Lo que se habla por chat o reunión y no está ahí no es un acuerdo.

## CI

Origen de la rama, datos prohibidos y secretos, pruebas del servidor y construcción de la imagen. Sin verde no se fusiona.
Aún no hay despliegue: se añade cuando exista dónde desplegar.
