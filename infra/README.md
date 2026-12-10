# La máquina de trabajo

Dónde corre el proyecto mientras se construye, y cómo sube solo lo que se
integra.

## Qué hay

| Archivo | Para qué |
|---|---|
| `docker-compose.prod.yml` | Lo que corre en la máquina: Postgres, el backend y Caddy |
| `Caddyfile` | Sirve la portada y lleva `/api/*` al backend |
| `portada/` | Página estática que se ve al entrar |
| `actualizar.sh` | Despliegue continuo, con reversión si la versión nueva no levanta |
| `produccion-actualizar.{service,timer}` | Lo lanzan cada cinco minutos |
| `instalar-en-vm.sh` | Deja todo funcionando, una sola vez |

El `docker-compose.yml` de la raíz **no** es este: aquel es para desarrollo en
tu equipo, publica el backend en `localhost:8030` y no trae servidor web.

## Cómo entra el código

Tira, no le empujan. La máquina mira `develop` cada cinco minutos y, si avanzó,
construye y levanta. Así no hay que guardar una clave privada en los secretos
del repositorio ni abrir SSH a los rangos de GitHub: la máquina solo necesita
salida a internet y una clave de despliegue **de solo lectura**.

Si la versión nueva no responde en tres minutos, vuelve a la anterior sola. Un
despliegue continuo que deja el entorno caído es peor que no tenerlo.

Se sigue `develop` y no `main` porque aquí `main` es «lo acordado y entregable»
y avanza poco; lo que interesa ver es lo que se está integrando. La rama se
cambia sin tocar el unit:

```bash
echo 'PRODUCCION_RAMA=main' | sudo tee /etc/produccion-despliegue.env
sudo systemctl daemon-reload
```

## Sin dominio y sin HTTPS, por ahora

Se entra por la **IP de la instancia**. No hay HTTPS porque Let's Encrypt no
emite certificados para direcciones IP. Cuando haya dominio basta cambiar `:80`
por el nombre en el `Caddyfile`: Caddy pide el certificado solo.

Mientras tanto la portada lleva `noindex` y **los prototipos no se publican**:
incluyen el logotipo del cliente y la máquina responde en una IP abierta. Esperan
a la autorización escrita del uso de los archivos de la empresa.

## Si algo va mal

```bash
cd /opt/produccion
docker compose -p produccion --env-file .env -f infra/docker-compose.prod.yml ps
docker compose -p produccion --env-file .env -f infra/docker-compose.prod.yml logs --tail 80
journalctl -u produccion-actualizar.service -n 50 --no-pager
```

La máquina **no debe tener cambios propios**. `actualizar.sh` avanza solo con
`merge --ff-only` y se detiene si encuentra algo local, en vez de pisarlo.
