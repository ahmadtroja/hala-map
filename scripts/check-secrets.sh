#!/usr/bin/env bash
# Fails if likely-hardcoded secrets appear in tracked source files.
set -euo pipefail
cd "$(dirname "$0")/.."

PATTERN='(sk-[A-Za-z0-9]{20,}|eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[A-Za-z0-9._-]{20,}|SUPABASE_SERVICE_ROLE_KEY=[A-Za-z0-9]|AKIA[0-9A-Z]{16}|-----BEGIN (RSA |EC )?PRIVATE KEY-----)'

MATCHES=$(git grep -nE "$PATTERN" -- ':!*.md' ':!scripts/check-secrets.sh' || true)
if [ -n "$MATCHES" ]; then
  echo "Possible hardcoded secrets found:"
  echo "$MATCHES"
  exit 1
fi
echo "check-secrets: OK (no hardcoded secrets detected)"
