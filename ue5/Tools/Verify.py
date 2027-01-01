"""Standalone project audit. Run in the source project root."""
from pathlib import Path
from collections import Counter
import ast,sys,json,zlib,struct,wave,hashlib
for script in Path('.').rglob('*.py'):ast.parse(script.read_text())
def readback(enc):
    assert enc[:4]==b'HC21'
    b=zlib.decompress(enc[8:]);assert len(b)==struct.unpack('<I',enc[4:8])[0]
    tag,n,full,low,q,w=struct.unpack_from('<4sIIIII',b)
    assert tag==b'HC18' and q in (0,1) and w in (2,4)
    size=14 if q else 20;end=48+n*size
    result=bytearray(b)
    for j in range(size):result[48+j:end:size]=b[48+j*n:48+(j+1)*n]
    for j in range(w):
        a=end+j*(full+low);y=0
        for i,x in enumerate(b[a:a+full+low]):
            y=(y+x)&255;result[end+j+i*w]=y
    return result
data=Path('Content/HarborData')
pack=(data/'Meshes.hcb').open('rb')
digest=hashlib.sha256(); keys=set();sizes=Counter();dup=set()
for line in (data/'City.tsv').read_text().splitlines():
    if not line.startswith('mesh\t'):continue
    _,key,offset,length,*rest=line.split()
    assert int(offset)==pack.tell() and key not in keys
    keys.add(key);block=pack.read(int(length));assert len(block)==int(length)
    sizes[key[0]]+=len(block)
    h=hashlib.sha256(block).digest();assert h not in dup;dup.add(h)
    digest.update(readback(block))
assert not pack.read(1)
assert digest.hexdigest()=='f2140ca934dc875d17408065bf655882a0fb8d1232ba58745a91f1a479d9cf66'
assert 'base' in keys and len(keys)==1942
for path in Path('Tools/Sound').glob('*.wav'):
    with wave.open(str(path)) as audio:assert audio.getnchannels()==1 and audio.getframerate()==32000
assert Path('Tools/CountyAtlas.png').read_bytes().startswith(b'\x89PNG')
for dep in ['ProceduralMeshComponent','PythonScriptPlugin','EditorScriptingUtilities']:
    assert dep in [x['Name'] for x in json.load(open('HarborCity.uproject'))['Plugins']]
print("PASS all HC18 bytes restored to v19 digest, stored mesh bytes",dict(sizes))
