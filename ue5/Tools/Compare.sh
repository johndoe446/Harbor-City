#!/bin/bash
# Pass a separately extracted v24 project directory. Runs identical v24/v25 simulation drivers.
set -euo pipefail
old="$(cd "$1" && pwd)"
cd "$(dirname "$0")/.."
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
cmp "$old"/Content/HarborData/City.tsv Content/HarborData/City.tsv
cmp "$old"/Tests/Profile.cpp Tests/Profile.cpp
"${CXX:-c++}" -O3 -std=c++20 "$old"/Tests/Profile.cpp -o "$work/v24"
"${CXX:-c++}" -O3 -std=c++20 Tests/Profile.cpp -o "$work/current"
for n in 1 2 3 4 5;do
 if ((n%2));then echo v24;"$work/v24";echo current;"$work/current";else echo current;"$work/current";echo v24;"$work/v24";fi
done
