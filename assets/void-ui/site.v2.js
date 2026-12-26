(()=>{
// Original VOID arcade simulation: queued assaults, four-stage cycles and scored upgrades.
class VoidRun {
  constructor({height=850,top=120,bottom=760,random=Math.random}={}){
    Object.assign(this,{height,top,bottom,random});this.player={x:240,target:240,y:bottom,hp:3,maxHp:3,shield:2};
    this.score=0;this.wave=0;this.time=0;this.kills=0;this.boost=0;this.over=false;this.shop=false;this.events=[];this.effects=[];
    this.upgrades={rapid:0,power:0,speed:0,spread:0,bounty:0,piercing:0,homing:0,blast:0,ricochet:0,critical:0,frost:0,drone:0,leech:0};this.nextWave();
  }
  nextWave(){
    this.shop=false;this.currentOffers=null;this.wave++;this.waveTime=0;this.intermission=1.2;this.fire=.15;this.bullets=[];this.hostile=[];this.beams=[];this.enemies=[];this.player.shield=Math.max(2,this.player.shield);
    this.cycle=Math.floor((this.wave-1)/4)+1;this.bossStage=this.wave%4===0;
    if(this.bossStage){const maxHp=Math.round(3500*(1+.55*(this.cycle-1)+.12*Math.pow(this.cycle-1,2)));this.enemies.push({x:240,y:this.top+60,homeX:240,homeY:this.top+60,hp:maxHp,maxHp,boss:true,kind:3,visible:true,phase:0,attackTimer:2,ability:(this.cycle-1)%3,shielded:false});}
    if(!this.bossStage||this.cycle>5){const count=this.bossStage?Math.min(8,2+2*Math.floor((this.cycle-6)/2)):Math.min(40,4+2*(this.wave-Math.floor(this.wave/4)-1));for(let i=0;i<count;i++)this.enemies.push({x:-60,y:this.top-60,homeX:65+(i%6)*70,homeY:this.top+45+(i%3)*26,hp:20+(this.wave-1)*4,maxHp:20+(this.wave-1)*4,kind:(i+this.wave)%3,entry:(this.bossStage?4:1.2)+i*Math.max(.2,.42-this.cycle*.025),side:i%2?1:-1,visible:false,dive:false,t:0});}this.levelTotal=this.enemies.length;
    this.events.push({type:'wave',value:this.wave,boss:this.bossStage});
  }
  offers(){
    if(this.currentOffers)return this.currentOffers;
    const pool=[
      {id:'surge',name:'Blood surge',fa:'خروش خون',description:'Begin the next stage in overdrive; +2 seconds per rank.',detail:'مرحلهٔ بعد با قدرت مضاعف؛ هر رتبه ۲ ثانیه بیشتر.',base:450},
      {id:'piercing',name:'Piercing',fa:'نفوذ',description:'Pass through one more enemy per rank. Long crimson lances.',detail:'هر رتبه: عبور از یک دشمن بیشتر؛ نیزه‌های سرخ.',base:700,max:5},
      {id:'homing',name:'Bloodhound',fa:'ردیاب خون',description:'Shots curve toward targets; stronger tracking per rank.',detail:'شلیک‌ها به سوی هدف می‌چرخند؛ هر رتبه قوی‌تر.',base:850,max:4},
      {id:'blast',name:'Rupture',fa:'انفجار',description:'Impacts damage nearby enemies; radius grows per rank.',detail:'ضربه به دشمنان نزدیک هم آسیب می‌زند؛ شعاع بیشتر در هر رتبه.',base:900,max:4},
      {id:'ricochet',name:'Ricochet',fa:'کمانه',description:'Bounce toward another target once per rank.',detail:'هر رتبه: یک کمانه به سوی هدف دیگر.',base:800,max:4},
      {id:'critical',name:'Deathmark',fa:'نشان مرگ',description:'+10% chance per rank for triple damage. White-hot impacts.',detail:'هر رتبه: ۱۰٪ شانس ضربهٔ سه‌برابر با درخشش سفید.',base:650,max:5},
      {id:'frost',name:'Stasis venom',fa:'زهر سکون',description:'Hits slow enemies; duration grows per rank.',detail:'ضربه دشمن را کند می‌کند؛ هر رتبه مدت بیشتر.',base:600,max:4},
      {id:'drone',name:'Familiar',fa:'همزاد',description:'Add an orbiting skull turret with independent fire.',detail:'یک برجک جمجمهٔ چرخان با شلیک مستقل اضافه می‌کند.',base:1200,max:3},
      {id:'leech',name:'Blood siphon',fa:'مکندهٔ خون',description:'Heal after kills: 18 / rank kills per life.',detail:'با شکار جان بگیر: هر ۱۸ تقسیم بر رتبه شکار.',base:1000,max:4},
      {id:'rapid',name:'Sanguine accelerator',fa:'شتاب‌دهندهٔ خونین',description:'Fire 20% faster per graft.',detail:'هر ارتقا: ۲۰٪ شلیک سریع‌تر.',base:350,max:5},
      {id:'power',name:'Bonebreaker rounds',fa:'گلوله‌های استخوان‌شکن',description:'+6 damage per shot (base damage: 12).',detail:'۶ واحد قدرت بیشتر برای هر شلیک (قدرت پایه: ۱۲).',base:550,max:5},
      {id:'spread',name:'Splitfang array',fa:'آرایهٔ دوشاخه',description:'Add two angled weapons.',detail:'دو سلاح زاویه‌دار اضافه می‌کند.',base:800,max:2},
      {id:'speed',name:'Reaper thrusters',fa:'پیشرانهٔ دروگر',description:'Faster steering and response.',detail:'هدایت و واکنش سریع‌تر.',base:250,max:3},
      {id:'repair',name:'Living hull repair',fa:'ترمیم بدنهٔ زنده',description:'Restore lives equal to rank, up to maximum hull.',detail:'به اندازهٔ رتبه جان می‌گیری؛ تا ظرفیت بدنه.',base:300},
      {id:'hull',name:'Carapace graft',fa:'پیوند زره',description:'+1 maximum life and repair.',detail:'یک جان به ظرفیت و جان فعلی اضافه می‌کند.',base:650},
      {id:'shield',name:'Blood ward',fa:'سپر خون',description:'10 seconds of protection; +2 seconds per rank.',detail:'۱۰ ثانیه محافظت؛ هر رتبه ۲ ثانیه بیشتر.',base:400,max:5},
      {id:'bounty',name:'Predator contract',fa:'قرارداد شکارچی',description:'Earn 10% more per kill.',detail:'۱۰٪ امتیاز بیشتر برای هر شکار.',base:600}
    ].filter(o=>(!o.max||(this.upgrades[o.id]||0)<o.max)&&(o.id!=='repair'||this.player.hp<this.player.maxHp)&&(o.id!=='hull'||this.player.maxHp<6));
    const chosen=[];for(let i=0;i<2;i++){const o=pool.splice(Math.min(pool.length-1,Math.floor(this.random()*pool.length)),1)[0];chosen.push({...o,rank:(this.upgrades[o.id]||0)+1,price:Math.round(o.base*(1+(this.upgrades[o.id]||0)*.35)/25)*25});}return this.currentOffers=chosen;
  }
  buy(offer){
    if(!this.shop)return false;
    if(offer){const selected=this.offers().find(o=>o.id===offer.id&&o.price===offer.price);if(!selected)return false;this.score-=selected.price;
      if(['repair','hull','shield'].includes(selected.id))this.upgrades[selected.id]=(this.upgrades[selected.id]||0)+1;
      if(selected.id==='repair')this.player.hp=Math.min(this.player.maxHp,this.player.hp+(this.upgrades.repair||1));
      else if(selected.id==='hull'){this.player.maxHp++;this.player.hp++;}
      else if(selected.id==='surge'){this.upgrades.surge=(this.upgrades.surge||0)+1;this.boost=6+this.upgrades.surge*2;}
      else if(selected.id==='shield')this.player.shield=10+2*(this.upgrades.shield-1);
      else this.upgrades[selected.id]++;this.burst(this.player.x,this.player.y,'#ff8297',35);
    }
    this.nextWave();return true;
  }
  burst(x,y,color='#b52d42',count=15){for(let i=0;i<count;i++){const a=this.random()*Math.PI*2,v=35+this.random()*150;this.effects.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.45+this.random()*.4,color});}}
  strike(e,damage){if(e.hp<=0||e.shielded)return;e.hp-=damage;e.flash=.1;if(e.hp>0)return;
    this.score+=Math.round((e.boss?1500+this.cycle*250:e.dive?150:100)*(1+this.upgrades.bounty*.1));this.kills++;this.burst(e.x,e.y,e.boss?'#cf394d':'#921d34',e.boss?40:14);if(this.upgrades.bounty)this.burst(e.x,e.y,'#e7aa7b',6);this.events.push({type:'kill',score:this.score});if(this.upgrades.leech&&this.kills%Math.max(3,Math.floor(18/this.upgrades.leech))===0){this.player.hp=Math.min(this.player.maxHp,this.player.hp+1);this.burst(this.player.x,this.player.y,'#ffb3c4',22);}}
  hit(){if(this.player.shield>0||this.over)return;this.player.hp--;this.player.shield=2.2;this.hostile=[];this.burst(this.player.x,this.player.y,'#bb3145',25);this.events.push({type:'hit',value:this.player.hp});if(this.player.hp<=0){this.over=true;this.events.push({type:'over',score:this.score});}}
  bossAttack(e,dt){
    e.phase+=dt;e.attackTimer-=dt;e.shielded=e.ability===1&&e.phase%7<2;
    if(e.ability===2){const t=e.phase%8;if(t<.9){e.warningX=this.player.x;}if(t>=.9&&t<2.8){e.x+=(e.warningX-e.x)*(1-Math.exp(-dt*5));e.y=this.top+60+Math.sin((t-.9)/1.9*Math.PI)*(this.bottom-this.top-110);}else{e.x=240+Math.sin(e.phase*.65)*145;e.y=this.top+60;}e.warning=t<.9;}
    else{e.x=240+Math.sin(e.phase*.65)*145;e.y=this.top+60+Math.sin(e.phase)*12;}
    if(e.attackTimer<=0){e.attackTimer=(e.ability===1?.5:1.15)/Math.min(2,1+(this.cycle-1)*.12);
      const speed=Math.min(330,220+this.cycle*14),count=e.ability===1?8+Math.min(8,this.cycle):10+Math.min(10,this.cycle),aim=Math.atan2(this.player.y-e.y,this.player.x-e.x);
      for(let i=0;i<count;i++){const angle=e.ability===1?e.phase*1.6+i/count*Math.PI*2:aim+(i-(count-1)/2)*.17;this.hostile.push({x:e.x,y:e.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed});}
      if(e.ability===0&&Math.floor(e.phase/2)%3===0){this.beams.push({x:this.player.x,age:0,width:20});this.events.push({type:'rift'});}
    }
  }
  update(dt,input=0){
    if(this.over||this.shop)return;dt=Math.max(0,Math.min(dt,.035));this.time+=dt;this.waveTime+=dt;this.intermission=Math.max(0,this.intermission-dt);
    const p=this.player;if(input)p.target+=input*(310+this.upgrades.speed*40)*dt;p.target=Math.max(24,Math.min(456,p.target));p.x+=(p.target-p.x)*(1-Math.exp(-(18+this.upgrades.speed*3)*dt));p.shield=Math.max(0,p.shield-dt);
    this.boost=Math.max(0,this.boost-dt);this.fire-=dt;
    if(this.fire<=0){this.fire=(this.boost>0?.13:.24)/(1+this.upgrades.rapid*.2);const guns=1+this.upgrades.spread*2;for(let i=0;i<guns;i++){const offset=i-(guns-1)/2;this.bullets.push({x:p.x+offset*7,y:p.y-24,vy:-650,vx:offset*65});}if(this.boost>0)this.bullets.push({x:p.x-12,y:p.y-22,vx:0,vy:-650},{x:p.x+12,y:p.y-22,vx:0,vy:-650});}
    if(this.upgrades.drone&&this.time>=(this.droneFire||0)){this.droneFire=this.time+.55;for(let i=0;i<this.upgrades.drone;i++)this.bullets.push({x:p.x+Math.cos(this.time*2+i*2.1)*46,y:p.y-20+Math.sin(this.time*2+i*2.1)*12,vx:0,vy:-650,drone:true});}
    for(const b of this.bullets){if(this.upgrades.homing){const target=this.enemies.filter(e=>e.visible&&e.hp>0&&e.y<b.y&&!b.hits?.includes(e)).sort((a,z)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(z.x-b.x,z.y-b.y))[0];if(target)b.vx+=(Math.max(-330,Math.min(330,(target.x-b.x)*5))-b.vx)*Math.min(1,dt*this.upgrades.homing*2);}b.x+=(b.vx||0)*dt;b.y+=b.vy*dt;}
    for(const b of this.hostile){b.x+=b.vx*dt;b.y+=b.vy*dt;}
    for(const beam of this.beams){beam.age+=dt;if(beam.age>1&&beam.age<1.6&&Math.abs(p.x-beam.x)<beam.width/2+12)this.hit();}this.beams=this.beams.filter(b=>b.age<1.7);
    for(const f of this.effects){f.x+=f.vx*dt;f.y+=f.vy*dt;f.life-=dt;}this.effects=this.effects.filter(f=>f.life>0).slice(-180);
    for(const e of this.enemies){
      e.slow=Math.max(0,(e.slow||0)-dt);if(e.boss)this.bossAttack(e,e.slow>0?dt*.65:dt);
      else{
        if(e.slow>0)e.entry+=dt*.4;const age=this.waveTime-e.entry;e.visible=age>=0;if(!e.visible)continue;
        if(age<.7){const t=age/.7;e.x=(e.side<0?-50:530)+(e.homeX-(e.side<0?-50:530))*(1-Math.pow(1-t,3));e.y=this.top-35+(e.homeY-this.top+35)*t;e.dive=false;}
        else if(age<1.3){e.x=e.homeX+Math.sin(age*3)*6;e.y=e.homeY;e.dive=false;}
        else{const t=(age-1.3)*(.88+Math.min(this.cycle,12)*.075);if(!e.dive){e.aim=p.x;e.fromX=e.x;}e.dive=true;e.t=t;e.x=e.fromX+(e.aim-e.fromX)*Math.min(1,t)+Math.sin(t*(e.kind===1?9:5.5))*(e.kind===2?95:50);e.y=e.homeY+t*(this.bottom-this.top)*.7;
          if(this.random()<dt*(Math.min(2.5,1.05+this.cycle*.16))){const a=Math.atan2(p.y-e.y,p.x-e.x);this.hostile.push({x:e.x,y:e.y,vx:Math.cos(a)*(Math.min(300,190+this.cycle*12)),vy:Math.sin(a)*(Math.min(300,190+this.cycle*12))});}
          if(e.y>this.bottom+65){e.hp=0;e.escaped=true;e.visible=false;e.dive=false;this.events.push({type:'escaped'});continue;}
        }
      }
      for(const b of this.bullets){if(!b.dead&&Math.abs(b.x-e.x)<(e.boss?42:19)&&Math.abs(b.y-e.y)<(e.boss?30:16)){
        if(b.hits?.includes(e))continue;b.hits??=[];b.hits.push(e);if(e.shielded){b.dead=true;continue;}
        const critical=this.random()<this.upgrades.critical*.1,damage=(12+this.upgrades.power*6)*(critical?3:1);this.strike(e,damage);if(critical)this.burst(e.x,e.y,'#fff0ed',12);
        if(this.upgrades.frost){e.slow=.5+this.upgrades.frost*.65;this.burst(e.x,e.y,'#9b789f',4);}
        if(this.upgrades.blast){const radius=30+this.upgrades.blast*15;this.effects.push({x:e.x,y:e.y,vx:0,vy:0,life:.35,color:'#f34361',ring:radius});for(const other of this.enemies)if(other!==e&&other.visible&&Math.hypot(other.x-e.x,other.y-e.y)<radius)this.strike(other,damage*.6);}
        const target=this.enemies.filter(other=>other.visible&&other.hp>0&&!b.hits.includes(other)).sort((a,z)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(z.x-e.x,z.y-e.y))[0];
        if((b.bounces||0)<this.upgrades.ricochet&&target){b.bounces=(b.bounces||0)+1;const a=Math.atan2(target.y-b.y,target.x-b.x);b.vx=Math.cos(a)*650;b.vy=Math.sin(a)*650;this.effects.push({x:e.x,y:e.y,vx:0,vy:0,life:.2,color:'#ffb2b9',ring:12});}
        else b.dead=b.hits.length>this.upgrades.piercing;
        if(e.hp<=0)break;
      }}
      e.flash=Math.max(0,(e.flash||0)-dt);if(e.hp>0&&Math.abs(e.x-p.x)<(e.boss?45:26)&&Math.abs(e.y-p.y)<(e.boss?34:25))this.hit();
    }
    for(const b of this.hostile)if(Math.hypot(b.x-p.x,b.y-p.y)<17){b.dead=true;this.hit();}
    this.enemies=this.enemies.filter(e=>e.hp>0);this.bullets=this.bullets.filter(b=>!b.dead&&b.y>this.top-30&&b.y<this.height+30&&b.x>-20&&b.x<500);this.hostile=this.hostile.filter(b=>!b.dead&&b.y<this.height+30&&b.y>this.top-60&&b.x>-30&&b.x<510);
    if(!this.enemies.length&&!this.over){this.hostile=[];this.bullets=[];this.beams=[];this.shop=true;this.events.push({type:'shop'});}
  }
}

