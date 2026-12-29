#!/bin/sh
set -eu

/opt/venv/bin/gunicorn \
  --bind 127.0.0.1:5001 \
  --workers 2 \
  --chdir /app/moderation-service \
  app:app &
FLASK_PID=$!

npm start &
NODE_PID=$!

cleanup() {
  kill "$FLASK_PID" "$NODE_PID" 2>/dev/null || true
}

trap 'cleanup; exit 1' INT TERM

set +e
wait -n "$FLASK_PID" "$NODE_PID"
EXIT_CODE=$?
set -e

cleanup
exit "$EXIT_CODE"