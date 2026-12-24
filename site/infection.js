// A material-backed mycelium takeover. Geometry follows the live page's components.
window.VoidInfection=class VoidInfection {
  constructor(back,front) {
    this.back=back;this.front=front;this.b=back.getContext('2d');this.f=front.getContext('2d');
    this.skin=document.createElement('canvas');this.mask=document.createElement('canvas');this.uiMask=document.createElement('canvas');
    this.image=new Image();this.image.decoding='async';this.image.onload=()=>{this.bake();if(this.active)this.paint(this.progress,true);};
    this.image.src='/assets/void-ui/fungal-material.jpg';this.paths=[];this.progress=0;this.active=false;
  }
  clamp(n){return Math.max(0,Math.min(1,n));}
  random(){this.seed=(this.seed*1664525+1013904223)>>>0;return this.seed/4294967296;}
  resize(w,h) {
    if(this.w&&this.active){const sx=w/this.w,sy=h/this.h;for(const path of this.paths)for(const pt of path.points){pt.x*=sx;pt.y*=sy;}for(const c of this.components){c.x*=sx;c.y*=sy;c.w*=sx;c.h*=sy;c.contact.x*=sx;c.contact.y*=sy;}this.x*=sx;this.y*=sy;}
    this.w=w;this.h=h;
    if(this.active)this.reach=Math.max(Math.hypot(this.x,this.y),Math.hypot(w-this.x,this.y),Math.hypot(this.x,h-this.y),Math.hypot(w-this.x,h-this.y));
    for(const canvas of [this.back,this.front,this.skin,this.mask,this.uiMask]){canvas.width=Math.ceil(w);canvas.height=Math.ceil(h);}
    this.bake();
    if(this.active)this.paint(this.progress,true);
  }
  bake() {
    if(!this.w)return;
    const c=this.skin.getContext('2d');c.fillStyle='#08050b';c.fillRect(0,0,this.w,this.h);
    if(this.image.complete&&this.image.naturalWidth){
      const tile=document.createElement('canvas');tile.width=tile.height=720;
      tile.getContext('2d').drawImage(this.image,0,0,720,720);
      c.globalAlpha=.84;c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,this.w,this.h);c.globalAlpha=1;
      c.fillStyle='#03020744';c.fillRect(0,0,this.w,this.h);
    }else{
      // Fine grain keeps an organic surface if the material image is still decoding.
      let n=17;for(let i=0;i<this.w*this.h/22;i++){n=(n*16807)%2147483647;c.fillStyle=i%3?'#1b112122':'#62506818';c.fillRect(n%this.w,(n/this.w|0)%this.h,1,1);}
    }
  }
  path(points,start,end,width=1) {this.paths.push({points,start,end,width});}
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
  prepare(w,h,anchor,rectangles,cardCanvas) {
    this.active=false;this.resize(w,h);this.seed=1697;this.progress=0;this.lastPaint=0;this.paths=[];
    this.x=anchor.x*w;this.y=anchor.y*h;this.cardCanvas=cardCanvas;
    this.reach=Math.max(Math.hypot(this.x,this.y),Math.hypot(w-this.x,this.y),Math.hypot(this.x,h-this.y),Math.hypot(w-this.x,h-this.y));
    const origin={x:this.x,y:this.y};
    this.components=rectangles.map(rect=>{
      const contact={x:Math.max(rect.x,Math.min(rect.x+rect.w,this.x)),y:Math.max(rect.y,Math.min(rect.y+rect.h,this.y))};
      const arrival=.1+Math.hypot(contact.x-this.x,contact.y-this.y)/this.reach*.39;
      return {...rect,contact,arrival};
    });
    for(const c of this.components){this.root(origin,c.contact,.015,c.arrival,2.2);this.outline(c);}
    const spokes=w<700?18:32;
    for(let i=0;i<spokes;i++){const a=i/spokes*Math.PI*2,length=this.reach*(.8+this.random()*.55);this.root(origin,{x:this.x+Math.cos(a)*length,y:this.y+Math.sin(a)*length},.025,.69+this.random()*.2,1.1+this.random()*1.7);}
    this.paths=this.paths.slice(0,w<700?540:1100);
    this.active=true;this.paint(0,true);
  }
  disk(c,x,y,r,p) {
    if(r<=0)return;
    const points=[];
    for(let i=0;i<80;i++){const a=i/80*Math.PI*2,noise=Math.sin(a*7+p*2)*.08+Math.sin(a*19)*.035+Math.cos(a*3+1.3)*.07;const length=r*(.86+noise);points.push({x:x+Math.cos(a)*length,y:y+Math.sin(a)*length});}
    const last=points.at(-1),first=points[0];c.beginPath();c.moveTo((last.x+first.x)/2,(last.y+first.y)/2);
    points.forEach((pt,i)=>{const next=points[(i+1)%points.length];c.quadraticCurveTo(pt.x,pt.y,(pt.x+next.x)/2,(pt.y+next.y)/2);});c.closePath();c.fill();
  }
  material(context,mask) {
    context.globalCompositeOperation='source-over';context.clearRect(0,0,this.w,this.h);context.drawImage(this.skin,0,0);
    context.globalCompositeOperation='destination-in';context.drawImage(mask,0,0);context.globalCompositeOperation='source-over';
  }
  filaments(c,p) {
    c.lineCap=c.lineJoin='round';
    for(const path of this.paths){
      const growth=this.clamp((p-path.start)/(path.end-path.start));if(!growth)continue;
      const count=(path.points.length-1)*growth,last=Math.floor(count),fraction=count-last;
      c.beginPath();c.moveTo(path.points[0].x,path.points[0].y);
      for(let i=1;i<=last;i++){const pt=path.points[i],next=path.points[Math.min(i+1,path.points.length-1)];c.quadraticCurveTo(pt.x,pt.y,(pt.x+next.x)/2,(pt.y+next.y)/2);}
      const a=path.points[last],b=path.points[Math.min(last+1,path.points.length-1)];
      const x=a.x+(b.x-a.x)*fraction,y=a.y+(b.y-a.y)*fraction;c.lineTo(x,y);
      c.strokeStyle='#100914da';c.lineWidth=path.width*.8+.6;c.stroke();
      c.strokeStyle=path.width>1?'#55405da0':'#66507588';c.lineWidth=Math.max(.25,path.width*.23);c.stroke();
      if(path.width>1&&growth>.35){c.fillStyle='#170d20';c.beginPath();c.arc(x,y,path.width*1.3,0,Math.PI*2);c.fill();c.fillStyle='#9e7aa655';c.fillRect(x-.5,y-1,.8,.8);}
    }
  }
  paint(p,force=false) {
    if(!this.active)return;
    this.progress=p;
    // The effect is deliberately slow: 30fps is sufficient and kinder to phones.
    const now=performance.now();if(!force&&p<1&&now-this.lastPaint<30)return;this.lastPaint=now;
    const mask=this.mask.getContext('2d');mask.clearRect(0,0,this.w,this.h);mask.fillStyle='white';
    const mass=this.clamp((p-.27)/.73);
    this.disk(mask,this.x,this.y,this.reach*1.9*Math.pow(mass,1.2),p);
    this.material(this.b,this.mask);
    const ui=this.uiMask.getContext('2d');ui.clearRect(0,0,this.w,this.h);ui.fillStyle='white';
    for(const c of this.components){
      const age=this.clamp((p-c.arrival-.015)/.32);if(!age)continue;
      ui.save();ui.beginPath();ui.roundRect(c.x-3,c.y-3,c.w+6,c.h+6,Math.min(18,c.h*.38));ui.clip();
      this.disk(ui,c.contact.x,c.contact.y,Math.hypot(c.w,c.h)*1.5*age,p);ui.restore();
    }
    this.material(this.f,this.uiMask);this.filaments(this.f,p);this.paintCard(p);
  }
  paintCard(p) {
    const canvas=this.cardCanvas;if(!canvas)return;
    const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,x=w*.5,y=h*.78;
    c.clearRect(0,0,w,h);
    const coating=this.clamp((p-.12)/.5);
    // This canvas is attached to the moving card, so the infection travels with it.
    if(coating){
      c.save();c.fillStyle='white';this.disk(c,x,y,Math.hypot(w,h)*1.45*coating,p);
      c.globalCompositeOperation='source-in';c.drawImage(this.skin,0,0,this.w,this.h,0,0,w,h);c.restore();
    }
    c.lineCap='round';
    for(let i=0;i<23;i++){
      const angle=i/23*Math.PI*2,age=this.clamp((p-.02-i%4*.025)/(.23+i%5*.03));if(!age)continue;
      const tx=x+Math.cos(angle)*w*.65*age,ty=y+Math.sin(angle)*h*.9*age;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(tx-x)*.35+Math.sin(i*3)*12,y+(ty-y)*.7,tx,ty);
      c.strokeStyle='#08050bec';c.lineWidth=2.8;c.stroke();c.strokeStyle='#4b3359bb';c.lineWidth=.65;c.stroke();
      c.fillStyle='#24122d';c.beginPath();c.arc(tx,ty,1.5,0,Math.PI*2);c.fill();
    }
  }
  clear() {this.active=false;this.b.clearRect(0,0,this.w||1,this.h||1);this.f.clearRect(0,0,this.w||1,this.h||1);this.paths=[];this.components=[];this.cardCanvas=null;}
};
