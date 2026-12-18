const form=document.querySelector('#edit'),rows=document.querySelector('#rows'),msg=document.querySelector('output'),box=document.querySelector('textarea');
function resetDraft(){msg.textContent='';box.value=''}
function add(l){
 const a=document.createElement('article');
 a.innerHTML='<label>ID<input required maxlength="36" pattern="[a-z0-9_\\-]+"></label><label>Nama<input required maxlength="100"></label><label>Alamat HTTPS<input type="url" required placeholder="https://domain.com/"></label><label><input type="checkbox"> Aktif</label>';
 const [id,nama,url,aktif]=a.querySelectorAll('input');
 if(l){id.value=l.id;id.readOnly=true;nama.value=l.nama;url.value=l.url;aktif.checked=l.aktif}
 else{const b=document.createElement('button');b.type='button';b.textContent='Batalkan tambahan';b.onclick=()=>{a.remove();resetDraft()};a.append(b)}
 rows.append(a);resetDraft();
}
form.oninput=resetDraft;
document.querySelector('#add').onclick=()=>add();
form.onsubmit=async e=>{
 e.preventDefault();
 try{
 const data=Array.from(rows.children,a=>{
 const [id,nama,url,aktif]=a.querySelectorAll('input');
 return {id:id.value,nama:nama.value.trim(),url:normalize(url.value),aktif:aktif.checked};
 });
 box.value=JSON.stringify(validate(data),null,2);
 }catch(err){msg.textContent=err.message;return}
 try{await navigator.clipboard.writeText(box.value);msg.textContent='JSON disalin. Lanjutkan di GitHub.'}catch{box.select();msg.textContent='Salin teks yang dipilih lalu buka GitHub.'}
};
fetch('../links.json?v=3',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{
 validate(data).forEach(add);form.hidden=false;document.querySelector('#loading').remove()
}).catch(()=>document.querySelector('#loading').textContent='Direktori gagal dimuat. Periksa links.json di GitHub.');