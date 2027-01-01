# Checkpoint 30 — Drivetrain hotfix

Clamp opposite-throttle braking to zero until the next simulation step. Adds portable regression coverage for failed engines and empty fuel.

# Checkpoint 29 — Impact damage

- Directional collision/crush state, vertex deformation, mechanical penalties, versioned persistence and garage repair.
- Portable regression suite passed; Unreal integration has not been compiled.

# Harbor City | UE 5.6 development checkpoints
Each archive is independent source for a new project directory. The v19 gameplay scope in the legacy notes is the starting point. The editor, Metal and packaged builds have not been tested.

## v20 | Persistence and integrity
- F5 writes the selected manual slot. F6 switches slots 1 and 2. F9 loads. Slot 0 restores on startup and saves after use, every minute and at shutdown. Each has two alternating files under Saved/SaveGames. Do not copy a newer save into an older project.
- Versioned, length-limited saves protect the previous generation, verify CRC and parse into a candidate before committing state. The portable tests exercise the codec. Real Unreal filesystem scheduling still needs a device test.
- Recovery cars use available parked cars or a checked spawn. Deliveries require the recovered vehicle. The active mission takes priority over an overlapping fuel prompt. Added sanity checks around mesh sizes and positions.
- See Docs/AUDIT.md and Docs/v20-tests.txt. Additional systems, visuals and assets are unchanged in this stage.

## v21 | Storage, streaming and measurement
- Each mesh can be independently read, inflated and deinterleaved, using zlib. The indexed geometry payload drops from 57,652,988 to 14,519,753 bytes. Python independently reconstructs and verifies the complete v19 byte stream. Run python3 Tools/Verify.py. Repack.py accepts the uncompressed v20 data folder and a separate destination. County.json has moved to Tools to avoid automatic runtime staging. IoStore and package compression are requested only.
- The new planner indexes 200 m cells, prioritizes by distance and direction, and reuses search results within a padded region. Tests/Streaming.cpp compares both searches at 6,600 points, on a straight 8.58 km sweep. This is a spatial query workload, not a drive or a rendered frame. See Docs/v21-tests.txt. Extra decompression CPU time and temporary buffers trade for less storage and lower read volume.
- Initial settings and decode concurrency now depend on detected RAM. 8 GiB or less starts low with one worker, up to 16 medium with two, higher capacities high with three. A saved tier takes precedence. No claim of device-specific tuning. B collects 3,000 inter-tick wall times and reports the slowest 1% and 0.1% as reciprocal mean frame times, spike count and peak process bytes. Editor and packaged CSV capture remain unverified.
- Tests link the platform zlib. The engine adapter uses Unreal compression. No changes to asset shapes or gameplay.

## v22 | Weather, lighting, camera and sound
- R cycles clear, overcast, mist, rain and squall targets. U holds or releases automatic forecasting. Y advances three hours. Game days run for 30 real minutes. Ground water builds and dries gradually, changes traction and high-speed grip, and affects the speed of local traffic. The same forecast feeds rain noise and a budgeted screen-space rain overlay. No modeled storm damage, sky clouds, windshield or Niagara simulation.
- Added one original 256 × 256 packed noise texture and a world-space ground material with wet roughness. The existing material remains available. Editor setup, sun, moon, movable headlights, rear light, distance haze, shadows and wet appearance require visual verification. Light falloff uses approximate artistic values.
- I cycles FOV. Z adjusts chase distance. H toggles reduced motion and suppresses the rain overlay. N switches adaptive vs native screen percentage. K adjusts engine/weather and L city volume. Camera arm retracts on blockers and eases outward. Save schema 2 reads v20/v21 records.
- The 20 m/s starter-car test measured 18.57 m dry vs 24.41 m saturated. This is a game handling test, not physical vehicle certification. See Docs/v22-tests.txt.

