import assert from 'node:assert/strict';
import {VoidRun} from '../site/shooter-engine.mjs';
let seed=42;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const make=()=>new VoidRun({random});
const r=make();assert(r.enemies.every(e=>!e.visible),'Enemies begin in queue');
for(let i=0;i<100;i++)r.update(1/60);assert(r.enemies.some(e=>e.visible)&&r.enemies.some(e=>!e.visible),'Staggered entry');
for(let i=0;i<100;i++)r.update(1/60);assert(r.enemies.some(e=>e.dive),'Ships dive after brief staging');
for(let i=0;i<300;i++)r.update(1/60,1);assert(r.player.x<=457,'Boundary');
const cycle=make();for(let stage=1;stage<=12;stage++){assert.equal(cycle.wave,stage);assert.equal(cycle.bossStage,stage%4===0);if(stage%4===0){assert.equal(cycle.enemies.length,1);assert(cycle.enemies[0].maxHp>=3500);assert.equal(cycle.enemies[0].ability,stage/4-1);for(let i=0;i<200;i++){cycle.player.shield=100;cycle.update(1/60);}assert(cycle.hostile.length>0,'Boss attacks');}cycle.enemies=[];cycle.update(0);assert(cycle.shop);const t=cycle.time;cycle.update(.03);assert.equal(cycle.time,t,'Shop freezes combat');const offers=cycle.offers();assert.equal(offers.length,2);assert.notEqual(offers[0].id,offers[1].id);assert.equal(cycle.buy({id:'invalid',price:0}),false);const before=cycle.score;assert(cycle.buy(offers[0]));assert.equal(cycle.score,before-offers[0].price);assert.equal(cycle.waveTime,0,'Stage clock resets');}
const damage=make();damage.player.shield=0;damage.hostile=[{x:240,y:damage.bottom,vx:0,vy:0}];damage.update(0);assert.equal(damage.player.hp,2);damage.hostile=[{x:240,y:damage.bottom,vx:0,vy:0}];damage.update(0);assert.equal(damage.player.hp,2,'Invulnerability');
const skip=make();skip.enemies=[];skip.update(0);assert(skip.buy(null));assert.equal(skip.score,0);assert.equal(skip.wave,2);
const harder=make();harder.wave=7;harder.nextWave();assert(harder.enemies[0].maxHp>3500,'Later bosses gain health');harder.wave=8;harder.nextWave();assert(harder.enemies[0].hp>2,'Later minions gain health');
console.log('Shooter checks passed: queued entry, dives, 3+1 cycle, three bosses, priced random upgrades, negative scores, shop freeze, damage and free skip.');

const ranks=new VoidRun({random:()=>0});for(let rank=1;rank<=2;rank++){ranks.enemies=[];ranks.update(0);const offer=ranks.offers().find(o=>o.id==='piercing');assert.equal(offer.rank,rank);assert(ranks.buy(offer));assert.equal(ranks.upgrades.piercing,rank);}assert(ranks.score<0);
const pierce=new VoidRun({random:()=>.9});pierce.upgrades.piercing=1;pierce.waveTime=1.3;pierce.fire=10;pierce.enemies=[0,1].map(()=>({x:240,y:200,homeX:240,homeY:200,hp:1,visible:true,entry:0,kind:0}));pierce.bullets=[{x:240,y:200,vx:0,vy:-650}];pierce.update(0);assert.equal(pierce.kills,2,'Piercing hits distinct targets');assert(pierce.shop);
const blast=new VoidRun({random:()=>.9});blast.upgrades.blast=1;blast.waveTime=1.3;blast.fire=10;blast.enemies=[240,265].map(x=>({x,y:200,homeX:x,homeY:200,hp:.5,visible:true,entry:0,kind:0}));blast.bullets=[{x:240,y:200,vx:0,vy:-650}];blast.update(0);assert.equal(blast.kills,2,'Blast awards both kills exactly once');assert(blast.effects.some(e=>e.ring),'Blast has visible ring');
for(const id of ['homing','blast','ricochet','critical','frost','drone','leech']){const run=make();run.upgrades[id]=1;for(let i=0;i<600&&!run.over&&!run.shop;i++)run.update(1/60);assert(run.bullets.every(b=>Number.isFinite(b.x)&&Number.isFinite(b.y)),id+' stays finite');}
console.log('Rank II, piercing, explosion scoring and all new weapon simulations passed.');
