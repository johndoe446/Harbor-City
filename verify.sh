#!/usr/bin/env bash
# Run from a local clone. No hosted CI service or paid infrastructure required.
set -euo pipefail
cd "$(dirname "$0")"
(
 cd web
 npm --prefix tools ci --ignore-scripts
 npm run build
 for test in damage simulation doors region neighborhood circuit coastrun media particles27 physics27 presentation27 graphics26 barber26 venues26 material25 boot25 modes24 online24 network; do
   node "tests/$test.cjs"
 done
)
(cd ue5 && bash Tools/Check.sh)
