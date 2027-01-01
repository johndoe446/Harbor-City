# Harbor City 27 | Ray tracing

This source checkpoint continues v26. It retains the UE 5.6 association, original city pack, weather, gameplay, save schema and Mac build workflow. A C++20 CPU bake was executed against that pack. The Unreal code and generated material require validation in UE 5.6.

## Real-time path

The Windows engine profile selects DX12 and SM6 and requests hardware ray tracing and the compute skin cache. On Windows, generate C++ project files from HarborCity.uproject and build HarborCityEditor, Development Editor, Win64 with the UE 5.6 toolchain. Open the editor, run the supplied project Python initialization, let the shaders finish, and confirm M_Tide27 exists under /Game/Harbor. Ensure the project has Support Hardware Ray Tracing and Support Compute Skin Cache enabled before cooking. Restart after any change to shader support. Keep the renderer on deferred shading. A DX11 launch using -d3d11 is a raster test if SM5 shaders were cooked.

The game checks the active RHI, shader support, procedural geometry setting and forced-effect overrides. Preset 4 requests ray-traced shadows on supported systems. Presets 1–3 select shadow maps with the preset's shadow budget. F7 switches methods during play on levels 2–4. Quality selection or save reload reapplies the preset. The game restores the previous console setting on exit when it still owns the value. The setting is process-wide. Test with just one PIE world or use Standalone. Sunlight is the only shadow-casting directional light in the city. Vehicle, street and moon lights retain their previous unshadowed behavior. A toggle changes the shadow method only. The renderer can retain acceleration structures and incur memory costs even with shadow maps selected.

Mac and mobile have no new hardware RT requirement. They retain their platform defaults and can use the static bake where the renderer consumes material AO. The game keeps its screen-space reflections. Hardware reflections, Lumen, path tracing, and per-frame CPU ray tracing are outside this change.

## Static occlusion

The CPU baker uses full-resolution triangles from the base and every terrain tile, including geometry across streaming boundaries. An axis-split bounding volume hierarchy accelerates two-sided triangle tests. Each vertex receives 15 cosine-weighted directions from a 3.5 cm normal offset, with a 5 m cutoff. The number of occlusions fits a four-bit field. A file checksum rejects a damaged table, then per-mesh fingerprints and vertex counts prevent mismatched bindings. Regenerate the entire table after changes because neighboring tiles can affect the result. Vehicles, pedestrians and runtime street kits do not contribute to the bake.

The loader decodes the same values for full and reduced index buffers into UV1.x. M_Tide27 uses an ambient visibility of 1 minus 0.48 times the occluded fraction. UV0, base color, roughness and wetness remain independent. Press O for the baked AO comparison. Missing or invalid data leaves neutral AO. Large low-density triangles can interpolate shading over long distances. Compare facade edges and corners for excess darkening because the earlier art already includes some vertex tint. Renderer paths that ignore material AO may show no change. The added stream and table use memory. No GPU savings have been established.

## Evidence

| Portable result | Measured value |
|---|---:|
| Static records / excluded actor meshes | 1,726 / 216 |
| Triangle inputs | 1,204,521 |
| Vertices sampled | 2,270,401 |
| Rays tested | 34,056,015 |
| Vertices with one or more blocked directions | 1,082,868 |
| Sidecar size | 1,156,343 bytes |
| Accelerated queries checked against linear traversal | 20,000 matched |

Two bakes produced byte-identical outputs here. The portable ray tests passed under AddressSanitizer and UndefinedBehaviorSanitizer with leak detection disabled. LeakSanitizer could not run under the host tracer. See v27-tests.txt for the full portable suite. The previous geometry digest also passed Tools/Verify.py.

![Offline triangle visibility diagnostic](TraceCheck.png)

Left shows raw baked visibility, with black for full occlusion. Right shows the same geometry in an offline orthographic test with a single traced sun ray per sun-facing sample and simplified color shading. The check found 126,832 occluded samples among 336,048 sun-facing samples. This diagnostic omits gameplay, post-processing, UE materials and dynamic actors. It is independent of the Unreal renderer and cannot establish in-game visual quality or speed.

### Reproduce from the project root

Use a C++20 compiler and zlib. Keep the original table until a new one passes testing.

```sh
c++ -O3 -std=c++20 -pthread Tools/BakeSky.cpp -lz -o /tmp/hc-bake
/tmp/hc-bake /tmp/check.hao
cmp Content/HarborData/Sky.hao /tmp/check.hao
c++ -O3 -std=c++20 Tools/TraceCheck.cpp -lz -o /tmp/hc-check
/tmp/hc-check
bash Tools/Check.sh
python3 Tools/Verify.py
```

TraceCheck writes TraceCheck.ppm to the working directory. Floating-point differences across compilers may change near-edge rays.

## Remaining engine checks

1. Run HarborCity.Native in UE with the actual graphics device. NullRHI can only exercise fallback rejection. The automation verifies material references, table binding, shadow switch request and restoration. It cannot certify rendered pixels.
2. At a sunny downtown location, select 4 and inspect the log, r.RayTracing.Shadows and r.RayTracing.Geometry.ProceduralMeshes. Inspect the GPU Visualizer and Ray Tracing Debug view to confirm the city, vehicles and shadow pass actually contribute. Compare F7 at the same time and angle. Check rapidly rotating cameras, silhouettes of off-screen cars, streaming boundaries and changing sun elevation.
3. Compare O in the Material Ambient Occlusion buffer and in shaded areas. Test the Mac fallback, missing sidecar and unsupported hardware. Check build and cook logs for shader errors and test a packaged executable.
4. For timings, hold weather and camera constant, disable adaptive scaling, allow shader and streaming warmup, then press B once per 3,000-frame run. Repeat with the opposite setting. The CSV labels request state at the end of the run. Keep settings unchanged during each capture. Use stat GPU, stat unit, stat RHI and Insights to measure GPU work and memory. No engine FPS or hardware RT result was measured here.

Reference material from Epic includes [hardware ray tracing](https://dev.epicgames.com/documentation/en-us/unreal-engine/hardware-ray-tracing-in-unreal-engine), [procedural mesh sections](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/ProceduralMeshComponent/UProceduralMeshComponent?application_version=5.6) and [IsRayTracingEnabled](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/RenderCore/IsRayTracingEnabled). Check details against the installed 5.6 headers.
