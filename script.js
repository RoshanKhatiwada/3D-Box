'use strict';
const $ = (id) => document.getElementById(id);
const cube = $('cube'), stage = $('stage'), viewer = document.querySelector('.viewer');
const cards = [...document.querySelectorAll('.thumb')], faces = [...cube.querySelectorAll('.face')];
const originals = ['Profile.jpg','Rosu.jpg','dharan.jpg','third.jpg','top.jpg','bottom.jpg'];
const names = ['Front','Right','Back','Left','Top','Bottom'];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let playing = !reduced, angle = -25, target = angle, tilt = 12, targetTilt = tilt, autoPhase = 0, speed = 1, lastTime = 0, active = -1, drag = null;
let generation = 0;
let sources = Array(originals.length).fill(null);
let urls = [];
const mod = (n,m) => ((n % m) + m) % m;
const clampTilt = n => Math.max(-90, Math.min(90, n));
const nearestFace = () => {
  const x = tilt * Math.PI / 180, y = angle * Math.PI / 180;
  const scores = [0,1,2,3].map(i => Math.cos(x) * Math.cos(y + i*Math.PI/2));
  scores.push(Math.sin(x), -Math.sin(x));
  return scores.indexOf(Math.max(...scores));
};
function syncTilt() {
  const n = Math.round(tilt);
  $('tilt').value = String(n); $('tiltValue').value = `${n}°`;
}
function updateFace() {
  const index = nearestFace();
  if(index === active) return;
  active = index;
  $('faceLabel').textContent = `${String(index+1).padStart(2,'0')} / ${String(originals.length).padStart(2,'0')}`;
  cards.forEach((card,i) => { card.classList.toggle('active',i===index); card.setAttribute('aria-pressed',String(i===index)); });
}
function setPlaying(value) {
  playing = value; requestedFace = null;
  target = angle; targetTilt = tilt;
  if(value) autoPhase = Math.asin(clampTilt(tilt)/90);
  viewer.dataset.playing = String(value);
  $('motionStatus').textContent = value ? 'AUTO ROTATION' : 'MANUAL ROTATION';
  $('play').textContent = value ? 'Ⅱ' : '▶';
  $('play').setAttribute('aria-label',value?'Pause rotation':'Start rotation');
}
function frame(time) {
  const dt = lastTime ? Math.min((time-lastTime)/1000,.05) : 0;
  lastTime = time;
  if(playing) { angle -= 20 * speed * dt; autoPhase += dt * .36 * speed; tilt = 90 * Math.sin(autoPhase); target = angle; targetTilt = tilt; }
  else if(!drag) {
    const delta = target-angle;
    angle = reduced || Math.abs(delta)<.03 ? target : angle + delta*(1-Math.exp(-dt*12));
    const pitchDelta = targetTilt-tilt;
    tilt = reduced || Math.abs(pitchDelta)<.03 ? targetTilt : tilt + pitchDelta*(1-Math.exp(-dt*12));
  }
  cube.style.transform = `rotateX(${-tilt}deg) rotateY(${angle}deg)`;
  syncTilt(); updateFace();
  requestAnimationFrame(frame);
}
function goTo(index) {
  setPlaying(false);
  index = mod(index, originals.length); requestedFace = index;
  const base = index < 4 ? -index*90 : 0;
  target = base + Math.round((angle-base)/360)*360;
  targetTilt = index === 4 ? 90 : index === 5 ? -90 : 0;
}
let requestedFace = null;
function step(direction) { const index = mod((requestedFace ?? nearestFace())+direction, originals.length); goTo(index); }
function reset() {
  drag=null; stage.classList.remove('dragging');
  setPlaying(false); angle=-25; target=angle; tilt=12; targetTilt=tilt; speed=1;
  $('tilt').value='12'; $('tiltValue').value='12°'; $('speed').value='1'; $('speedValue').value='1×';
}
$('play').addEventListener('click',()=>setPlaying(!playing));
$('prev').addEventListener('click',()=>step(-1)); $('next').addEventListener('click',()=>step(1)); $('reset').addEventListener('click',reset);
cards.forEach((card,i)=>card.addEventListener('click',()=>goTo(i)));
$('speed').addEventListener('input',e=>{speed=Number(e.target.value); $('speedValue').value=`${speed}×`;});
$('tilt').addEventListener('input',e=>{setPlaying(false); tilt=Number(e.target.value); targetTilt=tilt; syncTilt();});
stage.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0) return;
  setPlaying(false); drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle,tilt};
  stage.setPointerCapture(e.pointerId); stage.classList.add('dragging');
});
stage.addEventListener('pointermove',e=>{
  if(!drag || drag.id!==e.pointerId) return;
  angle=drag.angle+(e.clientX-drag.x)*.55; target=angle;
  tilt=clampTilt(drag.tilt-(e.clientY-drag.y)*.55); targetTilt=tilt;
});
function endDrag(e){if(drag && drag.id===e.pointerId){drag=null;target=angle;stage.classList.remove('dragging');}}
['pointerup','pointercancel','lostpointercapture'].forEach(type=>stage.addEventListener(type,endDrag));
stage.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'){e.preventDefault();step(-1);}
  else if(e.key==='ArrowRight'){e.preventDefault();step(1);}
  else if(e.key==='ArrowUp'){e.preventDefault();goTo(4);}
  else if(e.key==='ArrowDown'){e.preventDefault();goTo(5);}
  else if(e.key===' '){e.preventDefault();setPlaying(!playing);}
});
function updateExpand(){const expanded=Boolean(document.fullscreenElement)||viewer.classList.contains('expanded');$('expand').setAttribute('aria-label',expanded?'Exit expanded viewer':'Expand viewer');$('expand').title=expanded?'Exit expanded viewer':'Expand viewer';}
function closeExpanded(){viewer.classList.remove('expanded');document.body.classList.remove('locked');updateExpand();}
$('expand').addEventListener('click',async()=>{
  if(document.fullscreenElement){await document.exitFullscreen();return;}
  if(viewer.classList.contains('expanded')){closeExpanded();return;}
  if(viewer.requestFullscreen){try{await viewer.requestFullscreen();return;}catch{ /* use in-page fallback */ }}
  viewer.classList.add('expanded');document.body.classList.add('locked');updateExpand();
});
document.addEventListener('fullscreenchange',updateExpand);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&viewer.classList.contains('expanded'))closeExpanded();});
function load(src){return new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(true);img.onerror=()=>resolve(false);img.src=src;});}
function showImage(i,src,name){
  sources[i]=src;
  [faces[i].querySelector('img'),cards[i].querySelector('img')].forEach(img=>{if(src){img.src=src;img.hidden=false;}else{img.hidden=true;img.removeAttribute('src');}});
  cards[i].querySelector('small').textContent=name;
  faces[i].querySelector('img').alt=`${names[i]} face — ${name}`;
}
function revokeUploads(){urls.forEach(u=>URL.revokeObjectURL(u));urls=[];}
async function restore(){
  const job=++generation;
  $('imageStatus').textContent='Loading original images…';
  const result=await Promise.all(originals.map(async name=>{
    for(const dir of ['images','Images']){const src=`${dir}/${encodeURIComponent(name)}`;if(await load(src)) return src;}
    return null;
  }));
  if(job!==generation)return;
  result.forEach((src,i)=>showImage(i,src,originals[i]));revokeUploads();
  const count=result.filter(Boolean).length;
  $('imageStatus').textContent=count===originals.length?`${count} original photos loaded.`:`${count} of ${originals.length} photos loaded. Missing photos use sample artwork.`;
}
$('restore').addEventListener('click',restore);
$('uploads').addEventListener('change',async e=>{
  const files=[...e.target.files];e.target.value='';if(!files.length)return;
  const job=++generation;
  const selected=files.slice(0,originals.length), start=selected.length===1?nearestFace():0;
  let loaded=0, failed=0;
  for(let j=0;j<selected.length;j++){
    const file=selected[j];
    if(!['image/jpeg','image/png','image/webp','image/gif','image/avif'].includes(file.type)||file.size>15*1024*1024){failed++;continue;}
    const url=URL.createObjectURL(file), ok=await load(url);
    if(job!==generation){URL.revokeObjectURL(url);return;}
    if(!ok){URL.revokeObjectURL(url);failed++;continue;}
    const i=start+j, old=sources[i];
    showImage(i,url,file.name);urls.push(url);loaded++;
    if(old&&old.startsWith('blob:')){URL.revokeObjectURL(old);urls=urls.filter(u=>u!==old);}
  }
  $('imageStatus').textContent=`${loaded} local photo${loaded===1?'':'s'} loaded. ${failed?`${failed} invalid or oversized file(s). `:''}${files.length>originals.length?`Only the first ${originals.length} selected. `:''}Photos stay in this browser.`;
});
setPlaying(playing);requestAnimationFrame(frame);restore();
