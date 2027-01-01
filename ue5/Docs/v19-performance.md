# Harbor City | Native performance notes

## Measurements

All measurements below used the provided county data in Linux with GCC 14 and C++20. No Unreal Editor, UnrealBuildTool, Apple device, Metal profiler or game GPU timings were available. The project includes source checkpoints. None is certified playable. Web browser frame rates do not establish a native baseline.

| Change | Before | After | What the test measures |
|---|---:|---:|---|
| v16 to v17 | 33.14 ms | 20.94 ms | Paired run of 3,600 simulation ticks, median over 10 process-local repetitions after warmup, -O3 |
| v17 to v18 | 89,744,220 B | 57,652,988 B | Uncompressed mesh pack with reduced index sets included |
| v17 to v18 | 4,487,211 | 2,827,897 | Full-detail vertex records in the pack |
| v18 to v19 | 20 | 7–9 | Selected vehicle and NPC mesh sections by four cardinal headings at spawn |
| v18 to v19 | 26,168 | 9,568–11,134 | Vehicle and NPC triangles in those selections, excluding other scene geometry |

The first comparison excludes rendering, Unreal, UI and disk access. Timing fluctuates on the shared host. The sampled trajectory checksum matched at -11323671.8479189 after a fix to distant pedestrian collision checks. Other routes are not guaranteed equivalent. Run Tests/Profile.cpp separately in each checkpoint for new timings. The last two tests apply the portable selection logic to actual mesh records. They exclude signs, shadows, player meshes and other passes. They cannot predict actual draw calls or rendered FPS. See Tests/Results.txt for the v19 run and paired simulation output.

## Changes and constraints

* v17 caches neighboring collision candidates with a padded search region. Exact narrow checks still run. Radar queries reuse local road lists. Traffic and walkers far from the player remain inactive. Save and restore behavior is outside this port.
* v18 indexes duplicate vertices, quantizes 1,773 meshes, preserves floats on large spans and stores low-detail index sets in 141 tile batches. Full-detail validation checked every reference against v17, preserving normals and material tags with at most 0.25 cm difference per axis. A small ambient contact tint is baked into stationary vertex colors near building footprints. This is a local occlusion approximation, not Lightmass. Sun and sky remain dynamic.
* v19 uses thread-pool read and decode tasks on separate archive handles, three outstanding tasks at most. Normal deferred activations are limited to two per update. Immediate nearby loads, vehicle meshes and poses may still read synchronously. Component pooling is capped at 32 and the decoded actor mesh cache at 96 entries. Dynamic component updates use a padded horizontal frustum. Unreal's own frustum and occlusion paths apply to registered components. Actual depth rejection rates were not measured.
* Distant walkers use one batched masked atlas with four viewpoints per pose. Reusable trim strips mark fuel and route locations. Tile proxies and character cards have separate distance thresholds for entering and leaving. Ultra retains full-detail people and full tile indices. Occluded shadow loss, popping, clipping, aliasing and atlas mip bleed need in-engine visual QA.
* The project uses simple material graphs and requests engine PSO precaching. It includes no captured PSO cache. The continuous procedural motor and tire layer uses a filtered noise source plus phase-preserving harmonics. The portable test measured signal output and silence when idle. Audio hardware and Unreal streaming remain untested.
* Four profiles adjust shadow, fog, effects, post-processing, distance and resolution requests. Low through Ultra request 55–76%, 65–86%, 75–100% and 85–100%. The controller uses filtered frame intervals and cooldown. Editor overrides or platform restrictions may ignore screen-percentage changes. The 60 FPS cap is a target. The controller has no GPU timing feedback.
* No Nanite, Lumen, World Partition, GPU instancing, virtual texturing, engine HLOD builder, full lightmaps or JavaScript tree shaking are claimed. The current runtime procedural meshes have no authored static-mesh distance fields, Nanite clusters, lightmap UV build or saved partition map. The indexed tile proxies are custom LOD. A single small sprite atlas is used. Native C++ replaces the JS runtime. Native RAM, VRAM, shader compilation and load-time changes still need measurement.

## Reproducible on-device pass

1. Build each project in its own folder. Use Standalone at the same viewport size, resolution and power mode. Record Mac model, RAM, OS and UE version. Allow shader compilation to finish. Test cold startup separately.
2. At spawn collect `stat unit`, `stat gpu` where supported, `stat RHI`, `stat streaming` and Unreal Insights traces for all four builds. Run the same 60-second route and repeat three times. The v19 B key writes 600 inter-tick wall intervals and displays FPS and frame-time percentiles. This includes stalls between game ticks and does not split GPU and CPU cost. Use platform GPU tools for that breakdown.
3. Compare the map, a stationary camera rotation, high-speed highway travel, two character swaps, a winding street and repeated crossings of 390–450 m tile thresholds. Watch shadows, glass edges, texture flicker and silhouette changes. Check Metal and memory pressure before enabling higher-end features.
4. For a 60 Hz budget examine the 16.67 ms line and slowest 1% of frames. Compare like-for-like visual settings and actual resolution. A faster frame caused by lowering resolution should be reported separately.

The standalone smoke checks passed under address and undefined-behavior sanitizers with leak detection disabled. LeakSanitizer could not operate under the host tracer. These checks do not cover engine allocation lifetimes.
