import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';

const source=await fs.readFile(new URL('../site/infection.js',import.meta.url),'utf8');
assert(!/new Image|\.jpe?g|\.webp|\.png|createPattern/.test(source),'Growth must not depend on texture images');
function canvas(){
  const c={width:300,height:150};
  const check=(...args)=>{for(const n of args)if(typeof n==='number')assert(Number.isFinite(n),'Geometry must remain finite');};
  const ctx={
    clearCount:0,strokeCount:0,fullMask:false,lastDraw:null,
    clearRect(...a){check(...a);this.clearCount++;},
    fillRect(x,y,w,h){check(x,y,w,h);if(x===0&&y===0&&w>=c.width&&h>=c.height)this.fullMask=true;},
    drawImage(image,...a){check(...a);this.lastDraw=image;if(this.globalCompositeOperation!=='destination-in')this.lastSurface=image;},
    createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};},
    putImageData(){},createRadialGradient(){return {addColorStop(){}};},
    beginPath(){},closePath(){},moveTo:check,lineTo:check,quadraticCurveTo:check,
    arc:check,ellipse:check,fill(){},stroke(){this.strokeCount++;},save(){},restore(){}
  };
  c.getContext=()=>ctx;return c;
}
const scope={window:{},document:{createElement:()=>canvas()},performance:{now:()=>1000}};
vm.runInNewContext(source,scope);
const back=canvas(),front=canvas(),growth=new scope.window.VoidInfection(back,front);
for(let y=-3;y<3;y+=.4)for(let x=-3;x<3;x+=.4){const n=growth.noise(x,y);assert(n>=0&&n<=1);assert.equal(n,growth.noise(x,y),'Surface noise is deterministic');}
growth.prepare(320,568,{x:.3,y:.5},[{x:15,y:12,w:290,h:60},{x:170,y:190,w:125,h:95}],canvas());
assert(growth.paths.length>30&&growth.paths.length<=540,'Phone growth geometry is bounded');
const arrivals=new Map(growth.network.edges.map(edge=>[edge.b,edge.end]));
for(const edge of growth.network.edges){assert(edge.end>edge.start);if(arrivals.has(edge.a))assert(edge.start>=arrivals.get(edge.a)-1e-10,'Every new root starts only after its parent reaches it');}
assert(!source.includes('this.disk('),'Growth must use connected roots instead of radial blobs');
assert(growth.paths.every(path=>Number.isFinite(path.fadeEnd)),'Every component trace has a removal deadline');
front.getContext().strokeCount=0;growth.paint(.559,true);assert.equal(front.getContext().strokeCount,0,'Consumed outlines disappear before full-screen growth begins');
growth.paint(.94,true);assert(growth.network.edges.every(edge=>.86>edge.end*.55+.12+.15+.14),'All three gap-closing passes complete before the reveal');
growth.paint(.45,true);
growth.paint(1,true);
assert(growth.mask.getContext().fullMask,'Final takeover explicitly covers the full viewport');
const surface=growth.skin,clearCount=front.getContext().clearCount;
growth.settle();
assert.equal(growth.settled,true);assert.equal(growth.active,false);
assert.equal(back.getContext().lastSurface,surface,'Reveal keeps the same generated surface');
assert(front.getContext().clearCount>clearCount,'Old component traces are cleared');
assert.equal(growth.paths.length,0,'Page-outline geometry is released after takeover');
growth.resize(320,568);assert.equal(growth.skin,surface,'Unchanged layout keeps the cached surface');
growth.resize(350,620);assert.equal(growth.settled,true);assert.equal(back.getContext().lastSurface,growth.skin,'Resize keeps the completed background visible');
growth.clear();assert.equal(growth.settled,false);assert.equal(growth.active,false);
console.log('Procedural growth checks passed: no image dependency, finite geometry, opaque coverage, cleared traces, retained surface and clean reset.');
