(() => {
  'use strict';
  const css = `
    .robot-game {
      --ink: #1c2056;
      --red: #5c47e8;
      --teal: #008773;
      display: flex;
      width: 100%;
      align-items: center;
      flex-direction: column;
      color: var(--ink);
      font: inherit;
      line-height: 1.3;
      text-align: center;
    }
    .robot-game * {box-sizing: border-box}
    .robot-game [hidden] {display: none!important}
    .robot-game svg {
      display: block;
      position: static;
      width: 1.4em;
      height: 1.4em;
      pointer-events: none;
    }
    .robot-game button {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      appearance: none;
      -webkit-tap-highlight-color: transparent;
      cursor: pointer;
      background: none;
      border: none;
      padding: 0;
      margin: 0;
      color: inherit;
      text-align: center;
      font: inherit;
      font-weight: 900;
      letter-spacing: 0;
      text-transform: none;
      touch-action: manipulation;
    }
    .robot-game button:focus-visible, .robot-game canvas:focus-visible {
      outline: 3px solid #173871;
      outline-offset: 2px;
    }
    .robot-game .jsg-hint {
      color: #515681;
      font-size: .95rem;
      font-weight: 700;
      text-wrap: balance;
      margin: 0 0 10px;
    }
    .robot-game .jsg-stats {
      width: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: clamp(8px,3vw,18px);
      font-size: .89rem;
      font-weight: 800;
      flex-wrap: wrap;
      margin: 0 0 12px;
    }
    .robot-game .jsg-stat {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      font-variant-numeric: tabular-nums;
    }
    .robot-game .jsg-stat b {
      font-size: 1.1rem;
      font-weight: 900;
    }
    .robot-game button.jsg-icon {
      background: #e6f5ff;
      color: #4f42b4;
      width: 42px;
      height: 42px;
      border-radius: 50%;
    }
    .robot-game button.jsg-icon:hover {background: #c9eeff}
    .robot-game button.jsg-action {
      background: linear-gradient(#735dff, #513add);
      border: 3px solid #fff;
      box-shadow: 0 4px 0 #352585,0 8px 15px #0927583d;
      padding: 10px 25px;
      font-size: 1.06rem;
      color: #fff;
      border-radius: 40px;
      margin: 3px 0 7px;
      gap: 8px;
      transition: transform .15s, filter .15s;
    }
    .robot-game button.jsg-action:hover {transform: translateY(-2px);filter: brightness(1.08)}
    .robot-game button.jsg-action:active {transform: translateY(2px)}
    .robot-game .jsg-board {
      width: min(100%, 470px, max(260px, calc(130dvh - 324px)));
      display: grid;
      grid-template-columns: repeat(4,minmax(0,1fr));
      gap: clamp(6px, 1.7vw, 12px);
      padding-bottom: 6px;
    }
    .robot-game button.jsg-tile {
      width: 100%;
      aspect-ratio: 1;
      perspective: 600px;
      border-radius: 16%;
      user-select: none;
      transition: transform .12s;
    }
    .robot-game button.jsg-tile:enabled:hover {transform: translateY(-3px)}
    .robot-game button.jsg-tile[aria-disabled="true"] {cursor: default;transform: none}
    .robot-game .jsg-face {
      display: grid;
      place-items: center;
      position: absolute;
      inset: 0;
      border-radius: inherit;
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
      transition: transform .34s ease-in-out, background .2s;
    }
    .robot-game .jsg-face svg {width: 78%;height: 78%}
    .robot-game .jsg-back {
      background:
        radial-gradient(ellipse at 18% 18%, #bdf3ff 0 2%, transparent 3%),
        radial-gradient(ellipse at 83% 82%, #bdf3ff 0 2%, transparent 3%),
        linear-gradient(150deg, #58c7ff, #5c47e8);
      box-shadow: inset 0 2px 2px #ffffff70,inset 0 -1px 1px #6351d9,0 4px 0 #393187;
      color: white;
      transform: rotateY(0);
    }
    .robot-game .jsg-back::after {
      position: absolute;
      inset: 6%;
      border-radius: 14%;
      border: 1.5px dashed #dffcffad;
      content: "";
    }
    .robot-game .jsg-back svg {width: 64%;height: 64%}
    .robot-game .jsg-front {
      background: #f2fbff;
      box-shadow: inset 0 0 0 2px #bde2fa,0 4px 0 #8faed8;
      transform: rotateY(180deg);
    }
    .robot-game .jsg-up .jsg-back {transform: rotateY(-180deg)}
    .robot-game .jsg-up .jsg-front {transform: rotateY(0)}
    .robot-game .jsg-ok .jsg-front {
      background: #e0fcf2;
      box-shadow: inset 0 0 0 2px #8ce6cc,0 4px 0 #4fbca8;
    }
    .robot-game .jsg-ok .jsg-front::after {
      display: grid;
      place-items: center;
      position: absolute;
      content: '✓';
      right: -2px;
      top: -3px;
      width: 24%;
      aspect-ratio: 1;
      font-size: clamp(.7rem, 3vw, .91rem);
      font-weight: 900;
      color: white;
      background: var(--teal);
      border-radius: 50%;
    }
    .robot-game .jsg-victory {
      margin-top: 11px;
      color: var(--teal);
      font-size: 1rem;
      font-weight: 900;
    }
    .robot-game .jsg-victory button.jsg-action {margin-top: 8px}
    .robot-game .jsg-stage {
      position: relative;
      width: 100%;
      height: clamp(230px, calc(100vh - 262px), 424px);
      height: clamp(230px, calc(100dvh - 262px), 424px);
      border-radius: 21px;
      overflow: hidden;
      isolation: isolate;
      background: #1d508b;
    }
    .robot-game .jsg-stage canvas {
      display: block;
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      touch-action: none;
      cursor: grab;
    }
    .robot-game .jsg-stage canvas:active {cursor: grabbing}
    .robot-game .jsg-overlay {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 7px;
      position: absolute;
      inset: 0;
      font-size: 1rem;
      color: white;
      font-weight: 800;
      padding: 12px;
      text-shadow: 0 2px 5px #133461bb;
      background: #12316088;
    }
    .robot-game .jsg-overlay.jsg-intro {background: transparent}
    .robot-game .jsg-overlay strong {font-size: 1.55rem;font-weight: 1000}
    .robot-game .jsg-stage canvas:focus-visible {outline: 3px solid #ffdc58;outline-offset: -4px}
    .robot-game .jsg-danger {color: #ca2038}
    @media (prefers-reduced-motion: reduce) {
      .robot-game button, .robot-game .jsg-face {transition: none!important}
    }
    @media (max-width: 430px) {
      .robot-game .jsg-stats {gap: 10px;font-size: .88rem}
      .robot-game .jsg-stat {gap: 3px}
      .robot-game .jsg-stat b {font-size: 1rem}
      .robot-game button.jsg-icon {width: 38px;height: 38px}
    }
  `;

  const svg = inner => '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>';
  const chip = svg(`
    <g stroke="currentColor" stroke-width="4.5">
      <rect x="15" y="15" width="50" height="50" rx="12"/>
      <path d="M28 6V15M40 6V15M52 6V15 M28 65V74M40 65V74M52 65V74 M6 28H15M6 40H15M6 52H15 M65 28H74M65 40H74M65 52H74"/>
      <path d="M32 34a8 8 0 1 1 12 7q-4 2-4 6M40 54v1" stroke-width="6"/>
    </g>`);
  const batteryIcon=svg(`
    <rect x="30" y="3" width="20" height="9" rx="3" fill="#4943b8"/>
    <rect x="16" y="10" width="48" height="65" rx="11" fill="#6452ec"/>
    <rect x="22" y="16" width="36" height="52" rx="6" fill="#282170"/>
    <path d="M45 20L26 46h12l-3 17 19-27H42z" fill="#47edf6"/>`);
  const retry = svg('<path d="M17 29a26 26 0 1 1-1 19M15 10v20h21" stroke="currentColor" stroke-width="8"/>');
  const pause = svg('<path d="M27 19v42m26-42v42" stroke="currentColor" stroke-width="13"/>');
  const play = svg('<path d="M19 11q0-7 6-3l43 28q6 4 0 8L25 72q-6 4-6-3Z" fill="currentColor"/>');
  const clock = svg('<circle cx="40" cy="40" r="32" stroke="#2876c4" stroke-width="7" fill="#e6f4ff"/><path d="M40 20V41l14 9" stroke="#124582" stroke-width="7"/>');
  // Pairs differ by silhouette, colour and expression.
  function robot(body,shadow,light,top,eyes,accessory='') {
    return svg(`
      ${top}
      <rect x="2" y="34" width="76" height="21" rx="7" fill="${shadow}"/>
      <rect x="8" y="17" width="64" height="53" rx="20" fill="${shadow}"/>
      <rect x="8" y="15" width="64" height="50" rx="20" fill="${body}"/>
      <path d="M17 27Q20 21 28 21H37" stroke="white" stroke-opacity=".65" stroke-width="4"/>
      <rect x="14" y="28" width="52" height="31" rx="14" fill="#181644"/>
      <g stroke="${light}" fill="none" stroke-width="5">${eyes}</g>
      ${accessory}
      `);
  }
  const art=[
    ['Robot biru',robot('#31cef0','#2271cf','#6df7ff',
      '<path d="M40 17V6" stroke="#2c68b1" stroke-width="4"/><circle cx="40" cy="7" r="6" fill="#2188de"/><circle cx="39" cy="6" r="3" fill="#8dfdff"/>',
      '<path d="M29 38v7M51 38v7M36 48q4 5 8 0" stroke-width="4"/>')],
    ['Robot kucing',robot('#f567a7','#ae338b','#ff9ed7',
      '<path d="M12 28L7 5Q6 1 11 3L35 18M68 28L73 5Q74 1 69 3L45 18" fill="#c73691"/><path d="M15 23L12 9L27 19M65 23L68 9L53 19" fill="#ff9fbd"/>',
      '<path d="M23 43l5-5 5 5M47 43l5-5 5 5M34 48q2 5 6 0 4 5 6 0" stroke-width="3.8"/>',
      '<path d="M9 48l11 1M8 56l12-3M71 48l-11 1M72 56l-12-3" stroke="#fff3f8" stroke-width="2.5"/>')],
    ['Robot ungu',robot('#9176fa','#5038bd','#c6aaff',
      '<path d="M23 20L18 7M57 20L62 7" stroke="#6053b7" stroke-width="4"/><circle cx="18" cy="7" r="6" fill="#a074fa"/><circle cx="62" cy="7" r="6" fill="#a074fa"/>',
      '<circle cx="40" cy="43" r="10"/><circle cx="42" cy="41" r="4" fill="#eee6ff" stroke="none"/>')],
    ['Robot hijau',robot('#26c9a0','#019b8b','#58fcd4',
      '<path d="M40 21Q20 21 21 3Q39 3 40 21Q42 3 59 3Q59 21 40 21" fill="#07ad7f"/>',
      '<path d="M23 42h10M47 42h10M35 49q5 5 10 0" stroke-width="4"/>')],
    ['Robot petir',robot('#ffc637','#df7a17','#ffdd65',
      '<path d="M49 2H35l-7 12h9l-4 12 20-17H43Z" fill="#fc923d"/>',
      '<path d="M23 37l10 6-10 5M57 37l-10 6 10 5" stroke-width="4"/>',
      '<path d="M49 2H35l-7 12h9l-4 12 20-17H43Z" fill="#ffef7b" stroke="#e58319" stroke-width="2"/>')],
    ['Robot pilot',robot('#ff665e','#bf344d','#ff9f82',
      '<path d="M40 17V7M23 7h34" stroke="#c74359" stroke-width="5"/><circle cx="40" cy="7" r="6" fill="#ff895b"/>',
      '<circle cx="28" cy="42" r="7" stroke-width="3.5"/><circle cx="52" cy="42" r="7" stroke-width="3.5"/><path d="M35 42h10" stroke-width="3"/>',
      '<rect x="2" y="35" width="9" height="21" rx="4" fill="#fcc65f"/><rect x="69" y="35" width="9" height="21" rx="4" fill="#fcc65f"/>')]
  ];

  function reward(n) {
    window.dispatchEvent(new CustomEvent('robo:energy',{detail:n}));
  }

  function memory(root,onReset) {
    const cards = [...art, ...art];
    for (let i=cards.length-1;i>0;i--) {
      const pick = Math.floor(Math.random()*(i+1));
      [cards[i],cards[pick]] = [cards[pick],cards[i]];
    }
    root.innerHTML = `
      <p class="jsg-hint">Buka dua kartu dan temukan semua pasangan.</p>
      <div class="jsg-stats">
        <span class="jsg-stat">Pasangan <b data-pairs>0/6</b></span>
        <span class="jsg-stat">Langkah <b data-turn>0</b></span>
        <button type="button" class="jsg-icon" aria-label="Acak dan mulai ulang" title="Acak dan mulai ulang" data-reset>${retry}</button>
      </div>
      <div class="jsg-board">${cards.map((card,i) =>
        '<button type="button" class="jsg-tile" aria-label="Kartu '+(i+1)+'"><span class="jsg-face jsg-back">'+chip+'</span><span class="jsg-face jsg-front">'+card[1]+'</span></button>'
      ).join('')}</div>
      <div class="jsg-victory" hidden>
        <div role="status"></div>
        <button type="button" class="jsg-action" data-replay>Main lagi</button>
      </div>`;
    const all = [...root.querySelectorAll('.jsg-tile')];
    const victory = root.querySelector('.jsg-victory');
    let pairs=0, turns=0, open=null, locked=false, pending=null;
    const flip = (i,up) => {
      all[i].classList.toggle('jsg-up',up);
      all[i].setAttribute('aria-disabled', String(up));
      all[i].setAttribute('aria-label', up ? cards[i][0] : 'Kartu '+(i+1));
    };
    function tryCard(i) {
      if (locked || all[i].classList.contains('jsg-up')) return;
      flip(i,true);
      if (open === null) {
        open=i;
        return;
      }
      const second=open;
      open=null;
      root.querySelector('[data-turn]').textContent=String(++turns);
      if (cards[second] === cards[i]) {
        for (const id of [second,i]) {
          all[id].classList.add('jsg-ok');
          all[id].setAttribute('aria-label', cards[id][0]+', cocok');
        }
        root.querySelector('[data-pairs]').textContent=(++pairs)+'/6';
        reward(3);
        if (pairs===6) {
          victory.hidden=false;
          victory.querySelector('[role=status]').textContent='Semua cocok dalam '+turns+' langkah!';
          victory.querySelector('button').focus({preventScroll:true});
        }
      } else {
        locked=true;
        pending=setTimeout(() => {
          flip(second,false);
          flip(i,false);
          locked=false;
        }, 950);
      }
    }
    all.forEach((tile,i) => {
      tile.addEventListener('click',()=>tryCard(i));
      tile.addEventListener('keydown',e => {
        const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[e.key];
        if (step) {
          e.preventDefault();
          all[(i+step+all.length)%all.length].focus();
        }
      });
    });
    root.querySelector('[data-reset]').onclick=onReset;
    root.querySelector('[data-replay]').onclick=onReset;
    return () => clearTimeout(pending);
  }

  // The skyline stays cached until the play area changes size.
  function scene(ctx,w,h) {
    const gradient=ctx.createLinearGradient(0,0,0,h);
    gradient.addColorStop(0,'#100f40');
    gradient.addColorStop(.5,'#343aa5');
    gradient.addColorStop(.88,'#23ccf4');
    gradient.addColorStop(1,'#78eeff');
    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,w,h);
    const glow=ctx.createRadialGradient(w*.78,h*.2,0,w*.78,h*.2,w*.42);
    glow.addColorStop(0,'#995affb8');
    glow.addColorStop(1,'#6d42ff00');
    ctx.fillStyle=glow;
    ctx.fillRect(0,0,w,h);
    for (let i=0;i<40;i++) {
      const x=((i*113+21)%263)/263*w, y=((i*203+15)%373)/373*h*.59;
      if (i%6===0) {
        ctx.save();ctx.translate(x,y);ctx.scale(.65,.65);
        path(ctx,'M0-8L2-2 7 0 2 2 0 8 -2 2 -7 0 -2-2Z','#c6faff');
        ctx.restore();
      } else circle(ctx,x,y,i%2?1:1.5,'#b2b9ff');
    }
    ctx.save();
    ctx.translate(w*.8,h*.19);
    const r=Math.min(w,h)*.085;
    ctx.rotate(-.36);
    const planet=ctx.createLinearGradient(0,-r,0,r);
    planet.addColorStop(0,'#b09aff');planet.addColorStop(1,'#583ac1');
    circle(ctx,0,0,r,planet);
    ctx.lineWidth=r*.12;ctx.strokeStyle='#c5b5ffbb';
    ctx.beginPath();ctx.ellipse(0,0,r*1.6,r*.32,0,-.8,Math.PI+.8);ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.scale(w/480,h/420);
    for (let i=0;i<26;i++) {
      const x=i*20-10, base=337;
      const y=200+(i*53)%107;
      ctx.fillStyle='#3539ac99';ctx.fillRect(x,y,19,base-y);
      ctx.fillStyle='#95c4ff88';ctx.fillRect(x+2,y+3,2,base-y);
      ctx.fillRect(x+3,y+4,12,1);
    }
    for (let i=0;i<16;i++) {
      const x=i*34-12, y=265+(i*71)%65-(i%5===0?62:0);
      ctx.fillStyle='#1a2565';ctx.fillRect(x,y,32,342-y);
      if (i%3===0) {
        ctx.fillRect(x+7,y-10,18,10);ctx.fillRect(x+15,y-26,2,16);
        circle(ctx,x+16,y-26,2,'#51eaff');
      }
      ctx.fillStyle='#546bde';ctx.fillRect(x,y,32,2);
      for (let c=0;c<4;c++) for (let k=0;k<(342-y)/10;k++) {
        ctx.fillStyle=(c+k+i)%4===0?'#6addf7':'#384d9d';
        ctx.fillRect(x+4+c*7,y+5+k*10,3,5);
      }
    }
    ctx.fillStyle='#151649';ctx.fillRect(0,340,480,80);
    ctx.fillStyle='#78e3ff';ctx.fillRect(0,340,480,2);
    ctx.strokeStyle='#5956d9';ctx.lineWidth=1.3;
    ctx.beginPath();
    for(let j=-9;j<=9;j++) {ctx.moveTo(240+j*28,342);ctx.lineTo(240+j*86,420)}
    for(const y of [348,357,372,394,418]) {ctx.moveTo(0,y);ctx.lineTo(480,y)}
    ctx.stroke();ctx.restore();
  }
  const paths=new Map();
  function path(ctx,d,fill,stroke='',weight=1) {
    if (!paths.has(d)) paths.set(d,new Path2D(d));
    const p=paths.get(d);
    if (fill) {ctx.fillStyle=fill;ctx.fill(p)}
    if (stroke) {
      ctx.strokeStyle=stroke;ctx.lineWidth=weight;
      ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke(p);
    }
  }
  function circle(ctx,x,y,r,fill) {
    ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }
  const colors=['#3cedff','#7fffba','#d8a2ff','#ffeb64'];
  function battery(ctx,x,y,size,rotation,n) {
    const color=colors[n];
    ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(size/50,size/50);
    ctx.shadowColor=color;ctx.shadowBlur=12;
    path(ctx,'M-7-16V-21Q-7-24-4-24H4Q7-24 7-21V-16Z',color);
    path(ctx,'M-10-18H10Q16-18 16-12V15Q16 22 10 22H-10Q-16 22-16 15V-12Q-16-18-10-18Z','#20164d',color,3);
    ctx.shadowBlur=0;
    path(ctx,'M4-13L-10 4H-2L-5 17L10-2H2Z',color);
    path(ctx,'M-12-9V-11Q-12-14-9-14H-6','','#fff',2);
    ctx.restore();
  }
  function drone(ctx,x,y,width) {
    ctx.save();ctx.translate(x,y);ctx.scale(width/100,width/100);
    ctx.shadowColor='#33e7ff';ctx.shadowBlur=8;
    path(ctx,'M-35 23L-30 49L-25 23 M25 23L30 49L35 23','#37e8ff');
    path(ctx,'M-33 25L-30 42L-27 25 M27 25L30 42L33 25','#ffffff');
    ctx.shadowBlur=0;
    path(ctx,'M-44 7H44V22Q44 30 38 30H-38Q-44 30-44 22Z','#6661f3','#b9d5ff',2);
    path(ctx,'M-30 5H30V26Q30 40 16 40H-16Q-30 40-30 26Z','#d8e8ff','#8d9dfa',2);
    path(ctx,'M-23 12H23V23Q23 34 13 34H-13Q-23 34-23 23Z','#120e38');
    path(ctx,'M-11 19V23M11 19V23','','#4af6ff',4.8);
    path(ctx,'M-4 25Q0 30 4 25','','#4af6ff',2.2);
    path(ctx,'M-46-2H46Q49-2 49 2V6Q49 10 44 10H-44Q-49 10-49 6V2Q-49-2-46-2Z','#6574e2','#fff',2);
    path(ctx,'M-43 4H43','','#52fcff',5);
    path(ctx,'M-38 18v3m76-3v3','','#ffe671',4);
    ctx.restore();
  }

  function catching(root) {
    root.innerHTML=`
      <p class="jsg-hint">Geser robot atau pakai tombol panah kiri dan kanan.</p>
      <div class="jsg-stats">
        <span class="jsg-stat">${batteryIcon} Energi <b data-score>0</b></span>
        <span class="jsg-stat">${clock} <b data-time>30</b> detik</span>
        <button hidden type="button" class="jsg-icon" data-pause aria-label="Jeda" title="Jeda">${pause}</button>
      </div>
      <div class="jsg-stage">
        <canvas tabindex="0" aria-label="Tangkap baterai yang jatuh dengan menggeser robot ke kiri dan kanan"></canvas>
        <div class="jsg-overlay jsg-intro">
          <strong hidden></strong>
          <span role="status" hidden></span>
          <button type="button" class="jsg-action">Mulai main</button>
        </div>
      </div>`;
    const by=q=>root.querySelector(q);
    const stage=by('.jsg-stage'), canvas=by('canvas'), ctx=canvas.getContext('2d');
    const backdrop=document.createElement('canvas'), bg=backdrop.getContext('2d');
    const overlay=by('.jsg-overlay'), action=by('.jsg-action'), pauseBtn=by('[data-pause]');
    const title=by('strong'), message=by('[role=status]'), score=by('[data-score]'), timer=by('[data-time]');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pressed=new Set();
    let w=0,h=0,dpr=1,scale,width,line,x=.5,target=.5;
    let mode='intro',t=0,points=0,record=0,batteries=[],fx=[],last=0,next=.25,raf=0,down=null;
    try {record=Number(localStorage.getItem('robot-energy-best'))||0} catch {}
    function resize() {
      const rect=stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      w=rect.width;h=rect.height;dpr=Math.min(2,window.devicePixelRatio||1);
      canvas.width=backdrop.width=Math.round(w*dpr);
      canvas.height=backdrop.height=Math.round(h*dpr);
      bg.setTransform(dpr,0,0,dpr,0,0);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      scale=Math.min(w/375,h/320,1.16);
      width=96*scale;line=h-60*scale;
      scene(bg,w,h);
      draw();
    }
    function draw() {
      if (!w || !h) return;
      ctx.drawImage(backdrop,0,0,w,h);
      if (!reduced) {
        for (let i=1;i<=42;i++) {
          const starX=((i*37)%97)/97*w+Math.sin(i+t)*1.8;
          const starY=(((i*47)%91)/91*h+t*(2+i%7))%h;
          circle(ctx,starX,starY,i%2?1.1:0.8,'#d8faff90');
        }
      }
      if (mode==='intro') {
        battery(ctx,w*.22,h*.24,48*scale,-.24,0);
        battery(ctx,w*.75,h*.714,40*scale,.19,1);
        battery(ctx,w*.50,h*.16,36*scale,.29,2);
      }
      for (const g of batteries) {
        battery(ctx,g.x*w,g.y*line,g.size*scale,reduced?0:Math.sin(4*t+g.n)*.24,g.n);
      }
      drone(ctx,Math.max(width/2,Math.min(w-width/2,x*w)),line,width);
      for (const f of fx) {
        ctx.save();ctx.globalAlpha=Math.min(1,3*(.6-f.age));ctx.translate(f.x*w,line-16-f.age*65);
        ctx.fillStyle='#ffe861';ctx.strokeStyle='#13447e';ctx.lineWidth=4;
        ctx.font='900 21px Nunito, sans-serif';ctx.textAlign='center';
        ctx.strokeText('+1',0,0);ctx.fillText('+1',0,0);
        if (!reduced) {
          for (let i=0;i<7;i++) {
            circle(ctx,Math.cos(i*.9)*(14+f.age*65),-8+Math.sin(i*.9)*(14+f.age*65),3,i%2?'#fff':'#ffd930');
          }
        }
        ctx.restore();
      }
    }
    const bound=v=>Math.min(1-width/(2*w),Math.max(width/(2*w),v));
    function update(dt) {
      t=Math.min(30,t+dt);
      const seconds=Math.ceil(30-t);
      if (timer.textContent!==String(seconds)) {
        timer.textContent=String(seconds);
        timer.classList.toggle('jsg-danger', seconds<=5);
      }
      const dx=Number(pressed.has('ArrowRight'))-Number(pressed.has('ArrowLeft'));
      target=bound(target+dx*dt*1.35);
      x=bound(x+(target-x)*(1-Math.exp(-27*dt)));
      if (t>=next && t<28.55) {
        batteries.push({x:.09+Math.random()*.82,y:-.12,n:Math.floor(Math.random()*4),size:43,speed:.43+t*.011});
        next=t+.93-t*.014;
      }
      fx=fx.filter(f=>(f.age+=dt)<.6);
      batteries=batteries.filter(g=>{
        const half=g.size*scale*.4;
        const before=g.y*line+half;
        g.y+=g.speed*dt;
        if (before<line && g.y*line+half>=line && Math.abs(g.x-x)*w<width*.5+half*.52) {
          score.textContent=String(++points);
          reward(1);
          fx.push({x:g.x,age:0});
          return false;
        }
        return g.y*line-half<h;
      });
    }
    function tick(now) {
      if (mode!=='run') return;
      const dt=Math.max(0,Math.min(.12,(now-last)/1000));
      last=now;
      if (w && h) update(dt);
      draw();
      if (t>=30) {
        record=Math.max(points,record);
        try {localStorage.setItem('robot-energy-best',String(record))} catch {}
        stop('end');
      } else raf=requestAnimationFrame(tick);
    }
    function stop(state) {
      if (mode!=='run') return;
      mode=state;pressed.clear();down=null;
      cancelAnimationFrame(raf);
      const ended=state==='end';
      pauseBtn.hidden=true;overlay.hidden=false;
      overlay.classList.remove('jsg-intro');
      title.hidden=message.hidden=false;
      title.textContent=ended?'Waktu habis!':'Jeda';
      message.textContent=ended?points+' baterai terkumpul · Rekor '+record:'Masih ada '+Math.ceil(30-t)+' detik.';
      action.innerHTML=ended?retry+' Main lagi':play+' Lanjutkan';
      action.focus({preventScroll:true});
    }
    function start() {
      if (mode==='run') return;
      if (mode!=='pause') {
        t=points=0;x=target=.5;batteries=[];fx=[];next=.25;
        score.textContent='0';timer.textContent='30';timer.classList.remove('jsg-danger');
      }
      overlay.hidden=true;pauseBtn.hidden=false;
      mode='run';
      resize();
      canvas.focus({preventScroll:true});
      last=performance.now();raf=requestAnimationFrame(tick);
    }
    function move(e) {
      if (mode!=='run' || !w) return;
      const rect=canvas.getBoundingClientRect();
      target=bound((e.clientX-rect.left)/rect.width);
    }
    canvas.addEventListener('pointerdown',e=>{
      down=e.pointerId;
      canvas.setPointerCapture(down);
      move(e);
    });
    canvas.addEventListener('pointermove',e=>{
      if (e.pointerType==='mouse' || e.pointerId===down) move(e);
    });
    canvas.addEventListener('lostpointercapture',()=>{down=null});
    function key(e) {
      if (mode!=='run' || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
        e.preventDefault();
        if (e.type==='keyup') pressed.delete(e.key);
        else {
          if (!pressed.has(e.key)) target=bound(target+(e.key==='ArrowRight' ? .056:-.056));
          pressed.add(e.key);
        }
      } else if (e.key===' ' && e.type==='keydown' && e.target===canvas && !e.repeat) {
        e.preventDefault();stop('pause');
      }
    }
    const suspend=()=>stop('pause');
    const visibility=()=>{if(document.hidden)suspend()};
    action.onclick=start;
    pauseBtn.onclick=suspend;
    const observer=new ResizeObserver(resize);
    observer.observe(stage);
    resize();
    window.addEventListener('blur',suspend);
    window.addEventListener('keydown',key);
    window.addEventListener('keyup',key);
    document.addEventListener('visibilitychange',visibility);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('blur',suspend);
      window.removeEventListener('keydown',key);
      window.removeEventListener('keyup',key);
      document.removeEventListener('visibilitychange',visibility);
    };
  }

  window.mountGame=(type,host) => {
    if (!document.getElementById('robot-game-css')) {
      const style=document.createElement('style');
      style.id='robot-game-css';
      style.textContent=css;
      document.head.append(style);
    }
    const root=document.createElement('div');
    root.className='robot-game';
    host.replaceChildren(root);
    function resetMemory() {
      destroy();
      destroy=memory(root,resetMemory);
      root.querySelector('.jsg-tile').focus({preventScroll:true});
    }
    let destroy=type==='catch'?catching(root):memory(root,resetMemory);
    return () => {destroy();root.remove()};
  };
})();
