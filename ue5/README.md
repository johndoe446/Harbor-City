# Harbor City • After Hours
## UE 5.6 • development checkpoint 29

Directional collision damage now deforms native vehicle body mesh vertices, reduces power, steering and grip, persists in schema 4 and resets after paid repairs. Old saves remain readable. The native renderer requires UE 5.6 verification; no tested native executable or native detachable components are supplied. See Docs/v29-tests.txt.

New downtown geometry, nighttime display lighting, player acceleration and higher adaptive resolution floors. The elevated highway is decorative. New scenery has no collision. Existing character meshes and pose frames remain. Check clipping, placement, performance and shadows in Unreal before release. Tests recorded in Docs/v28-tests.txt cover portable logic and generated geometry only.

### Previous checkpoint 27

This is native C++ project source. The portable game code and geometry decoder were tested on Linux. The engine adapter, material importer, rendering, sound output, editor build and packaged game need a UE 5.6 installation. There is no executable or iOS app in this archive. The original v19 edition and web version remain separate.

### Ray tracing

On a Windows DX12 system with DXR support, select graphics **4** for ray-traced sun shadows. **F7** toggles the shadow request at levels 2–4. **O** toggles baked city occlusion independently. The Mac profile keeps shadow maps. Read [lighting and verification](Docs/RayTracing.md) for setup, measured results and limitations. The offline lighting check in that guide is a technical diagnostic.

### Mac setup

1. Extract into a new folder. Keep earlier projects and saves intact. Use a Mac with full Xcode and Unreal Engine 5.6 installed. Open Xcode once to finish any setup.
2. In Terminal, type `cd ` followed by the path to the folder containing HarborCity.uproject. Dragging the folder into Terminal supplies its path. Press Return.
3. Run `bash Tools/BuildMac.sh`. For a custom engine install use `UE_ROOT="/path/to/UE_5.6" bash Tools/BuildMac.sh`. The script checks Xcode and local source assets, reports architecture and RAM, builds HarborCityEditor, then launches it only if compilation succeeds.
4. Wait for Python asset creation and shader jobs. The one-time local script in Content/Python creates M_County, M_Cards, M_Tide27, the atlas, a packed detail texture and two sound assets. Review it before enabling project scripts. If it does not run automatically, execute it from the editor's Python tools. Missing M_County prevents Play. Save generated assets before cooking.
5. Press Play and click inside the viewport. The empty Entry level is deliberately populated during Play. Use Standalone Game for frame timing. After closing the editor, `bash Tools/CheckEditorMac.sh` requests the headless HarborCity.Native test. Inspect Saved/Automation and the editor log. No Mac launch or editor test was run on the build host.

### First session

Kai starts by a coupe. E enters the car. Follow the gold route with W, A and D. Brake with Space and press F at the meeting point. At the harbor pickup, exit and collect on foot. The first $650 payout is enough for a small shop. Alternatively press J before starting a chapter to choose a side job. Pink map markers are collectible postcards. Green markers are fuel stations.

### Controls

| Action | Keys |
|---|---|
| Walk or drive, sprint or brake | WASD, Shift or Space |
| Enter, interact, swap, regroup | E, F, Q, G |
| Follow the route, choose another job | M, J |
| Phone and pause gameplay | Tab or P, then Up/Down and Enter or F |
| Camera, look around, reach, field of view | V, hold right mouse and drag, Z, I |
| Manual save, change manual slot, load | F5, F6, F9 |
| Graphics, native/adaptive, reduced motion | 1–4, N, H |
| Sun shadow method, baked occlusion | F7, O |
| Advance three hours, cycle weather, hold forecast | Y, R, U |
| Engine and weather volume, city volume | K, L |
| Stopped model viewer, touch pads, frame capture | C, T, B |

Xbox-style gamepad mapping uses left stick, triggers, X for sprint/brake, Y for car, A for use, D-pad left/right for team/swap, up for jobs, View for map, Menu for phone and right-stick click for camera. Touch pads cover core movement and phone functions. Device input remains untested. The controls are not fully remappable.

### Save continuity

Only local files under Saved/SaveGames are used. Each slot alternates between two CRC-checked records. Autosave is slot 0. Manual slots 1 and 2 are independent. To move forward from v20–26, close both editors and **copy** the old Saved/SaveGames directory into a fresh v27 project before first Play. Do not share a live save directory with an older build. Schema 3 reads schemas 1 and 2. V19 has no native save, and browser storage uses different records. Back up imported files. Device power-loss behavior has not been certified.

### Verification

Run `bash Tools/Check.sh` from this folder with a C++20 compiler and system zlib. Run `python3 Tools/Verify.py` to reconstruct and check the original geometry digest. Neither needs the editor. The Python generation tools that use NumPy are optional and excluded from runtime. Read Docs/REPORT.md for the evidence and unresolved work, CHANGELOG.md for stages and Docs/AUDIT.md for the initial inventory. Older dated guides are historical.
