# Harbor City | After Hours
## Unreal Engine 5.6 · v19 source preview

This package contains native C++ project source and county geometry. It requires a desktop build. No executable, iOS package or signed app is included. The Unreal-specific module and editor asset setup have not been compiled or run here. Read PERFORMANCE.md for measurements and limitations.

### First launch on a Mac

1. Install Unreal Engine 5.6 using Epic Games Launcher. Install full Xcode and open it once to finish setup. Epic specifies macOS Sonoma 14 and Xcode 15.2 as minimums for 5.6. Match the Xcode version to your OS and engine installation.
2. Extract the archive to a writable local folder. Open Terminal, type `cd ` and drag the extracted HarborCity folder containing HarborCity.uproject into the window. Press Return.
3. Run `bash Tools/BuildMac.sh`. It calls Unreal's Mac build script for HarborCityEditor and opens the editor after a successful build. For a custom engine location use `UE_ROOT="/path/to/UE_5.6" bash Tools/BuildMac.sh`.
4. Allow the initial C++ and shader builds to finish. The included editor Python startup script creates M_County, M_Cards, CountyAtlas and two looped audio assets under /Game/Harbor. It does not overwrite existing assets. If prompted about local scripts, review Content/Python/init_unreal.py. If automatic setup does not run, use Tools → Execute Python Script to run that file manually. Check the Output Log for Python errors before playing.
5. The default Entry level is intentionally empty in edit mode. Press Play in the main viewport and click inside it. The game mode generates the scene at runtime. Use Standalone Game for performance tests. Save generated assets before cooking.

Keep each checkpoint separate. Do not reuse generated material assets across versions. For Windows, use a UE 5.6 C++ development installation, generate project files from the uproject and build HarborCityEditor in Development Editor. That route is untested.

### First drive

Press E at spawn, then hold W toward the gold marker. Stop within 12 metres and press F. The first job sends you to Freight Harbor. At the pickup stop, exit with E before pressing F. The HUD indicates the next objective. Green markers indicate fuel stops.

| Input | Action |
|---|---|
| W / S, A / D | Forward or reverse, turn |
| Shift or Space | Sprint on foot, brake while driving |
| E / F | Enter or exit a stopped car, interact or refuel |
| Q / G | Switch Kai and Nina, regroup or split on foot |
| V / hold right mouse and drag | First-person view or chase view, look around |
| M / J | County map, cycle optional routes before a chapter starts |
| C / R | Cycle car models while stopped, switch wet and dry tire grip |
| 1 / 2 / 3 / 4 | Low, Medium, High (initial), Ultra |
| T | Show or hide touch pads. A touch also enables them |
| B | Begin a 600-frame wall-time capture, written to Saved |

A separate v15 browser build remains available at https://harbor-city-after-hours.fastmusic512.chatgpt.site. The two versions do not share save files.

### Scope

This is an early native port. It uses original county geometry, both playable characters, animated poses, 150 selectable car meshes, 9 stations, 116 pedestrian records, 76 vehicle starts, 33 chapter routes and 14 side routes. It implements simplified driving, traffic, walk and follow behavior, map, fuel, cash, checkpoint interactions, timers, dialogue snippets and directional guidance. The route system condenses missions into triggers. Some objective text still describes the web game's richer mechanics. Search heat is a countdown. Vehicle collisions are planar approximations. The first-person vehicle view hides the exterior without rendering a cockpit.

Full police AI, combat, heist branches, cinematics, garage and campaign saves, boat and bike gameplay, interiors, full weather, spatial sound and web rendering parity remain unported. R changes grip only. The existing browser game is the more complete gameplay version. Use the editor for the native project. No store deployment or hardware testing has occurred.

### Engineering

Source/HarborCity/County.h owns the fixed-step simulation. HarborMode.cpp adapts it to Unreal, reads only the required geometry sections, supplies the camera, lights, sound and HUD, and updates visible components. Content/HarborData/County.json preserves additional source records. The runtime reads City.tsv and Meshes.hcb directly through Unreal's file system. The packaging settings stage these as UFS data. The generated material uses vertex color, alpha roughness and UV metallic data.

Run `bash Tools/Check.sh` for portable tests using a C++20 compiler. To check against all original coordinates pass the absolute path to v17/Content/HarborData/Meshes.hcb as the first argument. The prebuilt data needs no NumPy installation. To regenerate in a scratch directory with Python and NumPy, run `python3 Tools/Pack.py /path/to/v17/Content/HarborData /path/to/new/output` and copy County.json separately. The card texture generator is `python3 Tools/Atlas.py /path/to/v17/Content/HarborData` and writes Tools/CountyAtlas.png. No project scripts download third-party content.

Epic references
- https://dev.epicgames.com/documentation/en-us/unreal-engine/macos-development-requirements-for-unreal-engine?application_version=5.6
- https://dev.epicgames.com/documentation/en-us/unreal-engine/scripting-the-unreal-editor-using-python?application_version=5.6
