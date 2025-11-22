#!/usr/bin/env bash
# Start all services locally (requires pnpm & ts-node-dev)
set -e
pnpm --filter @palmera/user-service dev &
pnpm --filter @palmera/content-service dev &
pnpm --filter @palmera/ai-service dev &
pnpm --filter @palmera/ws-service dev &
pnpm --filter @palmera/gateway dev &
pnpm --filter @palmera/web dev &
wait