// Browser controller, bundled with VoidRun ahead of the portfolio script.
window.VoidShooter=class VoidShooter {
  constructor(world,{onLaunch}) {
    this.world=world;this.onLaunch=onLaunch;
    this.$=s=>world.querySelector(s);this.canvas=this.$('#arcade-canvas');this.ctx=this.canvas.getContext('2d');
    this.fa=document.documentElement.lang==='fa';this.tr=(en,fa)=>this.fa?fa:en;
    this.n=n=>new Intl.NumberFormat(this.fa?'fa-IR':'en-US',{useGrouping:false}).format(n);
    this.$('#arcade-wave').parentElement.querySelector('span').textContent=this.tr('Level','مرحله');this.ship=this.$('#world-pulse img');this.hero=this.$('#world-hero');this.mode='idle';this.frame=0;this.keys=new Set();this.direction=0;
    this.best=0;try{const v=Number(localStorage.getItem('void-arcade-best-v1'));if(Number.isSafeInteger(v)&&v>0&&v<1e9)this.best=v;}catch{}
    this.$('#world-pulse').setAttribute('aria-label',this.tr('Launch the skull ship','پرواز با سفینهٔ جمجمه'));
    this.$('#arcade-launch').addEventListener('click',()=>this.start());
    this.$('#arcade-again').addEventListener('click',()=>this.start());
    this.$('#arcade-pause').addEventListener('click',()=>this.pause(this.mode!=='paused'));
    this.$('#arcade-resume').addEventListener('click',()=>this.pause(false));
    this.canvas.addEventListener('pointerdown',e=>{if(this.mode!=='playing'||!e.isPrimary)return;this.canvas.focus({preventScroll:true});this.drag={id:e.pointerId,x:e.clientX};this.canvas.setPointerCapture(e.pointerId);});
    this.canvas.addEventListener('pointermove',e=>{if(this.mode!=='playing'||this.drag?.id!==e.pointerId)return;this.run.player.target+=(e.clientX-this.drag.x)/this.scale;this.drag.x=e.clientX;});
    const release=()=>{this.drag=null;};this.canvas.addEventListener('pointerup',release);this.canvas.addEventListener('pointercancel',release);
    world.querySelectorAll('[data-arcade-direction]').forEach(button=>{
      button.addEventListener('pointerdown',e=>{if(this.mode!=='playing')return;this.direction=Number(button.dataset.arcadeDirection);button.setPointerCapture(e.pointerId);});
      button.addEventListener('click',e=>{if(e.detail===0&&this.mode==='playing')this.run.player.target+=Number(button.dataset.arcadeDirection)*55;});
      for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,()=>{this.direction=0;});
    });
    world.addEventListener('keydown',e=>{
      if(!['playing','paused'].includes(this.mode)||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
      if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){e.preventDefault();this.keys.add(e.code);}
      if((e.code==='KeyP'||e.code==='Space')&&!e.repeat&&e.target===this.canvas){e.preventDefault();this.pause(this.mode!=='paused');}
    });
    window.addEventListener('keyup',e=>this.keys.delete(e.code));
    window.addEventListener('blur',()=>{if(this.mode==='playing')this.pause(true);});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&this.mode==='playing')this.pause(true);});
    new ResizeObserver(()=>{if(this.mode!=='idle'){this.resize();this.render();}}).observe(world);
  }
  save() {if(this.run)this.best=Math.max(this.best,this.run.score);try{localStorage.setItem('void-arcade-best-v1',String(this.best));}catch{}}
  resize() {
    this.w=this.world.clientWidth;this.h=this.world.clientHeight;this.scale=Math.min(this.w-24,640,this.h*.9)/480;this.offset=(this.w-480*this.scale)/2;
    const dpr=Math.min(devicePixelRatio||1,1.5);this.canvas.width=Math.round(this.w*dpr);this.canvas.height=Math.round(this.h*dpr);this.ctx.setTransform(dpr,0,0,dpr,0,0);
    this.top=(this.w<641?162:148)/this.scale;this.bottom=(this.h-85)/this.scale;
    if(this.run){const delta=this.top-this.run.top;this.run.top=this.top;this.run.bottom=this.bottom;this.run.height=this.h/this.scale;this.run.player.y=this.bottom;for(const e of this.run.enemies){e.homeY+=delta;e.y+=delta;}}
  }
  start() {
    if(this.world.dataset.entry)return;
    if(['launching','playing','paused'].includes(this.mode))return;
    this.save();this.mode='launching';this.world.dataset.arcade='launching';this.onLaunch();this.resize();
    window.gsap?.killTweensOf(this.hero);window.gsap?.set(this.hero,{clearProps:'opacity,visibility,transform'});
    this.run=new VoidRun({height:this.h/this.scale,top:this.top,bottom:this.bottom});this.keys.clear();this.direction=0;this.drag=null;this.last=0;
    this.playControls(false);
    this.$('#arcade-result').hidden=true;this.$('#arcade-paused').hidden=true;this.$('#arcade-note').textContent=this.tr('Skull ship online.','سفینهٔ جمجمه آماده‌ست.');this.updateHud();
    const begin=()=>{if(this.mode!=='launching')return;this.mode='playing';this.world.dataset.arcade='playing';this.canvas.focus({preventScroll:true});this.last=0;this.tick(performance.now());};
    this.render();
    const gsap=window.gsap;
    if(!gsap||matchMedia('(prefers-reduced-motion: reduce)').matches){begin();return;}
    const from=this.hero.getBoundingClientRect(),box=this.world.getBoundingClientRect();
    gsap.killTweensOf(this.hero);
    // The full-size logo docks into the tiny ship before the first wave starts.
    gsap.to(this.hero,{x:this.offset+240*this.scale-(from.left+from.width/2-box.left),y:this.bottom*this.scale-(from.top+from.height/2-box.top),scale:52*this.scale/from.width,rotationY:360,rotationZ:0,duration:.85,ease:'power3.inOut',onComplete:begin});
  }
  updateHud() {
    const r=this.run;
    this.$('#arcade-score').textContent=this.n(r.score);this.$('#arcade-best').textContent=this.n(Math.max(this.best,r.score));
    this.$('#arcade-wave').textContent=this.n(r.wave);this.$('#arcade-wave').title=this.tr(`${r.enemies.length} enemies remaining of ${r.levelTotal}`,`${this.n(r.enemies.length)} دشمن باقی‌مانده از ${this.n(r.levelTotal)}`);this.$('#arcade-lives').textContent=this.n(r.player.hp);
  }
  pause(paused) {
    if(!['playing','paused'].includes(this.mode))return;
    this.keys.clear();this.direction=0;this.drag=null;
    this.mode=paused?'paused':'playing';this.$('#arcade-paused').hidden=!paused;
    this.$('#arcade-pause').textContent=this.tr(paused?'Resume':'Pause',paused?'ادامه':'توقف');
    this.$('#arcade-pause').setAttribute('aria-pressed',String(paused));
    if(paused){cancelAnimationFrame(this.frame);this.frame=0;this.$('#arcade-resume').focus({preventScroll:true});}
    else{this.canvas.focus({preventScroll:true});this.last=0;this.tick(performance.now());}
  }
  tick(time) {
    this.frame=0;if(this.mode!=='playing')return;
    const dt=this.last?Math.min((time-this.last)/1000,.035):0;this.last=time;
    const left=this.keys.has('ArrowLeft')||this.keys.has('KeyA'),right=this.keys.has('ArrowRight')||this.keys.has('KeyD');
    this.run.update(dt,this.direction||(Number(right)-Number(left)));
    for(const event of this.run.events){
      if(event.type==='wave')this.$('#arcade-note').textContent=event.boss?this.tr('Boss stage · watch the red warnings','مرحلهٔ غول · مراقب هشدارهای قرمز باش'):this.tr(`Assault ${((event.value-1)%4)+1}/3 · incoming swarm`,`یورش ${this.n(((event.value-1)%4)+1)}/۳ · هجوم مهاجم‌ها`);
      if(event.type==='boost')this.$('#arcade-note').textContent=this.tr('Overdrive · twin fire!','قدرت بیشتر · شلیک دوتایی!');
      if(event.type==='hit')this.$('#arcade-note').textContent=this.tr('Shield recharging…','سپر داره شارژ می‌شه…');
    }
    this.run.events=[];this.updateHud();this.render();
    if(this.run.over){this.finish();return;}
    if(this.run.shop){this.openShop();return;}
    this.frame=requestAnimationFrame(t=>this.tick(t));
  }
  openShop(){
    this.mode='shop';this.keys.clear();this.direction=0;this.drag=null;this.playControls(true);
    const panel=document.createElement('div');panel.className='arcade-overlay arcade-upgrades';panel.style.display='grid';
    const box=document.createElement('div');box.className='arcade-panel';const title=document.createElement('h3');title.textContent=this.tr('Choose your graft','ارتقای سفینه');box.appendChild(title);
    const note=document.createElement('p');note.textContent=this.tr('Choose a graft or continue free. Prices reduce your final score and can take it below zero.','یک ارتقا بگیر یا رایگان ادامه بده. هزینه از امتیاز نهایی کم می‌شود و می‌تواند آن را منفی کند.');box.appendChild(note);
    const choose=offer=>{if(this.mode!=='shop'||!this.run.buy(offer))return;panel.remove();this.playControls(false);this.mode='playing';this.last=0;this.canvas.focus({preventScroll:true});this.tick(performance.now());};
    for(const offer of this.run.offers()){const button=document.createElement('button');button.className='glass button on-dark';const name=document.createElement('strong');const roman=n=>['','I','II','III','IV','V','VI','VII','VIII','IX','X'][n]||String(n);name.textContent=(this.fa?offer.fa:offer.name)+' '+roman(offer.rank);button.dataset.graft=offer.id;const preview=document.createElement('span');preview.className='graft-preview graft-'+offer.id;preview.setAttribute('aria-hidden','true');preview.textContent=({surge:'ϟ ϟ ϟ',piercing:'┃ ┃ ┃',homing:'↗ ↑ ↖',blast:'✺',ricochet:'↱ ↗',critical:'✦',frost:'❄',drone:'◈ ◇ ◈',leech:'⌁ ♥ ⌁',rapid:'╎╎╎',power:'◆',spread:'↖ ↑ ↗',speed:'≫',repair:'✚',hull:'⬡',shield:'◎',bounty:'✧ + ✧'})[offer.id];button.appendChild(preview);const detail=document.createElement('span');detail.textContent=this.fa?offer.detail:offer.description;const price=document.createElement('small');price.textContent=this.tr('Cost ','هزینه ')+this.n(offer.price)+this.tr(' · score after: ',' · امتیاز بعد: ')+this.n(this.run.score-offer.price);button.append(name,detail,price);button.addEventListener('click',()=>choose(offer));box.appendChild(button);}
    const skip=document.createElement('button');skip.className='arcade-retry';skip.textContent=this.tr('Keep score · continue','حفظ امتیاز · ادامه');skip.addEventListener('click',()=>choose(null));box.appendChild(skip);panel.appendChild(box);this.world.appendChild(panel);box.querySelector('button').focus();
  }
  finish() {
    this.mode='over';this.world.dataset.arcade='over';this.save();this.keys.clear();this.direction=0;
    this.playControls(true);this.$('#arcade-note').textContent=this.tr('Flight complete.','پرواز تموم شد.');
    this.$('#arcade-final').textContent=this.n(this.run.score);this.$('#arcade-record').textContent=this.n(this.best);
    const message=`the void is nigh — my high score is ${this.best}. This run: ${this.run.score}.`;
    const share=new URL(this.$('#arcade-share').dataset.shareBase);share.searchParams.set('text',message);this.$('#arcade-share').href=share.href;
    this.$('#arcade-share-message').textContent=message;this.$('#arcade-result').hidden=false;
    this.$('#arcade-again').focus({preventScroll:true});
  }
  playControls(inert) {for(const el of [this.canvas,this.$('.arcade-hud'),this.$('.arcade-bottom')])el.inert=inert;}
  stop() {
    this.world.querySelector('.arcade-upgrades')?.remove();cancelAnimationFrame(this.frame);this.frame=0;this.save();this.mode='idle';delete this.world.dataset.arcade;
    this.keys.clear();this.direction=0;this.drag=null;this.$('#arcade-result').hidden=true;this.$('#arcade-paused').hidden=true;
    this.$('#arcade-pause').textContent=this.tr('Pause','توقف');this.$('#arcade-pause').setAttribute('aria-pressed','false');
    window.gsap?.set(this.hero,{clearProps:'opacity,visibility,transform'});
  }
  render() {
    if(!this.run)return;
    const c=this.ctx,r=this.run,s=this.scale;
    c.clearRect(0,0,this.w,this.h);c.globalAlpha=1;
    // Quiet fixed matrix, with a moving star stream inside the playable corridor.
    c.fillStyle='#bba0d833';for(let x=22;x<this.w;x+=40)for(let y=22;y<this.h;y+=40)c.fillRect(x,y,1,1);
    c.save();c.translate(this.offset,0);c.scale(s,s);
    for(let i=0;i<55;i++){const x=(i*137.51)%480,y=(i*71.7+r.time*(18+i%4*8))%(this.h/s);c.fillStyle=i%7?'#f5f1ea66':'#ef536888';c.fillRect(x,y,1.5,i%4===0?4:1.5);}
    c.strokeStyle='#d7b6ef22';c.lineWidth=1/s;c.strokeRect(0,this.top-18,480,this.bottom-this.top+63);
    for(const beam of r.beams){c.fillStyle=beam.age<1?'#e82d4425':'#e82d44cc';c.fillRect(beam.x-beam.width/2,this.top,beam.width,this.bottom-this.top+30);c.strokeStyle='#ff5a71';c.setLineDash(beam.age<1?[8,8]:[]);c.strokeRect(beam.x-beam.width/2,this.top,beam.width,this.bottom-this.top+30);c.setLineDash([]);}
    const boss=r.enemies.find(e=>e.boss);if(boss){c.fillStyle='#280b16';c.fillRect(40,this.top-20,400,5);c.fillStyle='#b92640';c.fillRect(40,this.top-20,400*boss.hp/boss.maxHp,5);c.textAlign='center';c.font='12px sans-serif';c.fillStyle='#e99aa6';c.fillText(this.tr(['The Rift · lane rupture','The Choir · spiral shield','The Reaper · blood charge'][boss.ability],['شکاف · گسست مسیر','هم‌سرایان · سپر مارپیچ','دروگر · یورش خون'][boss.ability]),240,this.top-32);if(boss.warning){c.fillStyle='#dc24452a';c.fillRect(boss.warningX-35,this.top,70,this.bottom-this.top);}}
    for(const b of r.bullets){c.shadowColor=r.upgrades.homing?'#ff8b96':'#d52646';c.shadowBlur=r.upgrades.power?8:0;c.fillStyle=r.boost>0?'#ff8a9e':'#b12b40';c.fillRect(b.x-1.5-r.upgrades.power*.3,b.y-9,3+r.upgrades.power*.6,r.upgrades.piercing?25+r.upgrades.piercing*4:15);c.shadowBlur=0;}
    for(const b of r.hostile){c.fillStyle='#ff617c';c.beginPath();c.arc(b.x,b.y,3.5,0,Math.PI*2);c.fill();}
    for(const e of r.enemies){
      if(!e.visible)continue;
      c.save();c.translate(e.x,e.y);if(e.slow>0){c.strokeStyle='#ac85ba';c.beginPath();c.arc(0,0,e.boss?52:24,0,Math.PI*2);c.stroke();}if(e.dive)c.rotate(Math.sin(e.t*5)*.35);
      if(e.boss)c.scale(2.4,2.1);if(e.flash)c.globalAlpha=.5;if(e.shielded){c.strokeStyle='#ff385a';c.beginPath();c.ellipse(0,0,29,25,0,0,Math.PI*2);c.stroke();}
      c.strokeStyle=e.kind===1?'#cc314d':e.kind===2?'#9c192f':'#ed6575';c.fillStyle=e.kind===1?'#45254e':'#4b2034';c.lineWidth=1.5;
      c.beginPath();c.moveTo(-20,-9);c.lineTo(-12,9);c.lineTo(-5,4);c.lineTo(0,12);c.lineTo(5,4);c.lineTo(12,9);c.lineTo(20,-9);c.lineTo(7,-2);c.lineTo(0,-11);c.lineTo(-7,-2);c.closePath();c.fill();c.stroke();
      c.fillStyle='#fff3e6';c.fillRect(-7,-1,3,3);c.fillRect(4,-1,3,3);c.restore();
    }
    for(const f of r.effects){c.globalAlpha=Math.min(1,f.life*2);c.fillStyle=f.color;if(f.ring){c.strokeStyle=f.color;c.lineWidth=2;c.beginPath();c.arc(f.x,f.y,f.ring*(1-f.life/.4),0,Math.PI*2);c.stroke();}else c.fillRect(f.x-1,f.y-1,2,2);}c.globalAlpha=1;
    const p=r.player;
    if(!r.over){
      for(let i=0;i<r.upgrades.drone;i++){const x=p.x+Math.cos(r.time*2+i*2.1)*46,y=p.y-20+Math.sin(r.time*2+i*2.1)*12;c.strokeStyle='#ea667d';c.fillStyle='#65152c';c.beginPath();c.moveTo(x,y-8);c.lineTo(x+7,y);c.lineTo(x,y+8);c.lineTo(x-7,y);c.closePath();c.fill();c.stroke();}
      c.save();c.translate(p.x,p.y);if(r.upgrades.speed){c.strokeStyle='#b8325044';for(let i=0;i<r.upgrades.speed;i++){c.beginPath();c.moveTo(-26-i*5,10);c.lineTo(-26-i*5,35);c.moveTo(26+i*5,10);c.lineTo(26+i*5,35);c.stroke();}}if(p.maxHp>3){c.strokeStyle='#e07c8c';for(let i=0;i<p.maxHp-3;i++)c.strokeRect(-12+i*9,13,6,6);}
      for(const side of [-1,1]){c.save();c.translate(side*15,14);const flame=c.createLinearGradient(0,0,0,35);flame.addColorStop(0,'#ffb1b8');flame.addColorStop(.3,'#c32240');flame.addColorStop(1,'#850b2800');c.fillStyle=flame;c.beginPath();c.moveTo(-5,0);c.lineTo(0,27+Math.sin(r.time*35)*8);c.lineTo(5,0);c.fill();c.restore();}
      c.shadowColor='#9f142e';c.shadowBlur=14;const armor=c.createLinearGradient(-30,-25,30,25);armor.addColorStop(0,'#b52e48');armor.addColorStop(.45,'#230610');armor.addColorStop(1,'#6e1228');c.fillStyle=armor;c.strokeStyle='#df5268';c.lineWidth=1.3;
      c.beginPath();c.moveTo(0,-31);c.bezierCurveTo(8,-13,15,-9,30,-25);c.lineTo(36,19);c.lineTo(22,11);c.lineTo(13,22);c.lineTo(0,14);c.lineTo(-13,22);c.lineTo(-22,11);c.lineTo(-36,19);c.lineTo(-30,-25);c.bezierCurveTo(-15,-9,-8,-13,0,-31);c.closePath();c.fill();c.stroke();c.shadowBlur=0;
      c.strokeStyle='#f07486';for(const side of [-1,1]){c.beginPath();c.moveTo(side*29,-15);c.lineTo(side*24,5);c.lineTo(side*15,12);c.stroke();}
      if(this.ship.complete&&this.ship.naturalWidth){if(!this.redSkull){this.redSkull=document.createElement('canvas');this.redSkull.width=128;this.redSkull.height=128;const ink=this.redSkull.getContext('2d');ink.drawImage(this.ship,0,0,128,128);ink.globalCompositeOperation='source-in';ink.fillStyle='#d34158';ink.fillRect(0,0,128,128);}c.drawImage(this.redSkull,-15,-16,30,30);}
      if(p.shield>0){c.strokeStyle=`rgba(243,83,115,${.3+Math.sin(r.time*12)*.2})`;c.beginPath();c.ellipse(0,0,35,32,0,0,Math.PI*2);c.stroke();}c.restore();
    }
    if(r.intermission>0){c.textAlign='center';c.fillStyle='#f4f1eb';c.font='600 22px Switzer, sans-serif';c.fillText(this.tr(`LEVEL ${r.wave}`,`موج ${this.n(r.wave)}`),240,(this.top+this.bottom)/2);}
    c.restore();
  }
};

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

})();
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const gsap = window.gsap;
  const isFa = document.documentElement.lang === 'fa';
  const tr = (en, fa) => isFa ? fa : en;
  const number = value => new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US', { useGrouping: false }).format(value);
  const categoryLabel = value => isFa ? ({object:'اشیا',macro:'ماکرو',urban:'شهری',nature:'طبیعت',all:'همه'})[value] || value : value;
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const reduceMotion = () => motionPreference.matches;
  if (gsap && window.ScrollTrigger) {
    gsap.registerPlugin(window.ScrollTrigger);
    window.ScrollTrigger.config({ ignoreMobileResize: true });
  }
  const announce = message => { const status = $('#action-status'); if (status) status.textContent = message; };
  let pageStarted = false;
  let smoothScroll = null;
  let closeWorld = null;
  function syncScrolling() {
    if (!smoothScroll) return;
    if ($('dialog[open]')) smoothScroll.stop();
    else smoothScroll.start();
  }
  function setupSmoothScrolling() {
    if (!window.Lenis || !matchMedia('(hover: hover) and (pointer: fine) and (min-width: 981px)').matches) return;
    smoothScroll = new window.Lenis({
      lerp: .09,
      smoothWheel: true,
      syncTouch: false,
      respectReducedMotion: true,
      anchors: { offset: -130 },
      stopInertiaOnNavigate: true,
      autoRaf: !gsap,
      prevent: node => node.tagName === 'DIALOG' || node.id === 'snake',
    });
    if (window.ScrollTrigger) smoothScroll.on('scroll', window.ScrollTrigger.update);
    if (gsap) {
      gsap.ticker.add(time => smoothScroll.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }
    $$('dialog').forEach(dialog => dialog.addEventListener('close', syncScrolling));
    window.addEventListener('pagehide', () => smoothScroll.stop());
    window.addEventListener('pageshow', () => { smoothScroll.resize(); syncScrolling(); });
    document.fonts?.ready.then(() => smoothScroll.resize());
  }

  function beginPage() {
    if (pageStarted) return;
    pageStarted = true;
    if (gsap) {
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const introduction = gsap.timeline({ defaults: { ease: 'power4.out' } });
        introduction.from('.site-header', { y: -18, autoAlpha: 0, duration: .75 }, 0)
          .from('.hero-kicker, .intro-top', { autoAlpha: 0, duration: .6 }, .1)
          .from('.display .line-inner', { yPercent: 108, rotation: 2, duration: 1.1, stagger: .08 }, .08)
          .from('.hero-description, .hero-actions, .hero-details, .page-lede', { autoAlpha: 0, y: 12, duration: .8, stagger: .08 }, .4)
          .from('.portrait-frame', { autoAlpha: 0, y: 28, rotation: -2, duration: 1.1 }, .2);
        if (window.ScrollTrigger) {
          $$('.photo-preview img, .about-portrait img').forEach(img => {
            gsap.fromTo(img, { scale: 1.065 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1 } });
          });
        }
      });
    }
    document.fonts?.ready.then(() => window.ScrollTrigger?.refresh());
    window.ScrollTrigger?.refresh();
  }

  const startup = $('#startup');
  let leavingIntro = false;
  function showIntro() {
    if (!startup || startup.open) return;
    leavingIntro = false;
    if (gsap) gsap.set([startup, $('.startup-inner', startup), ...$$('h2 > span', startup), $('p', startup), $('#startup-enter')], { clearProps: 'opacity,visibility,transform' });
    startup.showModal();
    syncScrolling();
    $('#startup-enter').focus({ preventScroll: true });
    if (gsap && !reduceMotion()) {
      const opening = gsap.timeline({ defaults: { ease: 'power4.out' }, onComplete: () => document.documentElement.classList.remove('intro-pending') });
      opening.fromTo(startup, { yPercent: 100 }, { yPercent: 0, duration: .85 }, 0)
        .fromTo($$('h2 > span', startup), { y: 65, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .85, stagger: .055 }, .22)
        .fromTo($('p', startup), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .65 }, .64)
        .fromTo($('#startup-enter'), { autoAlpha: 0, scale: .84, y: 25 }, { autoAlpha: 1, scale: 1, y: 0, duration: .75, ease: 'back.out(1.5)' }, .72);
    } else document.documentElement.classList.remove('intro-pending');
  }
  function leaveIntro() {
    if (!startup?.open || leavingIntro) return;
    document.documentElement.classList.remove('intro-pending');
    leavingIntro = true;
    try { sessionStorage.setItem('void-intro-seen-v2', '1'); } catch {}
    const finish = () => {
      startup.close();
      syncScrolling();
      if (gsap) gsap.set(startup, { clearProps: 'opacity,visibility,transform' });
      beginPage();
      $('.site-header .brand')?.focus({ preventScroll: true });
      window.ScrollTrigger?.refresh();
    };
    if (!gsap || reduceMotion()) return finish();
    gsap.killTweensOf([startup, ...$$('h2 > span', startup), $('p', startup), $('#startup-enter')]);
    gsap.timeline({ defaults: { ease: 'power3.inOut' } })
      .to($('#startup-enter'), { scale: .95, autoAlpha: 0, duration: .22 }, 0)
      .to($('p', startup), { autoAlpha: 0, duration: .2 }, .03)
      .to($$('h2 > span', startup), { y: -45, autoAlpha: 0, stagger: .035, duration: .4 }, .03)
      .to(startup, { yPercent: -105, duration: .8, ease: 'power4.inOut', onComplete: finish }, .15);
  }
  $('#startup-enter')?.addEventListener('click', leaveIntro);
  startup?.addEventListener('cancel', event => { event.preventDefault(); leaveIntro(); });
  $('#replay-intro')?.addEventListener('click', showIntro);

  function openDialog(dialog) {
    if (!dialog || dialog.open) return;
    if (gsap) gsap.set(dialog, { clearProps: 'opacity,visibility,transform' });
    dialog.showModal();
    syncScrolling();
    if (gsap && !reduceMotion()) gsap.fromTo(dialog, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .35, ease: 'power3.out' });
  }
  function closeDialog(dialog) {
    if (dialog?.id === 'void-world' && closeWorld) return closeWorld();
    if (!dialog?.open || dialog.dataset.closing) return;
    dialog.dataset.closing = 'true';
    const finish = () => { dialog.close(); delete dialog.dataset.closing; if (gsap) gsap.set(dialog, { clearProps: 'opacity,visibility,transform' }); };
    if (!gsap || reduceMotion()) return finish();
    gsap.to(dialog, { autoAlpha: 0, duration: .18, overwrite: true, onComplete: finish });
  }
  $$('dialog:not(#startup)').forEach(dialog => {
    dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog(dialog); });
    dialog.addEventListener('click', event => { if (event.target === dialog && !['lightbox', 'reel-dialog', 'void-world'].includes(dialog.id)) closeDialog(dialog); });
  });
  $$('[data-close]').forEach(button => button.addEventListener('click', () => closeDialog(document.getElementById(button.dataset.close))));
  const menu = $('#mobile-menu');
  $('#menu-toggle')?.addEventListener('click', () => {
    openDialog(menu);
    $('#menu-toggle').setAttribute('aria-expanded', 'true');
    if (gsap && !reduceMotion()) gsap.fromTo($$('.nav-link', menu), { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: .035, duration: .45, ease: 'power3.out' });
  });
  menu?.addEventListener('close', () => $('#menu-toggle').setAttribute('aria-expanded', 'false'));
  $('#secret-trigger')?.addEventListener('click', () => openDialog($('#secret-dialog')));

  $$('[data-copy]').forEach(button => {
    const label = $('span', button) || button;
    const original = label.textContent;
    let resetTimer;
    button.addEventListener('click', async () => {
    clearTimeout(resetTimer);
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(button.dataset.copy);
      else {
        const textarea = document.createElement('textarea');
        textarea.value = button.dataset.copy;
        textarea.style.cssText = 'position:fixed;left:-9999px;top:0';
        document.body.append(textarea); textarea.select();
        const copied = document.execCommand('copy'); textarea.remove();
        if (!copied) throw Error('Copy unavailable');
      }
      label.textContent = tr('Email copied', 'ایمیل کپی شد'); announce(tr('Email address copied to clipboard.', 'نشانی ایمیل کپی شد.'));
    } catch {
      label.textContent = tr('Select the email to copy', 'ایمیل را انتخاب و کپی کنید'); announce(tr('Copy is unavailable. You can select the email address above.', 'ایمیل بالا را انتخاب و کپی کنید.'));
    }
    resetTimer = window.setTimeout(() => { label.textContent = original; }, 2400);
    });
  });

  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion()) {
    let glassTarget = null, point = null, frame = 0;
    document.addEventListener('pointermove', event => {
      const target = event.target.closest?.('.glass');
      if (!target) return;
      glassTarget = target; point = [event.clientX, event.clientY];
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0; if (!glassTarget?.isConnected) return;
        const rect = glassTarget.getBoundingClientRect();
        glassTarget.style.setProperty('--shine-x', `${point[0] - rect.left}px`);
        glassTarget.style.setProperty('--shine-y', `${point[1] - rect.top}px`);
      });
    }, { passive: true });
  }

  function setupGallery() {
    const grid = $('#photo-grid'); if (!grid) return;
    const cards = $$('.photo-card', grid);
    let filtered = cards.map((_, i) => i), current = 0;
    const dialog = $('#lightbox'), display = $('#lightbox-image');
    let previousFocus;
    function displayPhoto(index) {
      current = (index + filtered.length) % filtered.length;
      const card = cards[filtered[current]], image = $('img', card);
      display.src = image.src; display.alt = image.alt;
      $('#lightbox-caption').textContent = `${categoryLabel(card.dataset.category)} / ${tr('Parsa Solhjoo', 'پارسا صلح‌جو')}`;
      $('#lightbox-counter').textContent = `${number(current + 1)} / ${number(filtered.length)}`;
      if (gsap && !reduceMotion()) gsap.fromTo(display, { autoAlpha: .35, scale: .985 }, { autoAlpha: 1, scale: 1, duration: .32, overwrite: true, ease: 'power2.out' });
    }
    cards.forEach((card, i) => card.addEventListener('click', () => {
      previousFocus = card; displayPhoto(filtered.indexOf(i)); openDialog(dialog);
    }));
    $('#photo-previous').addEventListener('click', () => displayPhoto(current - 1));
    $('#photo-next').addEventListener('click', () => displayPhoto(current + 1));
    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); displayPhoto(current - 1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); displayPhoto(current + 1); }
    });
    dialog.addEventListener('close', () => previousFocus?.focus({ preventScroll: true }));
    let startX = 0;
    display.addEventListener('touchstart', event => { startX = event.changedTouches[0].clientX; }, { passive: true });
    display.addEventListener('touchend', event => { const difference = event.changedTouches[0].clientX - startX; if (Math.abs(difference) > 55) displayPhoto(current + (difference < 0 ? 1 : -1)); }, { passive: true });
    $$('[data-filter]').forEach(button => button.addEventListener('click', () => {
      $$('[data-filter]').forEach(b => { const active = b === button; b.classList.toggle('is-active', active); b.setAttribute('aria-pressed', String(active)); });
      const filter = button.dataset.filter;
      if (gsap) gsap.killTweensOf(cards);
      filtered = [];
      cards.forEach((card, i) => {
        const visible = filter === 'all' || filter === card.dataset.category;
        card.hidden = !visible;
        if (gsap) gsap.set(card, { clearProps: 'opacity,visibility,transform' });
        if (visible) filtered.push(i);
      });
      $('#gallery-count').textContent = `${number(filtered.length)} ${tr('photographs', 'عکس')}`;
      announce(tr(`${filtered.length} ${filter === 'all' ? '' : filter + ' '}photographs shown.`, `${number(filtered.length)} عکس ${filter === 'all' ? '' : categoryLabel(filter)} نمایش داده شد.`));
      if (gsap && !reduceMotion()) gsap.fromTo(filtered.map(i => cards[i]), { autoAlpha: 0, scale: .985 }, { autoAlpha: 1, scale: 1, duration: .45, stagger: { amount: .22 }, ease: 'power3.out' });
      window.ScrollTrigger?.refresh();
    }));
  }

  function setupProcess() {
    const section = $('.process-section'), viewport = $('#process-viewport'), track = $('#process-track');
    if (!section) return;
    const cards = $$('.process-card', track), count = cards.length, position = $('#process-position');
    viewport.setAttribute('data-lenis-prevent-touch', '');
    let tween = null, currentIndex = 0;
    const update = progress => {
      progress = Math.max(0, Math.min(1, progress));
      const index = Math.round(progress * (count - 1));
      currentIndex = index;
      position.textContent = number(index + 1);
      $('.process-progress > span').style.transform = `scaleX(${.1 + progress * .9})`;
      $('#process-prev').disabled = index === 0;
      $('#process-next').disabled = index === count - 1;
    };
    if (gsap && window.ScrollTrigger) {
      const media = gsap.matchMedia();
      media.add('(max-width: 640px) and (min-height: 640px) and (prefers-reduced-motion: no-preference), (min-width: 641px) and (min-height: 760px) and (prefers-reduced-motion: no-preference)', () => {
        viewport.scrollLeft = 0;
        section.classList.add('is-pinned');
        tween = gsap.to(track, { x: () => (isFa ? 1 : -1) * (track.scrollWidth - viewport.clientWidth), ease: 'none', scrollTrigger: {
          trigger: section,
          start: () => `top ${Math.ceil(parseFloat(getComputedStyle($('.site-header')).top) + $('.site-header').offsetHeight + 14)}px`,
          end: () => `+=${track.scrollWidth - viewport.clientWidth}`,
          pin: true, scrub: .25, invalidateOnRefresh: true,
          onUpdate: self => update(self.progress),
        } });
        return () => { tween = null; section.classList.remove('is-pinned'); track.style.transform = ''; };
      });
    }
    function move(direction) {
      const current = currentIndex;
      const next = Math.max(0, Math.min(count - 1, current + direction));
      if (tween?.scrollTrigger) {
        const trigger = tween.scrollTrigger;
        const target = trigger.start + (trigger.end - trigger.start) * next / (count - 1);
        if (smoothScroll) smoothScroll.scrollTo(target, { duration: .85, lerp: 0 });
        else window.scrollTo({ top: target, behavior: reduceMotion() ? 'instant' : 'smooth' });
      } else {
        const rect = cards[next].getBoundingClientRect();
        const center = viewport.getBoundingClientRect().left + viewport.clientWidth / 2;
        const limit = track.scrollWidth - viewport.clientWidth;
        const target = viewport.scrollLeft + rect.left + rect.width / 2 - center;
        viewport.scrollTo({ left: Math.max(isFa ? -limit : 0, Math.min(isFa ? 0 : limit, target)), behavior: reduceMotion() ? 'instant' : 'smooth' });
      }
    }
    $('#process-prev').addEventListener('click', () => move(-1));
    $('#process-next').addEventListener('click', () => move(1));
    viewport.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); move((event.key === 'ArrowLeft' ? -1 : 1) * (isFa ? -1 : 1)); }
    });
    let scrollFrame = 0;
    viewport.addEventListener('scroll', () => {
      if (tween || scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        const center = viewport.getBoundingClientRect().left + viewport.clientWidth / 2;
        let nearest = 0, distance = Infinity;
        cards.forEach((card, index) => {
          const rect = card.getBoundingClientRect();
          const delta = Math.abs(rect.left + rect.width / 2 - center);
          if (delta < distance) { nearest = index; distance = delta; }
        });
        update(nearest / (count - 1));
      });
    }, { passive: true });
    // Touch uses native momentum and CSS snapping only. This handler is mouse-only.
    let drag = null, blockClickUntil = 0;
    const endDrag = event => {
      if (!drag || drag.id !== event.pointerId) return;
      const wasDragging = drag.active;
      drag = null;
      if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
      if (!wasDragging) { viewport.classList.remove('is-dragging'); return; }
      blockClickUntil = performance.now() + 450;
      const bounds = viewport.getBoundingClientRect();
      const center = bounds.left + viewport.clientWidth / 2;
      const nearest = cards.reduce((best, card) => {
        const rect = card.getBoundingClientRect();
        const delta = rect.left + rect.width / 2 - center;
        return Math.abs(delta) < Math.abs(best.delta) ? { delta } : best;
      }, { delta: Infinity });
      const target = viewport.scrollLeft + nearest.delta;
      viewport.classList.remove('is-dragging');
      viewport.scrollTo({ left: target, behavior: reduceMotion() ? 'instant' : 'smooth' });
    };
    viewport.addEventListener('pointerdown', event => {
      if (tween || event.pointerType !== 'mouse' || !event.isPrimary || event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left: viewport.scrollLeft, active: false };
    });
    viewport.addEventListener('pointermove', event => {
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!drag.active) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
        if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
        drag.active = true;
        viewport.classList.add('is-dragging');
        viewport.setPointerCapture(event.pointerId);
      }
      if (event.cancelable) event.preventDefault();
      viewport.scrollLeft = drag.left - dx;
    });
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('lostpointercapture', endDrag);
    viewport.addEventListener('click', event => {
      if (performance.now() < blockClickUntil) { event.preventDefault(); event.stopPropagation(); }
    }, true);
    track.addEventListener('dragstart', event => event.preventDefault());
    update(0);
  }

  function setupProcessPhotos() {
    const photos = $$('[data-process-photo]');
    if (!photos.length) return;
    const dialog = $('#lightbox'), image = $('#lightbox-image');
    let current = 0, previousFocus, startX = 0;
    const show = index => {
      current = (index + photos.length) % photos.length;
      const photo = photos[current];
      image.src = photo.dataset.fullSrc; image.alt = $('img', photo).alt;
      $('#lightbox-caption').textContent = $('h3', photo.closest('article')).textContent;
      $('#lightbox-counter').textContent = `${number(current + 1)} / ${number(photos.length)}`;
    };
    photos.forEach((photo, i) => photo.addEventListener('click', () => { previousFocus = photo; show(i); openDialog(dialog); }));
    $('#photo-previous').addEventListener('click', () => show(current - 1));
    $('#photo-next').addEventListener('click', () => show(current + 1));
    dialog.addEventListener('keydown', event => {
      if (['ArrowLeft', 'ArrowRight'].includes(event.key)) { event.preventDefault(); show(current + (event.key === 'ArrowRight' ? 1 : -1)); }
    });
    dialog.addEventListener('close', () => previousFocus?.focus({preventScroll:true}));
    image.addEventListener('touchstart', e => { startX=e.changedTouches[0].clientX; }, {passive:true});
    image.addEventListener('touchend', e => { const delta=e.changedTouches[0].clientX-startX; if(Math.abs(delta)>55)show(current+(delta<0?1:-1)); }, {passive:true});
  }

  function setupLanguage() {
    let navigating = false;
    function navigate(button) {
      if (navigating) return;
      navigating = true;
      try {
        localStorage.setItem('void-language', isFa ? 'en' : 'fa');
        if (startup?.open) sessionStorage.setItem('void-intro-reopen', '1');
      } catch {}
      button.style.setProperty('--lang-progress', isFa ? '0' : '1');
      button.setAttribute('aria-checked', String(!isFa));
      setTimeout(() => location.assign(button.dataset.languageTarget + location.search + location.hash), reduceMotion() ? 0 : 220);
    }
    $$('[data-language-switch]').forEach(button => {
      let startX = 0, moved = false, active = false, suppressClick = false;
      button.addEventListener('click', () => { if(suppressClick){suppressClick=false;return;} navigate(button); });
      button.addEventListener('keydown', event => {
        if ((event.key === 'ArrowLeft' && isFa) || (event.key === 'ArrowRight' && !isFa)) { event.preventDefault(); navigate(button); }
      });
      button.addEventListener('pointerdown', event => { startX=event.clientX; moved=false; active=true; button.setPointerCapture(event.pointerId); });
      button.addEventListener('pointermove', event => {
        if(!active)return;
        const delta=event.clientX-startX;
        if(Math.abs(delta)>8)moved=true;
        if(moved)button.style.setProperty('--lang-progress', Math.max(0,Math.min(1,(isFa?1:0)+delta/(button.clientWidth/2))));
      });
      button.addEventListener('pointerup', event => {
        active=false;
        if(!moved)return;
        suppressClick=true;
        if((event.clientX-startX)*(isFa?-1:1)>15)navigate(button);
        else button.style.setProperty('--lang-progress', isFa?'1':'0');
      });
      button.addEventListener('pointercancel', () => {active=false;button.style.setProperty('--lang-progress',isFa?'1':'0');});
    });
  }

  function setupLogoCard() {
    const card = $('#skull-card'), face = $('#skull-face'), scene = $('#hero-emblem');
    if (!card || !face || !scene || !gsap) return;
    const media = gsap.matchMedia();
    media.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const rotateX = gsap.quickTo(face, 'rotationX', {duration:.55,ease:'power3.out'});
      const rotateY = gsap.quickTo(face, 'rotationY', {duration:.55,ease:'power3.out'});
      const shiftX = gsap.quickTo(face, 'x', {duration:.65,ease:'power3.out'});
      const shiftY = gsap.quickTo(face, 'y', {duration:.65,ease:'power3.out'});
      const move = event => {
        if(world.open)return;
        const bounds = scene.getBoundingClientRect();
        const x = Math.max(-1,Math.min(1,(event.clientX-bounds.left)/bounds.width*2-1));
        const y = Math.max(-1,Math.min(1,(event.clientY-bounds.top)/bounds.height*2-1));
        rotateX(-y*12);rotateY(x*17);shiftX(x*10);shiftY(y*8);
      };
      const reset = () => {rotateX(0);rotateY(0);shiftX(0);shiftY(0);};
      scene.addEventListener('pointermove',move);
      scene.addEventListener('pointerleave',reset);
      return () => {scene.removeEventListener('pointermove',move);scene.removeEventListener('pointerleave',reset);gsap.set(face,{clearProps:'transform'});};
    });
    const world = $('#void-world');
    if (!world) return;
    const stage = $('#world-stage'), hero = $('#world-hero'), tilt = $('#world-tilt');
    const canvas = $('#world-space'), context = canvas.getContext('2d');
    const infection=$('#world-infection'), mycelium=$('#world-mycelium');
    const fungus=new window.VoidInfection(infection,mycelium);
    const copy=$('.world-copy',world), worldHeader=$('.world-header',world), blood=$('.world-blood-mark',world);
    let entrance=null, entryCard=null, entryAnchor=null;
    let damage=[];
    const spread={progress:0};
    let frame=0, last=0, elapsed=0, width=0, height=0, stars=[], sparks=[], waves=[], pointer=null, blockPulseUntil=0, energy=0;
    let targetX=0, targetY=0, angleX=0, angleY=0;
    function resize() {
      width=world.clientWidth;height=world.clientHeight;
      const ratio=Math.min(devicePixelRatio||1,1.5);
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
      context.setTransform(ratio,0,0,ratio,0,0);
      fungus.resize(width,height);
      stars=Array.from({length:width<700?70:120},(_,i)=>({x:(Math.random()-.5)*width*2.4,y:(Math.random()-.5)*height*2.4,z:Math.random()*900,red:i%9===0}));
    }
    function draw(time) {
      frame=0;
      if(!world.open||document.hidden)return;
      const dt=last?Math.min((time-last)/1000,.05):0;last=time;elapsed+=dt;
      context.clearRect(0,0,width,height);
      for(const star of world.classList.contains('has-infection')?[]:stars){
        if(!reduceMotion()){star.z-=dt*(48+energy*650);if(star.z<0)star.z+=900;}
        const scale=550/(550+star.z),x=width/2+star.x*scale+angleY*scale*2,y=height*.43+star.y*scale-angleX*scale*2;
        context.globalAlpha=.22+(1-star.z/900)*.55;context.fillStyle=star.red?'#ef5368':'#f5f1ea';
        context.beginPath();context.arc(x,y,.6+scale*.8,0,Math.PI*2);context.fill();
        if(energy>.05){context.strokeStyle=star.red?'#ef5368':'#cbbaff';context.lineWidth=scale;context.beginPath();context.moveTo(x,y);context.lineTo(x+(x-width/2)*energy*.08,y+(y-height*.43)*energy*.08);context.stroke();}
      }
      energy=Math.max(0,energy-dt*.65);
      for(const wave of waves){wave.life-=dt;wave.radius+=dt*240;context.globalAlpha=Math.max(0,wave.life)*.55;context.strokeStyle=wave.red?'#ff657e':'#c6adff';context.lineWidth=1.4;context.beginPath();context.ellipse(wave.x,wave.y,wave.radius,wave.radius*.65,wave.spin,0,Math.PI*2);context.stroke();}
      waves=waves.filter(wave=>wave.life>0);
      for(const spark of sparks){spark.life-=dt;spark.x+=spark.vx*dt;spark.y+=spark.vy*dt;spark.vx*=Math.pow(.35,dt);spark.vy*=Math.pow(.35,dt);context.globalAlpha=Math.max(0,spark.life)*.8;context.fillStyle=spark.red?'#ff657e':'#d6c6ff';context.beginPath();context.arc(spark.x,spark.y,spark.size,0,Math.PI*2);context.fill();}
      sparks=sparks.filter(spark=>spark.life>0);
      if(!reduceMotion()){
        angleX+=(targetX-angleX)*.09;angleY+=(targetY-angleY)*.09;
        tilt.style.transform=`rotateX(${angleX+Math.sin(elapsed*.55)*4}deg) rotateY(${angleY+Math.sin(elapsed*.35)*7}deg)`;
        frame=requestAnimationFrame(draw);
      }else tilt.style.transform='none';
    }
    function startWorld() {if(!frame){last=0;frame=requestAnimationFrame(draw);}}
    function stopWorld() {cancelAnimationFrame(frame);frame=0;last=0;}
    const arcade=new window.VoidShooter(world,{onLaunch:stopWorld,onIdle:startWorld});
    function paintInfection() {fungus.paint(spread.progress);}
    function resetEntrance(keepSurface=false) {
      entrance?.kill();entrance=null;
      document.querySelectorAll('.infection-suffocated').forEach(el=>el.classList.remove('infection-suffocated'));
      for(const item of damage){item.el.style.cssText=item.style;gsap.set(item.el,{clearProps:'opacity,visibility,filter,transform'});item.fragments?.forEach(part=>part.remove());}damage=[];entryCard?.remove();entryCard=null;entryAnchor=null;
      delete world.dataset.entry;world.classList.remove('is-entering');world.removeAttribute('aria-busy');
      stage.inert=copy.inert=worldHeader.inert=false;
      gsap.set(card,{clearProps:'visibility'});
      gsap.set([stage,copy,worldHeader,infection,mycelium,blood,$('.brand',worldHeader)],{clearProps:'opacity,visibility,transform,filter'});
      if(keepSurface){fungus.settle();world.classList.add('has-infection');}
      else{fungus.clear();world.classList.remove('has-infection');}
    }
    function enterWorld() {
      if(world.open)return;
      const origin=card.getBoundingClientRect();
      resetEntrance();
      gsap.set([world,hero],{clearProps:'opacity,visibility,transform'});
      const animated=!reduceMotion();
      if(animated){world.classList.add('is-entering');world.dataset.entry='spreading';world.setAttribute('aria-busy','true');}
      world.showModal();syncScrolling();resize();
      targetX=targetY=angleX=angleY=elapsed=energy=0;sparks=[];waves=[];
      tilt.style.transform='none';
      if(!animated){fungus.prepare(width,height,{x:.5,y:.5},[],null);fungus.settle();world.classList.add('has-infection');startWorld();$('#world-close').focus({preventScroll:true});return;}
      stopWorld();stage.inert=copy.inert=true;worldHeader.inert=false;
      gsap.set([stage,copy,canvas,$('.brand',worldHeader)],{autoAlpha:0});gsap.set(worldHeader,{autoAlpha:1});
      world.tabIndex=-1;world.focus({preventScroll:true});
      entryAnchor={x:(origin.left+origin.width*.5)/width,y:(origin.top+origin.height*.68)/height};
      spread.progress=0;paintInfection();
      entryCard=document.createElement('div');entryCard.className='world-entry-card';entryCard.setAttribute('aria-hidden','true');entryCard.inert=true;
      const replica=face.cloneNode(true);replica.removeAttribute('id');replica.removeAttribute('aria-label');replica.removeAttribute('data-liquid-glass');replica.tabIndex=-1;
      replica.style.cssText='width:100%;height:100%;aspect-ratio:auto;transform:none;--liquid-filter:none';
      entryCard.appendChild(replica);world.appendChild(entryCard);
      const sourceWidth=card.offsetWidth,sourceHeight=card.offsetHeight;
      let sourceAngle=-6;
      try{const orbitMatrix=new DOMMatrix(getComputedStyle(card.parentElement).transform);sourceAngle=Math.atan2(orbitMatrix.b,orbitMatrix.a)*180/Math.PI;}catch{}
      gsap.set(entryCard,{left:origin.left+(origin.width-sourceWidth)/2,top:origin.top+(origin.height-sourceHeight)/2,width:sourceWidth,height:sourceHeight,rotationZ:sourceAngle});
      const cardCoating=document.createElement('canvas');cardCoating.className='world-entry-fungus';cardCoating.width=Math.ceil(sourceWidth*1.16);cardCoating.height=Math.ceil(sourceHeight*1.16);entryCard.appendChild(cardCoating);
      const records=$$('.site-header,.hero-kicker,.home-name .line-inner,.hero-description,.hero-actions .button,.hero-details').map(el=>{
        const style=getComputedStyle(el),isText=el.matches('.hero-kicker,.home-name .line-inner,.hero-description,.hero-details');
        let r=el.getBoundingClientRect();
        return {el,style:el.style.cssText,computed:style,text:isText?el.textContent.trim():null,font:style.fontWeight+' '+style.fontSize+' '+style.fontFamily,direction:style.direction,glyphs:el.matches('.home-name .line-inner'),x:r.left,y:r.top,w:r.width,h:r.height};
      }).filter(r=>r.w>4&&r.h>4&&r.y+r.h>0&&r.y<height);
      damage=records;
      const components=records.map(({x,y,w,h,text,font,direction,glyphs})=>({x,y,w,h,text,font,direction,glyphs}));
      fungus.prepare(width,height,entryAnchor,components,cardCoating);
      world.classList.add('has-infection');
      gsap.set(card,{visibility:'hidden'});
      entrance=gsap.timeline({onComplete:()=>{
        resetEntrance(true);gsap.set(canvas,{clearProps:'opacity,visibility'});startWorld();$('#world-close').focus({preventScroll:true});
      }});
      entrance.to(spread,{progress:1,duration:14,ease:'none',onUpdate:paintInfection},0)
        .to(replica,{backgroundColor:'#100914',color:'#a894ad',duration:2.4},1.6)
        .to($('img',replica),{filter:'grayscale(1) brightness(.45)',duration:2.4},1.6)
        .to(replica,{autoAlpha:0,duration:.8},7.7)
        .to(entryCard,{autoAlpha:0,duration:.8},9.5)
        .call(()=>{world.dataset.entry='revealing';world.classList.remove('is-entering');startWorld();},[],14.05)
        .to(stage,{autoAlpha:1,duration:.15},14.1)
        .fromTo(blood,{autoAlpha:0,scale:.86,filter:'blur(9px) brightness(.12)'},{autoAlpha:1,scale:1,filter:'blur(0px) brightness(1)',duration:2.2,ease:'power2.inOut',clearProps:'filter,transform'},14.2)
        .to(mycelium,{autoAlpha:0,duration:.5},13.8)
        .to(canvas,{autoAlpha:1,duration:.8},15.5)
        .fromTo(copy,{y:14,autoAlpha:0},{y:0,autoAlpha:1,duration:.8,ease:'power3.out'},16.2)
        .to($('.brand',worldHeader),{autoAlpha:1,duration:.6},16.2);
      // Each attack starts only after its connected roots have wrapped that element.
      records.forEach((item,index)=>{
        const at=(fungus.components[index].arrival+.3)*7.84;
        if(!item.text){
          entrance.call(()=>{item.el.classList.add('infection-suffocated');item.el.querySelectorAll('button,a,.glass').forEach(el=>el.classList.add('infection-suffocated'));},[],at)
            .to(item.el,{backgroundColor:'#050407',color:'#35101a',scaleX:.94,scaleY:.85,rotation:-1.5,duration:.5,ease:'power2.inOut'},at)
            .to(item.el,{scaleX:.88,scaleY:.7,autoAlpha:0,filter:'blur(2px)',duration:.7},at+.55);
          return;
        }
        const parts=[];
        for(let half=0;half<2;half++){
          const part=document.createElement('div');part.className='infection-letter-fragment';part.setAttribute('aria-hidden','true');
          const replica=item.el.cloneNode(true);replica.removeAttribute('id');
          replica.style.cssText='position:absolute;inset:0;display:block;margin:0;padding:0;width:100%;height:100%;font:'+item.computed.font+';font-size:'+item.computed.fontSize+';line-height:'+item.computed.lineHeight+';color:'+item.computed.color+';direction:'+item.direction+';text-align:'+item.computed.textAlign+';letter-spacing:'+item.computed.letterSpacing;
          part.appendChild(replica);world.appendChild(part);gsap.set(part,{left:item.x,top:item.y,width:item.w,height:item.h,autoAlpha:0,clipPath:half?'polygon(0 51%,20% 47%,43% 54%,68% 48%,100% 52%,100% 100%,0 100%)':'polygon(0 0,100% 0,100% 52%,68% 48%,43% 54%,20% 47%,0 51%)'});parts.push(part);
          entrance.set(part,{autoAlpha:1},at).to(part,{x:half?6:-5,y:half?9:-7,rotation:half?1.4:-1.4,duration:.5,ease:'power2.inOut'},at).to(part,{autoAlpha:0,filter:'blur(2px)',duration:.65},at+.65);
        }
        item.fragments=parts;entrance.set(item.el,{visibility:'hidden'},at);
      });

    }
    let cardPress=null;
    card.addEventListener('pointerdown',event=>{if(event.isPrimary&&event.button===0)cardPress={id:event.pointerId,x:event.clientX,y:event.clientY};});
    card.addEventListener('pointercancel',()=>{cardPress=null;});
    card.addEventListener('pointerup',event=>{const press=cardPress;cardPress=null;if(press?.id===event.pointerId&&Math.hypot(event.clientX-press.x,event.clientY-press.y)<12)enterWorld();});
    card.addEventListener('click',enterWorld);
    closeWorld=()=>{
      if(!world.open||world.dataset.closing)return;
      world.dataset.closing='true';
      resetEntrance();gsap.set(canvas,{clearProps:'opacity,visibility'});
      arcade.stop();
      const finish=()=>{stopWorld();world.close();delete world.dataset.closing;gsap.set([world,hero],{clearProps:'opacity,visibility,transform'});card.focus({preventScroll:true});};
      if(reduceMotion())return finish();
      gsap.killTweensOf([world,hero]);
      gsap.to(hero,{scale:.65,rotationY:65,opacity:0,duration:.5,ease:'power3.in'});
      gsap.to(world,{opacity:0,duration:.45,delay:.15,onComplete:finish});
    };
    stage.addEventListener('pointerdown',event=>{
      if(world.dataset.arcade||world.dataset.entry)return;
      if(!event.isPrimary)return;
      pointer={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
    });
    stage.addEventListener('pointermove',event=>{
      if(world.dataset.arcade||world.dataset.entry)return;
      if(reduceMotion())return;
      if(event.pointerType!=='mouse'&&pointer?.id!==event.pointerId)return;
      const bounds=stage.getBoundingClientRect();
      targetY=Math.max(-28,Math.min(28,((event.clientX-bounds.left)/bounds.width-.5)*56));
      targetX=Math.max(-20,Math.min(20,-((event.clientY-bounds.top)/bounds.height-.5)*40));
      if(pointer&&sparks.length<100){const box=world.getBoundingClientRect();sparks.push({x:event.clientX-box.left,y:event.clientY-box.top,vx:(Math.random()-.5)*35,vy:(Math.random()-.5)*35,life:.65,size:1.4,red:Math.random()>.5});}
      if(pointer&&Math.hypot(event.clientX-pointer.x,event.clientY-pointer.y)>8){pointer.moved=true;stage.setPointerCapture(event.pointerId);}
    });
    const release=event=>{if(pointer?.id!==event.pointerId)return;if(pointer.moved)blockPulseUntil=performance.now()+350;pointer=null;targetX=targetY=0;};
    stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release);
    stage.addEventListener('pointerleave',()=>{if(!pointer)targetX=targetY=0;});
    $('#world-pulse').addEventListener('click',()=>{
      if(performance.now()<blockPulseUntil)return;
      if(world.dataset.entry)return;
      arcade.start();
    });
    new ResizeObserver(()=>{if(world.open){resize();if(reduceMotion())startWorld();}}).observe(world);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stopWorld();else if(world.open&&!world.dataset.arcade&&!world.dataset.entry)startWorld();});
    world.addEventListener('close',stopWorld);
    motionPreference.addEventListener('change',()=>{
      if(!world.open||world.dataset.arcade)return;
      if(world.dataset.entry&&reduceMotion()){resetEntrance(true);gsap.set(canvas,{clearProps:'opacity,visibility'});$('#world-close').focus({preventScroll:true});}
      if(!world.dataset.entry)startWorld();
    });
  }

  function setupGame() {
    const canvas = $('#snake'); if (!canvas) return;
    const ctx = canvas.getContext('2d'), cells = 13, unit = 20;
    let snake, food, direction, requested, running = false, started = false, timer = 0, score = 0;
    function placeFood() { do { food = { x: Math.floor(Math.random()*cells), y: Math.floor(Math.random()*cells) }; } while (snake.some(p=>p.x===food.x&&p.y===food.y)); }
    function draw() {
      ctx.clearRect(0, 0, 260, 260); ctx.fillStyle = '#d8dad1'; ctx.fillRect(0,0,260,260);
      ctx.strokeStyle = '#191b1e09'; ctx.lineWidth = 1;
      for (let i=0;i<=cells;i++) { ctx.beginPath(); ctx.moveTo(i*unit,0);ctx.lineTo(i*unit,260);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i*unit);ctx.lineTo(260,i*unit);ctx.stroke(); }
      snake.forEach((p,i)=>{ctx.fillStyle=i?'#41463e':'#191b1e';ctx.beginPath();ctx.roundRect(p.x*unit+2,p.y*unit+2,unit-4,unit-4,4);ctx.fill();});
      ctx.fillStyle='#bc343a';ctx.beginPath();ctx.arc(food.x*unit+10,food.y*unit+10,5,0,Math.PI*2);ctx.fill();
    }
    function reset() { snake=[{x:6,y:6},{x:5,y:6},{x:4,y:6}];direction={x:1,y:0};requested=direction;score=0;placeFood();draw();$('#game-score').textContent=tr('Score: 0','امتیاز: ۰'); }
    function stop() { running=false;clearTimeout(timer);$('#game-pause').textContent=tr('Resume','ادامه'); }
    function tick() {
      if(!running)return;direction=requested;
      const head={x:(snake[0].x+direction.x+cells)%cells,y:(snake[0].y+direction.y+cells)%cells};
      const eating=head.x===food.x&&head.y===food.y;
      if(snake.slice(0,eating?snake.length:-1).some(p=>p.x===head.x&&p.y===head.y)){stop();started=false;$('#game-cover').hidden=false;$('#game-cover>span').textContent=tr('One more go?','یک بار دیگه؟');$('#game-start').textContent=tr('Play again','دوباره بازی کن');$('#game-pause').hidden=true;announce(tr(`Game over. Score ${score}.`, `بازی تمام شد. امتیاز ${number(score)}.`));return;}
      snake.unshift(head);
      if(eating){score++;$('#game-score').textContent=tr(`Score: ${score}`, `امتیاز: ${number(score)}`);if(snake.length===cells*cells){stop();announce(tr('You filled the board!','تمام صفحه را پر کردی!'));return;}placeFood();}else snake.pop();draw();timer=setTimeout(tick,145);
    }
    function change(name) { const values={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};const next=values[name];if(next&&(next.x!==-direction.x||next.y!==-direction.y))requested=next; }
    $('#game-start').addEventListener('click',()=>{clearTimeout(timer);reset();started=true;running=true;$('#game-cover').hidden=true;$('#game-pause').hidden=false;$('#game-pause').textContent=tr('Pause','توقف');$('#game-instructions').textContent=tr('Swipe the board, or use WASD, arrow keys, or direction buttons.','روی صفحهٔ بازی بکشید، یا با کلیدهای WASD، جهت‌نما و دکمه‌های جهت حرکت کنید.');canvas.focus({preventScroll:true});timer=setTimeout(tick,145);});
    $('#game-pause').addEventListener('click',()=>{if(running)stop();else{running=true;$('#game-pause').textContent=tr('Pause','توقف');canvas.focus({preventScroll:true});tick();}});
    canvas.addEventListener('keydown',event=>{
      if(event.altKey||event.ctrlKey||event.metaKey||event.isComposing)return;
      const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right'};
      const next=keys[event.code]||keys[event.key];
      if(next&&started){event.preventDefault();change(next);}
      if(event.code==='Space'&&started){event.preventDefault();$('#game-pause').click();}
    });
    let swipe = null;
    canvas.addEventListener('pointerdown', event => {
      if(!running || !event.isPrimary || event.pointerType === 'mouse')return;
      swipe = { id:event.pointerId, x:event.clientX, y:event.clientY };
      canvas.setPointerCapture(event.pointerId);
    });
    function steerSwipe(event) {
      if(!running || !swipe || event.pointerId !== swipe.id)return;
      const dx=event.clientX-swipe.x, dy=event.clientY-swipe.y;
      if(Math.max(Math.abs(dx),Math.abs(dy))<16)return;
      change(Math.abs(dx)>Math.abs(dy) ? (dx>0?'right':'left') : (dy>0?'down':'up'));
      swipe.x=event.clientX;swipe.y=event.clientY;
    }
    canvas.addEventListener('pointermove', steerSwipe);
    canvas.addEventListener('pointerup', event => { if(event.pointerId===swipe?.id){steerSwipe(event);swipe=null;} });
    canvas.addEventListener('pointercancel', event => { if(event.pointerId===swipe?.id)swipe=null; });
    canvas.addEventListener('lostpointercapture', event => { if(event.pointerId===swipe?.id)swipe=null; });
    $$('[data-direction]').forEach(button=>button.addEventListener('click',()=>change(button.dataset.direction)));
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)stop();});
    reset();
  }

  setupGallery(); setupProcess(); setupProcessPhotos(); setupGame(); setupLanguage(); setupSmoothScrolling(); setupLogoCard();
  let seen = false;
  try { seen = sessionStorage.getItem('void-intro-seen-v2') === '1' && sessionStorage.getItem('void-intro-reopen') !== '1'; sessionStorage.removeItem('void-intro-reopen'); } catch {}
  if (seen) beginPage(); else showIntro();
  window.addEventListener('load', () => window.ScrollTrigger?.refresh(), { once: true });
})();
