// Original VOID arcade simulation: queued assaults, four-stage cycles and scored upgrades.
export class VoidRun {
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
