(() => {
  'use strict'
  const $ = selector => document.querySelector(selector)
  const brand = $('.site')
  const nav = $('#navigation')
  const burger = $('.burger')
  const container = $('#katalog').firstElementChild
  const empty = container.querySelector('.empty')
  const heading = container.querySelector('.sectionHead')
  const disclaimer = 'RTP dan pola adalah informasi editorial. Keduanya tidak menjamin kemenangan atau hasil sesi permainan.'
  const text = x => typeof x === 'string' ? x.trim() : ''
  const list = x => Array.isArray(x) ? x : []
  const rate = n => Number.isFinite(n) && n >= 0 && n <= 100
  const slugify = s => text(s).normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
  const tr = s => s.toLocaleLowerCase('id-ID')
  const format = n => n.toLocaleString('id-ID',{maximumFractionDigits:2}) + '%'
  const parseDate = value => /(Z|[+-]\d\d:\d\d)$/i.test(text(value)) ? Date.parse(value) : NaN
  const pageLink = '/rtp/katalog.json?v=20261213b'
  const pictures = new Set(['jpg','jpeg','png','webp','avif'])
  let config, source, active = [], stamp = '', page = 0, busy = false, clockSkew = 0
  let selection = '', tab = 0, returnTo, dateFormat
  let thresholds = [60,80,90]
  const now = () => Date.now() + clockSkew

  function node(tag,cls,label) {
    const el = document.createElement(tag)
    if (cls) el.className = cls
    if (label != null) el.textContent = String(label)
    return el
  }
  function button(label,run,cls) {
    const el = node('button',cls,label)
    el.type = 'button'
    el.addEventListener('click',run)
    return el
  }
  function menu(open) {
    nav.dataset.open = String(open)
    burger.setAttribute('aria-expanded',String(open))
    burger.setAttribute('aria-label',open ? 'Tutup menu' : 'Menu')
  }
  burger.onclick = () => menu(nav.dataset.open !== 'true')
  nav.onclick = () => menu(false)
  document.addEventListener('keydown',ev=>{
    if (ev.key === 'Escape' && nav.dataset.open === 'true') {
      menu(false)
      burger.focus()
    }
  })
  document.addEventListener('click',ev=>{
    if (!nav.contains(ev.target) && !burger.contains(ev.target)) menu(false)
  })

  function photoPath(value) {
    if (!text(value)) return ''
    if (/^https:\/\/rtpapi\.games\/img\/games\/[a-z0-9-]+\/\d+\.(webp|jpg)$/.test(value)) return value
    try {
      const u = new URL(value,location.origin + '/rtp/')
      if (u.origin !== location.origin || u.username || u.password || !pictures.has(u.pathname.split('.').pop().toLowerCase())) return ''
      return u.pathname
    } catch { return '' }
  }

  function readGame(item,time) {
    if (!item || item.aktif === false) return
    const name = text(item.nama), provider = text(item.provider), image = photoPath(item.gambar)
    const slug = slugify(item.slug || name)
    const initial = parseDate(item.diperbarui)
    if (!name || !provider || !image || !slug || !Number.isFinite(initial) || time < initial) return
    let value = item.rtp, at = initial, next = null
    const r = item.rotasi
    if (!config.jedaRotasi && r && [1,2].includes(r.jam)) {
      const values = list(r.nilai)
      const start = parseDate(r.mulai || item.diperbarui)
      if (!Number.isFinite(start) || !values.length || !values.every(rate)) return
      if (time >= start) {
        const interval = r.jam * 3600000
        const turns = Math.floor((time - start) / interval)
        const n = values.length
        const first = Number.isInteger(r.indeksAwal) && r.indeksAwal >= 0 && r.indeksAwal < n ? r.indeksAwal : 0
        let step = r.urutan === 'mundur' ? -turns : turns
        if (r.urutan === 'acak' && turns && n > 1) {
          const seed = Math.imul((Math.floor(start / 1000) ^ turns),2654435761)
          step = 1 + ((seed ^ (seed >>> 16)) >>> 0) % (n - 1)
        }
        value = values[((first + step) % n + n) % n]
        at = start + turns * interval
        if (n > 1) next = at + interval
      }
    }
    if (!rate(value)) return
    const patterns = list(item.pola).filter(p=>p && p.aktif !== false && text(p.judul) && list(p.langkah).some(s=>text(s)||(s?.aktif!==false&&text(s?.judul))))
    return {slug,name,provider,image,value,at,next,initial,patterns,info:text(item.informasi),badge:text(item.badge),category:text(item.kategori)}
  }

  function readAll() {
    const used = new Set(), rows = [], time = now()
    for (const item of config.permainan) {
      const g = readGame(item,time)
      if (!g) continue
      const keys = ['slug:'+g.slug,'foto:'+g.image,'nama:'+tr(g.provider+'|'+g.name).replace(/\s+/g,' ')]
      if (keys.some(key=>used.has(key))) continue
      keys.forEach(key=>used.add(key))
      rows.push(g)
    }
    return rows
  }

  const total = node('span')
  total.setAttribute('role','status')
  heading.append(total)
  const form = node('form','filters')
  form.setAttribute('role','search')
  form.onsubmit = ev=>ev.preventDefault()
  function input(type,label) {
    const el = node('input')
    el.type = type
    el.setAttribute('aria-label',label)
    if (type === 'number') {
      el.min = '0'
      el.max = '100'
      el.step = '0.01'
    }
    return el
  }
  const search = input('search','Cari permainan')
  search.placeholder = 'Cari judul atau provider'
  const box = node('label','search-label')
  box.append(search)
  form.append(box)
  function select(label) {
    const el = node('select')
    el.setAttribute('aria-label',label)
    form.append(el)
    return el
  }
  const filters = [['provider','provider'],['category','kategori'],['badge','badge']].map(([key,label])=>({key,label,el:select('Filter '+label)}))
  const min = input('number','RTP minimal'), max = input('number','RTP maksimal')
  min.placeholder = '0'
  max.placeholder = '100'
  const range = node('label')
  range.append('RTP',min,'–',max,'%')
  form.append(range)
  const order = select('Urutkan')
  order.append(new Option('Urutan katalog',''),new Option('RTP tertinggi','rtp'),new Option('Nama A–Z','nama'))
  const reset = button('Reset',()=>{ form.reset(); refilter(); search.focus() })
  form.append(reset)
  const grid = node('div','games')
  grid.id = 'hasil-katalog'
  const notice = node('p')
  notice.id = 'pemberitahuan'
  notice.setAttribute('role','status')
  const paging = node('div','rail')
  for (const el of [form,grid,notice,paging]) {
    el.hidden = true
    container.append(el)
  }
  form.oninput = refilter
  function refilter() { page = 0; draw() }
  function setupFilters() {
    for (const {key,label,el} of filters) {
      const chosen = el.value
      const options = Array.from(new Set(active.map(g=>g[key]).filter(Boolean))).sort((a,b)=>a.localeCompare(b,'id'))
      el.replaceChildren(new Option('Semua '+label,''),...options.map(x=>new Option(x,x)))
      el.hidden = !options.length
      if (options.includes(chosen)) el.value = chosen
    }
  }

  function meter(g) {
    const el = node('div','meter')
    const title = node('b')
    title.append('RTP',node('strong','',format(g.value)))
    const track = node('div'),bar = node('span')
    bar.style.width = g.value+'%'
    bar.style.background = ['#ff7283','#ffbd55','#5abfff','#51e8b6'][thresholds.filter(x=>g.value >= x).length]
    track.append(bar)
    const updated = node('small','',dateFormat.format(g.at))
    updated.title = 'Waktu pengambilan data dari RTP CORAK4D'
    el.append(title,track,updated)
    return el
  }
  function photo(g) {
    const img = node('img')
    img.alt = ''
    img.referrerPolicy = 'no-referrer'
    img.loading = 'lazy'
    img.decoding = 'async'
    img.onerror = () => {
      const msg = node('span','fallback','Gambar tidak tersedia')
      img.replaceWith(msg)
    }
    img.src = g.image
    return img
  }
  function badges(g) {
    const set = node('div','badges')
    if (g.badge) {
      const badge = node('span','solid',g.badge)
      badge.style.setProperty('--badge','#f4c6ff')
      badge.style.setProperty('--contrast','#271336')
      set.append(badge)
    }
    return set
  }
  function card(g) {
    const el = button('',()=>openGame(g,el),'game')
    el.dataset.slug = g.slug
    el.setAttribute('aria-haspopup','dialog')
    const art = node('div','art')
    const cover=photo(g)
    cover.addEventListener('load',()=>{
      if (Math.abs(cover.naturalWidth/cover.naturalHeight-1) > 0.07) {
        const backdrop=cover.cloneNode()
        backdrop.className='blur'
        backdrop.setAttribute('aria-hidden','true')
        art.prepend(backdrop)
        cover.className='contain'
      }
    },{once:true})
    art.append(cover,badges(g),node('span','over',g.patterns.length ? 'LIHAT POLA' : 'LIHAT INFO'))
    const detail = node('div','details')
    detail.append(node('small','',g.provider),node('h3','',g.name),meter(g))
    el.append(art,detail)
    return el
  }
  function draw() {
    empty.hidden = !!active.length
    $('#memuat').hidden = true
    total.hidden = form.hidden = grid.hidden = !active.length
    notice.hidden = paging.hidden = true
    const term = tr(search.value.trim())
    const rows = active.filter(g=>
      (!term || tr(g.name+' '+g.provider).includes(term)) &&
      (!min.value || g.value >= min.valueAsNumber) && (!max.value || g.value <= max.valueAsNumber) &&
      filters.every(({key,el})=>!el.value || g[key] === el.value)
    )
    if (order.value === 'rtp') rows.sort((a,b)=>b.value - a.value)
    if (order.value === 'nama') rows.sort((a,b)=>a.name.localeCompare(b.name,'id',{numeric:true}))
    const size = Math.max(1,Math.min(70,Math.floor(Number(config.perHalaman)||24)))
    const last = Math.max(0,Math.ceil(rows.length/size)-1)
    page = Math.min(last,Math.max(page,0))
    const focused = document.activeElement?.dataset?.slug
    grid.replaceChildren(...rows.slice(page*size,(page+1)*size).map(card))
    if (focused) grid.querySelector('[data-slug="'+focused+'"]')?.focus({preventScroll:true})
    total.textContent = rows.length + ' permainan · ' + new Set(rows.map(g=>g.provider)).size + ' provider'
    if (!rows.length && active.length) {
      notice.hidden = false
      notice.textContent = 'Tidak ada hasil. Ubah kata pencarian atau reset filter.'
    }
    if (last) {
      const go = n=>{
        page=n
        draw()
        grid.scrollIntoView({block:'start',behavior:'instant'})
        grid.firstElementChild?.focus({preventScroll:true})
      }
      const back=button('Sebelumnya',()=>go(page-1)),forward=button('Berikutnya',()=>go(page+1))
      back.disabled = page === 0
      forward.disabled = page === last
      paging.replaceChildren(back,(page+1)+' / '+(last+1),forward)
      paging.hidden = false
    }
  }

  const modal = node('dialog')
  modal.setAttribute('aria-labelledby','game-title')
  brand.append(modal)
  function openGame(g,trigger) {
    returnTo = trigger
    history.pushState({katalog:true},'','#pola-'+g.slug)
    syncDialog()
  }
  function closeGame() {
    if (history.state?.katalog) history.back()
    else {
      history.replaceState(null,'',location.pathname+location.search+'#katalog')
      syncDialog()
    }
  }
  modal.oncancel = ev=>{ev.preventDefault();closeGame()}
  modal.onclick = ev=>{if(ev.target===modal)closeGame()}
  function syncDialog() {
    const g = location.hash.startsWith('#pola-') ? active.find(x=>x.slug===location.hash.slice(6)) : null
    if (!g) {
      if (modal.open) {
        modal.close()
        document.documentElement.style.overflow = ''
        if (returnTo?.isConnected) returnTo.focus({preventScroll:true})
        else grid.querySelector('[data-slug="'+selection+'"]')?.focus({preventScroll:true})
      }
      selection = ''
      return
    }
    const same = selection===g.slug
    if (!same || tab>=g.patterns.length) tab=g.patterns.length ? 0 : -1
    selection=g.slug
    const sheet = node('div','sheet')
    const close = button('×',closeGame,'dismiss')
    close.setAttribute('aria-label','Tutup')
    const intro = node('div','summary')
    const summary = node('div')
    const title = node('h2','',g.name)
    title.id='game-title'
    summary.append(node('small','',g.provider),title,badges(g),meter(g))
    intro.append(photo(g),summary)
    sheet.append(close,node('p','eyebrow','DETAIL PERMAINAN'),intro)
    if (g.next) sheet.append(node('p','rtp-time','Pembaruan editorial berikutnya · '+dateFormat.format(g.next)))
    const choices = node('div','rail'),body = node('article')
    const buttons = []
    function content() {
      body.replaceChildren()
      for (const [key,el] of buttons) el.setAttribute('aria-pressed',String(key===tab))
      const group = g.patterns[tab]
      if (!group) {
        body.append(node('h3','','Informasi permainan'))
        if (g.category) body.append(node('p','','Kategori · '+g.category))
        body.append(node('p','',g.info || 'Angka dan pola disalin dari halaman RTP CORAK4D pada 13 Desember 2026. Angka di sumber bisa berubah. Katalog ini tidak diperbarui secara otomatis.'))
        return
      }
      body.append(node('h3','',group.judul))
      const ol=node('ol')
      for (const step of group.langkah) {
        if (text(step)) ol.append(node('li','',step))
        else if (text(step?.judul) && step.aktif!==false) {
          const li=node('li')
          li.append(node('b','',step.judul))
          if (text(step.deskripsi)) li.append(node('p','',step.deskripsi))
          const details = [Number.isInteger(step.spin)&&step.spin>0 ? step.spin+' putaran':'',text(step.mode),typeof step.turbo==='boolean'?'Turbo '+(step.turbo?'aktif':'nonaktif'):''].filter(Boolean)
          if (details.length) li.append(node('small','',details.join(' · ')))
          ol.append(li)
        }
      }
      body.append(ol)
      if (text(group.catatan)) body.append(node('p','',group.catatan))
    }
    function addChoice(i,label) {
      const el=button(label,()=>{tab=i;content()})
      buttons.push([i,el])
      choices.append(el)
    }
    g.patterns.forEach((p,i)=>addChoice(i,p.judul))
    addChoice(-1,'Informasi')
    content()
    if (g.patterns.length) sheet.append(choices)
    sheet.append(body,node('p','caution',disclaimer),button('OK',closeGame,'action fill'))
    modal.replaceChildren(sheet)
    if (!modal.open) {
      modal.showModal()
      document.documentElement.style.overflow='hidden'
    }
    close.focus({preventScroll:true})
  }

  function refresh(force=false) {
    if (!config) return
    const rows = readAll()
    const current=JSON.stringify(rows.map(g=>[g.slug,g.value,g.at]))
    if (!force && stamp===current) return
    active=rows
    stamp=current
    const levels=list(config.ambangRTP)
    if (levels.length===3 && levels.every((x,i)=>rate(x)&&(!i||x>levels[i-1]))) thresholds=levels
    setupFilters()
    draw()
    syncDialog()
  }
  // Kartu yang muncul setelah navigasi awal bisa menggeser bagian panduan.
  const guideCancelEvents = ['wheel', 'touchstart', 'keydown', 'pointerdown', 'hashchange', 'pagehide']
  let pendingGuide = location.hash === '#faq'
  function cancelGuideJump() {
    pendingGuide = false
    for (const type of guideCancelEvents) window.removeEventListener(type, cancelGuideJump)
  }
  if (pendingGuide) {
    for (const type of guideCancelEvents) {
      window.addEventListener(type, cancelGuideJump, { passive: true })
    }
  }
  function alignInitialGuide() {
    if (!pendingGuide) return
    cancelGuideJump()
    if (location.hash === '#faq') {
      $('#faq')?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }

  async function load() {
    if (busy || document.hidden) return
    busy = true
    try {
      const r=await fetch(pageLink,{cache:'no-cache',credentials:'omit'})
      if (!r.ok) throw Error()
      const raw=await r.text()
      const serverDate=Date.parse(r.headers.get('Date')) + Number(r.headers.get('Age')||0)*1000
      if (Number.isFinite(serverDate)) clockSkew=serverDate-Date.now()
      if (source!==raw) {
        const data=JSON.parse(raw)
        if (!Array.isArray(data.permainan)) throw Error()
        dateFormat=new Intl.DateTimeFormat('id-ID',{timeZone:data.zonaWaktu||'Asia/Jakarta',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZoneName:'short'})
        config=data
        source=raw
        refresh(true)
        if (pendingGuide) requestAnimationFrame(alignInitialGuide)
      } else refresh()
    } catch {
      if (!config) {
        $('#memuat').hidden=true
        notice.hidden=false
        notice.textContent='Data katalog belum bisa dimuat. '
        notice.append(button('Coba lagi',load,'action'))
        empty.hidden=true
      } else refresh()
    } finally {busy=false}
  }
  window.addEventListener('hashchange',syncDialog)
  document.addEventListener('visibilitychange',load)
  setInterval(load,60000)
  setInterval(()=>{if(!document.hidden)refresh()},10000)
  load()
})()
