# Required UE5 asset restoration

The original 14,519,753-byte `ue5/Content/HarborData/Meshes.hcb` is preserved byte-for-byte as four parts because the GitHub connector's 16 MiB request limit rejects its Base64 representation.

After cloning, run `python3 restore-assets.py` from the repository root before opening UE5 or running native checks. The script verifies the original Git blob SHA-1 and refuses to overwrite a different file. The web game does not require this step. Do not commit the reconstructed file unless intentionally changing the packaging layout.

The original, unsplit Git history is also preserved in the independently verified local Git bundle.
