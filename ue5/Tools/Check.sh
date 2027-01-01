#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
for name in Smoke Profile RenderData Recovery Streaming Weather Life Migration Streets Stress Signals RayTracing District Damage;do
  if [[ -f Tests/$name.cpp ]];then
    "${CXX:-c++}" -std=c++20 -Wall -Wextra -Werror -O3 "Tests/$name.cpp" -o "$work/$name" -lz
    if [[ $name = RenderData && -n "${1:-}" ]];then
      "$work/$name" "$1"
    else
      "$work/$name"
    fi
  fi
done
