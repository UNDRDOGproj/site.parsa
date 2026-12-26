// Entirely procedural mycelium: noise, flowing fibres, spores and live growth paths.
window.VoidInfection=class VoidInfection {
  constructor(back,front) {
    this.back=back;this.front=front;this.b=back.getContext('2d');this.f=front.getContext('2d');
    this.skin=document.createElement('canvas');this.mask=document.createElement('canvas');
    this.paths=[];this.progress=0;this.active=false;this.settled=false;
    if('requestIdleCallback' in window)requestIdleCallback(()=>{if(!this.w)this.resize(innerWidth,innerHeight);},{timeout:2000});
  }
  clamp(n){return Math.max(0,Math.min(1,n));}
  random(){this.seed=(this.seed*1664525+1013904223)>>>0;return this.seed/4294967296;}
  resize(w,h) {
    if(this.w===w&&this.h===h&&this.skin.width)return;
    if(this.w&&this.active){const sx=w/this.w,sy=h/this.h;for(const path of this.paths)for(const pt of path.points){pt.x*=sx;pt.y*=sy;}for(const c of this.components){c.x*=sx;c.y*=sy;c.w*=sx;c.h*=sy;c.contact.x*=sx;c.contact.y*=sy;}if(this.network){for(const pt of this.network.points){pt.x*=sx;pt.y*=sy;}for(const edge of this.network.edges){edge.c.x*=sx;edge.c.y*=sy;}this.network.step*=(sx+sy)/2;}this.x*=sx;this.y*=sy;}
    this.w=w;this.h=h;
    if(this.active)this.reach=Math.max(Math.hypot(this.x,this.y),Math.hypot(w-this.x,this.y),Math.hypot(this.x,h-this.y),Math.hypot(w-this.x,h-this.y));
    for(const canvas of [this.back,this.front,this.skin,this.mask]){canvas.width=Math.ceil(w);canvas.height=Math.ceil(h);}
    this.bake();
    if(this.active)this.paint(this.progress,true);
    else if(this.settled)this.b.drawImage(this.skin,0,0);
  }
  hash(x,y){let n=Math.imul(x,374761393)^Math.imul(y,668265263)^1697;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
  noise(x,y){const ix=Math.floor(x),iy=Math.floor(y);let u=x-ix,v=y-iy;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=this.hash(ix,iy),b=this.hash(ix+1,iy),c=this.hash(ix,iy+1),d=this.hash(ix+1,iy+1);return a+(b-a)*u+(c-a)*v*(1-u)+(d-b)*v*u;}
  bake() {
    if(!this.w)return;
    const c=this.skin.getContext('2d'),field=document.createElement('canvas');
    const ratio=Math.min(1,680/Math.max(this.w,this.h));field.width=Math.ceil(this.w*ratio);field.height=Math.ceil(this.h*ratio);
    const f=field.getContext('2d'),pixels=f.createImageData(field.width,field.height);
    // Domain-warped ridges form a continuous skin; there are no image assets or tiles.
    for(let y=0;y<field.height;y++)for(let x=0;x<field.width;x++){
      const wx=x/ratio,wy=y/ratio,coarse=this.noise(wx*.009,wy*.009);
      const nx=wx*.035+this.noise(wx*.006+71,wy*.006)*4,ny=wy*.035+this.noise(wx*.006-23,wy*.006+16)*4;
      const ridge=Math.pow(Math.max(0,1-Math.abs(this.noise(nx,ny)-.49)*19),3);
      const fine=this.noise(wx*.19,wy*.19),shade=2+coarse*4+ridge*10+fine*2;
      const i=(y*field.width+x)*4;pixels.data[i]=5+shade;pixels.data[i+1]=3+shade*.51;pixels.data[i+2]=8+shade*1.3;pixels.data[i+3]=255;
    }
    f.putImageData(pixels,0,0);c.drawImage(field,0,0,this.w,this.h);
    let seed=2137;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    // Flow-field fibres curl, bifurcate and knot at several physical scales.
    const count=Math.min(2200,Math.ceil(this.w*this.h/650));c.lineCap='round';
    for(let i=0;i<count;i++){
      let x=rand()*this.w,y=rand()*this.h,angle=rand()*Math.PI*2;const step=1.1+rand()*2.2;
      c.beginPath();c.moveTo(x,y);
      for(let j=0;j<14;j++){angle+=(this.noise(x*.018+31,y*.018)-.5)*.8;x+=Math.cos(angle)*step;y+=Math.sin(angle)*step;c.lineTo(x,y);}
      c.lineWidth=.25+rand()*.65;c.strokeStyle=i%7?'#46324e24':'#76577b33';c.stroke();
      if(i%11===0){const r=.7+rand()*2.7,g=c.createRadialGradient(x-r*.3,y-r*.4,.1,x,y,r);g.addColorStop(0,'#70547199');g.addColorStop(.24,'#2b1539');g.addColorStop(1,'#08050b');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
    }
  }
  path(points,start,end,width=1) {this.paths.push({points,start,end,width});}
  makeNetwork(w,h,origin,step) {
    const cols=Math.ceil(w/step),rows=Math.ceil(h/step),count=cols*rows;
    const points=Array.from({length:count},(_,i)=>({x:(i%cols+.5+(this.hash(i,19)-.5)*.5)*w/cols,y:(Math.floor(i/cols)+.5+(this.hash(i,71)-.5)*.5)*h/rows}));
    const distance=new Float64Array(count).fill(Infinity),parent=new Int32Array(count).fill(-1),heap=[];
    const push=(id,d)=>{let i=heap.length;heap.push({id,d});while(i){const p=(i-1)>>1;if(heap[p].d<=d)break;heap[i]=heap[p];i=p;}heap[i]={id,d};};
    const pop=()=>{const first=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let child=i*2+1;if(child+1<heap.length&&heap[child+1].d<heap[child].d)child++;if(heap[child].d>=last.d)break;heap[i]=heap[child];i=child;}heap[i]=last;}return first;};
    const start=Math.min(rows-1,Math.max(0,Math.floor(origin.y/h*rows)))*cols+Math.min(cols-1,Math.max(0,Math.floor(origin.x/w*cols)));
    distance[start]=0;push(start,0);
    while(heap.length){
      const current=pop();if(current.d!==distance[current.id])continue;
      const col=current.id%cols,row=Math.floor(current.id/cols);
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        if((!dx&&!dy)||col+dx<0||col+dx>=cols||row+dy<0||row+dy>=rows)continue;
        const next=(row+dy)*cols+col+dx,a=points[current.id],b=points[next];
        const d=current.d+Math.hypot(b.x-a.x,b.y-a.y)*(.7+this.hash(current.id,next)*.8);
        if(d<distance[next]){distance[next]=d;parent[next]=current.id;push(next,d);}
      }
    }
    let maximum=1;for(const d of distance)maximum=Math.max(maximum,d);
    const edges=[];
    for(let i=0;i<count;i++){
      const a=parent[i]<0?origin:points[parent[i]],b=points[i],bend=(this.hash(i,153)-.5)*.45;
      edges.push({a,b,c:{x:(a.x+b.x)/2-(b.y-a.y)*bend,y:(a.y+b.y)/2+(b.x-a.x)*bend},start:parent[i]<0?0:distance[parent[i]]/maximum*.72+.035,end:distance[i]/maximum*.72+.035});
    }
    points.push(origin);return {points,edges,cols,rows,step:Math.max(w/cols,h/rows)};
  }
  growNetwork(c,network,p) {
    c.strokeStyle='white';c.lineJoin='round';c.lineCap='round';c.lineWidth=2.8;
    // New fixed-width strands weave over earlier roots. Existing roots never inflate.
    for(let lane=0;lane<25;lane++){
      const side=lane===0?0:(lane%2?1:-1)*Math.ceil(lane/2),offset=side*network.step*2.7/25;
      c.beginPath();let visible=false;
      for(const edge of network.edges){
        const delay=lane*.008,t=this.clamp((p-edge.start-delay)/(edge.end-edge.start));if(!t)continue;
        const dx=edge.b.x-edge.a.x,dy=edge.b.y-edge.a.y,len=Math.hypot(dx,dy)||1,ox=-dy/len*offset,oy=dx/len*offset;
        const x=(1-t)*(1-t)*edge.a.x+2*(1-t)*t*edge.c.x+t*t*edge.b.x,y=(1-t)*(1-t)*edge.a.y+2*(1-t)*t*edge.c.y+t*t*edge.b.y;
        c.moveTo(edge.a.x+ox,edge.a.y+oy);c.quadraticCurveTo(edge.a.x+(edge.c.x-edge.a.x)*t+ox,edge.a.y+(edge.c.y-edge.a.y)*t+oy,x+ox,y+oy);visible=true;
      }
      if(visible)c.stroke();
    }
  }
  overweave(c,network,p){
    // Each reached node sends thin interlaced strands across its own cell.
    // Three successive passes overlap neighboring cells, closing every seam.
    const cellW=this.w/network.cols,cellH=this.h/network.rows;c.strokeStyle='white';c.lineWidth=2.8;c.lineCap='round';
    for(let pass=0;pass<3;pass++){
      c.beginPath();
      for(let i=0;i<network.edges.length;i++){
        const edge=network.edges[i],growth=this.clamp((p-edge.end*.55-.12-pass*.075)/.14);if(!growth)continue;
        const col=i%network.cols,row=Math.floor(i/network.cols),cx=(col+.5)*cellW,cy=(row+.5)*cellH;
        const vertical=pass===1,span=(vertical?cellH:cellW)*.72,across=(vertical?cellW:cellH)*.72,lanes=Math.ceil(across*2/2);
        for(let lane=0;lane<=lanes;lane++){
          const t=this.clamp(growth*1.5-lane/lanes*.5);if(!t)continue;
          const cross=-across+lane/lanes*across*2,start=-span,end=-span+span*2*t,jitter=(this.hash(i+lane,pass+911)-.5)*.8;
          if(vertical){c.moveTo(cx+cross,cy+start);c.quadraticCurveTo(cx+cross+jitter,cy+(start+end)/2,cx+cross,cy+end);}
          else{c.moveTo(cx+start,cy+cross);c.quadraticCurveTo(cx+(start+end)/2,cy+cross+jitter,cx+end,cy+cross);}
        }
      }c.stroke();
    }
  }
  root(from,to,start,end,width=2) {
    const dx=to.x-from.x,dy=to.y-from.y,len=Math.hypot(dx,dy),steps=Math.max(5,Math.min(24,Math.ceil(len/28))),points=[];
    for(let i=0;i<=steps;i++){const t=i/steps,jitter=(this.random()-.5)*Math.min(30,len*.1)*Math.sin(t*Math.PI);points.push({x:from.x+dx*t-dy/(len||1)*jitter,y:from.y+dy*t+dx/(len||1)*jitter});}
    this.path(points,start,end,width);
    // Forks and hair-fine tips become visible behind the growing rhizomorph.
    for(let i=2;i<points.length-1;i+=2){
      const p=points[i],a=Math.atan2(dy,dx)+(this.random()>.5?1:-1)*(.5+this.random()),length=14+this.random()*42;
      const mid={x:p.x+Math.cos(a)*length*.6,y:p.y+Math.sin(a)*length*.6};
      const tip={x:p.x+Math.cos(a+.25)*length,y:p.y+Math.sin(a+.25)*length};
      const birth=start+(end-start)*i/steps;
      this.path([p,mid,tip],birth,birth+.10,width*.37);
      this.path([mid,{x:mid.x+Math.cos(a-.7)*length*.6,y:mid.y+Math.sin(a-.7)*length*.6}],birth+.04,birth+.14,width*.15);
    }
    return points;
  }
  outline(c) {
    const points=[],radius=Math.min(18,c.h*.38,c.w*.2);
    const corners=[[c.x+c.w-radius,c.y+radius,-Math.PI/2],[c.x+c.w-radius,c.y+c.h-radius,0],[c.x+radius,c.y+c.h-radius,Math.PI/2],[c.x+radius,c.y+radius,Math.PI]];
    for(const [x,y,a] of corners)for(let i=0;i<8;i++){const angle=a+i/7*Math.PI/2;points.push({x:x+Math.cos(angle)*radius,y:y+Math.sin(angle)*radius});}
    let nearest=0;points.forEach((p,i)=>{if(Math.hypot(p.x-c.contact.x,p.y-c.contact.y)<Math.hypot(points[nearest].x-c.contact.x,points[nearest].y-c.contact.y))nearest=i;});
    for(const direction of [1,-1]){
      const route=Array.from({length:18},(_,i)=>points[(nearest+direction*i+points.length)%points.length]);
      this.path(route,c.arrival,c.arrival+.24,2.1);
      route.forEach((p,i)=>{if(i%2)return;const angle=Math.atan2(p.y-(c.y+c.h/2),p.x-(c.x+c.w/2)),length=9+this.random()*20;
        this.root(p,{x:p.x+Math.cos(angle)*length,y:p.y+Math.sin(angle)*length},c.arrival+i/route.length*.23,c.arrival+i/route.length*.23+.09,.65);
      });
    }
  }
  lettering(c) {
    const tile=document.createElement('canvas'),scale=Math.min(1,500/c.w);tile.width=Math.ceil(c.w*scale);tile.height=Math.ceil(c.h*scale);
    const ctx=tile.getContext('2d');ctx.scale(scale,scale);ctx.font=c.font;ctx.direction=c.direction;ctx.textAlign=c.direction==='rtl'?'right':'left';ctx.textBaseline='alphabetic';const metrics=ctx.measureText(c.text);ctx.fillText(c.text,c.direction==='rtl'?c.w:0,(c.h+metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2);
    const {data}=ctx.getImageData(0,0,tile.width,tile.height),edges=new Set(),w=tile.width,h=tile.height;
    const solid=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&data[(y*w+x)*4+3]>90;
    for(let y=1;y<h-1;y+=2)for(let x=1;x<w-1;x+=2)if(solid(x,y)&&(!solid(x-2,y)||!solid(x+2,y)||!solid(x,y-2)||!solid(x,y+2)))edges.add(y*w+x);
    let runs=0;
    while(edges.size&&runs++<100){let at=edges.values().next().value;const route=[];while(at!==undefined){edges.delete(at);const x=at%w,y=Math.floor(at/w);route.push({x:c.x+x/scale,y:c.y+y/scale});let next;for(const [dx,dy] of [[2,0],[2,2],[0,2],[-2,2],[-2,0],[-2,-2],[0,-2],[2,-2]]){const candidate=(y+dy)*w+x+dx;if(edges.has(candidate)){next=candidate;break;}}at=next;}if(route.length>5){this.root(c.contact,route[0],c.arrival,c.arrival+.07,.7);this.path(route,c.arrival+.07,c.arrival+.29,1.3);}}
  }
  prepare(w,h,anchor,rectangles,cardCanvas) {
    this.active=false;this.settled=false;this.resize(w,h);this.seed=1697;this.progress=0;this.lastPaint=0;this.paths=[];
    this.x=anchor.x*w;this.y=anchor.y*h;this.cardCanvas=cardCanvas;
    this.reach=Math.max(Math.hypot(this.x,this.y),Math.hypot(w-this.x,this.y),Math.hypot(this.x,h-this.y),Math.hypot(w-this.x,h-this.y));
    const origin={x:this.x,y:this.y};
    this.components=rectangles.map(rect=>{
      const contact={x:Math.max(rect.x,Math.min(rect.x+rect.w,this.x)),y:Math.max(rect.y,Math.min(rect.y+rect.h,this.y))};
      const arrival=.1+Math.hypot(contact.x-this.x,contact.y-this.y)/this.reach*.39;
      return {...rect,contact,arrival};
    });
    this.network=this.makeNetwork(w,h,{x:this.x,y:this.y},w<700?21:30);
    if(cardCanvas){this.cardMask=document.createElement('canvas');this.cardMask.width=cardCanvas.width;this.cardMask.height=cardCanvas.height;this.cardNetwork=this.makeNetwork(cardCanvas.width,cardCanvas.height,{x:cardCanvas.width*.5,y:cardCanvas.height*.8},15);}
    const budget=w<700?650:1500,perComponent=Math.max(24,Math.floor(budget/Math.max(1,this.components.length)));
    for(const c of this.components){
      const start=this.paths.length;this.root(origin,c.contact,.015,c.arrival,2.2);
      if(c.text&&c.glyphs)this.lettering(c);else if(!c.text)this.outline(c);
      else this.root(c.contact,{x:c.x+c.w*.5,y:c.y+c.h*.5},c.arrival,c.arrival+.2,.7);
      const group=this.paths.splice(start);for(const path of group){path.fadeStart=c.arrival+.35;path.fadeEnd=c.arrival+.46;}if(group.length<=perComponent)this.paths.push(...group);else for(let i=0;i<perComponent;i++)this.paths.push(group[Math.floor(i*group.length/perComponent)]);
    }
    this.active=true;this.paint(0,true);
  }
  material(context,mask) {
    context.globalCompositeOperation='source-over';context.clearRect(0,0,this.w,this.h);context.drawImage(this.skin,0,0);
    context.globalCompositeOperation='destination-in';context.drawImage(mask,0,0);context.globalCompositeOperation='source-over';
  }
  filaments(c,p) {
    c.lineCap=c.lineJoin='round';
    for(const path of this.paths){
      const alpha=1-this.clamp((p-path.fadeStart)/(path.fadeEnd-path.fadeStart));if(!alpha)continue;c.globalAlpha=alpha;
      const growth=this.clamp((p-path.start)/(path.end-path.start));if(!growth)continue;
      const count=(path.points.length-1)*growth,last=Math.floor(count),fraction=count-last;
      c.beginPath();c.moveTo(path.points[0].x,path.points[0].y);
      for(let i=1;i<=last;i++){const pt=path.points[i],next=path.points[Math.min(i+1,path.points.length-1)];c.quadraticCurveTo(pt.x,pt.y,(pt.x+next.x)/2,(pt.y+next.y)/2);}
      const a=path.points[last],b=path.points[Math.min(last+1,path.points.length-1)];
      const x=a.x+(b.x-a.x)*fraction,y=a.y+(b.y-a.y)*fraction;c.lineTo(x,y);
      c.strokeStyle='#100914da';c.lineWidth=path.width*.8+.6;c.stroke();
      c.strokeStyle=path.width>1?'#55405da0':'#66507588';c.lineWidth=Math.max(.25,path.width*.23);c.stroke();
      if(path.width>1&&growth>.35){c.fillStyle='#170d20';c.beginPath();c.arc(x,y,path.width*1.3,0,Math.PI*2);c.fill();c.fillStyle='#9e7aa655';c.fillRect(x-.5,y-1,.8,.8);}
    }c.globalAlpha=1;
  }
  paint(p,force=false) {
    if(!this.active)return;
    this.progress=p;
    // The effect is deliberately slow: 30fps is sufficient and kinder to phones.
    const now=performance.now();if(!force&&p<1&&now-this.lastPaint<30)return;this.lastPaint=now;
    const mask=this.mask.getContext('2d');mask.clearRect(0,0,this.w,this.h);mask.fillStyle='white';
    const takeover=this.clamp((p-.56)/.44);this.growNetwork(mask,this.network,takeover);this.overweave(mask,this.network,takeover);
    if(p===1)mask.fillRect(0,0,this.w,this.h);
    this.material(this.b,this.mask);
    this.f.clearRect(0,0,this.w,this.h);
    if(p<.56)this.filaments(this.f,p/.56);
    else this.f.clearRect(0,0,this.w,this.h);
    this.paintCard(p);
  }
  paintCard(p) {
    const canvas=this.cardCanvas;if(!canvas)return;
    const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    c.clearRect(0,0,w,h);
    const mask=this.cardMask.getContext('2d');mask.clearRect(0,0,w,h);this.growNetwork(mask,this.cardNetwork,this.clamp((p-.18)/.38));
    c.drawImage(this.skin,0,0,this.w,this.h,0,0,w,h);c.globalCompositeOperation='destination-in';c.drawImage(this.cardMask,0,0);c.globalCompositeOperation='source-over';
  }
  settle(){this.paint(1,true);this.active=false;this.settled=true;this.f.clearRect(0,0,this.w,this.h);this.paths=[];this.components=[];this.cardCanvas=null;this.network=null;this.cardNetwork=null;}
  clear() {this.active=false;this.settled=false;this.b.clearRect(0,0,this.w||1,this.h||1);this.f.clearRect(0,0,this.w||1,this.h||1);this.paths=[];this.components=[];this.cardCanvas=null;}
};
