#!/bin/bash
# Run after the first asset import. Close the editor first.
set -euo pipefail
cd "$(dirname "$0")/.."
UE="${UE_ROOT:-/Users/Shared/Epic Games/UE_5.6}"
editor="$UE/Engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor"
test -x "$editor" || { echo "Missing UE 5.6 editor. Set UE_ROOT."; exit 1; }
"$editor" "$PWD/HarborCity.uproject" -unattended -nosplash -nop4 -NullRHI \
 -ExecCmds="Automation RunTests HarborCity.Native; Quit" -TestExit="Automation Test Queue Empty" \
 -ReportExportPath="$PWD/Saved/Automation" -log
