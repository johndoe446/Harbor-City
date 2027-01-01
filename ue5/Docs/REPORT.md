# Harbor City | Engineering handoff • v26

## Build status

| Check | Outcome |
|---|---|
| Existing source inspected | v19 preserved. See AUDIT.md. Continued its single-player UE 5.6 module and content. |
| C++ portable components | Compiled and exercised on Linux x86-64 with GCC 14.2. No Unreal headers were used for these tests. |
| Data and scripts | Mesh digests, index bounds, per-record corruption checks, audio input headers, manifest, Python syntax and Bash syntax checked. |
| Unreal module and automation | Source supplied. UnrealBuildTool, UHT, editor and target SDK absent. No Mac, iOS or packaged-build pass. |
| Graphics and audio | Material graph, dynamic lights, camera, screen rain, input bindings, voice pooling, user interface and projected routes are wired in source. No engine visual capture or listening test. |
| Performance | CPU microbenchmarks only. No FPS, GPU frame time, VRAM, memory savings or launch-time improvement is inferred. |

## Results and method

The machine reported an AMD EPYC 9V74 virtualized Linux host. Medians on shared hardware fluctuate. Profile.cpp uses a fixed input sequence for 3,600 steps at 60 Hz, discards one warmup and takes the median of ten runs. Each paired comparison repeats this five times, alternating order, and takes the median of medians. It excludes rendering, audio, IO, Unreal and UI. Each value below is elapsed CPU workload time for the entire sequence. It is not the duration of one frame.

| Comparison | Measured result | Interpretation |
|---|---|---|
| v24 to v25 | 21.34 → 16.94 ms | Same sampled trajectory sum. Faster collision candidate selection. |
| v26 all traffic plans at 60 Hz to distance scheduling | 22.72 → 12.53 ms | Same input and data, slightly different NPC trajectories. Distant reactions can lag by up to five simulation steps. |
| v21 cell query test | 12.75 → 1.01 ms for 6,600 positions | 12,817,200 candidates vs 357,024. Both gave 148,963 resident hits. Measures a search only. |
| Starter car, 20 m/s with brake | 18.57 m dry, 24.41 m saturated | Planar game model, not manufacturer or on-road data. |

See v24-v25-paired.txt, v26-traffic.txt and individual test logs. For the last comparison force step=1 in the traffic planning loop on a separate checkout. The all-rate profile used the pre-scheduling source. The checksum is a sampled sum, not proof of exact motion. V19’s original timing and final timing represent different workloads. Decode and corruption checks read each mesh twice, so their duration is not a load-time benchmark.

## Storage

| Artifact | Before | After |
|---|---:|---:|
| Geometry records | 57,652,988 B | 14,519,753 B |
| Full-detail static tiles | 47,920,290 B | 11,761,518 B |
| Vehicle geometry | 7,056,144 B | 2,264,957 B |
| Character pose geometry | 2,506,464 B | 470,325 B |
| Base mesh | 170,090 B | 22,953 B |

Static tile, vehicle, pose and base counts are parts of the geometry total. The original geometry digest is reproducible. There are no duplicate mesh records by content. The new street kits are code and placement records outside the geometry pack. The source includes the pre-existing two mono loops, one existing card atlas and the new packed ground field. See inventory.txt for byte accounting. Per-record inflation adds transient buffers and extra CPU work. No measured runtime memory or peak VRAM comparison exists. Compressed source downloads, cooked assets and installed size are distinct. Only the first exists here.

## Playtest route after a successful Mac build

1. Run Tools/CheckEditorMac.sh after first asset generation. Check the exported test report and output log, including shader compilation. Reopen the editor for actual play.
2. In Standalone, hold resolution and quality fixed. Press N for native percentage. Let loading settle. B starts a 3,000-frame sample. At spawn, compare a stationary view, a full camera orbit and a straight drive from the coupe toward the first contact. Repeat three times per scene. Record actual view size and preset, screen percentage, Mac model, memory, OS, battery state and thermal conditions.
3. Compare clear midday, wet dusk and night on the route from Central City to Freight Harbor. Check narrow turns at the kiosk, building corners, street lights, street props and brake lights. Test the second character and a faraway district. Inspect traffic behavior at the two direction changes of a full signal cycle.
4. Check auto and manual saves, then reopen. Try a truncated copy in a throwaway save directory. Verify partial writes preserve a usable older generation. Look for save or streaming stalls with Unreal Insights.
5. Use stat unit, stat RHI, stat GPU where supported, stat streaming and Memory Insights to separate game, render and GPU work. B reports wall times and peak process memory, including pauses, and does not provide native GPU counters. The 1% and 0.1% figures are reciprocal means of the slowest 30 and 3 intervals. Ensure the capture file was written. Target budgets of 33.33, 16.67, 11.11, 8.33 and 6.94 ms are goals only. The default cap remains 60 Hz.

## Outstanding work and risks

- The native port retains the 33 chapter and 14 side routes. Most remain waypoint interactions. The web story branches, full cutscenes, deep police behavior, inventory, combat, air or sea travel, advanced water, simulated interiors and full property editing have not been restored. One store and one flat are implemented. The flat is a travel unlock. No real-money transactions.
- The dusk sun, moon, rain, fog and lighting are artistic approximations. No validated photorealism, real atmospheric cloud cover, full storm effects, windshield physics, procedural ocean, licensed upscalers, lightmaps, full global illumination or native ray tracing. The project uses runtime procedural mesh components and merged cells. It has no authored Nanite assets, World Partition map, built HLOD, Lumen mesh distance fields, dedicated virtual textures, skeletal motion matching or Chaos vehicle rigs. Enabling switches would not author the required resources.
- Eight new street designs are procedural stylized models. Collisions are conservative rectangles. A clearance test is not a guarantee against clipping, especially with saved positions from older layouts. Routes use undirected roads, not every turn restriction, and final approach remains manual. Phone actions close the panel. The photo tour requests screenshots but does not check the filesystem for success.
- Runtime streaming still allows synchronous loads near the player and initial geometry work. Some camera and distance thresholds switch abruptly. Traffic only checks designated central junctions and can still deadlock or turn sharply. Exterior audio occlusion uses samples, not a geometric acoustic solver. Full input remapping, accessibility review, marketing readiness, full content parity and release certification are future work.
- The next critical gate is a real UE editor build on the target Mac, followed by asset validation, visual QA, route profiling and packaging. No external publishing occurred.

## Final portable verification

The 11 C++ test drivers run through Tools/Check.sh. Stress.cpp integrated 216,000 fixed steps, equivalent to 60 minutes of game time with changes of weather, 72 character switches, 60 serialized round trips and 18,000 vehicle-query comparisons. The test set positions for the collision comparisons. This was not an hour of real-time editor play. The final stress executable also passed AddressSanitizer and UndefinedBehaviorSanitizer. Leak detection was disabled because the host tracer prevents it. No engine memory-safety result follows from this test. Synthetic mission arrivals and graph connectivity checks do not certify that an entire chapter plays correctly.
