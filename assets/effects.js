(() => {
  const canvas=document.getElementById('snow'),context=canvas.getContext('2d');
  const room=document.getElementById('room');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const random=(a,b)=>a+Math.random()*(b-a),tau=Math.PI*2;
  let width=innerWidth,height=innerHeight,lastTime=0,elapsed=0,mouseX=.5,mouseY=.5,lastTrail=0;
  const bursts=[],stats={frames:0,totalMs:0};
  const aurora=document.createElement('canvas');aurora.width=720;aurora.height=270;
  const auroraContext=aurora.getContext('2d');let auroraTime=-Infinity;
  function sprite(color){
    const tile=document.createElement('canvas');tile.width=tile.height=48;
    const g=tile.getContext('2d'),gradient=g.createRadialGradient(24,24,0,24,24,24);
    gradient.addColorStop(0,'rgba('+color+',1)');gradient.addColorStop(.15,'rgba('+color+',.85)');gradient.addColorStop(.48,'rgba('+color+',.18)');gradient.addColorStop(1,'rgba('+color+',0)');
    g.fillStyle=gradient;g.fillRect(0,0,48,48);return tile;
  }
  const white=sprite('235,245,255'),gold=sprite('255,206,105');
  const snowflakes=Array.from({length:innerWidth<700?92:154},()=>({x:random(.22,.94),y:random(-.02,.49),depth:Math.random(),phase:random(0,tau)}));
  const dust=Array.from({length:innerWidth<700?30:58},()=>({x:random(.16,.91),y:random(.5,.96),depth:Math.random(),phase:random(0,tau)}));
  const stars=[[.316,.116],[.416,.131],[.487,.068],[.674,.045],[.772,.062],[.883,.172],[.854,.355],[.119,.298],[.501,.513]];
  function resize(){
    width=innerWidth;height=innerHeight;
    const ratio=Math.min(devicePixelRatio||1,1.5);
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    canvas.style.width=width+'px';canvas.style.height=height+'px';context.setTransform(ratio,0,0,ratio,0,0);
  }
  function mapping(){
    const r=room.getBoundingClientRect();
    const scale=Math.max(r.width/1672,r.height/941),w=1672*scale,h=941*scale;
    return{x:r.left+(r.width-w)*(width/height<1?.59:.5),y:r.top+(r.height-h)*.5,w,h};
  }
  function windowPath(g){
    g.beginPath();g.moveTo(.267,-.02);g.lineTo(.895,-.02);g.bezierCurveTo(.945,.06,.919,.32,.932,.414);
    g.lineTo(.852,.469);g.lineTo(.233,.469);g.bezierCurveTo(.227,.3,.225,.15,.267,-.02);g.closePath();
  }
  function glow(x,y,r,alpha,color){
    const gradient=context.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,'rgba('+color+','+alpha+')');gradient.addColorStop(.28,'rgba('+color+','+alpha*.4+')');gradient.addColorStop(1,'rgba('+color+',0)');
    context.fillStyle=gradient;context.fillRect(x-r,y-r,r*2,r*2);
  }
  function sparkle(x,y,size,alpha){
    context.globalAlpha=alpha;context.drawImage(gold,x-size*3,y-size*3,size*6,size*6);
    context.strokeStyle='#fff1c7';context.lineWidth=.65;context.beginPath();
    context.moveTo(x-size,y);context.lineTo(x+size,y);context.moveTo(x,y-size);context.lineTo(x,y+size);context.stroke();
  }
  function sky(map,time,dt,strength){
    context.save();context.translate(map.x,map.y);context.scale(map.w,map.h);
    windowPath(context);context.clip();
    // Soft light is rendered on a small surface, then composited behind the snow.
    if(!motion.matches){
      if(time-auroraTime>=.1){
        auroraTime=time;
        const light=auroraContext;
        light.clearRect(0,0,720,270);light.save();light.scale(720,270/.34);light.filter='blur(12px)';
        for(let layer=0;layer<3;layer++){
          const gradient=light.createLinearGradient(0,.045,0,.32);
          const colors=['70,245,209','145,131,255','91,190,255'],color=colors[layer];
          gradient.addColorStop(0,'rgba('+color+',0)');gradient.addColorStop(.35,'rgba('+color+',.16)');gradient.addColorStop(.7,'rgba('+color+',.08)');gradient.addColorStop(1,'rgba('+color+',0)');
          light.fillStyle=gradient;light.beginPath();
          const center=u=>.145+layer*.025+Math.sin(u*6.5+time*.13+layer*1.4)*.045+Math.sin(u*15-time*.19)*.012;
          for(let i=0;i<=60;i++){const u=i/60,x=.29+u*.59,y=center(u);i?light.lineTo(x,y):light.moveTo(x,y)}
          for(let i=60;i>=0;i--){const u=i/60;light.lineTo(.29+u*.59,center(u)+.052+Math.sin(u*Math.PI)*.025)}
          light.closePath();light.fill();
        }
        light.restore();light.save();light.globalCompositeOperation='destination-in';
        const fade=light.createLinearGradient(0,0,720,0);
        fade.addColorStop(0,'transparent');fade.addColorStop(.29,'transparent');fade.addColorStop(.4,'white');fade.addColorStop(.77,'white');fade.addColorStop(.9,'transparent');fade.addColorStop(1,'transparent');
        light.fillStyle=fade;light.fillRect(0,0,720,270);light.restore();
      }
      context.globalCompositeOperation='screen';context.globalAlpha=strength;
      context.drawImage(aurora,0,0,1,.34);context.globalAlpha=1;
    }
    context.globalCompositeOperation='source-over';
    for(const flake of snowflakes){
      flake.y+=dt*(.018+flake.depth*.025)*(motion.matches?.25:1);
      flake.x+=Math.sin(time*.25+flake.phase)*dt*.003;
      if(flake.y>.49){flake.y=-.015;flake.x=random(.23,.94)}
      const x=flake.x+Math.sin(time*.65+flake.phase)*(.002+flake.depth*.005)+(mouseX-.5)*flake.depth*.006;
      const size=(1.1+flake.depth*3.7)/Math.max(map.w,900);
      context.globalAlpha=(.2+flake.depth*.57)*strength;
      context.drawImage(white,x-size,flake.y-size*map.w/map.h,size*2,size*2*map.w/map.h);
    }
    context.globalAlpha=1;context.restore();
    if(!motion.matches){
      const phase=(time+8)%19;
      if(phase<.95){
        const u=phase/.95,x=(.46+u*.24)*map.w+map.x,y=(.045+u*.115)*map.h+map.y;
        const tailX=x-map.w*.052,tailY=y-map.h*.025;
        const trail=context.createLinearGradient(tailX,tailY,x,y);trail.addColorStop(0,'#ffffff00');trail.addColorStop(1,'#fff2cbbb');
        context.globalAlpha=Math.sin(u*Math.PI)*strength;context.strokeStyle=trail;context.lineWidth=1.2;context.beginPath();context.moveTo(tailX,tailY);context.lineTo(x,y);context.stroke();context.drawImage(white,x-4,y-4,8,8);context.globalAlpha=1;
      }
    }
  }
  function warmLights(map,time,strength){
    context.globalCompositeOperation='screen';
    glow(map.x+map.w*.655,map.y+map.h*.112,map.w*.112,(.05+Math.sin(time*.3)*.012)*strength,'213,207,255');
    for(const [i,[x,y]] of [[.036,.069],[.118,.221],[.093,.417]].entries()){
      const pulse=.8+.13*Math.sin(time*7.1+i*2)+.07*Math.sin(time*11.8+i*5);
      const px=map.x+map.w*x,py=map.y+map.h*y;
      glow(px,py,map.w*.043,(.10+pulse*.10)*strength,'255,164,63');
      context.globalAlpha=.33*strength;
      context.fillStyle='#ffeac0';context.beginPath();context.ellipse(px+Math.sin(time*5+i)*1.4,py,map.w*.0018,map.h*.011*pulse,Math.sin(time*3)*.08,0,tau);context.fill();
    }
    stars.forEach(([x,y],i)=>{const a=Math.pow(.5+.5*Math.sin(time*(.65+i*.04)+i*2.7),3)*.64*strength;sparkle(map.x+map.w*x,map.y+map.h*y,2.2+a*4,a)});
    context.globalAlpha=1;context.globalCompositeOperation='source-over';
  }
  function table(map,time,dt,strength){
    context.globalCompositeOperation='screen';
    for(const mote of dust){
      mote.y-=dt*(.003+mote.depth*.006)*(motion.matches?.2:1);
      if(mote.y<.48){mote.y=.96;mote.x=random(.16,.91)}
      const x=map.x+map.w*(mote.x+Math.sin(time*.31+mote.phase)*.008);
      const y=map.y+map.h*mote.y,size=2+mote.depth*5;
      const alpha=(.12+Math.pow(.5+.5*Math.sin(time*.9+mote.phase),3)*.6)*strength;
      context.globalAlpha=alpha;context.drawImage(gold,x-size,y-size,size*2,size*2);
      if(mote.depth>.85)sparkle(x,y,size*.6,alpha*.6);
    }
    if(!motion.matches)for(let i=0;i<4;i++){
      const angle=time*.07+i*tau/4;
      for(let j=5;j>=0;j--){
        const a=angle-j*.018,x=map.x+map.w*(.5+.229*Math.cos(a)),y=map.y+map.h*(.682+.147*Math.sin(a));
        context.globalAlpha=(1-j/6)*.58*strength;context.drawImage(gold,x-5,y-5,10,10);
      }
    }
    context.globalAlpha=1;context.globalCompositeOperation='source-over';
  }
  function addBurst(x,y,count=34){
    if(!Number.isFinite(x)||!Number.isFinite(y))return;
    count=motion.matches?Math.min(8,count):count;
    for(let i=0;i<count;i++){
      const a=random(0,tau),speed=random(32,145);
      bursts.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-22,age:0,life:random(.5,1.1),size:random(1,3.5)});
    }
    if(bursts.length>160)bursts.splice(0,bursts.length-160);
  }
  function animate(time){
    requestAnimationFrame(animate);
    if(document.hidden||time-lastTime<32)return;
    const started=performance.now();
    const dt=Math.min(.05,(time-lastTime)/1000);lastTime=time;elapsed+=dt;
    context.clearRect(0,0,width,height);
    const map=mapping(),strength=document.body.classList.contains('stargazing')||document.getElementById('m').classList.contains('home')?1:.35;
    sky(map,elapsed,dt,strength);warmLights(map,elapsed,strength);table(map,elapsed,dt,strength);
    context.globalCompositeOperation='screen';
    for(let i=bursts.length-1;i>=0;i--){
      const p=bursts[i];p.age+=dt;if(p.age>=p.life){bursts.splice(i,1);continue}
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=20*dt;p.vx*=Math.exp(-dt*.9);
      sparkle(p.x,p.y,p.size*(1-p.age/p.life*.5),1-p.age/p.life);
    }
    context.globalAlpha=1;context.globalCompositeOperation='source-over';
    stats.frames++;stats.totalMs+=performance.now()-started;
  }
  addEventListener('resize',resize);
  addEventListener('pointermove',event=>{
    mouseX=event.clientX/width;mouseY=event.clientY/height;
    room.style.transform='translate('+((.5-mouseX)*(motion.matches?0:1.1))+'%,'+((.5-mouseY)*(motion.matches?0:.8))+'%)';
    const card=event.target.closest?.('.card');
    if(card){const r=card.getBoundingClientRect();card.style.setProperty('--light',(event.clientX-r.left)/r.width*100+'% '+(event.clientY-r.top)/r.height*100+'%')}
  },{passive:true});
  document.addEventListener('click',event=>{
    const card=event.target.closest?.('.slot button,#spread button,#start button,#deck');
    if(card){const r=card.getBoundingClientRect();addBurst(r.left+r.width/2,r.top+r.height*.4)}
  },true);
  window.sceneFX={
    burst:addBurst,stats,
    hand(x,y,progress){
      const time=performance.now();
      if(time-lastTrail>55){addBurst(x,y,progress>.7?3:1);lastTrail=time}
    }
  };
  resize();requestAnimationFrame(animate);
})();
