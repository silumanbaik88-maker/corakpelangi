(() => {
'use strict';
const $ = q => document.querySelector(q);
const dialog = $('dialog'), host = $('#content'), closeBtn = $('.close');
function read(k,def){try{return localStorage.getItem('atlas.'+k)??def}catch{return def}}
function save(k,v){try{localStorage.setItem('atlas.'+k,String(v))}catch{}}
const still = read('motion',matchMedia('(prefers-reduced-motion: reduce)').matches?'off':'on')==='off';
document.documentElement.classList.toggle('still',still);
let total = Math.max(0,parseInt(read('score','0'),10)||0);
function showTotal(){
  $('#total').textContent = total.toLocaleString('id-ID');
  $('.score').setAttribute('aria-label','Energi terkumpul '+total+'. Lihat lencana');
}
showTotal();
window.addEventListener('robo:energy', e=>{
  if(e.detail!==1 && e.detail!==3) return;
  total+=e.detail;save('score',total);showTotal();
});
const icon = (name,cls='')=>'<svg aria-hidden="true" class="'+cls+'"><use href="#'+name+'"/></svg>';
const sky = $('.atmosphere');
for(let i=0;i<31;i++){
  const s=document.createElement('i');
  s.innerHTML=icon('star');
  const size=(4+Math.random()*11)+'px';
  Object.assign(s.style,{top:(2+Math.random()*42)+'%',left:(Math.random()*99)+'%',width:size,height:size,animationDuration:(3+Math.random()*5)+'s',animationDelay:(-8*Math.random())+'s'});
  sky.append(s);
}
const screenBtn=$('#fullscreen');
screenBtn.hidden=!document.fullscreenEnabled;
screenBtn.onclick=async()=>{
  try { if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen() }
  catch {screenBtn.hidden=true}
};
document.addEventListener('fullscreenchange',()=>{
  const full=!!document.fullscreenElement;
  screenBtn.innerHTML=icon(full?'shrink':'expand','line');
  screenBtn.title=full?'Keluar dari layar penuh':'Layar penuh';
  screenBtn.setAttribute('aria-label',screenBtn.title);
});
const bubble=$('.bubble');
let step=0, talking;
function say(){
  const msgs=['Hai, aku ROBO CORAK4D!','Ayo terbang ke '+AtlasRoute.status().to.name+'!', 'Bisa temukan semua pasangan robot?', 'Sudah terkumpul '+total+' energi!', 'Yuk, tangkap baterai untukku!'];
  bubble.textContent=msgs[step++%msgs.length];bubble.hidden=false;
  clearTimeout(talking);talking=setTimeout(()=>bubble.hidden=true,3200);
}
$('#robo').addEventListener('click',say);
const titles={track:'Peta Perjalanan',match:'Memori Robot',catch:'Tangkap Energi',menu:'Menu',points:'Energi & Lencana'};
function item(key,glyph,description){
  return '<button type="button" data-open="'+key+'">'+icon(glyph)+'<span>'+titles[key]+'<small>'+description+'</small></span></button>';
}
function menu(){
  host.innerHTML='<div class="choices">'+item('track','map','Ikuti perjalanan Robo keliling dunia.')+item('match','memory','Temukan semua pasangan robot.')+item('catch','bolt','Tangkap baterai dalam 30 detik.')+item('points','medal','Lihat energi dan lencana yang kamu kumpulkan.')+
    '<label class="toggle">Kurangi animasi<input type="checkbox" id="reduce"></label></div>';
  const check=$('#reduce');
  check.checked=document.documentElement.classList.contains('still');
  check.onchange=()=>{document.documentElement.classList.toggle('still',check.checked);save('motion',check.checked?'off':'on')};
}
function points(){
  const ranks=[[10,'Pilot Pemula'],[30,'Penjelajah Langit'],[60,'Kapten CORAK4D'],[120,'Legenda Galaksi']];
  const next=ranks.find(r=>r[0]>total);
  host.innerHTML='<section class="point-box"><h3>'+icon('bolt')+total.toLocaleString('id-ID')+' energi</h3><p>'+(next?'Kumpulkan '+(next[0]-total)+' energi lagi untuk meraih lencana '+next[1]+'.':'Hebat! Semua lencana berhasil kamu raih.')+'</p></section>'+
    ranks.map(([n,name])=>'<div class="rank '+(total>=n?'on':'')+'">'+icon('medal','line')+'<span>'+name+'</span><b>'+(n<=total?'Diraih':n+' energi')+'</b></div>').join('')+
    '<p class="earn">Energi dan lencana tersimpan di browser ini.</p><div class="choices">'+item('match','memory','+3 energi per pasangan')+item('catch','bolt','+1 energi per baterai')+'</div>';
}
let dispose;
function reset(){
  if(dispose) dispose();
  dispose=null;host.replaceChildren();
}
function openPanel(kind,city){
  if(!titles[kind])return;
  reset();bubble.hidden=true;
  dialog.dataset.page=kind;
  $('#heading').textContent=titles[kind];
  if(!dialog.open)dialog.showModal();
  if(kind==='track')dispose=AtlasRoute.mount(host,city);
  if(kind==='match'||kind==='catch')dispose=mountGame(kind,host);
  if(kind==='points')points();
  if(kind==='menu')menu();
  dialog.scrollTop=0;
  closeBtn.focus({preventScroll:true});
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-open]');
  if(btn)openPanel(btn.dataset.open,btn.dataset.city);
});
closeBtn.onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener('close',reset);
function updateDest(){
  const {to} = AtlasRoute.status();
  const label = 'Menuju '+to.name;
  if($('#destination').textContent!==label)$('#destination').textContent=label;
}
updateDest();setInterval(updateDest,1000);
const clocks = [...document.querySelectorAll('.city-list button')].map(btn=>({
  output:btn.querySelector('strong'), name:btn.dataset.city, zone:btn.querySelector('strong').textContent
}));
function renderClocks(){
  const now=Date.now();
  for(const clock of clocks){
    const value=AtlasRoute.localTime(clock.name,now);
    if(value)clock.output.textContent=value+' '+clock.zone;
  }
}
renderClocks();setInterval(renderClocks,15000);
})();
