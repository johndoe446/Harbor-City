# v19 audit and priorities
The preserved UE 5.6 tree contains one runtime C++ module, one GameMode/HUD adapter, a header-only flat-world simulation, three portable tests, an editor Python importer and a 200 m cell mesh pack. There are no authored Blueprint, uasset, skeletal, partition map, PSO cache or Niagara files. The editor builds materials and audio assets at first launch. Level geometry only exists in Play. The external browser game is a separate product. No v19 native save format exists.

The runtime loads City.tsv, Meshes.hcb and four generated Unreal object paths. The editor uses a 2048 × 1024 RGBA atlas and two 16 s mono 32 kHz PCM loops. County.json is reference/export data. There are 1,942 uniquely keyed mesh records with no byte-identical duplicates. The 57,652,988 bytes split into 47,920,290 in tiles, 7,056,144 in cars, 2,506,464 in poses and 170,090 in the base. Poses are vertex frames. Terrain and collision use different representations. 1,528 planar blockers, 1,739 land rectangles and 7,765 road segments feed the collision grid. There is no collision cooking on visual mesh components. The county shader uses vertex albedo and roughness and UV metallic with no detail sampling. Card opacity is masked. Shadows come from movable lighting. Shader cost, built-in occlusion behavior, temporal stability, Mac thermal headroom, GPU timings and visual artifacts require engine inspection.

Priorities in order
1. Preserve the source and verify the baseline. Reject invalid geometry and malformed state before indexing. Address overlapping recovery spawns, absent native saves and interaction conflicts.
2. Reduce whole-pack storage, repeated cell scans and unprioritized prefetch. Keep source geometry reversible and test every decoded byte.
3. Improve surface response, visibility, time, rain, traction, sound and camera feedback together. Preserve clear-weather play.
4. Add durable rewards and game loops with explicit controls. Exercise regression and recovery paths with the real data.

The v19 portable tests cover synthetic waypoint arrivals, not traversal. Known gaps include snap-turn traffic, chase countdown only, generic side triggers, missing cockpit, many repetitive procedural exteriors, no real interior transitions and no native build available on this host. No change to the engine association is justified without a second installed toolchain.
