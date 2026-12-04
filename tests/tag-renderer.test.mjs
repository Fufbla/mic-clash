import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
import {TagPresentation} from '../dist/tag-renderer.js';import {TAG_PAIRS} from '../dist/tag-specials.js';import {CombatGame} from '../dist/combat.js';
const atlas=JSON.parse(readFileSync(new URL('../dist/assets/atlas.json',import.meta.url))),tags=JSON.parse(readFileSync(new URL('../dist/assets/tags/atlas.json',import.meta.url)));
test('tag image cache stays bounded, refreshes recent use, and reloads evicted sheets',async()=>{
 const oldImage=globalThis.Image;let decodes=0;
 globalThis.Image=class{async decode(){decodes++;}};
 try{
  const renderer=new TagPresentation({ctx:{},frame:()=>{}});renderer.manifest=tags;
  const ids=TAG_PAIRS.slice(0,8).map(p=>p.id);
  for(const id of ids.slice(0,6))await renderer.load(id);
  await renderer.load(ids[0]);await renderer.load(ids[6]);
  assert.equal(renderer.images.size,6);assert.ok(renderer.images.has(ids[0]));assert.ok(!renderer.images.has(ids[1]));
  await renderer.load(ids[1]);assert.equal(decodes,8);assert.ok(renderer.images.has(ids[1]));assert.equal(renderer.pending.size,0);
  globalThis.Image=class{async decode(){throw Error('decode failure');}};
  await assert.rejects(renderer.load(ids[7]),/decode failure/);assert.equal(renderer.pending.size,0);
  globalThis.Image=class{async decode(){decodes++;}};
  await renderer.load(ids[7]);assert.equal(renderer.images.size,6);assert.ok(renderer.images.has(ids[7]));
 }finally{globalThis.Image=oldImage;}
});
for(const pair of TAG_PAIRS)test(pair.id+' references existing art at every frame in both directions',()=>{
 let depth=0;const ctx=new Proxy({save(){depth++;},restore(){depth--;}},{get:(o,k)=>o[k]??(()=>{})});
 const frame=(key,i)=>{const f=atlas[key]?.frames[i];assert.ok(f,`${pair.id}: missing ${key}:${i}`);return{...f,image:{}};};
 const renderer=new TagPresentation({ctx,frame});assert.ok(existsSync(new URL('../dist/'+tags[pair.id].src,import.meta.url)));assert.equal(tags[pair.id].frames.length,16);renderer.images.set(pair.id,{...tags[pair.id],image:{}});
 for(const type of pair.fighters){const g=new CombatGame(type,'owl',{localMultiplayer:true});g.fighters[0].meter=200;g.selectTagPartner(g.fighters[0],pair.fighters.find(t=>t!==type));g.useTag(g.fighters[0]);const s=g.specials[0];for(let i=0;i<264;i++){s.age=i/60;renderer.draw(s,g);assert.equal(depth,0);}}
});
test('stalled image decode times out and can be retried',async()=>{
 const oldImage=globalThis.Image;globalThis.Image=class{decode(){return new Promise(()=>{});}};
 try{const r=new TagPresentation({ctx:{},frame:()=>{},loadTimeout:5});r.manifest=tags;const id=TAG_PAIRS[0].id;
 await assert.rejects(r.load(id),/timed out/);assert.equal(r.pending.size,0);assert.equal(r.images.size,0);
 globalThis.Image=class{async decode(){}};await r.load(id);assert.ok(r.images.has(id));
 }finally{globalThis.Image=oldImage;}
});
