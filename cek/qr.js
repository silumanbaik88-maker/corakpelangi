// QR Model 2, version 5-L, mask 0, ASCII
function drawQR(canvas,s){
 if(s.length>106)throw Error('URL terlalu panjang');
 const data=[64|(s.length>>4)];let last=s.length&15;
 for(const c of s){let v=c.charCodeAt(0);data.push(last*16+(v>>4));last=v&15}
 data.push(last*16);for(let i=0;data.length<108;i++)data.push(i%2?17:236);
 function mul(a,b){let z=0;while(b){if(b&1)z^=a;b>>=1;a=(a<<1)^((a&128)?285:0)}return z}
 let gen=[1],root=1;
 for(let i=0;i<26;i++){gen.push(0);for(let j=i+1;j;j--)gen[j]^=mul(gen[j-1],root);root=mul(root,2)}
 let rem=data.concat(Array(26).fill(0));
 for(let i=0;i<108;i++){let f=rem[i];gen.forEach((v,j)=>rem[i+j]^=mul(f,v))}
 let bytes=data.concat(rem.slice(108)),m=Array.from({length:37},()=>Array(37).fill(null));
 for(let i=0;i<37;i++)m[i][6]=m[6][i]=!(i%2);
 for(let [x,y,r] of [[3,3,4],[33,3,4],[3,33,4],[30,30,2]])
 for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
 let d=Math.max(Math.abs(a),Math.abs(b));
 if(m[y+a]&&x+b>=0&&x+b<37)m[y+a][x+b]=r===2?d!==1:d!==2&&d!==4;
 }
 for(let i=0;i<15;i++){
 let v=(0x77c4>>i)&1;
 if(i<8){m[i<6?i:i+1][8]=v;m[8][36-i]=v}
 else{m[8][i===8?7:14-i]=v;m[22+i][8]=v}
 }
 m[29][8]=1;let k=0,up=true;
 for(let col=36;col>0;col-=2){if(col===6)col--;
 for(let j=0;j<37;j++)for(let x of [col,col-1]){
 let y=up?36-j:j;if(m[y][x]!==null)continue;
 m[y][x]=((bytes[k>>3]>>(7-k%8))&1)^((x+y)%2===0);k++;
 }up=!up}
 const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,360,360);ctx.fillStyle='black';
 m.forEach((row,y)=>row.forEach((v,x)=>{if(v)ctx.fillRect(32+x*8,32+y*8,8,8)}));return k;
}