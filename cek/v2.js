function normalize(raw){
 const s=raw.trim().replace(/^https:\/\//i,'');
 if(["ruangmasuk.com/biolink.php?slug=corakapk","www.facebook.com/corak4d.digital/","www.facebook.com/profile.php?id=61597255858068"].includes(s))return 'https://'+s;
 if(!/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(?:\/[a-z0-9_~-]+)*\/?$/i.test(s))return null;
 const [host,...path]=s.split('/');
 return 'https://'+host.toLowerCase()+'/'+path.join('/');
}
function validate(data){
 if(!Array.isArray(data)) throw Error('Daftar harus berupa array.');
 const ids=new Set(), urls=new Set();
 for(const l of data){
  if(typeof l.id!=='string'||!/^[-a-z0-9_]{1,36}$/.test(l.id)||ids.has(l.id)) throw Error('ID harus unik dan memakai huruf kecil, angka, - atau _.');
  if(typeof l.nama!=='string'||!l.nama.trim()||typeof l.aktif!=='boolean'||typeof l.url!=='string'||!l.url||normalize(l.url)!==l.url||urls.has(l.url))throw Error('Periksa nama dan URL HTTPS unik. Gunakan domain huruf kecil dan tambahkan / setelah nama domain.');
  ids.add(l.id);urls.add(l.url);
 }
 return data;
}
function contact(raw){
 const s=raw.trim();
 let m=s.match(/^(?:@|https:\/\/t\.me\/)([a-z][a-z0-9_]{4,31})$/i);
 if(m)return ['Telegram','@'+m[1].toLowerCase()];
 const phone=s.replace(/^https:\/\/wa\.me\//i,'');
 if(/^\+?[0-9][0-9 ()-]+$/.test(phone)){
  const n=phone.replace(/[^0-9]/g,'').replace(/^08/,'628');
  if(/^[1-9]\d{7,14}$/.test(n))return ['WhatsApp','+'+n];
 }
 return null;
}
function similar(a,b){
 if(!a||Math.abs(a.length-b.length)>2)return false;
 let prev=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){
  let next=[i];
  for(let j=1;j<=b.length;j++)next[j]=Math.min(prev[j]+1,next[j-1]+1,prev[j-1]+Number(a[i-1]!==b[j-1]));
  prev=next;
 }
 return prev[b.length]<=2;
}
function inspectValue(value,links,book){
 const s=value.trim(),c=contact(s);
 if(c){
  const [type,key]=c, entries=book[type]||[];
  if(!entries.length)return ['wait',type+' • Daftar kontak resmi belum tersedia. Jangan anggap kontak ini terverifikasi.'];
  if(entries.some(x=>contact(x)?.[1]===key))return ['ok','✓ '+type+' terdaftar • '+key];
  return ['wait',type+' tidak terdaftar. Periksa kembali kontak di direktori.'];
 }
 const normal=normalize(s);
 const exact=links.find(l=>l.url===normal);
 if(exact)return ['ok','✓ Link terdaftar • '+exact.nama+' • '+normal];
 const qr=s.match(/^https:\/\/corakpelangi\.com\/cek\/\?go=([a-z0-9_-]{1,36})$/);
 if(qr){
  const to=links.find(l=>l.id===qr[1]);
  return to?['ok','✓ QR terdaftar • Tujuan saat ini '+to.url]:['wait','QR tidak terdaftar atau sudah dinonaktifkan.'];
 }
 const suspicious=['risk','⚠ Alamat berpotensi meniru situs resmi. Jangan masukkan data akun.'];
 if(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\\]|^http:|^https?:\/\/[^/]*@/i.test(s))return ['risk','⚠ Format alamat berisiko. Gunakan tautan HTTPS dari direktori.'];
 const host=s.replace(/^https:\/\//i,'').split(/[/?#]/)[0].toLowerCase();
 if(!host.includes('.')||/\s/.test(host))return ['wait','Masukkan link lengkap, nomor WhatsApp, atau @username Telegram.'];
 const domains=links.map(l=>l.url.split('/')[2]);
 if(!domains.includes(host)&&domains.some(d=>{
 const name=d.replace(/^www\./,'').split('.')[0];return host.includes(d)||host.includes(name)||host.split('.').some(part=>similar(part,name))
 }))return suspicious;
 return ['wait','Link tidak terdaftar. Hanya alamat lengkap yang cocok dengan direktori yang dapat diverifikasi.'];
}
async function start(){
 const $=s=>document.querySelector(s),out=$('output'),list=$('#items'),modal=$('dialog');
 const res=await fetch('links.json?v=4',{cache:'no-store'});
 if(!res.ok)throw Error();
 const links=validate(await res.json()).filter(l=>l.aktif);
 const params=new URLSearchParams(location.search);
 if(params.has('go')){
  const chosen=links.find(l=>l.id===params.get('go'));
  if(chosen&&chosen.url!=='https://corakpelangi.com/cek/'){location.replace(chosen.url);return}
  out.textContent='Tujuan QR tidak aktif. Pilih link dari direktori.';
 }
 if(!links.length)list.textContent='Belum ada alamat yang diterbitkan.';
 const book=await fetch('contacts.json?v=3',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).catch(()=>({}));
 for(const type of ['WhatsApp','Telegram']){
  const values=book[type]||[];
  const row=document.createElement('div');row.className='row';
  const label=document.createElement('b');label.textContent=type;
  row.append(label);
  const desc=document.createElement('div');desc.textContent=values.join(' • ')||'Belum tersedia';row.append(desc);
  if(type==='Telegram'&&values.length===1&&contact(values[0])?.[0]==='Telegram'){
   const bot=document.createElement('a');bot.textContent=values[0];bot.href='https://t.me/'+contact(values[0])[1].slice(1);desc.replaceChildren(bot);
  }
  $('#contacts').append(row);
 }
 if(book.WhatsApp?.length){
  $('#waReport').href='https://wa.me/'+book.WhatsApp[0].replace(/\D/g,'')+'?text='+encodeURIComponent('Halo, saya ingin melaporkan dugaan penipuan terkait CORAK4D.');
 }else $('#waReport').hidden=true;
 $('#verify button').disabled=false;
 const field=$('#verify input');
 function show(state,message){out.className=state;out.textContent=message}
 $('#verify').onsubmit=e=>{e.preventDefault();show(...inspectValue(field.value,links,book))};
 if('BarcodeDetector' in window)BarcodeDetector.getSupportedFormats().then(formats=>{
  if(!formats.includes('qr_code'))return;
  $('#scan').hidden=false;
  $('#scan input').onchange=async e=>{
   const file=e.target.files[0];if(!file)return;e.target.value='';
   if(file.size>5000000)return show('wait','Pilih gambar hingga 5 MB.');
   let bitmap;
   try{
    bitmap=await createImageBitmap(file);
    const results=await new BarcodeDetector({formats:['qr_code']}).detect(bitmap);
    if(results.length!==1||results[0].rawValue.length>500)throw Error();
    field.value=results[0].rawValue;
    show(...inspectValue(results[0].rawValue,links,book));
   }catch{show('wait','Gunakan gambar dengan satu QR yang jelas.')}finally{bitmap?.close()}
  }
 }).catch(()=>{});
 $('input').oninput=()=>out.textContent='';
 $('#close').onclick=()=>modal.close();
 for(const l of links){
  const row=document.createElement('div');row.className='row';
  row.innerHTML='<div><b></b><small></small><span>✓ Terdaftar</span></div><button>QR</button><a class="go">Buka ↗</a>';
  const get=s=>row.querySelector(s);
  get('b').textContent=l.nama;get('small').textContent=l.url;
  get('a').href=l.url;
  get('button').onclick=()=>{
   const dest='https://corakpelangi.com/cek/?go='+l.id;
   drawQR($('canvas'),dest);
   $('dialog h2').textContent=l.nama;$('dialog p').textContent=dest;
   $('dialog a').href=$('canvas').toDataURL();$('dialog a').download='corak4d-'+l.id+'.png';modal.showModal();
  };
  list.append(row);
 }
}
if(typeof document!=='undefined'&&document.querySelector('#verify'))start().catch(()=>document.querySelector('output').textContent='Direktori gagal dimuat. Coba lagi nanti.');