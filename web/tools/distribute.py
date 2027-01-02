"""Create a private self-contained developer distribution with no account IDs or runtime state."""
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_STORED,ZIP_DEFLATED
root=Path(__file__).resolve().parent.parent
archive=root/'dist'/'Harbor-City-Web25.zip'
files=set()
for pattern in ['src/*.js','src/*.css','src/*.html','tools/*.py','tools/*.cjs','tools/*.sh','tools/package*.json','tests/*.cjs','server/*.js','server/*.cjs','server/*.sql','server/env.example','server/*.md','*.md','package.json','.gitignore']:
 files.update(root.glob(pattern))
for f in (root/'dist').iterdir():
 if f.suffix in {'.js','.png','.webp','.m4a','.css','.webmanifest','.html'}: files.add(f)
with ZipFile(archive,'w') as z:
 for f in sorted(files):
  info=ZipInfo('Harbor-City-Web25/'+f.relative_to(root).as_posix(),(2026,12,31,0,0,0))
  info.external_attr=0o100644 << 16
  z.writestr(info,f.read_bytes(),compress_type=ZIP_STORED if f.suffix in ('.webp','.png','.m4a') else ZIP_DEFLATED,compresslevel=9)
with ZipFile(archive) as z:
 assert z.testzip() is None
 print(len(files),'files,',archive.stat().st_size,'bytes')
