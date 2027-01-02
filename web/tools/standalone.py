"""Make a self-contained offline Story Mode file from the production bundle."""
from pathlib import Path
import base64, re, sys
root=Path(__file__).resolve().parents[1]/'dist'
def data(name,mime):
 return 'data:'+mime+';base64,'+base64.b64encode((root/name).read_bytes()).decode()
html=(root/'index.html').read_text()
css=(root/'style.css').read_text().replace('url(bay.webp)','var(--bay25)')
css=':root{--bay25:url('+data('bay.webp','image/webp')+')}'+css
js=(root/'tide.js').read_text()
js=js.replace('"./engine-loop.m4a"','engineClip25').replace('"engine-loop.m4a"','engineClip25')
for name in ['city-ambience.m4a','crosswind-radio.m4a']:
 js=js.replace(name,data(name,'audio/mp4'))
js='const engineClip25="'+data('engine-loop.m4a','audio/mp4')+'";'+js
js=js.replace("'serviceWorker'in navigator","false").replace('"serviceWorker"in navigator','false')
assert '</script' not in js.lower()
html=re.sub(r'<link [^>]*>','',html).replace('</head>','<style>'+css+'</style></head>')
html=html[:html.index('<script src=')]+'<script>'+js+'</script></body></html>'
assert not re.search(r'\b(?:href|src)=["\x27](?:\./)?(?:bay|icon-|tide\.js|style\.css)',html)
target=Path(sys.argv[1]) if len(sys.argv)>1 else root.parent/'Harbor-City-Story27.html'
target.write_text(html)
print(target,target.stat().st_size)
