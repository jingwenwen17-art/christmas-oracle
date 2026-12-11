
const data=`愚者 试着踏出计划之外的一步 先看看脚下，再决定去哪
魔术师 用手边的工具做个小样 别急着答应所有请求
女祭司 给直觉留一晚安静的时间 把猜测和事实分开写下
皇后 照顾一件你希望慢慢长大的事 把一点关心留给自己
皇帝 为重要的事定下清楚的边界 给计划留一处可以改变的空白
教皇 请一位信任的前辈讲讲经验 问问自己还认同哪些旧规矩
恋人 坦白说出真正珍视的东西 别用迎合换取片刻和谐
战车 选定一个方向，集中力量前行 停下来确认方向再加速
力量 温柔而坚定地说出你的需要 疲惫时允许自己求助
隐士 独处片刻，听听心底的回答 试着向一个老朋友打开话匣子
命运之轮 给意外的邀请留个位置 找出反复出现的旧习惯
正义 让事实和承诺一起参与决定 用同一把尺子衡量自己与他人
倒吊人 换到对方的位置看看 为无止境的等待设个期限
死神 谢谢过去，给新生活腾出空间 承认舍不得也是告别的一部分
节制 把两种不同的节奏调到舒服的位置 从恢复一顿从容的晚餐开始
恶魔 看清短暂快乐背后的代价 试着松开一个消耗你的习惯
高塔 重新检查那个看似牢固的前提 从一个小修补开始面对变化
星星 为仍然相信的愿望点一盏灯 回想最近一次微小的进步
月亮 看不清时先记下感受 向当事人核实那个困扰你的细节
太阳 大方分享今天的好消息 不必勉强自己一直开心
审判 用今天的眼光重新看待旧决定 给内心的批评声放一天假
世界 认真庆祝一次完整的尝试 收好最后一个未完成的小尾巴`.split('\n').map(x=>x.split(' '))
let log=[],sound=true,ac,topic,n,q,deck,picks,shown
try{log=JSON.parse(localStorage.oracle||'[]')}catch{}
function bell(){if(!sound||!window.AudioContext)return;ac??=new AudioContext;ac.resume();for(let f of [1740,2831,4359]){let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.connect(g).connect(ac.destination);g.gain.value=.035;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.8);o.start();o.stop(ac.currentTime+.81)}}
const art=(i=22,r=false)=>'<i class="card" style="--x:'+i%4*33.33+'%;--y:'+Math.floor(i/4)*20+'%;rotate:'+(r?180:0)+'deg"></i>'
function toggleAtmosphere(){const enabled=document.body.classList.toggle('stargazing');viewMode.textContent=enabled?'返回占卜':'赏雪';if(enabled&&typeof stopCam==='function')stopCam()}
function home(){m.className='home';m.innerHTML='<div id=hero><small>✦　CHRISTMAS ORACLE　✦</small><h1>圣诞夜的神谕</h1>在雪落之前，许下一个心愿</div><button id=gift aria-label="礼物" onclick="modal(\'愿你在最冷的日子，也有人为你留一盏灯。\');bell()"></button><div id=deck onclick="setup()">'+[-2,-1,2,1,0].map(i=>art().replace('--x','--i:'+i+';--x')).join('')+'</div><div id=start><button class=gold onclick="setup()">✧　开启占卜　✧</button></div>'}
let topics=['爱情','事业与财富','自我成长','新年指引']
function setup(){bell();m.className='';topic=0;n=1;m.innerHTML='<section><small>✦ MAKE A WISH ✦</small><h2>今夜，你想问什么？</h2><div>'+topics.map((t,i)=>'<button class="'+(i?'':'on')+'" onclick="choose(this);topic='+i+'">'+t+'</button>').join('')+'</div><input id=wish maxlength=80 placeholder="写下心里的问题（选填）"><div><button class=on onclick="choose(this);n=1">单牌 · 今日寄语</button><button onclick="choose(this);n=3">三牌 · 时间之旅</button></div><p><button class=gold onclick="draw()">洗牌　✦</button></p></section>'}
function choose(b){b.parentNode.querySelector('.on').className='';b.className='on'}
function draw(){q=wish.value;deck=data.map((_,i)=>[i,Math.random()<.5]);for(let i=21;i;i--){let j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}picks=[];shown=0;bell();m.innerHTML='<small>✦ '+topics[topic]+' ✦</small><h2 id=count>凭直觉选取 '+n+' 张牌</h2><div id=fan><div id=spread>'+deck.map((_,i)=>{let a=i-10.5;return art().replace('<i ','<button aria-label="抽取第'+(i+1)+'张" onclick="pick(this,'+i+')" ').replace('</i>','</button>').replace('--x','--a:'+a*1.7+'deg;--d:'+a*a*.42+'px;--dx:'+(-a*3.7)+'vw;--x')}).join('')+'</div></div><button onclick="setup()">重新许愿</button>';fan.scrollLeft=(fan.scrollWidth-innerWidth)/2}
function pick(b,i){b.disabled=true;b.style.visibility='hidden';picks.push(deck[i]);bell();count.textContent='还需选择 '+(n-picks.length)+' 张牌';if(picks.length===n){m.innerHTML='<h2>轻触卡牌，揭晓寄语</h2><div>'+picks.map((_,i)=>'<div class=slot>'+pos(i,n)+'<button onclick="reveal(this,'+i+')" aria-label="翻牌">'+art()+'</button></div>').join('')+'</div><p id=nextStep></p>'}}
const pos=(i,l)=>l===1?'今日':['过去','现在','未来'][i],label=([i,r])=>data[i][0]+' · '+(r?'逆位':'正位')
function reveal(b,i){bell();b.outerHTML='<div class=flip>'+art(...picks[i])+'</div><span>'+label(picks[i])+'</span>';if(++shown===n){log.unshift({topic,q,picks,date:new Date().toLocaleDateString()});try{localStorage.oracle=JSON.stringify(log)}catch{}nextStep.innerHTML='<button class=gold onclick="letter(0)">拆开圣诞来信</button>'}}
function modal(s){pop.innerHTML=s+'<p><button onclick="pop.close()">关闭</button></p>';pop.showModal();pop.scrollTop=0}
function book(){let set=new Set(log.flatMap(x=>x.picks.map(p=>p[0])));modal('<h2>星夜图鉴 · '+set.size+' / 22</h2>'+data.map(([t],i)=>'<div class=mini>'+art(set.has(i)?i:22)+(set.has(i)?t:'未点亮')+'</div>').join(''))}
function historyList(){modal('<h2>我的来信</h2>'+(log.map((x,i)=>'<button onclick="pop.close();letter('+i+')">'+x.date+' · '+topics[x.topic]+' · '+label(x.picks[0])+'</button>').join('')||'抽完牌后，来信会保存在此浏览器中。'))}
const note=([i,r])=>data[i][r?2:1]+'。',luck=x=>['松绿 · 松果','酒红 · 丝带','冰蓝 · 雪花','暖金 · 星灯'][x.picks[0][0]%4],intro=['想起那个人时，你最想让对方听见哪句话？','如果只完成一件事，哪件事最值得你投入时间？','这一年，你悄悄学会了什么？','明年的第一个清晨，你想在哪里醒来？']
function letter(k){let x=log[k];m.className='';m.innerHTML='<section><small>CHRISTMAS ORACLE</small><h2>致冬夜里的你</h2><p id=question style="overflow-wrap:anywhere"></p>'+x.picks.map((p,i)=>'<article>'+art(...p)+'<p>'+pos(i,x.picks.length)+'　✦　'+label(p)+'</p>'+note(p)+'</article>').join('')+'<p>幸运色与信物　'+luck(x)+'</p><button class=gold onclick="save('+k+')">保存明信片</button><button onclick="home()">回到小屋</button><p>仅供娱乐与自我探索</p></section>';question.textContent=x.q||intro[x.topic];scrollTo(0,0)}
async function save(k){let x=log[k],c=document.createElement('canvas'),g=c.getContext('2d'),im=new Image;im.src='assets/cards.jpg';await im.decode();c.width=1200;c.height=960;g.fillStyle='#310d1b';g.fillRect(0,0,1200,960);g.strokeStyle=g.fillStyle='#ffdc9a';g.strokeRect(28,28,1144,904);g.textAlign='center';function line(s,y,size=32,a=600){g.font=size+'px serif';g.fillText(s,a,y)}line('✦　圣诞夜的神谕　✦',106,52);line(x.date+'   /   '+topics[x.topic],164);let w=im.width/4,h=im.height/6;x.picks.forEach(([i,r],j)=>{let a=600+(j-(x.picks.length-1)/2)*350;g.save();g.translate(a,365);if(r)g.rotate(Math.PI);g.drawImage(im,i%4*w+2,Math.floor(i/4)*h+2,w-4,h-4,-145,-145,290,290);g.restore();line(label([i,r]),565,32,a);line(pos(j,x.picks.length)+'　'+note([i,r]),660+j*60)});line('✧　'+luck(x)+'　✧',870);let a=document.createElement('a');a.download='圣诞寄语.png';a.href=c.toDataURL();a.click()}
home();

