# Harbor City | Web 27.2

The production build loads in stages and prepares surface textures and reflections before the menu. Touch and lower-memory devices use a 256-square detail map and 512 × 256 sky. Other devices use 512-square detail and a 1024 × 512 sky. HTTPS builds reuse generated maps when cache storage is available. Local files regenerate them. No artificial minimum loading delay.

Install build tools with `npm --prefix tools ci --ignore-scripts`. Run `npm run build` and then python3 tools/standalone.py to export the offline Story Mode HTML. The full server edition uses dist/index.html.

Open dist/index.html in a WebGL browser for offline single-player. The standalone build opens the campaign options directly. Existing campaign and quick-save keys are unchanged.

For both modes, install Node.js 24 or later and run the following in this folder.

```sh
node server/local.cjs
```

Open http://127.0.0.1:8080 in two separate browser profiles. Use the generated invite printed in your terminal to create each driver. Resume by name on the same device. Back up harbor.sqlite with the server stopped before upgrading. See server/README.md for private network setup. No public server is included.

Online starts at Coast Provisions. Press P or tap CREW to change your look, switch the empty vehicle at the pickup bay or purchase one business for $200. Both businesses use the same order system. At the Coast Provisions counter, open CREW to choose a supply run ($80, lowers heat by two) or Night Freight ($145, raises heat by one). At three heat, complete a supply run to unlock Night Freight again. Use F at the Daybreak counter to finish. F at the first counter instead takes a Double Drop crate requiring a second courier.

Online has six shared garage choices. The three new variants reuse existing base chassis with revised geometry and tuning. The server persists driver appearance and orders. The shared vehicle and road dirt last for the session.

From CREW, select a storefront and follow GPS. Use F or the contextual control at the door and again at the counter. Low Tide offers four hair silhouettes ($25) and color ($15). Pearl Nail Studio offers four polish options ($12). Check a purchase by waving near a friend. Spin Cycle offers outfit changes. Park an empty dirty crew car within 20 m of Blue Fin and visit its counter to wash for $10, free for the owner. After buying either business, start a towel exchange at its counter and finish at the other for $105. These locations are Online only. Story keeps the original businesses and missions.

Open Phone → Settings → Advanced display or CREW → Advanced display. Tap a setting to cycle it. Apply stores a browser-local preference shared across modes. Cancel discards the draft. In Story pause and choose Photo mode to adjust orbit, height, distance, lens or lighting and export a PNG. Camera placement is constrained near walls. Exit returns to the session.

For a static site, copy the contents of `dist` without any ZIP archives to the site root. Pages hosts Story only. Use a separate HTTPS origin with private server access for Online. Check RELEASE.md before sharing.

## Earlier versions

Drive into obstacles or vehicles to accumulate localized collision damage. Stop at a garage and use the existing repair interaction for $80, or use Phone roadside assistance for a $45 temporary repair. Damage is saved on owned cars. Web 21 remains at 8574caa46873a19b4ed76d2f6a468f8394a22707.

Select Walk Downtown and open Coast Provisions using F or the interaction prompt. Daybreak Market is on the same block. See RELEASE.md for limitations. Web 20 is retained at bf5feca379b13f3adb724b341a0fe404f56a3020.

Development build, January 2, 2027. This branch uses JavaScript, WebGL, Canvas 2D and Web Audio. Node 24 and SQLite power an optional private crew server. The prior Site version and Git revision 5b23a90516d55ef3c02620974020d1fee43f2b98 retain the Web 19 source, build and media. The UE branch remains separate.

## Start playing

Choose Walk Downtown, then Phone → Coastal passport → Coast Run. Visit Breakwater Beach on foot, stop a vehicle at Meridian Port and County Airfield, then walk to Crown Range. Earn $75 for each of the first three stages and $225 at the finish. The phone can restore the next waypoint if you detour. This activity is solo.


Select Walk Downtown for the Coast Provisions entrance. Press F or OPEN and walk forward. Approach the counter. Pick a packing shift and walk to each lit color in order. Press F or PACK near the marker. The speed bonus is optional. Three completed shifts and a passport stamp can fund a storefront. Buy a stake at an eligible counter. Order supplies, hire a manager and adjust prices in Manage Shop. Nearby sales use pedestrians. Away from the district, a paid manager uses hourly demand estimates. Keep stock and at least $8 in the register. A shift pauses if funds run out. Skipping hours by resting does not create sales.

