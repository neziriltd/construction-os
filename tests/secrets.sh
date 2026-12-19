#!/bin/bash
# Fails if a key, token, private key or password-like secret is committed. Library author credits are allowed.
cd "$(dirname "$0")/.."
hits=$(git ls-files | grep -v '^libs/' | xargs grep -nIE "(sk-ant-[A-Za-z0-9_-]{20,}|sk_live_[A-Za-z0-9]{10,}|rk_live_[A-Za-z0-9]{10,}|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY|re_[A-Za-z0-9]{24,}|xox[bpas]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{35})" 2>/dev/null)
if [ -n "$hits" ]; then echo "❌ secret-like text found:"; echo "$hits" | cut -c1-120; exit 1; fi
echo "secrets      ✅"