## v23 | Earning, exploring and driving
- Tab or P opens the phone. Up/down or W/S moves, Enter or F confirms. On a controller use Menu, D-pad and A. Use the touch Phone, Go/Rev and Use equivalents. Each transaction closes the phone. Repeat orders and hires spend game currency.
- Pier Pantry costs $600 and comes stocked. Between 06:00 and 23:00 its hourly calculation considers demand, stock, weather, unit price, upgrades, reputation, expenses and staff. Wages accrue during active shop hours only. First-time side work has a bonus. The relief delivery also supplies the shop. The $2,400 Marina flat unlocks return travel between jobs on foot. It has no modeled interior.
- Find 12 pink map pins. Each awards cash once. J cycles jobs. Stop to load taxi passengers, drive the timed Cypress route, frame photo stops in first person on foot, or cast on foot and use F on BITE. Photo requests use the engine screenshot path. Other activities largely remain checkpoint routes.
- Engine torque varies with revs, gear and damage, with six automatic gears. Park to repair, change finish or buy up to three engine levels. Persistent customization attaches to the specific car slot. The existing C model gallery still works. The HUD reports gear, RPM and wear. Empty tanks can take a small free reserve.
- Xbox-style controls include left stick, triggers, X for sprint/brake, Y for car, A for use, D-pad left/right for crew/swap, up for jobs, View for map and right-stick click for camera. Actual controller, touch and HUD behavior are unverified.
- Save schema 3 migrates schemas 1 and 2. Transactions, migration, timed challenge expiry, collectible uniqueness and save round trips have portable tests. The gameplay workload changed, so v23 timing must not be read as a like-for-like optimization.

## v24 | Street scene and map guidance
- Eight original procedural designs include a slatted bench, recycling bin, planted yucca, bollard, parking meter, freight pallet, parasol and flared streetlight. The 350 placements are instances, not 350 unique models. Props add 58,430 triangles across the entire world with one merged mesh per active 100 m cell. Up to four nearby lamps illuminate at dusk. Visual realism, soft collisions and shadow continuity need editor review.
- Tools/Place.py uses a fixed seed, existing scene height tests and exclusion areas for objects, roadways, characters, pickups and jobs. Regeneration alone needs NumPy. Collision footprints are registered before visual streaming.
- A shortest-path search now draws a clipped route on the radar and county map. Tests connected the nearest road nodes for 150 consecutive start/goal pairs. The final few metres, restricted access and traffic direction are not validated by that graph. See Docs/v24-tests.txt.

## v25 | Stability and CPU work
- Fixed-step collision work now uses a velocity-padded local vehicle corridor and longer-lived traffic and pedestrian neighborhoods. Bounds derive from the 60 Hz integrator. Additional checks guard malformed world extents and stop an unbounded flow of abandoned recovery cars.
- The same driver, scene and compiler at -O3 produced 21.34 ms for v24 and 16.94 ms for v25 per 3,600 steps. These are medians of five ten-run medians with order alternation. All sampled trajectory sums matched. See Docs/v24-v25-paired.txt. Tools/Compare.sh accepts the separate v24 directory. This excludes graphics, streaming, audio and UI.
- Added a one-hour fixed-timestep stress test, a malformed data suite and 18,000 spatial comparisons. Mac preflight checks local engine version and memory. Tools/CheckEditorMac.sh runs an Unreal automation test for local assets, geometry decoding and native serialization after an editor build and import. That test has not been run here.

## v26 | Traffic and spatial audio
- Staggered signals at 25 central intersections, one second of all-red clearance, HUD approach status, lead-car braking, blocked-driver turn attempts and reduced decision frequency beyond 45 and 130 metres. Proximity checks still run at every fixed step for active traffic. Vehicle motion differs from the all-60 Hz reference. The rest of the county does not have citywide signal control.
- One to four pooled nearby engine voices, depending on preset, use relative speed, camera distance and obstruction samples. The cabin mix rolls off exterior highs. Sound output and perceived directionality are unverified. A chase camera trapped very close to the car hides the exterior to reduce clipping.
- See Docs/REPORT.md and the raw test logs. The source is intended for local compilation. No publication, packages or online telemetry.

## v27 | Sun shadows and city occlusion
- Added Windows DX12 hardware RT shader settings, guarded runtime shadow switching, preset selection, restoration and capture metadata. F7 compares live methods on supported renderers.
- Baked the static city against 1,204,521 triangles, stored a packed table, and connected its second UV channel to material AO. O toggles the baked term.
- Added offline trace validation, corrupt and stale data checks, a diagnostic render, and UE automation source. Corrected automation to require the new material.
- Existing gameplay, actor mesh pack and save format are unchanged. See Docs/RayTracing.md for the test scope, storage costs and pending engine validation.
