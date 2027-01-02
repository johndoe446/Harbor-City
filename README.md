# Harbor City

Private development repository. Web 27.2 in web/, UE5 v29 in ue5/. Native source requires Unreal Engine 5.6.

See each project README for setup, controls and limitations.

## Development

- development/web27 contains the Web 27.2 preview. The previous web checkpoint is development/web26.

- `main` / tags `web-v22` and `ue5-v29`: immutable import checkpoint.
- `development/quality-pass`: Web 23 and UE5 checkpoint 30.
- Run `./verify.sh` from the root (Node 24+, npm, C++20 compiler and zlib).
- Web: `cd web && npm run dev` (local server); the prebuilt offline files are in `web/dist`.
- Unreal: open `ue5/HarborCity.uproject` using Unreal Engine 5.6. Portable checks do not compile or run the Unreal editor adapter.
- No hosted CI, paid service, public deployment, or changes to existing player save formats.
