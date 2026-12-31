#!/usr/bin/env bash
set -euo pipefail
# Share only the loopback namespace with a disposable fixture. Run the image CMD unchanged.
api=$(docker run --rm -d --network none -v "$PWD/.github/fixture.mjs:/fixture.mjs:ro" "$1" node /fixture.mjs)
trap 'docker rm -f "$api" "${daemon:-}" >/dev/null 2>&1 || true' EXIT
daemon=$(docker run -d --network "container:$api" -e API_URL=http://127.0.0.1:8080/api \
  -e API_KEY=fixture -e CATEGORIES=fixture "$1")
for i in {1..30}; do
  if docker logs "$daemon" 2>&1 | grep -q 'Sanitized 1 history item'; then
    docker logs "$api" | grep -Fx verified
    exit 0
  fi
  sleep 1
done
docker logs "$daemon"
exit 1
