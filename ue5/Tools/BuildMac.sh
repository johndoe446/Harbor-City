#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
UE="${UE_ROOT:-/Users/Shared/Epic Games/UE_5.6}"
build="$UE/Engine/Build/BatchFiles/Mac/Build.sh"
editor="$UE/Engine/Binaries/Mac/UnrealEditor.app"
if [[ ! -f "$build" || ! -d "$editor" ]]; then
 echo "Missing UE 5.6. Set UE_ROOT to the folder containing Engine."
 exit 1
fi
xcodebuild -version
echo "Host $(uname -m) on macOS $(sw_vers -productVersion), $(sysctl -n hw.memsize) bytes of memory."
version="$UE/Engine/Build/Build.version"
if [[ -f "$version" ]];then
 major="$(plutil -extract MajorVersion raw -o - "$version")"
 minor="$(plutil -extract MinorVersion raw -o - "$version")"
 echo "Detected Unreal Engine $major.$minor"
 if [[ "$major.$minor" != 5.6 ]];then
  echo "Use UE_ROOT to select UE 5.6 for this checkout. To upgrade independently, use a separate copy."
  exit 1
 fi
fi
for file in Content/HarborData/{Meshes.hcb,City.tsv} Tools/{Breakwater.png,CountyAtlas.png,Sound/City.wav,Sound/EngineLoop.wav};do
 test -s "$file" || { echo "Missing project asset $file";exit 1; }
done
project="$PWD/HarborCity.uproject"
/bin/bash "$build" HarborCityEditor Mac Development -Project="$project" -WaitMutex
open -n "$editor" --args "$project" -log
