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
