from pathlib import Path
from PIL import Image,ImageDraw
import json,sys,hashlib
root=Path(__file__).resolve().parents[1];source=Path(sys.argv[1]);out=root/'dist/assets/tags';out.mkdir(exist_ok=True)
mapping={
'royal-swarm':'Chibi duo cooperative action sprite sheet.png',
'owl-barbie-blitz':'Chibi Gauntlet: Owls and Pink Assistants.png',
'coupe-counterattack':'Chibi coupe finisher sprite sheet.png',
'stallion-nail-storm':'Celebrity Gauntlet: Stallion Slash Combo.png',
'pretty-problem':'Chibi Duo Mic Attack Sprites.png',
'boss-blast':'Four-by-four duo attack sprite sheet.png',
'1017-blizzard':'Chibi Duo’s Icy Team-Up Sprite Sheet.png',
'ghost-lowrider':'Chibi duo transformation sprite sheet.png',
'slime-bot':'Chibi Duo’s Robot Transformation Sprite Sheet.png',
'clip-that':'16-pose chibi action sprite sheet.png',
'executive-giveaway':'Arcade duo golden energy sprites.png',
'giant-alley-oop':'Chibi Duo Basketball Dunk Sprite Sheet.png',
'tiger-chase':'Synchronized boxing duo sprite sheet.png',
'splash-cyclone':'Arcade duo cyclone finisher sprites.png',
'wild-smack':'Two chibi fighters, 16-pose sprite sheet.png',
'final-answer':'Dual chibi action sprite sheet.png',
'chaos-cloud':'Arcade duo energy sprite sheet.png',
'giant-crew-rush':'Chibi co-op battle sprite sheet.png',
'alien-cow-invasion':'Cosmic Alien and Cow Transformation Sprite Sheet.png',
'elevator-tackle':'Gauntlet duo finisher sprite sheet.png',
'dragon-boat-rush':'Chibi duo combo sprite sheet.png',
'golden-cloud':'Chibi Duo’s Golden Tornado Sprite Sheet.png',
'cyber-speed':'Two-Character Chibi Action Sprite Sheet.png',
'saber-royce':'Cooperative duo combo sprite sheet.png',
'double-assist-splash':'Chibi duo arcade strike sprite sheet.png'}
atlas={}; provenance={}
for id,name in mapping.items():
 path=source/name;im=Image.open(path).convert('RGBA');w,h=im.size;frames=[]
 for i in range(16):
  x,y=round(i%4*w/4),round(i//4*h/4);ex,ey=round((i%4+1)*w/4),round((i//4+1)*h/4)
  cell=im.crop((x,y,ex,ey));b=cell.getchannel('A').point(lambda a:255 if a>70 else 0).getbbox()
  assert b,(id,i)
  l,t,r,b=b;frames.append(dict(x=x+l,y=y+t,w=r-l,h=b-t,anchorX=(r-l)/2,anchorY=b-t-2))
 im.save(out/(id+'.webp'),'WEBP',quality=96,method=1)
 atlas[id]=dict(src='./assets/tags/'+id+'.webp',frames=frames,referenceHeights=[frames[7]['h'],frames[15]['h']])
 provenance[id]=dict(sourceName=name,sha256=hashlib.sha256(path.read_bytes()).hexdigest(),status='generated; unapproved; animation QA pending')
(out/'atlas.json').write_text(json.dumps(atlas,separators=(',',':')))
(root/'references/tag-specials/art-provenance.json').write_text(json.dumps(provenance,indent=2))
print('Packed 25 sheets / 400 poses, without regenerating artwork')
