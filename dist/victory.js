// Presentation time continues after combat and online snapshots freeze.
export const VICTORY_STAGE_SECONDS=3.6;
export function victoryFrame(age,replay=false){const t=Math.max(0,Number.isFinite(age)?age:0)%(replay?VICTORY_STAGE_SECONDS:Infinity);const i=[.26,.56,.92,1.36,1.76,2.45].findIndex(end=>t<end);return i<0?5:i;}
export function isVictor(f,g){return !!g?.over&&g.winner!=='draw'&&g.winner===f.id&&f.hp>0;}
export class VictoryPresentation{
 games=new WeakMap();
 sample(f,g,now,assets){let r=this.games.get(g);const elapsed=g.elapsed||0;if(!r||elapsed<r.elapsed||!g.over){r={elapsed,winner:null,startedAt:null,startY:0};this.games.set(g,r);}r.elapsed=elapsed;if(!isVictor(f,g))return null;
 if(r.winner!==f.id||r.startedAt===null)Object.assign(r,{winner:f.id,startedAt:now,startY:Math.max(0,f.y||0)});
 const age=Math.max(0,now-r.startedAt),key=f.type+'Victory';return {age,y:r.startY*Math.max(0,1-age/.28),pose:assets?.[key]?{key,index:victoryFrame(age-(r.startY>0?.28:0))}:null};
 }
}
