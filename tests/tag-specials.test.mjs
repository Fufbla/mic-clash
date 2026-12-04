import test from 'node:test';
import assert from 'node:assert/strict';
import {CombatGame,FIGHTERS} from '../dist/combat.js';
import {TAG_PAIRS,FULL_SPECIAL_DAMAGE,tagDamage} from '../dist/tag-specials.js';
const tick=(g,n=300,dt=1/60)=>{for(let i=0;i<n;i++)g.update(dt);};
test('49 fighters, 25 pairs, only Diddy has two partners',()=>{assert.equal(FIGHTERS.length,49);assert.equal(TAG_PAIRS.length,25);for(const t of FIGHTERS)assert.equal(TAG_PAIRS.filter(p=>p.fighters.includes(t)).length,t==='diddy'?2:1);});
for(const p of TAG_PAIRS)for(const type of p.fighters)for(const dt of[1/30,1/60,1/120])test(`${p.id}: ${type} at ${1/dt}Hz`,()=>{
 const g=new CombatGame(type,'owl',{localMultiplayer:true}),[a,b]=g.fighters;a.meter=200;g.selectTagPartner(a,p.fighters.find(x=>x!==type));b.state='block';b.facing=-1;
 assert.ok(g.useTag(a));assert.equal(a.meter,0);assert.equal(g.useTag(a),false);assert.equal(g.startAttack(a,'punch'),false);assert.equal(g.jump(a),false);
 assert.equal(g.hit(b,a,99,'punch',200,.2,b.x),false);assert.equal(g.hit(a,b,99,'punch',200,.2,a.x),false);
 tick(g,Math.ceil(5/dt),dt);assert.equal(320-b.hp,tagDamage(type));assert.equal(a.damageDealt,tagDamage(type));assert.equal(g.specials.length,0);assert.equal(a.tagActive,null);assert.equal(b.tagHeldBy,null);assert.ok(g.canAct(a));assert.ok(g.canAct(b));assert.equal(g.fighters.length,2);const hp=b.hp;tick(g);assert.equal(b.hp,hp);
});
for(const type of FIGHTERS)test(`${type} keeps full Level 1 damage and remaining bar`,()=>{
 const g=new CombatGame(type,'coupe',{localMultiplayer:true}),[a,b]=g.fighters;a.x=400;b.x=500;a.meter=200;let total=0;g.hit=(x,y,d)=>{total+=d;return true;};assert.ok(g.useSpecial(a));assert.equal(a.meter,100);
 for(let i=0;i<600;i++){g.update(1/60);b.x=500;b.y=0;b.hp=320;}assert.equal(total,FULL_SPECIAL_DAMAGE[type]);
});
test('invalid partner and insufficient meter preserve charge',()=>{const g=new CombatGame('diddy','owl',{localMultiplayer:true}),[a,b]=g.fighters;for(const meter of[0,99,100,199.99]){a.meter=meter;assert.equal(g.useTag(a),false);assert.equal(a.meter,meter);}assert.equal(g.selectTagPartner(a,'owl'),false);assert.equal(g.selectTagPartner(a,'diddy'),false);a.meter=b.meter=200;g.useSpecial(b);assert.equal(g.useTag(a),false);assert.equal(a.meter,200);});
test('connected basics charge through both thresholds; cap 200',()=>{const g=new CombatGame('owl','coupe',{localMultiplayer:true}),[a,b]=g.fighters;b.hp=1000;for(let i=0;i<12;i++){b.invuln=0;g.hit(a,b,1,'punch',0,0,a.x);}assert.equal(a.meter,200);assert.equal(g.events.filter(e=>e.type==='meterReady').length,1);assert.equal(g.events.filter(e=>e.type==='tagReady').length,1);});
for(const ending of['ko','timeout','reset'])test(`tag cleanup on ${ending}`,()=>{const g=new CombatGame('owl','coupe',{localMultiplayer:true}),[a,b]=g.fighters;a.meter=200;g.useTag(a);if(ending==='ko')b.hp=1;if(ending==='timeout')g.timeRemaining=.01;if(ending==='reset')g.reset();tick(g);assert.equal(g.specials.length,0);for(const f of g.fighters){assert.equal(f.tagActive,null);assert.equal(f.tagHeldBy,null);}});
test('unavailable artwork blocks TAG without spending meter and permits regular special',()=>{
 const g=new CombatGame('owl','coupe',{localMultiplayer:true}),a=g.fighters[0];a.meter=200;g.tagArtworkReady=()=>false;
 assert.equal(g.useTag(a),false);assert.equal(a.meter,200);assert.equal(g.specials.length,0);assert.ok(g.useSpecial(a));assert.equal(a.meter,100);
 const h=new CombatGame('owl','coupe',{localMultiplayer:true});h.fighters[0].meter=200;h.tagArtworkReady=()=>true;assert.ok(h.useTag(h.fighters[0]));
});
for(const p of TAG_PAIRS)for(const type of p.fighters)test(`${type} single Special selects level by charge with ${p.id}`,()=>{
 for(const meter of [99,100,199,200]){const g=new CombatGame(type,'owl',{localMultiplayer:true}),a=g.fighters[0];a.meter=meter;a.x=400;g.fighters[1].x=450;g.selectTagPartner(a,p.fighters.find(t=>t!==type));
 g.update(1/60,{specialPressed:true});
 if(meter<100){assert.equal(a.meter,meter);assert.equal(g.specials.length,0);}else if(meter<200){assert.equal(a.meter,meter-100);assert.equal(a.tagActive,null);}else{assert.equal(a.meter,0);assert.equal(a.tagActive,p.id);}
 }
});
test('single Special preserves both bars if tag artwork is unavailable',()=>{const g=new CombatGame('queenbee','owl',{localMultiplayer:true}),a=g.fighters[0];a.meter=200;g.tagArtworkReady=()=>false;g.update(1/60,{specialPressed:true});assert.equal(a.meter,200);assert.equal(g.specials.length,0);});
