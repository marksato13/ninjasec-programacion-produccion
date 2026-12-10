#!/usr/bin/env bash
# Deja el despliegue continuo funcionando en una maquina ya arrancada.
# Se ejecuta DENTRO de la maquina, como el usuario ubuntu, una sola vez.
#
#   bash infra/instalar-en-vm.sh
#
# Da por hechos: Docker y compose instalados, el repositorio clonado en
# /opt/produccion con una clave de despliegue de solo lectura, y un .env
# con POSTGRES_PASSWORD.
set -euo pipefail

DESTINO="${PRODUCCION_DESTINO:-/opt/produccion}"

[ -d "$DESTINO/.git" ] || { echo "No hay repositorio en $DESTINO"; exit 1; }
[ -f "$DESTINO/.env" ] || { echo "Falta $DESTINO/.env con POSTGRES_PASSWORD"; exit 1; }

cd "$DESTINO"

echo "==> Levantando los contenedores"
docker compose -p produccion --env-file .env -f infra/docker-compose.prod.yml up -d --build

echo "==> Instalando el temporizador de despliegue"
sudo cp infra/produccion-actualizar.service /etc/systemd/system/
sudo cp infra/produccion-actualizar.timer   /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now produccion-actualizar.timer

echo "==> Estado"
systemctl list-timers produccion-actualizar.timer --no-pager || true
docker compose -p produccion --env-file .env -f infra/docker-compose.prod.yml ps

echo
echo "Listo. Comprueba:  curl -s http://localhost/api/health"