Use Phone, then Neighborhood to navigate to owned addresses. Walk into residential buildings, go past the entrance and use PROPERTY. Rest or change a purchased home's palette. Use Phone, then Coastal Passport for 18 counter visits, one in each outlying borough. Choose a stop for GPS. Stamps pay once. Some stores close at night.

On desktop, move with WASD, sprint or brake with Shift, drag to look, use E to enter or exit cars, F to interact, M for map, P for phone, Q to switch protagonists and G to toggle the companion. V changes perspective. T toggles overhead, including physical interior cutaways. Tap TOP to return to 3D. On touch devices use the left stick, context buttons and camera drag. Controls & access contains larger HUD text, high contrast, reduced lightning, look sensitivity, inversion and gamepad dead zone. Standard gamepad support is experimental. Some menus require touch, mouse or keyboard.

## Run your own private crew

Follow [server/README.md](server/README.md). Both solo and Private Crew are available from the Node server. The normal hosted static client runs solo. An owner-only ZIP is separate from normal page loads. Do not publish the ZIP, personal database or server credentials. No public hosting or paid infrastructure has been set up.

## Build and check

Keep dist's existing images, audio and manifest. Use Node 24.24.0 or a compatible Node 24 installation. These commands run from the root.

    npm ci --prefix tools
    npm run build
    node tests/media.cjs
    node tests/region.cjs
    node tests/coastrun.cjs
    node tests/perf20.cjs
    node tests/simulation.cjs
    node tests/doors.cjs
    node tests/neighborhood.cjs
    node tests/circuit.cjs
    node tests/network.cjs
    node tests/benchmark.cjs
    python3 tools/distribute.py

The compiled game lives in dist with index.html as the entry point. For standalone static hosting serve dist from an HTTP origin with the ZIP excluded. For private co-op run the supplied server from the full extracted project. Runtime requires no npm packages. The build tool compresses the scripts in src/index.html order. The distribution script excludes Git, hosting identity, dependencies, runtime databases and secrets. The earlier artwork and AAC conversion utilities are optional. See ASSETS.md.

## Progress and recovery

Solo uses two browser-local slots. Story uses harbor-city-save. Walk Downtown and Quick Drive share harbor-drive-16. Starting fresh and saving replaces that slot. Save from Pause. Purchases and selected events also save. Web 19 stores a previous valid record with a .backup suffix and attempts recovery on malformed JSON or rejected records. Legacy saves without neighborhood data load with an empty portfolio. Local settings use hc-access19. Room caches rebuild from state. These keys are scoped to the browser origin. Clearing site data can permanently remove saves. Story progress still resumes from the chapter boundary. Full save conflict resolution, cloud recovery and rollback of every world entity remain open.

For rollback use the existing Web 19 version or a separate checkout of its commit. Retain the Web 19 save pair first. Older code does not understand the additional addresses or tour fields. Use the corresponding server database and source version together. See RELEASE.md for exact scope, test method and blockers.

## Collision and relief tools

Use first-person view while driving for live speed, gear, fuel and engine gauges. Heavy hits break the glass in the affected zone. Repair the vehicle to restore it. In Story Mode look for the raised skyline crest at selected checkout counters. Online venues include the barber and nail studio.

The prebuilt game includes the crest. To rebake it, install Pillow in a Python 3 environment and run the commands below from the web project. The optional height image must be aligned with your source. Images are center-cropped to square. Omit the height argument to derive relief from luminance.

```sh
python3 tools/relief27.py dist/icon-192.png src/relief27.js --export /tmp/crest
npm run build
```

The export is an open OBJ surface plus base, height, tangent normal and occlusion/roughness/metallic PNG maps. Assign the maps in your 3D editor. The bundled WebGL version uses world-oriented normals and vertex samples. On the low tier the simplified lighting path bypasses the glaze roughness.

To reproduce frame captures use a machine with Mesa EGL, GLES2, Python Pillow, Node 24 and @napi-rs/canvas available to Node. Run `bash tools/frames27.sh /tmp/hc-frames`. Use an empty output directory. Only replay locally generated trusted traces.
