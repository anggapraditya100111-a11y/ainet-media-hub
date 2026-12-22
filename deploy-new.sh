#!/usr/bin/env bash
set -Eeuo pipefail
cd "$(dirname "$0")"

if ! git diff --quiet || ! git diff --cached --quiet; then
  echo "Source lokal berubah; hentikan update."
  exit 1
fi
if [ "$(git branch --show-current)" != main ]; then
  echo "Jalankan dari branch main."
  exit 1
fi
if ! docker compose ps --status running --services | grep -qx media-hub; then
  echo "Container lama harus berjalan sebelum update."
  exit 1
fi
old_container="$(docker compose ps -q media-hub)"
old_image="$(docker inspect --format '{{.Image}}' "$old_container")"
rollback_tag="ainet-media-hub:rollback-$(date +%Y%m%d-%H%M%S)"
docker image tag "$old_image" "$rollback_tag"
target_image="ainet-media-hub:0.20.11"
echo "Image rollback: $rollback_tag"
echo "Build image baru; container lama tetap aktif..."
docker compose build media-hub
echo "Backup database sebelum pergantian container..."
docker compose exec -T media-hub node -e "require('./src/db').createDatabaseBackup('pre-new').then(console.log).catch(e=>{console.error(e);process.exit(1)})"
app_port="$(sed -n 's/^APP_PORT=//p' .env 2>/dev/null | tail -n 1)"
app_port="${app_port:-8095}"
health="http://127.0.0.1:$app_port/api/health"
wait_health() {
  local expected="${1:-}" body
  for i in $(seq 1 45); do
    if body="$(curl --fail --silent --max-time 2 "$health")"; then
      if [ -z "$expected" ] || grep -Fq "\"version\":\"$expected\"" <<<"$body"; then
        echo "$body"
        return 0
      fi
    fi
    sleep 2
  done
  return 1
}
rollback() {
  echo "New gagal health check. Mengembalikan image lama..."
  docker image tag "$rollback_tag" "$target_image"
  docker compose up -d --no-build --force-recreate media-hub
  wait_health "" || { echo "Rollback belum sehat; periksa docker compose logs --tail=100 media-hub"; exit 2; }
  echo "Image lama aktif kembali. Source main tetap baru; periksa log dan build ulang sebelum mencoba lagi."
  exit 1
}
echo "Mengganti container Media Hub..."
if ! docker compose up -d --no-build --force-recreate media-hub; then rollback; fi
if ! wait_health "0.20.11"; then rollback; fi
if ! curl --fail --silent --max-time 5 "http://127.0.0.1:$app_port/" | grep -Fq 'data-interface="new"'; then rollback; fi
# Verify the New-only polish stylesheet is present and is not an SPA fallback.
if ! curl --fail --silent --max-time 5 "http://127.0.0.1:$app_port/new/polish.css?v=8" | grep -F -- '--mh-sidebar:' >/dev/null; then rollback; fi
if ! curl --fail --silent --max-time 5 "http://127.0.0.1:$app_port/result-files.css?v=1" | grep -F 'result-file-queue' >/dev/null; then rollback; fi
# Check the actual new styles and images before accepting the upgraded container.
if ! curl --fail --silent --max-time 5 "http://127.0.0.1:$app_port/new/liquid-glass.css?v=9" | grep -F -- '--mh-glass:' >/dev/null; then rollback; fi
if ! curl --fail --silent --max-time 5 "http://127.0.0.1:$app_port/edge-light.css?v=1" | grep -F 'mh-edge-orbit' >/dev/null; then rollback; fi
if ! curl --fail --silent --max-time 5 "http://127.0.0.1:$app_port/login-cinematic.css?v=10" | grep -F 'mh-login-studio-float' >/dev/null; then rollback; fi
for variant in desktop mobile; do
  if ! curl --head --fail --silent --max-time 5 "http://127.0.0.1:$app_port/branding/media-studio-$variant.webp" | grep -iF 'content-type: image/webp' >/dev/null; then rollback; fi
done
# Ensure the deployed CSS points to actual SVGs (unknown routes may return HTML 200).
if ! curl --fail --silent --max-time 5 "http://127.0.0.1:$app_port/new/icons/assets.css?v=2" | grep -F '/new/icons/svg/work.svg' >/dev/null; then rollback; fi
for variant in svg svg-dark; do
  if ! curl --fail --silent --max-time 5 "http://127.0.0.1:$app_port/new/icons/$variant/work.svg" | grep -F '<svg xmlns=' >/dev/null; then rollback; fi
done
echo "New 0.20.11 aktif. Uji login Classic/New dan alur operasional."
