import {TAG_PAIRS,tagLayout,smooth} from './tag-specials.js';
const clamp=n=>Math.max(0,Math.min(1,n));
export class TagPresentation {
 constructor({ctx,frame,drawActor,ground=548,loadTimeout=15000}){Object.assign(this,{ctx,frame,drawActor,ground,loadTimeout});this.images=new Map();this.pending=new Map();}
 async load(id){
  if(this.images.has(id)){const cached=this.images.get(id);this.images.delete(id);this.images.set(id,cached);return;}
  if(this.pending.has(id))return this.pending.get(id);
  const abort=new AbortController();let timer,image,expired=false;
  const loading=(async()=>{
   this.manifest??=await fetch(new URL('./assets/tags/atlas.json?v=single-special-20261204',import.meta.url),{signal:abort.signal}).then(r=>{if(!r.ok)throw Error('Tag catalog unavailable');return r.json();});
   if(expired)throw Error('Tag artwork load timed out');
   const e=this.manifest[id];if(!e)throw Error('Unknown tag artwork: '+id);
   image=new Image();image.src=new URL(e.src+'?v=single-special-20261204',import.meta.url).href;await image.decode();if(expired)throw Error('Tag artwork load timed out');this.images.set(id,{...e,image});
   // A match can need three partnerships (including Diddy's two). Keep six
   // recently used sheets instead of retaining all 25 decoded RGBA images.
   while(this.images.size>6)this.images.delete(this.images.keys().next().value);
  })();
  const job=Promise.race([loading,new Promise((_,reject)=>{timer=setTimeout(()=>{expired=true;abort.abort();if(image)image.src='';reject(Error('Tag artwork load timed out'));},this.loadTimeout);})]);
  this.pending.set(id,job);try{await job;}finally{clearTimeout(timer);this.pending.delete(id);}
 }
 warm(...types){return Promise.all(TAG_PAIRS.filter(p=>p.fighters.some(t=>types.includes(t))).map(p=>this.load(p.id)));}
 ready(type,partner){return TAG_PAIRS.some(p=>p.fighters.includes(type)&&p.fighters.includes(partner)&&this.images.has(p.id));}
 draw(s,game){const e=this.images.get(s.pairId);if(!e)return false;const pair=TAG_PAIRS.find(p=>p.id===s.pairId),c=this.ctx,t=s.age,d=s.facing,G=this.ground,x=Math.max(420,Math.min(860,s.focusX)),A=tagLayout(s,pair.fighters[0]),B=tagLayout(s,pair.fighters[1]);
 const prop=(key,i,px,y,w,face=d,alpha=1)=>{const f=this.frame(key,i);if(!f)return;c.save();c.globalAlpha=clamp(alpha);c.translate(px,G-y);c.scale(face,1);c.drawImage(f.image,-w/2,-w*f.h/f.w,w,w*f.h/f.w);c.restore();};
 const line=(points,color,width=4,alpha=1)=>{c.save();c.globalAlpha=clamp(alpha);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();points.forEach(([px,y],i)=>i?c.lineTo(px,G-y):c.moveTo(px,G-y));c.stroke();c.restore();};
 const ring=(px,y,rx,ry,color,alpha=.6,width=3)=>{c.save();c.globalAlpha=clamp(alpha);c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.ellipse(px,G-y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);c.stroke();c.restore();};
 const dot=(px,y,r,color,alpha=.5)=>{c.save();c.globalAlpha=clamp(alpha);c.fillStyle=color;c.beginPath();c.arc(px,G-y,r,0,Math.PI*2);c.fill();c.restore();};
 const fly=smooth(x-d*400,x+d*100,(t-2.15)/.97),phase=clamp((t-1.15)/1.97);
 if(t>.8&&t<3.42)switch(pair.id){
 case 'royal-swarm':for(let i=0;i<24;i++){const u=(i/24+t*.18)%1,v=[[0,240],[140,125],[0,10],[-140,125],[0,240]],j=Math.floor(u*4),k=u*4-j,q=clamp((t-1)/1.15),px=smooth(B.x,x+smooth(v[j][0],v[j+1][0],k),q),y=smooth(140,smooth(v[j][1],v[j+1][1],k),q);dot(px,y,6,'#ffcd38',1);line([[px-2,y-4],[px-2,y+4]],'#342429',3);ring(px,y+6,6,2+Math.abs(Math.sin(t*32))*2,'#fff8dc',1,2);}if(t>2)line([[x,240],[x+140,125],[x,10],[x-140,125],[x,240]],'#ffdf65');break;
 case 'owl-barbie-blitz':for(let i=0;i<6;i++){const side=i%2?1:-1,q=clamp((t-1-i*.1)/.5);prop('nickiDolls',i,smooth(x+side*350,x+side*(70+i%3*30),q),Math.sin(q*Math.PI)*55,100,-side);}for(let i=0;i<3;i++){const q=clamp((t-1.2-i*.17)/1.8);prop('owls',12+Math.floor(t*14+i)%4,smooth(A.x,x+d*20,q),125+Math.sin(q*Math.PI*2+i)*80,90);}break;
 case 'coupe-counterattack':prop('car',Math.floor(t*12)%2,t<1.3?smooth(d>0?-300:1580,A.x,(t-.8)/.5):t<2.4?A.x:smooth(A.x,x+d*320,(t-2.4)/.8),0,385);break;
 case 'stallion-nail-storm':prop('hehawStallion',Math.floor(t*14)%8,fly,0,360);for(let i=0;i<6;i++)prop('ocrrrrrNails',i%4,fly+d*(65+i*8),65+i*24,120+phase*70);break;
 case 'pretty-problem':for(let i=0;i<5;i++){const q=clamp((t-1.5-i*.13)/1.2);ring(smooth(B.x,x,q),115,18+q*80,30+q*95,'#ff70c9',(1-q)*.7+.15,4);}break;
 case 'boss-blast':for(let i=0;i<4;i++){const q=(t*1.1+i/4)%1;ring(smooth(B.x,fly,q),110,20+q*50,30+q*90,'#dceaff',.35);}prop('wingProjectile',Math.floor(t*10)%4,fly,85,60+phase*150);break;
 case '1017-blizzard':for(let i=0;i<4;i++){const q=clamp((t-1-i*.12)/.65),side=i%2?1:-1;prop('guccimane',16+i,smooth(x+side*450,x+side*(75+i*15),q),0,100,-side);prop('snowmen',Math.floor(t*10+i)%2,smooth(x+side*520,x+side*(170+i*15),q),0,100,-side);}for(let i=0;i<45;i++){const px=(i*113+t*330)%1100+90,y=(i*53+t*170)%330;line([[px,y],[px-6,y+5]],'#e8fcff',2,.5);}break;
 case 'ghost-lowrider':prop('redrollsSupport',Math.floor(t*5)%2,fly,0,375);for(let i=0;i<4;i++){const a=t*4+i*Math.PI/2;prop('eynakeastSupport',8+i%4,fly+Math.cos(a)*150,95+Math.sin(a)*60,65);}for(let i=0;i<4;i++)line([[fly-d*210,35+i*22],[fly-d*320,30+i*30]],i%2?'#ff5f76':'#be7bff',4,.6);break;
 case 'slime-bot':if(t<2.3)prop('sassytSupport',Math.floor(t*9)%2,smooth(B.x,A.x+d*55,(t-1.2)),120,75,-d);if(t>2.35){line([[A.x+d*65,140],[x+d*90,140]],'#5af5a8',24,.5);line([[A.x+d*65,140],[x+d*90,140]],'#d4ffff',7);}break;
 case 'clip-that':for(let i=0;i<4;i++){const side=i%2?1:-1;prop('nobuttonsCrew',i*4+(t>2.9?3:Math.floor(t*12)%4),smooth(x+side*400,x+side*(75+55*(i<2)),(t-.95-i*.1)/.7),0,110,-side);}prop('justginger',t>3?23:20,B.x+d*65,0,110);break;
 case 'executive-giveaway':for(let i=0;i<13;i++){const q=(t*.9+i*.12)%1;prop('owhinnySupport',i%3,x-180+i*30,360-q*350,45,1,1-q*.5);}if(t>1.6)prop('presidentSupport',3,smooth(x-d*550,x+d*500,(t-1.6)/1.3),300,235);if(t>2.3){prop('presidentSupport',4,x,330*(1-clamp((t-2.3)/.82)),75);ring(x,155,70,105,'#ffda61');}break;
 case 'giant-alley-oop':prop('gauntletProps',Math.floor(t*12)%2,smooth(A.x,B.x+d*30,(t-1.1)/.8),smooth(155,330,(t-1.1)/.8)*(1-clamp((t-2.45)/.67)),58);break;
 case 'tiger-chase':prop('miketyson',20+Math.floor(t*14)%3,fly,0,200);break;
 case 'splash-cyclone':case 'double-assist-splash':{const cyclone=pair.id==='splash-cyclone';for(let i=0;i<16;i++){const q=i/16,a=t*7+q*Math.PI*4,px=cyclone?fly+Math.cos(a)*(30+q*60):smooth(A.x,x,(t-1-i*.05)/2),y=cyclone?30+q*210:70+Math.sin(a)*60;dot(px,y,10+i%3*3,i%2?'#78dbff':'#b58aff',.8);}if(cyclone){for(let j=0;j<6;j++)ring(fly,35+j*35,30+j*13,12,'#bcefff',.5);}else for(let i=0;i<2;i++){const side=i?1:-1;prop('joosie',20+i*2+Math.floor(t*10)%2,smooth(x+side*380,x+side*80,(t-.8)/.65),0,120,-side);}break;}
 case 'wild-smack':for(let i=0;i<3;i++){const side=i%2?1:-1;prop('cantrap',8+Math.floor(t*12)%2,smooth(x+side*360,x+side*(75+i*28),(t-1)/.65),0,95,-side);}break;
 case 'final-answer':{const y=330*(1-clamp((t-2.35)/.77)**2);prop('fuedfamBoard',0,x,y,320,1);if(t>1.5){line([[x-40,y+145],[x+40,y+75]],'#ff7078',10);line([[x+40,y+145],[x-40,y+75]],'#ff7078',10);}break;}
 case 'chaos-cloud':for(let i=0;i<3;i++)prop('policeOfficers',i*8+Math.floor(t*12)%4,x+(i-1)*100-d*80,0,90);for(let i=0;i<16;i++){const a=i*2.399+t;dot(x+Math.cos(a)*95,125+Math.sin(a)*65,24,['#ff9ddc','#92f6b0','#8fbdff'][i%3],.14);}break;
 case 'giant-crew-rush':for(let i=0;i<4;i++){const side=i%2?1:-1,q=clamp((t-.9-i*.1)/.6);prop('demonCrew',i*4+Math.floor(t*14)%4,smooth(x+side*400,x+side*(65+i*24),q),i%2?Math.sin(q*Math.PI)*80:0,110,-side);}break;
 case 'alien-cow-invasion':for(let i=0;i<5;i++)ring(x-d*115,160,40+i*10,80+i*10,i%2?'#dc8bff':'#8bcbff',.45);for(let i=0;i<9;i++){const q=clamp((t-1.3-i*.08)/1.7),a=t*5+i;prop('mooJaMilk',i%8,smooth(B.x,x,q)+Math.cos(a)*(1-q)*75,140+Math.sin(a)*(1-q)*100,50);}break;
 case 'elevator-tackle':prop('travySupport',t<2.1?Math.floor(t*12)%4:4+Math.floor(t*10)%4,smooth(A.x,x-d*55,(t-1.2)/1.25),0,135);if(t>1.6)prop('cranesElevator',t<2.4?0:2,x,370*(1-clamp((t-2.4)/.72)**2),210,1);break;
 case 'dragon-boat-rush':prop('treeyawlDragon',0,fly,10,430);prop('boatVehicle',Math.floor(t*8)%2,fly,0,300);if(t>2.65)prop('treeyawlDragon',1,fly+d*125,95,250);break;
 case 'golden-cloud':for(let i=0;i<15;i++){const a=i*2.399+t*2,y=20+i*14;dot(fly+Math.sin(a)*(40+i*3),y,27,'#c4ad83',.13);for(let k=0;k<5;k++)ring(fly+Math.cos(a)*(30+i*4)+k*10,y,7,4,'#ffda65',.8,3);}break;
 case 'cyber-speed':prop('robokingSupport',4+Math.floor(t*12)%4,fly,0,360);if(t>1.4)line([[fly,130],[B.x-d*25,160],[B.x,100],[B.x+d*35,150]],'#78e6ff',5,.75);break;
 case 'saber-royce':prop('gauntletProps',2+Math.floor(t*12)%2,fly,0,375);if(t>1.5)line([[fly-d*25,25],[fly+d*100,145],[fly+d*145,260]],'#d98bff',20,.65);break;
 }
 pair.fighters.forEach((type,role)=>{const p=role?B:A;if(!p.visible)return;
 if(this.drawActor&&(t<.42||type===s.partner&&t>3.75)){const f=game.fighters.find(f=>f.id===s.owner);this.drawActor({...f,id:'tag-actor-'+role,type,x:p.x,y:p.y,facing:p.facing,tagActive:null,tagHeldBy:null,state:p.y>1?'jump':'run',stateTime:t*1.5,actionRemaining:0,attack:null,attackProgress:0,meter:0,grounded:p.y<1,vy:p.y>1?100:0,vx:p.facing*240,hp:320,flipRemaining:0});return;}
 let pose=t<.48?0:t<.65?1:t<.9?2:t<1.2?3:t<1.48?4:t<3.05?[4,5,6,4][Math.floor((t-1.48)*8)%4]:t<3.28?5:t<3.5?6:7;if(pair.id==='clip-that'&&t>=3.12&&t<3.4)pose=5;
 const f=e.frames[role*8+pose],z=215/e.referenceHeights[role];c.save();c.translate(p.x,G-p.y);c.scale(p.facing,1);if(type==='shannondull'&&t>1.1&&t<3.55){const grow=1+.65*Math.min(clamp((t-1.1)/.4),clamp((3.55-t)/.25));c.scale(grow,grow);}c.drawImage(e.image,f.x,f.y,f.w,f.h,-f.anchorX*z,-f.anchorY*z,f.w*z,f.h*z);c.restore();
 });
 const impact=clamp(1-Math.abs(t-3.12)/.28);if(impact){const colors=['#ffde75','#f38fff','#98dcff','#b8ff9d'],r=45+(1-impact)*105;for(let i=0;i<12;i++){const a=i*Math.PI/6;line([[x+Math.cos(a)*r*.45,110+Math.sin(a)*r*.45],[x+Math.cos(a)*r,110+Math.sin(a)*r]],colors[pair.number%4],4,impact);}}
 if(['royal-swarm','clip-that'].includes(pair.id)&&t>=3.1&&t<3.32){c.save();c.globalAlpha=.65*Math.sin((t-3.1)/.22*Math.PI);c.fillStyle='#fff';c.fillRect(0,0,1280,720);c.restore();}return true;
 }
}
