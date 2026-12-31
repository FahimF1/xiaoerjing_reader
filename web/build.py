"""Pack both pages into single files that need no internet.  python3 web/build.py NODE_MODULES HAN_FONT.ttc
   npm install @fontsource/alegreya @fontsource/scheherazade-new      (HAN_FONT: Noto Serif CJK Bold; pip install fonttools brotli)"""
import base64,io,re,sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
R=Path(__file__).parent.parent;W=R/'web';N=Path(sys.argv[1])/'@fontsource'
b64=lambda b:base64.b64encode(b).decode();txt=lambda p:p.read_text(encoding='utf8')
SRC=[p for p in W.iterdir() if p.suffix in('.js','.html')]
han=''.join(sorted(set(re.findall('[\u4e00-\u9fff]',''.join(map(txt,SRC))))))
o=subset.Options();o.flavor='woff2';o.layout_features=[];f=TTFont(sys.argv[2],fontNumber=2);s=subset.Subsetter(o);s.populate(text=han);s.subset(f);f.flavor='woff2';buf=io.BytesIO();f.save(buf)
al=N/'alegreya/files';F=lambda p:b64(p.read_bytes())
FONTS={'L4':F(al/'alegreya-latin-400-normal.woff2'),'L8':F(al/'alegreya-latin-800-normal.woff2'),'X4':F(al/'alegreya-latin-ext-400-normal.woff2'),'X8':F(al/'alegreya-latin-ext-800-normal.woff2'),'A4':F(N/'scheherazade-new/files/scheherazade-new-arabic-400-normal.woff2'),'HAN':b64(buf.getvalue())}
def pack(src,out,parts):
    page=txt(W/src)
    for k,v in parts+list(FONTS.items()): page=page.replace('@@'+k+'@@',v)
    assert not re.search('@@[A-Z0-9]+@@',page);(R/'docs'/out).write_text(page,encoding='utf8');print(out,round(len(page)/1e6,2),'MB')
pack('explainer.src.html','explainer.html',[(k,txt(W/v)) for k,v in dict(CSS='base.css',SCENE='scene.js',FILM='film.js',CHARTS='charts.js',CURVE='curve.json').items()])
pack('shell.html','index.html',[(k,txt(W/v)) for k,v in dict(CSS='base.css',SCENE='scene.js',APP='app.js',ENGINE='engine.js').items()]+[('DEMO',F(W/'sample.png')),('MODEL',txt(R/'model/xiaoerjing.json'))])
