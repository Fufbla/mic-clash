# Mechanical extraction and packing of existing artwork; no new poses are generated.
import json,sys,hashlib
from pathlib import Path
import numpy as np
from scipy import ndimage
from PIL import Image
root=Path(__file__).resolve().parent.parent
sources={r['id']:r for r in json.load(open(sys.argv[1])) if r['id']!='smokelord'}
old=json.load(open(root/'dist/assets/atlas.json'));roster=json.load(open(root/'dist/assets/uppercuts/roster.json'))
out=root/'dist/assets/victory';out.mkdir(parents=True,exist_ok=True)
atlas={}; provenance=[]
reuse={'queenbee':('queenbee',[0,9,11,9,11,11]),'yungsnow':('yungsnow',[0,12,13,12,13,12]),'damedash':('damedash',[0,1,14,15,1,0]),'diddy':('diddy',[0,47,48,49,50,50]),'guccimane':('guccimane',[0,12,13,14,15,15]),'smokelord':('smokelordActions',[8,9,10,13,14,15])}
for f in roster:
 id=f['id']
 if id in reuse:
  key,indices=reuse[id];atlas[id+'Victory']={'sourceFighter':id,'reuse':{'key':key,'indices':indices}};continue
 source=sources[id];im=Image.open(source['path']).convert('RGBA');a=np.array(im);labels,n=ndimage.label(a[:,:,3]>16);sizes=np.bincount(labels.ravel());sizes[0]=0
 bodies=np.argsort(sizes)[-6:];slices=ndimage.find_objects(labels)
 def box(l):
  y,x=slices[l-1];return (x.start,y.start,x.stop,y.stop)
 bodies=sorted(bodies,key=lambda l:(box(l)[1]+box(l)[3])/2);bodies=sorted(bodies[:3],key=lambda l:box(l)[0])+sorted(bodies[3:],key=lambda l:box(l)[0]);groups=[[int(l)] for l in bodies]
 for l in range(1,n+1):
  if l in bodies or sizes[l]<3:continue
  x,y,X,Y=box(l);cx=(x+X)/2;cy=(y+Y)/2
  def distance(b):
   bx,by,bX,bY=box(b);return max(bx-cx,0,cx-bX)**2+max(by-cy,0,cy-bY)**2
  groups[min(range(6),key=lambda i:distance(bodies[i]))].append(l)
 crops=[]
 for b,group in zip(bodies,groups):
  mask=np.isin(labels,group);ys,xs=np.where(mask);x=max(0,int(xs.min())-2);y=max(0,int(ys.min())-2);X=min(im.width,int(xs.max())+3);Y=min(im.height,int(ys.max())+3)
  part=a[y:Y,x:X].copy();keep=ndimage.binary_dilation(mask,iterations=2)[y:Y,x:X];part[:,:,3]*=keep
  bx,by,bX,bY=box(b);footY,footX=np.where((labels==b)&(np.indices(labels.shape)[0]>=bY-16));pivot=float(np.median(footX)) if len(footX) else (bx+bX)/2
  crops.append((Image.fromarray(part),pivot-x,bY-y,bY-by))
 scale=296/max(max(c[0].size) for c in crops);sheet=Image.new('RGBA',(960,640));frames=[]
 for i,(part,px,py,bh) in enumerate(crops):
  w,h=[round(v*scale) for v in part.size];part=part.resize((w,h),Image.Resampling.LANCZOS);ox=(320-w)//2;oy=308-h;sheet.alpha_composite(part,(i%3*320+ox,i//3*320+oy));frames.append({'x':i%3*320,'y':i//3*320,'w':320,'h':320,'anchorX':round(ox+px*scale),'anchorY':round(oy+py*scale),'bounds':{'x':ox,'y':oy,'w':w,'h':h}})
 e=old[id];s=e['frames'][0];original=Image.open(root/'dist'/((s.get('src') or e['src']).split('?')[0])).convert('RGBA').crop((s['x'],s['y'],s['x']+s['w'],s['y']+s['h']));bb=original.getchannel('A').point(lambda v:255 if v>128 else 0).getbbox();ref=crops[0][3]*scale*e.get('referenceHeight',s['h'])/(bb[3]-bb[1])
 sheet.save(out/(id+'.webp'),quality=92,method=5)
 atlas[id+'Victory']={'src':'assets/victory/'+id+'.webp','sourceFighter':id,'referenceHeight':round(ref,2),'frames':frames}
 provenance.append({'id':id,'name':f['name'],'library_file_id':source['library_file_id'],'sourceSHA256':hashlib.sha256(Path(source['path']).read_bytes()).hexdigest()})
(out/'atlas.json').write_text(json.dumps(atlas,indent=2)+'\n');(out/'roster.json').write_text(json.dumps(roster,indent=2)+'\n')
(root/'references/victory-art.json').write_text(json.dumps({'drawnSheets':43,'drawnFrames':258,'existingPoseSequences':reuse,'reason':'Recovery uses completed artwork only. Five sheets were unfinished; Wiz uses original special poses because the generated prop was incorrect. No regeneration.','sheets':provenance},indent=2)+'\n')
print('Packed',len(provenance),'completed sheets and',len(reuse),'existing-pose sequences')
