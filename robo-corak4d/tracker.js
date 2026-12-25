(() => {
'use strict';
// Geographic coordinates projected onto the equirectangular Natural Earth layer.
const cities = [
 ['Jakarta','Indonesia',106.85,-6.21,'Asia/Jakarta'],
 ['Denpasar','Indonesia',115.22,-8.65,'Asia/Makassar'],
 ['Sydney','Australia',151.21,-33.87,'Australia/Sydney'],
 ['Tokyo','Jepang',139.69,35.69,'Asia/Tokyo'],
 ['Seoul','Korea Selatan',126.98,37.57,'Asia/Seoul'],
 ['Bangkok','Thailand',100.5,13.76,'Asia/Bangkok'],
 ['Mumbai','India',72.88,19.08,'Asia/Kolkata'],
 ['Dubai','Uni Emirat Arab',55.27,25.2,'Asia/Dubai'],
 ['Nairobi','Kenya',36.82,-1.29,'Africa/Nairobi'],
 ['Cape Town','Afrika Selatan',18.42,-33.92,'Africa/Johannesburg'],
 ['Rio de Janeiro','Brasil',-43.17,-22.91,'America/Sao_Paulo'],
 ['Lima','Peru',-77.04,-12.05,'America/Lima'],
 ['Kota Meksiko','Meksiko',-99.13,19.43,'America/Mexico_City'],
 ['Los Angeles','Amerika Serikat',-118.24,34.05,'America/Los_Angeles'],
 ['Toronto','Kanada',-79.38,43.65,'America/Toronto'],
 ['London','Inggris',-.13,51.51,'Europe/London'],
 ['Oslo','Norwegia',10.75,59.91,'Europe/Oslo'],
 ['Paris','Prancis',2.35,48.86,'Europe/Paris'],
 ['Kairo','Mesir',31.24,30.04,'Africa/Cairo'],
 ['Istanbul','Turki',28.98,41.01,'Europe/Istanbul'],
 ['Singapura','Singapura',103.85,1.29,'Asia/Singapore']
].map(([name,country,lon,lat,zone],index)=>({name,country,index,x:(lon+180)*10,y:(90-lat)*10,
 time:new Intl.DateTimeFormat('id-ID',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'})}));
const n=cities.length, duration=42000;
const links=cities.map((a,i)=>{
 const b=cities[(i+1)%n], h=Math.min(235,Math.hypot(a.x-b.x,a.y-b.y)*.26);
 return {from:a,to:b,cx:(a.x+b.x)*.5,cy:Math.max(40,(a.y+b.y)*.5-h)};
});
const curve=({from:a,to:b,cx,cy})=>'M'+a.x+' '+a.y+' Q'+cx+' '+cy+' '+b.x+' '+b.y;
function status(now=Date.now()){
 const seg=Math.floor(now/duration)%n;
 const t=now%duration/duration, r=1-t;
 const {from,to,cx,cy}=links[seg];
 return {seg,t,from,to,x:r*r*from.x+2*r*t*cx+t*t*to.x,y:r*r*from.y+2*r*t*cy+t*t*to.y,seconds:Math.ceil(r*duration/1000)};
}
function mount(host,selectedCity){
 host.innerHTML=`
 <div class="map-stage" aria-label="Peta simulasi penerbangan Robo">
   <div class="terrain">
    <svg viewBox="0 0 3600 1800" class="route-art" aria-hidden="true">
     <path class="route-all" d="${links.map(curve).join(' ')}"/>
     <path class="route-next"/><path class="route-done" pathLength="1"/>
    </svg>
    ${cities.map(c=>'<button class="map-city" type="button" title="'+c.name+'" aria-label="Lihat '+c.name+'" style="left:'+c.x/36+'%;top:'+c.y/18+'%"></button>').join('')}
    <div class="traveler"><img src="assets/bot.svg" alt="Robo"></div>
   </div>
   <div class="map-controls">
    <button title="Perbesar" aria-label="Perbesar" data-zoom="1">+</button>
    <button title="Perkecil" aria-label="Perkecil" data-zoom="-1">−</button>
    <button title="Ikuti Robo" aria-label="Ikuti Robo" id="focusbot"><svg class="line" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/><circle cx="12" cy="12" r="2"/></svg></button>
   </div>
   <span class="simulation">Simulasi</span>
   <div class="spot" hidden><div><strong></strong><span></span></div><button aria-label="Tutup detail kota"><svg class="line"><use href="#x"/></svg></button></div>
 </div>
 <div class="journey">
   <div class="endpoint"><span>Berangkat dari</span><button id="origin"></button><small id="timeA"></small></div>
   <div class="countdown"><span>Tiba dalam</span><b id="eta"></b></div>
   <div class="endpoint"><span>Menuju</span><button id="target"></button><small id="timeB"></small></div>
 </div>
 <div class="progress"><i></i></div>
 <p class="hint-map">Pilih titik kota untuk melihat waktu setempat.</p>`;
 const q=s=>host.querySelector(s);
 const stage=q('.map-stage'), world=q('.terrain'), robo=q('.traveler'), citiesEls=[...host.querySelectorAll('.map-city')];
 const done=q('.route-done'), route=q('.route-next'), progress=q('.progress i'), spot=q('.spot'), focus=q('#focusbot');
 const less=q('[data-zoom="-1"]'),more=q('[data-zoom="1"]');
 let w,h,scale,level,camX=0,camY=0,follow=true,drag=null,last=-1,tickId,selected=null,pulse=-1,paintTime=0;
 const reduce=document.documentElement.classList.contains('still');
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function drawCamera(){
  const dx=w-worldWidth(),dy=h-worldWidth()/2;
  camX=dx>0?dx/2:clamp(camX,dx,0);
  camY=dy>0?dy/2:clamp(camY,dy,0);
  world.style.transform='translate3d('+camX+'px,'+camY+'px,0)';
 }
 const worldWidth=()=>3600*scale;
 function center(at){
  camX=w/2-at.x*scale;camY=h/2-at.y*scale;
  drawCamera();
 }
 function updateScale(){
  const oldScale=scale;
  scale=Math.min(w/3600,h/1800)*Math.pow(1.5,level);
  world.style.width=worldWidth()+'px';
  world.style.height=worldWidth()/2+'px';
  if(follow)center(status());
  else{
   camX=w/2-(w/2-camX)*(scale/oldScale);
   camY=h/2-(h/2-camY)*(scale/oldScale);
   drawCamera();
  }
  less.disabled=level<=0;more.disabled=level>=5;
 }
 function resize(){
  w=stage.clientWidth;h=stage.clientHeight;
  if(!w||!h)return;
  if(level===undefined)level=w<580?2:0;
  updateScale();
 }
 function mark(city){
  selected=city;spot.hidden=!city;
  citiesEls.forEach((el,i)=>el.classList.toggle('chosen',i===city?.index));
  if(city){
   follow=false;focus.setAttribute('aria-pressed','false');
   q('.spot strong').textContent=city.name+', '+city.country;
   q('.spot span').textContent='Waktu setempat '+city.time.format(Date.now());
   center(city);
  }
 }
 const observer=new ResizeObserver(resize);
 observer.observe(stage);resize();
 more.onclick=()=>{level=Math.min(5,level+1);updateScale()};
 less.onclick=()=>{level=Math.max(0,level-1);updateScale()};
 focus.setAttribute('aria-pressed','true');
 focus.onclick=()=>{mark(null);follow=true;level=w<580?3:1;updateScale();focus.setAttribute('aria-pressed','true')};
 q('.spot button').onclick=()=>mark(null);
 citiesEls.forEach((el,i)=>{el.onclick=()=>mark(cities[i]);el.onfocus=()=>{if(el.matches(':focus-visible'))mark(cities[i])}});
 q('#origin').onclick=()=>mark(status().from);
 q('#target').onclick=()=>mark(status().to);
 stage.onpointerdown=e=>{
  if(e.target.closest('button,.spot')||e.button!==0)return;
  drag={startX:e.clientX,startY:e.clientY,x:camX,y:camY,id:e.pointerId};
  stage.setPointerCapture(e.pointerId);
 };
 stage.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;
  if(Math.abs(dx)+Math.abs(dy)<4)return;
  follow=false;focus.setAttribute('aria-pressed','false');camX=drag.x+dx;camY=drag.y+dy;drawCamera();
 };
 stage.onlostpointercapture=()=>drag=null;
 stage.addEventListener('wheel',e=>{
  if(!e.deltaY||e.ctrlKey)return;
  e.preventDefault();
  if(performance.now()-paintTime<170)return;
  paintTime=performance.now();
  level=clamp(level-Math.sign(e.deltaY),0,5);updateScale();
 },{passive:false});
 function frame(){
  const now=Date.now();
  const s=status(now);
  if(s.seg!==last){
   last=s.seg;
   route.setAttribute('d',curve(links[s.seg]));done.setAttribute('d',curve(links[s.seg]));
   citiesEls.forEach((el,i)=>{el.classList.toggle('start',i===s.from.index);el.classList.toggle('finish',i===s.to.index)});
   q('#origin').textContent=s.from.name;q('#target').textContent=s.to.name;
  }
  if(s.seconds!==pulse){
   pulse=s.seconds;
   q('#eta').textContent='00:'+('0'+s.seconds).slice(-2);
   q('#timeA').textContent=s.from.time.format(now)+' lokal';
   q('#timeB').textContent=s.to.time.format(now)+' lokal';
   if(selected)q('.spot span').textContent='Waktu setempat '+selected.time.format(now);
  }
  done.style.strokeDasharray=s.t+' 1';
  robo.style.left=s.x/36+'%';robo.style.top=s.y/18+'%';
  progress.style.transform='scaleX('+s.t+')';
  if(follow)center(s);
  tickId=reduce?setTimeout(frame,1000):requestAnimationFrame(frame);
 }
 const requested=cities.find(c=>c.name===selectedCity);
 if(requested){
  level=Math.max(level||0,2);updateScale();mark(requested);
 }
 frame();
 return ()=>{observer.disconnect();if(reduce)clearTimeout(tickId);else cancelAnimationFrame(tickId)};
}
const localTime=(name,now=Date.now())=>cities.find(city=>city.name===name)?.time.format(now);
window.AtlasRoute={status,mount,localTime};
})();
