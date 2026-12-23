#!/bin/sh
# Use a unique project. Never point cleanup at an operator's named volumes.
set -eu
export APP_DOMAIN=trial.example.org TUNNEL_TOKEN=unused
project="smoke-$(node -p 'crypto.randomUUID()')"
stack() { docker compose -p "$project" -f compose.yaml -f deploy/compose.tunnel.yaml "$@"; }
trap 'stack down --volumes --remove-orphans' EXIT
stack config --format json | node --input-type=module -e '
  import {readFileSync} from "node:fs";
  const config=JSON.parse(readFileSync(0));
  for (const service of Object.values(config.services)) {
    if (service.ports?.length) throw Error("Unexpected host port");
  }
  if (!config.networks.backend.internal) throw Error("Exposed backend");
'
stack up -d --wait --wait-timeout 90 --build app proxy
stack exec -T proxy caddy validate --config /etc/caddy/Caddyfile
check() {
  stack exec -T proxy wget -qO- --header="Host: $APP_DOMAIN" \
    --header="X-Forwarded-Proto: https" --header="CF-Connecting-IP: 192.0.2.1" \
    http://127.0.0.1:8080/api | node -e '
    const board=JSON.parse(require("fs").readFileSync(0));
    if(!board.started || board.proposals.length || board.me) process.exit(1);
    console.log(board.started)'
}
before=$(check)
stack up -d --wait --wait-timeout 90 --force-recreate app proxy
after=$(check)
test "$before" = "$after"
