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
async function start(){
 const $=s=>document.querySelector(s),out=$('output'),list=$('#items'),modal=$('dialog');
 const res=await fetch('links.json?v=3',{cache:'no-store'});
 if(!res.ok)throw Error();
 const links=validate(await res.json()).filter(l=>l.aktif);
 const params=new URLSearchParams(location.search);
 if(params.has('go')){
  const chosen=links.find(l=>l.id===params.get('go'));
  if(chosen&&chosen.url!=='https://corakpelangi.com/cek/'){location.replace(chosen.url);return}
  out.textContent='Tujuan QR tidak aktif. Pilih link dari direktori.';
 }
 if(!links.length)list.textContent='Belum ada alamat yang diterbitkan.';
 $('#verify button').disabled=false;
 $('#verify').onsubmit=e=>{
  e.preventDefault();
  const url=normalize($('input').value),hit=links.find(l=>l.url===url);
  out.className=hit?'ok':'';
  out.textContent=hit?'✓ Terdaftar • '+hit.nama+' • '+url:!url?'Masukkan domain atau alamat HTTPS tanpa parameter. Jangan sertakan data pribadi.':'Alamat tidak terdaftar. Periksa kembali domain dan jalurnya.';
 };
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