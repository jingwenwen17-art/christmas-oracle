

let detector,modelPromise,stream,session=0,active=false,target=null,lastFrame=-1,loopHandle=null,selection=null,selectionMode='',lastHandMode='';
const gestures=new GestureController();
try{const saved=localStorage.getItem('oracleGestureSensitivity');if(saved!==null&&[0,1,2].includes(Number(saved)))gestures.level=Number(saved)}catch{}
function showSensitivity(){sensitivity.textContent='灵敏度 · '+GestureController.profiles[gestures.level].name;sensitivity.setAttribute('aria-label','当前灵敏度'+GestureController.profiles[gestures.level].name+'，点击切换')}
function cycleSensitivity(){gestures.level=(gestures.level+1)%3;gestures.reset();selection=null;try{localStorage.setItem('oracleGestureSensitivity',gestures.level)}catch{}showSensitivity()}
showSensitivity();
async function loadModel(){
  if(modelPromise)return modelPromise;
  modelPromise=(async()=>{
    const vendor=new URL('assets/vendor/',document.baseURI);
    const {HandLandmarker}=await import(new URL('vision_bundle.mjs',vendor).href);
    const files={wasmLoaderPath:new URL('vision_wasm_internal.js',vendor).href,wasmBinaryPath:new URL('vision_wasm_internal.wasm',vendor).href};
    const options={baseOptions:{modelAssetPath:new URL('hand_landmarker.task',vendor).href,delegate:'GPU'},runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.45,minHandPresenceConfidence:.45,minTrackingConfidence:.45};
    try{return await HandLandmarker.createFromOptions(files,options)}
    catch{options.baseOptions.delegate='CPU';return await HandLandmarker.createFromOptions(files,options)}
  })();
  try{return await modelPromise}catch(error){modelPromise=null;throw error}
}
function aim(el){if(target===el)return;target?.classList.remove('aim');target=el;target?.classList.add('aim')}
function resetHand(){aim(null);cursor.hidden=true;gestures.reset();selection=null;selectionMode='';lastHandMode=''}
function stopCam(msg=''){
  session++;active=false;
  if(loopHandle!==null)cancelAnimationFrame(loopHandle);
  loopHandle=null;stream?.getTracks().forEach(track=>track.stop());stream=null;
  preview.pause();preview.srcObject=null;preview.hidden=true;resetHand();
  cam.textContent='✦ 开启手势';cam.setAttribute('aria-pressed','false');tip.textContent=msg;
}
async function toggleCam(){
  if(active)return stopCam();
  const id=++session;active=true;cam.textContent='手势准备中 · 关闭';cam.setAttribute('aria-pressed','true');tip.textContent='请允许摄像头识别手势 · 不显示视频画面';
  try{
    const captured=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},frameRate:{ideal:30,max:30},facingMode:'user'},audio:false});
    if(id!==session){captured.getTracks().forEach(track=>track.stop());return}
    stream=captured;preview.srcObject=captured;await preview.play();
    if(id!==session)return;
    tip.textContent='正在唤醒星光…';detector??=await loadModel();
    if(id!==session)return;
    resetHand();cam.textContent='● 手势识别中 · 关闭';lastFrame=-1;loopCam(id);
  }catch(error){if(id===session)stopCam(error.name==='NotAllowedError'?'未授权摄像头，仍可点击抽牌':'手势启动失败，请检查摄像头后重试')}
}
function loopCam(id){
  if(id!==session)return;
  try{
    if(preview.readyState>=2&&lastFrame!==preview.currentTime){
      lastFrame=preview.currentTime;
      const now=performance.now(),result=detector.detectForVideo(preview,now);
      hand(result.landmarks[0],now);
    }
    loopHandle=requestAnimationFrame(()=>loopCam(id));
  }catch(error){stopCam('识别已暂停，可点击重新开启')}
}
function nearestAvailable(cards,index,x){
  if(!cards[index].disabled)return cards[index];
  return cards.filter(card=>!card.disabled).reduce((best,card)=>!best||Math.abs(cards.indexOf(card)-x*(cards.length-1))<Math.abs(cards.indexOf(best)-x*(cards.length-1))?card:best,null);
}
function hand(points,time){
  if(pop.open){resetHand();tip.textContent='';return}
  const fan=document.getElementById('fan');
  const cards=[...m.querySelectorAll(fan?'#spread button':'.slot button,#nextStep button')];
  const mode=m.classList.contains('home')?'home':m.querySelector('#wish')?'wish':fan?'fan':cards.length?'reveal':'letter';
  const state=gestures.update(points,time,mode,preview.videoWidth||640,preview.videoHeight||480);
  if(state.tracking!=='tracked'){
    if(state.tracking==='brief-loss'){cursor.style.opacity='.4';return}
    aim(null);cursor.hidden=true;selection=null;tip.textContent='请把一只手放在镜头前';return;
  }
  cursor.style.opacity='1';cursor.style.setProperty('--grip',state.progress.toFixed(3));
  cursor.textContent=state.held&&state.progress>.7?'✦':'✧';cursor.dataset.state=state.held&&state.progress>.7?'pressed':'open';
  if(mode!==lastHandMode){selection=null;selectionMode='';lastHandMode=mode}
  if(cards.length){
    const key=mode+':'+cards.length;
    const position=state.x*(cards.length-1);
    if(selectionMode!==key||selection===null){selection=Math.round(position);selectionMode=key}
    else if(position>selection+.65||position<selection-.65)selection=Math.round(position);
    aim(nearestAvailable(cards,selection,state.x));
    if(fan)fan.scrollLeft=(fan.scrollWidth-fan.clientWidth)*state.x;
    if(target){
      const rect=target.getBoundingClientRect();
      const cursorX=rect.left+rect.width/2,cursorY=rect.top+rect.height*.36;
      cursor.hidden=false;cursor.style.left=cursorX+'px';cursor.style.top=cursorY+'px';
      window.sceneFX?.hand(cursorX,cursorY,state.progress);
      if(state.pinch){const button=target;aim(null);button.click();return}
    }
    tip.textContent=state.held?'松开拇指与食指，准备下一次捏合':fan?'移动手掌选牌 · 轻轻捏合即可抽取':mode==='reveal'&&cards[0].closest('#nextStep')?'捏合拆开圣诞来信':'移动手掌选牌 · 捏合翻牌';
    return;
  }
  aim(null);selection=null;
  if(mode==='home'||mode==='wish'){
    cursor.hidden=false;cursor.style.left=(12+state.x*76)+'vw';cursor.style.top=(24+state.y*48)+'vh';
    window.sceneFX?.hand((.12+state.x*.76)*innerWidth,(.24+state.y*.48)*innerHeight,state.progress);
    tip.textContent=mode==='home'?'轻轻挥手或捏合，进入小屋':'选好主题与牌数，挥手或捏合开始洗牌';
    if(state.wave||state.pinch){mode==='home'?setup():draw();return}
  }else{cursor.hidden=true;tip.textContent=''}
}
addEventListener('pagehide',()=>stopCam());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)stopCam()});
