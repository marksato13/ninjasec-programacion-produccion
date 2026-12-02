"""Escribe la estructura actual del repositorio en Markdown.

Uso: python3 plantillas-repo/arbol.py <rama> <commit> > ESTRUCTURA.md
Lee solo los archivos versionados (`git ls-files`); nada ignorado ni secreto entra.
"""

from __future__ import annotations

import subprocess
import sys
from collections import Counter

PROFUNDIDAD = 3


def main() -> int:
    rama, commit = sys.argv[1], sys.argv[2]
    archivos = subprocess.run(["git", "ls-files"], capture_output=True, text=True, check=True).stdout.split()
    carpetas: Counter[str] = Counter()
    sueltos: list[str] = []
    for a in archivos:
        partes = a.split("/")
        if len(partes) == 1:
            sueltos.append(a)
        for n in range(1, min(len(partes), PROFUNDIDAD + 1)):
            carpetas["/".join(partes[:n])] += 1

    print(f"# Estructura de `{rama}`\n")
    print(f"Generado por el CI en el commit `{commit[:7]}`. No se edita a mano: cambia solo con cada push.\n")
    print(f"{len(archivos)} archivos versionados. Entre paréntesis, cuántos hay dentro de cada carpeta.\n")
    print("```text")
    for c in sorted(carpetas):
        nivel = c.count("/")
        print(f"{'  ' * nivel}{c.rsplit('/', 1)[-1]}/ ({carpetas[c]})")
    for a in sorted(sueltos):
        print(a)
    print("```")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
