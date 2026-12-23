#!/bin/sh
# Install outside the checkout as a forced SSH command on a staging-only host.
set -eu
cd /srv/ainternet-staging
revision=${SSH_ORIGINAL_COMMAND:?Missing Git revision}
case "$revision" in *[!0-9a-f]*) exit 1 ;; esac
test "${#revision}" = 40
git fetch origin refs/heads/test/community-cycle
test "$(git rev-parse FETCH_HEAD)" = "$revision"
git switch --detach "$revision"
stack() {
  docker compose -p ainternet-staging --env-file /etc/ainternet/staging.env \
    -f compose.yaml -f deploy/compose.tunnel.yaml "$@"
}
stack config --quiet
if test -n "$(stack ps --quiet app)"; then
  stack exec -T app node services/core/backup.js "/backups/pre-$revision-$(date +%s).sqlite"
fi
stack up -d --build --wait --wait-timeout 180 app proxy tunnel
curl --fail --silent --show-error --retry 6 --retry-all-errors --max-time 10 \
  "$(cat /etc/ainternet/staging-origin)/healthz" | grep -q '"ok":true'
