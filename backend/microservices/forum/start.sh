#!/bin/sh
set -eu

/opt/venv/bin/gunicorn \
  --bind 127.0.0.1:5001 \
  --workers 2 \
  --chdir /app/moderation \
  app:app &
FLASK_PID=$!

npm start &
NODE_PID=$!

trap 'kill $FLASK_PID $NODE_PID 2>/dev/null || true; exit 1' INT TERM
wait -n $FLASK_PID $NODE_PID
EXIT_CODE=$?
kill $FLASK_PID $NODE_PID 2>/dev/null || true
exit "$EXIT_CODE"