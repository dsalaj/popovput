function paintVista(){
  const old=c,oldSeed=seed
  seed=1461
  c=$('vista').getContext('2d')
  const sky=c.createLinearGradient(0,0,0,320)
  for(const [p,color] of [[0,'#101b23'],[.33,'#475157'],[.59,'#b16e4d'],[.75,'#ffbd69'],[1,'#413c40']])sky.addColorStop(p,color)
  box(0,0,720,420,sky)
  glow(243,213,132,'#ff984281')
  oval(243,211,31,31,'#ffdc8c')
  for(let i=0;i<500;i++){
    const x=rnd(720),y=rnd(247)
    oval(x,y,rnd(45),rnd(4),pick(['#19263314','#19263321','#f49e5912']))
  }
  for(let j=0;j<4;j++){
    let rough=0
    for(let x=0;x<720;x++){
      rough=rough*.96+rnd(4)-2
      const y=227+j*24+Math.sin(x*.029+j*4)*16+Math.sin(x*.077)*3+rough
      box(x,y,1,320,['#865143','#563c38','#353137','#27292c'][j])
      if(j>1)box(x,y-rnd(7),1,9,'#27292c66')
    }
  }
  for(let y=305;y<420;y++){
    box(0,y,720,1,'#39454a')
    for(let i=0;i<60;i++)box(rnd(720),y,rnd(24),1,pick(['#a078552a','#131f2588']))
    for(let i=0;i<3;i++)box(231+rnd(52)-26,y,rnd(24),1,'#f69a4955')
  }
  function tower(x,y,w,h){
    box(x,y,w,h,'#191d21')
    box(x+w*.68,y,w*.32,h,'#41302b')
    for(let i=0;i<h*w*.18;i++)box(x+rnd(w-3),y+rnd(h),3,1,'#070f1755')
    for(let i=0;i<h-7;i+=12){
      for(let j=4;j<w-1;j+=7)box(x+j,y+i+5,2,5,pick(['#0e1419','#0e1419','#dc8941']))
    }
    box(x-2,y-2,w+4,4,'#14171b')
    poly('#12181e',x-3,y,x+w*.6,y-w*1.45,x+w+3,y)
    line(x+w*.6,y-w*1.45,x+w+3,y,'#7c4a33')
    box(x+w*.6,y-w*1.45-9,1,12,ink)
  }
  tower(128,207,24,70);tower(104,236,33,41);tower(149,229,17,52);tower(92,227,13,50)
  tower(167,250,24,30);tower(76,245,16,42)
  for(let i=0;i<9;i++){
    const x=179+rnd(51),y=165+rnd(27)
    line(x-4,y-2,x,y,'#202128');line(x,y,x+3,y-2,'#202128')
  }
  for(let x=0;x<720;x++){
    const y=272+Math.max(0,x-154)*.59+Math.sin(x*.06)*6+rnd(5)
    box(x,y,1,180,'#101b20')
    box(x,y,1,rnd(45),'#29303599')
  }
  ensureTrees()
  for(let i=0;i<180;i++){
    const x=rnd(720),y=365+Math.sin(x*.022+3)*38+rnd(65)
    if(x<210||x>319)blit(trees[i%12],x,y)
  }
  for(let i=0;i<18;i++)blit(trees[i%12],rnd(60),260+rnd(160))
  for(let i=0;i<4000;i++)box(rnd(720),rnd(420),2,1,'#03090212')
  c=old;seed=oldSeed
}

const attributes=[
  [
    'strength','Snaga','Zdravlje i jačina svakog udarca',
    'Svaki bod daje +3 maks. zdravlja i +1 osnovne štete (pojačava i Snažan udar i protunapad). Ključno za direktne borbe protiv teških zvijeri poput gorskih medvjeda, crnog Bauka i rudničkih ložača.',
    v=>`+${v*3} zdravlja · +${v} napada`
  ],
  [
    'agility','Spretnost','Brzina kretanja i izdržljivost (SP)',
    'Svaki bod daje +3 brzine kretanja po putevima i +1 maks. izdržljivosti (SP). Veća izdržljivost ti omogućava češću Odbranu (3 SP) protiv skokova i juriša, kao i češći Snažan udar (3 SP) u dugim borbama.',
    v=>`+${v*3} brzine · +${v} izdržljivosti`
  ],
  [
    'wisdom','Mudrost','Snaga liječenja napicima zdravlja',
    'Napitak zdravlja vraća 30% maks. zdravlja, a svaki bod Mudrosti dodaje još +3. Neprocjenjivo na dugim pohodima daleko od sela (Tamna dolina, PK Šikulje i PK Lukavačka Rijeka), gdje štedi novčiće i spašava glavu protiv šefova.',
    v=>`+${v*3} po napitku`
  ]
]
let previewTimer=null
function heroArchetype(d){
  const {strength:s,agility:a,wisdom:w}=d
  if(s>=4&&s>a&&s>w)return ['Gorski ratnik','Visoko zdravlje i snažni udarci — lako izdržava nalete teških zvijeri i dominira u borbi prsa u prsa.']
  if(a>=4&&a>s&&a>w)return ['Brzi izvidnik','Hitar po putevima Bosnaee s bogatom izdržljivošću — idealan za česte blokove, protunapade i Snažan udar.']
  if(w>=4&&w>s&&w>a)return ['Mudri travar','Izuzetno efikasno liječenje napicima — dugovječan u dugim pohodima kroz duboke rudnike i borbama sa šefovima.']
  if(s>=3&&a>=3&&w<=2)return ['Graničar','Spoj snage i brzine za agresivnu borbu, ali zahtijeva pažljivije čuvanje napitaka daleko od sela.']
  if(s>=3&&w>=3&&a<=2)return ['Čuvar puta','Izdržljiv i otporan uz jako liječenje, sporijeg koraka ali pouzdan u iscrpljujućim borbama.']
  if(a>=3&&w>=3&&s<=2)return ['Vješti putnik','Taktika, blokovi i pametno liječenje nadoknađuju manju sirovu snagu.']
  return ['Svestrani putnik','Uravnotežen spoj snage, brzine i mudrosti — spreman za sve izazove od Donjeg Luga do Lukavačke Rijeke.']
}
function stopPreviewLoop(){
  if(previewTimer){clearInterval(previewTimer);previewTimer=null}
}
function landing(canResume){
  stopPreviewLoop()
  document.body.classList.add('creating')
  document.body.classList.remove('in-creator')
  $('startMenu').hidden=false
  $('creatorScreen').hidden=true
  const draft={...initial,strength:1,agility:1,wisdom:1,look:{...defaultLook}}
  let left=6,confirmed=false,animWalk=true,animStep=0
  let targetSlot=[1,2,3].find(n=>!readSlot(n))||activeSlot
  let deleteConfirm=null
  $('name').value=''
  $('menuNotice').textContent=error
  $('notice').textContent=error

  function enter(){
    stopPreviewLoop()
    ensureWorldReady()
    document.body.classList.remove('creating','in-creator')
    dress();hud();resize();render();save()
    playMusic()
    if(!player.tutorialSeen)showIntroTutorial(0)
  }

  function showStartMenu(){
    stopPreviewLoop()
    document.body.classList.remove('in-creator')
    $('creatorScreen').hidden=true
    $('startMenu').hidden=false
    renderStartMenu()
  }

  function openCreatorScreen(slotNum=targetSlot){
    targetSlot=slotNum
    confirmed=false
    $('notice').textContent=''
    document.body.classList.add('in-creator')
    $('startMenu').hidden=true
    $('creatorScreen').hidden=false
    renderCreatorSlots()
    renderAppearanceControls()
    updateCreator()
    renderPreview()
    stopPreviewLoop()
    previewTimer=setInterval(()=>{
      if(!animWalk)return
      animStep=(animStep+1)%4
      renderPreview()
    },240)
    $('name').focus()
  }

  function renderStartMenu(){
    const slots=[1,2,3].map(n=>({n,data:readSlot(n)}))
    const primarySave=slots.find(s=>s.n===activeSlot&&s.data)||slots.find(s=>s.data)
    const qc=$('quickContinue')
    if(primarySave){
      qc.hidden=false
      qc.textContent=`Nastavi · ${primarySave.data.name||'Putnik'} (Nivo ${primarySave.data.level||1} · Slot ${primarySave.n})`
      qc.onclick=()=>{loadSlot(primarySave.n);enter()}
      $('openCreator').className='secondary-btn'
    }else{
      qc.hidden=true
      $('openCreator').className='primary'
    }
    $('openCreator').onclick=()=>{
      const empty=[1,2,3].find(n=>!readSlot(n))
      openCreatorScreen(empty||activeSlot)
    }
    const box=$('saveSlots')
    box.innerHTML=`<div class="slots-head"><small>SAČUVANI SLOTOVI (3)</small><span>Izaberi ili stvori lika</span></div>`
    for(const {n,data} of slots){
      const row=document.createElement('div')
      row.className='save-slot'+(data?'':' empty')
      if(data){
        const mini=document.createElement('canvas')
        mini.width=32;mini.height=32;mini.className='slot-portrait'
        const hydrated=hydratePlayer(data)
        const sp=traveller(hydrated,0)
        mini.getContext('2d').drawImage(sp,-13,-3)
        row.innerHTML=`
          <div class="slot-info"><strong>Slot ${n} · ${data.name||'Putnik'}</strong><span>Nivo ${data.level||1} · Potez ${data.turn||1} · ${data.coins||0} novč.</span></div>
          <div class="slot-btns">
            <button type="button" class="slot-play">Nastavi</button>
            <button type="button" class="slot-del">${deleteConfirm===n?'Potvrdi?':'×'}</button>
          </div>`
        row.prepend(mini)
        row.querySelector('.slot-play').onclick=()=>{loadSlot(n);enter()}
        row.querySelector('.slot-del').onclick=()=>{
          if(deleteConfirm!==n){deleteConfirm=n;renderStartMenu();return}
          deleteSlot(n);deleteConfirm=null;renderStartMenu()
        }
      }else{
        row.innerHTML=`
          <div class="slot-info"><strong>Slot ${n} · Prazan</strong><span>Klikni da napraviš novog lika u ovom slotu</span></div>
          <div class="slot-btns"><button type="button" class="slot-play">Novi lik</button></div>`
        row.onclick=()=>openCreatorScreen(n)
      }
      box.append(row)
    }
  }

  function renderPreview(){
    const cv=$('previewCanvas')
    if(!cv)return
    const g=cv.getContext('2d')
    g.clearRect(0,0,cv.width,cv.height)
    // Preview the naked/unequipped hero so appearance customization is clearly visible!
    const pose=traveller({look:draft.look,helm:false,armor:false,boots:false,shield:false,sword:false},animWalk?animStep:0)
    g.drawImage(pose,0,0)
    $('previewName').textContent=$('name').value.trim()||'Putnik bez imena'
  }

  function renderCreatorSlots(){
    const el=$('creatorSlotPicker')
    el.innerHTML=[1,2,3].map(n=>{
      const occ=!!readSlot(n)
      return `<button type="button" class="slot-pill${n===targetSlot?' active':''}" data-slot="${n}" title="${occ?'Zauzet slot (zamijenit će postojećeg lika)':'Prazan slot'}">Slot ${n}${occ?' •':''}</button>`
    }).join('')
    for(const btn of el.querySelectorAll('button')){
      btn.onclick=()=>{
        targetSlot=Number(btn.dataset.slot);confirmed=false
        $('notice').textContent=''
        renderCreatorSlots();updateCreator()
      }
    }
  }

  function renderAppearanceControls(){
    const container=$('appearanceControls')
    const groups=[
      {key:'skin',label:'Ten',type:'swatch',items:appearanceOptions.skin.map(s=>({name:s.name,color:s.skin}))},
      {key:'hairStyle',label:'Frizura',type:'pill',items:appearanceOptions.hairStyle},
      {key:'hairColor',label:'Boja kose',type:'swatch',items:appearanceOptions.hairColor.map(h=>({name:h.name,color:h.base,ring:h.hi}))},
      {key:'beard',label:'Brada',type:'pill',items:appearanceOptions.beard},
      {key:'eyes',label:'Boja očiju',type:'swatch',items:appearanceOptions.eyes.map(e=>({name:e.name,color:e.col}))},
      {key:'pants',label:'Hlače',type:'swatch',items:appearanceOptions.pants.map(p=>({name:p.name,color:p.base,ring:p.hi}))}
    ]
    container.innerHTML=groups.map(gr=>{
      const cur=draft.look[gr.key]
      const opts=gr.items.map((it,idx)=>gr.type==='swatch'
        ?`<button type="button" class="swatch${cur===idx?' active':''}" data-akey="${gr.key}" data-idx="${idx}" title="${it.name}" style="--sw:${it.color};--sw2:${it.ring||it.color}"></button>`
        :`<button type="button" class="style-pill${cur===idx?' active':''}" data-akey="${gr.key}" data-idx="${idx}">${it.name}</button>`
      ).join('')
      return `<div class="look-row"><span>${gr.label}</span><div class="look-opts">${opts}</div></div>`
    }).join('')
    container.onclick=e=>{
      const b=e.target.closest('button')
      if(!b)return
      draft.look[b.dataset.akey]=Number(b.dataset.idx)
      sfxClick()
      renderAppearanceControls()
      renderPreview()
    }
  }

  $('attributes').innerHTML=attributes.map(([key,name,shortDesc,detailDesc])=>`
    <div class="attribute">
      <div class="attr-text">
        <div class="attr-title"><strong>${name}</strong><span class="attr-short">${shortDesc}</span></div>
        <div class="attr-detail">${detailDesc}</div>
        <div class="attr-impact" id="impact-${key}"></div>
      </div>
      <div class="attr-ctrl">
        <button type="button" data-key="${key}" data-step="-1" aria-label="Smanji: ${name}">−</button>
        <b id="${key}"></b>
        <button type="button" data-key="${key}" data-step="1" aria-label="Povećaj: ${name}">+</button>
      </div>
    </div>`).join('')

  function updateCreator(){
    $('points').textContent=left
    for(const [key,,,,impactFn] of attributes){
      $(key).textContent=draft[key]
      const imp=$('impact-'+key)
      if(imp)imp.textContent='Trenutni učinak: '+impactFn(draft[key])
    }
    for(const b of $('attributes').querySelectorAll('button')){
      const value=draft[b.dataset.key]
      b.disabled=b.dataset.step==='1'?left===0||value===5:value===1
    }
    const [archTitle,archDesc]=heroArchetype(draft)
    $('archetype').innerHTML=`<small>STIL IGRE</small><strong>${archTitle}</strong><span>${archDesc}</span>`
    $('derived').innerHTML=`
      <span>Zdravlje<b>${maxHP(draft)}</b></span>
      <span>Napad<b>${damage(draft)}–${damage(draft)+5}</b></span>
      <span>Izdržljivost<b>${maxSP(draft)}</b></span>
      <span>Brzina<b>${Math.round(30+3*draft.agility)}</b></span>
      <span>Napitak<b>+${healing(draft)}</b></span>`
    $('depart').textContent=confirmed?`Potvrdi novu igru (Slot ${targetSlot})`:`Kreni na Popov Put (Slot ${targetSlot})`
  }

  $('attributes').onclick=e=>{
    const b=e.target.closest('button')
    if(!b||b.disabled)return
    const n=Number(b.dataset.step)
    draft[b.dataset.key]+=n;left-=n
    $('notice').textContent='';sfxClick();updateCreator()
  }
  $('name').oninput=renderPreview
  $('randomName').onclick=()=>{
    $('name').value=pick(['Vuk','Ognjen','Adem','Boran','Mirza','Kulin','Tarik','Damjan','Haris','Ilija'])+' '+pick(['Radović','Kovač','Vuković','Hadžić','Milić','Begić','Delić'])
    sfxClick();renderPreview()
  }
  $('toggleAnim').onclick=()=>{
    animWalk=!animWalk
    $('toggleAnim').textContent=animWalk?'Animacija: Šetnja':'Animacija: Mirovanje'
    if(!animWalk)animStep=0
    renderPreview()
  }
  $('backToMenu').onclick=showStartMenu
  $('randomizeHero').onclick=()=>{
    $('randomName').click()
    for(const [k,arr] of Object.entries(appearanceOptions)){
      draft.look[k]=Math.floor(Math.random()*arr.length)
    }
    draft.strength=1;draft.agility=1;draft.wisdom=1;left=6
    const keys=['strength','agility','wisdom']
    while(left>0){
      const k=keys[Math.floor(Math.random()*keys.length)]
      if(draft[k]<5){draft[k]++;left--}
    }
    renderAppearanceControls();updateCreator();renderPreview()
  }
  $('creation').onsubmit=e=>{
    e.preventDefault()
    const name=$('name').value.trim()
    if(!name){$('notice').textContent='Upiši ime svog lika.';$('name').focus();return}
    if(left){$('notice').textContent='Rasporedi sve bodove prije polaska.';return}
    if(readSlot(targetSlot)&&!confirmed){
      confirmed=true
      $('notice').textContent=`Slot ${targetSlot} već ima lika. Nova igra će ga zamijeniti.`
      updateCreator()
      return
    }
    activeSlot=targetSlot
    ensureWorldReady()
    player={...draft,name,look:{...draft.look},owned:['sword'],sword:'sword',hp:maxHP(draft),sp:maxSP(draft)}
    if(typeof activeDungeon!=='undefined'&&activeDungeon)exitDungeon(false)
    enemies.length=loot.length=effects.length=events.length=0
    route=[];target=hover=consume=null;guard=false;powerStrike=false;stopFishing()
    now=walk=toast=0;remaining=3;face=1;lastHit=-1
    $('hint').textContent=''
    populate();log('Klikni na tlo za kretanje.');log('Dobro došao na Popov Put.')
    enter()
  }

  renderStartMenu()
}
function playMusic(){
  const music=document.getElementById('music'),score=document.getElementById('score')
  if(music.getAttribute('aria-pressed')==='false')return
  score.volume=soundtrackVolume
  score.play().catch(e=>{
    if(e.name==='AbortError')return
    music.setAttribute('aria-pressed','false')
    music.title='Muzika se ne može pokrenuti. Klikni za ponovni pokušaj.'
    music.querySelector('span').textContent='Pokušaj ponovo'
  })
}
const musicButton=document.getElementById('music')
document.getElementById('landing').addEventListener('click',playMusic,{once:true})
musicButton.onclick=()=>{
  const currentlyOn=musicButton.getAttribute('aria-pressed')!=='false'
  musicButton.setAttribute('aria-pressed',String(!currentlyOn))
  musicButton.title=currentlyOn?'Uključi muziku':'Isključi muziku'
  musicButton.querySelector('span').textContent='Muzika'
  if(currentlyOn){
    document.getElementById('score').pause()
    if(typeof stopAreaMusic==='function')stopAreaMusic()
  }else{
    playMusic()
    if(typeof updateAreaMusic==='function')updateAreaMusic(true)
  }
}

const slotNames={helm:'Glava',sword:'Desna ruka',armor:'Tijelo',shield:'Lijeva ruka',boots:'Noge'}
const gear={
  // Donji Lug (Kovač Husnija) — humble starter gear (only enough for Donji Lug & Wolf Alpha!)
  helm:      {name:'Kožna kapa',slot:'helm',shop:'lug',cost:10,def:1,hp:0,atk:0,spd:0,bonus:'+1 odbrane'},
  sword:     {name:'Drveni štap',slot:'sword',shop:null,cost:0,def:0,hp:0,atk:1,spd:0,bonus:'+1 napada · Običan drveni štap'},
  armor:     {name:'Kožni oklop',slot:'armor',shop:'lug',cost:15,def:2,hp:0,atk:0,spd:0,bonus:'+2 odbrane'},
  shield:    {name:'Glogov štit',slot:'shield',shop:null,cost:0,def:2,hp:0,atk:0,spd:0,bonus:'+2 odbrane'},
  boots:     {name:'Lisičarske čizme',slot:'boots',shop:'lug',cost:9,def:0,hp:0,atk:0,spd:5,bonus:'+5 brzine'},
  // Mid-tier craftable wilderness gear (bridging Donji Lug & Lukavac steel!)
  hunterAxe: {name:'Šumska sjekira',slot:'sword',shop:null,cost:0,def:0,hp:0,atk:5,spd:0,bonus:'+5 napada · Lovačka sjekira iz trofeja'},
  shepherdStaff:{name:'Čobanski štap',slot:'sword',shop:null,cost:0,def:1,hp:0,atk:7,spd:10,spRegen:1,bonus:'+7 napada · +1 odbrane · +10 brzine · +1 izdržljivosti po potezu'},
  bearArmor: {name:'Medvjeđi ogrtač',slot:'armor',shop:null,cost:0,def:4,hp:10,atk:0,spd:0,bonus:'+4 odbrane · +10 zdravlja'},
  hornHelm:  {name:'Rogati šljem',slot:'helm',shop:null,cost:0,def:3,hp:6,atk:0,spd:0,bonus:'+3 odbrane · +6 zdravlja'},
  // Lukavac (Kovač Vidan) — expensive, hard-earned steel gear & your FIRST real sword!
  mineBoots: {name:'Rudarske čizme',slot:'boots',shop:'lukavac',cost:65,def:2,hp:0,atk:0,spd:12,bonus:'+12 brzine · +2 odbrane'},
  steelHelm: {name:'Čelični šljem',slot:'helm',shop:'lukavac',cost:75,def:4,hp:12,atk:0,spd:0,bonus:'+4 odbrane · +12 zdravlja'},
  ironShield:{name:'Okovani štit',slot:'shield',shop:'lukavac',cost:90,def:6,hp:8,atk:0,spd:0,counter:3,bonus:'+6 odbrane · +8 zdravlja · +3 protunapad'},
  steelSword:{name:'Lukavačka sablja',slot:'sword',shop:'lukavac',cost:95,def:0,hp:0,atk:9,spd:0,bonus:'+9 napada · Pravi čelični mač!'},
  plateArmor:{name:'Kovani oklop',slot:'armor',shop:'lukavac',cost:115,def:7,hp:20,atk:0,spd:0,bonus:'+7 odbrane · +20 zdravlja'},
  // Legendary Korlačan universal weapon/tool from PK Lukavačka Rijeka
  kroca:     {name:'KROCA',slot:'sword',shop:null,cost:0,def:3,hp:12,atk:14,spd:0,leech:4,bonus:'+14 napada · +3 odbrane · +12 zdravlja · +4 zdravlja po udarcu'},
  sevenLeagueBoots:{name:'Čizme od sedam milja',slot:'boots',shop:null,cost:0,def:8,hp:25,atk:0,spd:145,bonus:'+145 brzine · +8 odbrane · +25 zdravlja · Krilate čizme za munjevito putovanje'}
}
// Blacksmith buy-back, decided per item: a coin price, or the reason it can't be sold
const gearBuyback={
  helm:5,                // Kožna kapa · bought for 10
  sword:'Kovač ga ne bi uzeo ni za ogrjev — to je tvoj prvi štap.',
  armor:7,               // Kožni oklop · 15
  shield:'Milutinov dar iz crkve sv. Ilije — ne prodaje se.',
  boots:4,               // Lisičarske čizme · 9
  hunterAxe:18,          // crafted: 20 novč. + 2 kljove + ugljena ruda
  shepherdStaff:24,      // Vlah Rade · 48
  bearArmor:22,          // crafted: 18 novč. + 2 medvjeđa krzna + srce šume
  hornHelm:20,           // crafted: 22 novč. + rog bauka + medvjeđe krzno
  mineBoots:32,          // 65
  steelHelm:37,          // 75
  ironShield:45,         // 90
  steelSword:47,         // 95
  plateArmor:57,         // 115
  kroca:'Legendarna KROCA Korlačana — nijedan kovač je ne smije otkupiti.',
  sevenLeagueBoots:'Krilate čizme od sedam milja su neprocjenjive.'
}
function equippedKey(slot,p=player){
  const v=p[slot]
  if(!v)return null
  if(v===true)return slot
  return gear[v]?v:null
}
function equippedItem(slot,p=player){
  const k=equippedKey(slot,p)
  return k?gear[k]:null
}

const wares={
  scale:{name:'Riječna krljušt',price:9,description:'Zelena krljušt s Vodonojevih leđa.'},
  claw:{name:'Kandža drekavca',price:10,description:'Urezana sitnim slovima, kao da je neko na njoj vodio knjige.'},
  pelt:{name:'Vučje krzno',price:3,description:'Gusto zimsko krzno iz Vučjeg gaja.'},
  fang:{name:'Vučji očnjak',price:2,description:'Sačuvaj jedan za vučju hamajliju.'},
  silverPelt:{name:'Srebrno krzno',price:14,description:'Jedinstveno krzno sivog predvodnika iz Mrke šume.'},
  tusk:{name:'Veprova kljova',price:5,description:'Trgovci traže kljove veprova iz Južnih brda.'},
  brooch:{name:'Stara kopča',price:4,description:'Sve što je ostalo od ogrtača utvare.'},
  fish:{name:'Smuđ',price:1,description:'Svježa riba — bolja za jelo nego za zaradu.'},
  carp:{name:'Šaran',price:4,description:'Krupni šaran iz dubina Modračkog jezera.'},
  pike:{name:'Štuka',price:6,description:'Brza zelena grabljivica iz Modračkog jezera.'},
  catfish:{name:'Som',price:8,description:'Teški brkati som sa dna Modračkog jezera.'},
  goldenCarp:{name:'Zlatni šaran',price:18,description:'Legendarni zlatni šaran Modračkog jezera — dragocjen i Gazdi Čamdžetu!'},
  bearPelt:{name:'Medvjeđe krzno',price:8,description:'Teško, toplo krzno gorskog medvjeda.'},
  woodHeart:{name:'Srce šume',price:11,description:'Zeleni drveni čvor iz njedara šumskog lesnika.'},
  baukHorn:{name:'Rog bauka',price:13,description:'Crni zavijeni rog iz Tamne doline.'},
  wereFang:{name:'Srebrni očnjak',price:15,description:'Oštar očnjak vukodlaka sa južnih brda.'},
  coalOre:{name:'Ugljena ruda',price:9,description:'Crni sjajni ugalj iz rudnika PK Šikulje.'},
  coalCore:{name:'Ugljeno jezgro',price:16,description:'Užareno srce kotla korlačanskog ložača.'},
  banditLoot:{name:'Razbojnički ćemer',price:12,description:'Teški kožni ćemer otet od razbojnika sa sjekirama iz Huskića.'},
  krecnjakClaw:{name:'Krečnjačka kliješta',price:15,description:'Bijela, krečom okamenjena kliješta krabe iz otrovnog Bijelog Mora.'},
  juteRelic:{name:'Jutana relikvija',price:24,description:'Zlatom prošivena vreća Jutanog Boga.'}
}
function visitTrader(){
  closePanel()
  const nearLukavac=distance(player,lukavac)<2200
  select(buildings.find(b=>nearLukavac?b.role==='market':b.kind==='trader'&&!b.role))
}
function orderText(){
  return `<small>HASANOVA NARUDŽBA · ${player.peltsSold}/2</small><br>`+
    (player.peltsSold===2?'Isporučio si oba krzna. Hasan je isplatio nagradu.':
      'Prodaj Hasanu u Gornjem Polju dva vučja krzna za dodatnih 6 novčića i 10 iskustva.')
}
function market(receipt='',line=player.peltsSold===2?'hasan-shop':'hasan-order',lukavacMarket=false){
  if(!lukavacMarket)player.metHasan=true
  const heading=lukavacMarket?'LUKAVAC · TRGOVAC ISMET':'GORNJE POLJE · TRGOVAC HASAN'
  const intro=lukavacMarket
    ?'<p>„Kupujem sve — krzna, kljove, ugljenu rudu iz Šikulja, rogove bauka! Samo srebrno krzno čuvaj za Hasana.“</p>'
    :speech(line)
  dialog(heading,'Otkup robe',`
    ${intro}
    <div class="points"><small>TVOJA KESA</small><span>Novčići: ${player.coins}</span></div>
    ${lukavacMarket?'':`<div class="order">${orderText()}</div>`}
    <div id="wares"></div>
    <div id="receipt" role="status">${receipt||'Odaberi količinu za prodaju. Cijene su po komadu.'}</div>
    <button class="primary" id="sell" disabled>Prodaj odabrano</button>`)
  panel.classList.add('market')
  const basket={}
  const entries=Object.entries(wares).filter(([k])=>!lukavacMarket||k!=='silverPelt')
  function total(){
    const bonus=!lukavacMarket&&player.peltsSold<2&&player.peltsSold+(basket.pelt||0)>=2
    const price=Object.keys(basket).reduce((sum,key)=>sum+basket[key]*wares[key].price,0)
    return {price:price+(bonus?6:0),bonus}
  }
  for(const [key,{name,price}] of entries){
    const count=player[key]||0
    if(!count&&!['pelt','fang','tusk','brooch','fish','coalOre','bearPelt'].includes(key))continue
    const row=document.createElement('div')
    row.className='merchandise'
    row.innerHTML=`<div>${name}<span>Cijena: ${price} · U torbi: ${count}</span></div>
      <button aria-label="Smanji: ${name}">−</button><b>0</b><button aria-label="Povećaj: ${name}">+</button>`
    row.prepend(icons[key])
    $('wares').append(row)
    const [minus,plus]=row.querySelectorAll('button')
    basket[key]=0
    function adjust(delta){
      basket[key]+=delta
      row.querySelector('b').textContent=basket[key]
      minus.disabled=!basket[key];plus.disabled=basket[key]===count
      row.classList.toggle('empty',!count)
      row.classList.toggle('selling',!!basket[key])
      if(!delta)return
      const sale=total()
      $('sell').disabled=!sale.price
      $('sell').textContent=sale.price?`Prodaj · +${sale.price} novčića`:'Prodaj odabrano'
      const notes=[]
      if(sale.bonus)notes.push('Uračunata nagrada: +6 novčića i 10 iskustva.')
      if(basket.silverPelt)notes.push('Srebrno krzno je jedinstveno. Prodaja je trajna.')
      $('receipt').textContent=notes.join(' ')||'Cijene su po komadu.'
    }
    minus.onclick=()=>adjust(-1);plus.onclick=()=>adjust(1)
    adjust(0)
  }
  $('sell').onclick=()=>{
    const sale=total()
    for(const key of Object.keys(basket))player[key]-=basket[key]
    if(!lukavacMarket)player.peltsSold=Math.min(2,player.peltsSold+(basket.pelt||0))
    player.coins+=sale.price
    if(sale.bonus)gain(10)
    if(consume&&consume!=='potion'&&!(player[consume]>0))consume=null
    const text=`Prodano za ${sale.price} novčića.`+(sale.bonus?' Narudžba ispunjena! +10 iskustva.':'')
    log(text);save();hud();sfxCoin();market(text,sale.bonus?'hasan-bonus':'hasan-sold',lukavacMarket)
  }
}
function gearCompareHtml(key,item){
  const curKey=equippedKey(item.slot)
  if(curKey===key)return '<div class="compare">Trenutno opremljeno</div>'
  const cur=curKey?gear[curKey]:null
  const stats=[['atk','napada'],['def','odbrane'],['hp','zdravlja'],['spd','brzine'],['counter','protunapad'],['leech','zdravlja/udarac']]
  const parts=[]
  for(const [prop,label] of stats){
    const diff=(item[prop]||0)-(cur?.[prop]||0)
    if(!diff)continue
    parts.push(`<span class="${diff>0?'delta-pos':'delta-neg'}">${diff>0?'+':'−'}${Math.abs(diff)} ${label}</span>`)
  }
  if(!parts.length)return `<div class="compare">Isti bonusi kao ${cur?cur.name:'trenutna oprema'}</div>`
  return `<div class="compare">${parts.join(' · ')} ${cur?`u odnosu na ${cur.name}`:`(prazan slot: ${slotNames[item.slot]})`}</div>`
}
const craftRecipes=[
  {key:'hunterAxe',coins:20,mats:{tusk:2,coalOre:1}},
  {key:'bearArmor',coins:18,mats:{bearPelt:2,woodHeart:1}},
  {key:'hornHelm',coins:22,mats:{baukHorn:1,bearPelt:1}}
]
function canCraftRecipe(r){
  if(player.owned.includes(r.key)||player.coins<r.coins)return false
  return Object.entries(r.mats).every(([k,n])=>(player[k]||0)>=n)
}
function recipeCostText(r){
  const parts=Object.entries(r.mats).map(([k,n])=>`${n}× ${wares[k].name} (${player[k]||0}/${n})`)
  parts.push(`${r.coins} novč.`)
  return parts.join(' · ')
}
function shop(bought=false,soldLine=''){
  const isLukavac=room.role==='forge'
  const shopTag=isLukavac?'lukavac':'lug'
  const line=soldLine||(bought
    ?(isLukavac?'Težak čelik za teška vremena! Sad više nisi putnik sa štapom nego pravi ratnik.':'Nosi u zdravlju. Za vukove će poslužiti, ali za Lukavac će ti trebati pravi čelik.')
    :(isLukavac?'S tim drvenim štapom i kožom iz Donjeg Luga zvijeri oko Lukavca i u rudnicima pojest će te za doručak! Sablja i čelik su skupi, ali svaka para vrijedi života!':'Priđi vatri, putniče. Imam samo laku kožnu opremu — pravog čelika i sablji ima tek kod kovača u Lukavcu.'))
  dialog(`${room.name} · ${room.npc}`.toUpperCase(),isLukavac?'Lukavačka čelična oprema':'Oprema',`<p>„${line}“</p><p>Novčići: ${player.coins} · Kupljenu opremu odmah oblačiš.</p>`)
  for(const [key,item] of Object.entries(gear)){
    if(item.shop!==shopTag)continue
    const owned=player.owned.includes(key)
    const div=document.createElement('div')
    div.className='sale'
    div.innerHTML=`<span><strong>${item.name}</strong><br>${item.bonus}${owned?'':gearCompareHtml(key,item)}</span><button>${owned?'Kupljeno':item.cost+' novčića'}</button>`
    div.prepend(icons[key])
    const button=div.querySelector('button')
    button.disabled=owned||player.coins<item.cost
    button.onclick=()=>{
      player.owned.push(key);player.coins-=item.cost;player[item.slot]=key
      player.hp=Math.min(maxHP(),player.hp+item.hp)
      sfxCoin();sfxEquip(key);dress();save();shop(true)
    }
    article.append(div)
  }
  // Trophy crafting workshop at both blacksmiths!
  const craftHeading=document.createElement('div')
  craftHeading.className='order'
  craftHeading.innerHTML='<small>RADIONICA · IZRADA IZ TROFEJA</small><p style="margin:4px 0 0">Donesi lovačke trofeje i rudu da ti iskujem jaču opremu između Donjeg Luga i lukavačkog čelika.</p>'
  article.append(craftHeading)
  for(const r of craftRecipes){
    const item=gear[r.key],owned=player.owned.includes(r.key)
    const div=document.createElement('div')
    div.className='sale'
    div.innerHTML=`<span><strong>${item.name}</strong><br>${item.bonus}<div class="recipe">${recipeCostText(r)}</div>${owned?'':gearCompareHtml(r.key,item)}</span><button>${owned?'Izrađeno':'Izradi'}</button>`
    div.prepend(icons[r.key])
    const btn=div.querySelector('button')
    btn.disabled=owned||!canCraftRecipe(r)
    btn.onclick=()=>{
      player.coins-=r.coins
      for(const [k,n] of Object.entries(r.mats))player[k]-=n
      player.owned.push(r.key);player[item.slot]=r.key
      player.hp=Math.min(maxHP(),player.hp+item.hp)
      sfxCoin();sfxEquip(r.key);dress();save();shop(true)
    }
    article.append(div)
  }
  // Buy-back of owned gear: every item shows its price (or why it can't be sold); equipped gear must be taken off first
  const ownedGear=player.owned.filter(k=>gear[k])
  if(ownedGear.length){
    const head=document.createElement('div')
    head.className='order'
    head.innerHTML='<small>OTKUP OPREME</small><p style="margin:4px 0 0">Staru opremu otkupljujem po cijeni ispod. Opremljene stvari prvo skini u Torbi. Prodaja je trajna.</p>'
    article.append(head)
    for(const key of ownedGear){
      const item=gear[key],price=gearBuyback[key],worn=equippedKey(item.slot)===key
      const div=document.createElement('div')
      div.className='sale'
      const note=typeof price==='number'?(worn?'Opremljeno — skini u Torbi da prodaš.':`Otkup: <b>${price} novčića</b>`):price
      div.innerHTML=`<span><strong>${item.name}</strong><br><div class="recipe">${note}</div></span><button>${typeof price==='number'?`Prodaj · ${price}`:'Ne prodaje se'}</button>`
      const ic=surface(36,36);ic.getContext('2d').drawImage(icons[key],0,0);div.prepend(ic)
      const btn=div.querySelector('button')
      btn.disabled=typeof price!=='number'||worn
      btn.onclick=()=>{
        if(!btn.dataset.confirm){btn.dataset.confirm=1;btn.textContent=`Potvrdi · +${price} novč.`;return}
        player.owned=player.owned.filter(k=>k!==key);player.coins+=price
        player.hp=Math.min(maxHP(),player.hp)
        sfxCoin();log(`Prodao si ${item.name} za ${price} novčića.`);save();hud()
        shop(false,`${item.name} za ${price} novčića — pošteno. Ako zatreba, uvijek ga možeš ponovo kupiti ili iskovati.`)
      }
      article.append(div)
    }
  }
  if(isLukavac&&player.krocaQuest===0){
    const div=document.createElement('div')
    div.className='order'
    div.innerHTML='<small>GLASINA IZ RUDNIKA</small><p>„Čuješ, ako hoćeš oružje jače od svega što ja iskujem, raspitaj se za <b>KROCU</b> Korlačana iz rudnika PK Šikulje i PK Lukavačka Rijeka.“</p>'
    const btn=document.createElement('button')
    btn.textContent='Prihvati zadatak: Kult Jutanog Boga'
    btn.onclick=()=>{advanceContract('krocaQuest',1)}
    div.append(btn)
    article.append(div)
  }
}
// Inventory recipes are learned through quests or levels, never all at once
const recipes=[
  {id:'amulet',btn:'Napravi hamajliju',name:'Vučja hamajlija',icon:'stone',text:()=>'1 vučji očnjak i 2 napitka → jednom te vraća u život',unlock:'Starac Milutin te uči kad mu vratiš crkveno zvono.'},
  {id:'heartBrew',btn:'Skuhaj napitke (Srce šume)',name:'Napici iz Srca šume',icon:'woodHeart',text:()=>`1 Srce šume (${player.woodHeart||0}/1) → +2 napitka zdravlja`,unlock:'Travarsko znanje stiže na 5. nivou.'},
  {id:'coalTonic',btn:'Žarni tonik (Ugljeno jezgro)',name:'Žarni tonik',icon:'coalCore',text:()=>`1 Ugljeno jezgro (${player.coalCore||0}/1) + 1 napitak → puno zdravlje i +4 napada / +2 odbrane (15 pot.)`,unlock:'Recept je u bilješkama korlačanskog ložača iz PK Šikulje.'}
]
const knowsRecipe=id=>(player.recipes||[]).includes(id)
function learnRecipe(id){
  if(knowsRecipe(id))return
  player.recipes=[...(player.recipes||[]),id]
  const r=recipes.find(r=>r.id===id)
  log(`Novi recept: ${r.name} (otvori Torbu)!`)
  itemFanfare(icons[r.icon],`Recept: ${r.name}`)
}
function inventory(selected=null){
  const items={}
  for(const [k,g] of Object.entries(gear))items[k]=[g.name,slotNames[g.slot],g.bonus]
  Object.assign(items,{
    potion:['Napitak zdravlja','Potrošni predmet',`Vraća ${healing()} zdravlja u sljedećem potezu.`],
    rakija:['Ljuta šljivovica','Piće iz „Lovca“','Daje +3 napada i +1 odbrane na 12 poteza.'],
    friedFish:['Pržena riba','Specijalitet Restorana Čamdže','Hrskava pržena riba · Vraća 22 zdravlja u sljedećem potezu.'],
    goatCheese:['Planinski kozji sir','Hrana sa Doložaja','Vraća 18 zdravlja i +2 izdržljivosti (SP) u sljedećem potezu.'],
    whiteBread:['Hljeb','Svježi pšenični hljeb sa Sevap jezera','Vraća 10 zdravlja — ili ga pokloni Begi na putu Donji Lug – Lukavac!'],
    rod:['Štap za pecanje','Ribarski štap','Pecaj na molu Crnog jezera ili duž obale velikog Modračkog jezera.'],
    fish:['Smuđ','Riba · Hrana',`Vraća ${fishHealing} zdravlja u sljedećem potezu.`],
    carp:['Šaran','Riba · Hrana','Krupni jezerski šaran · Vraća 12 zdravlja u sljedećem potezu.'],
    pike:['Štuka','Riba · Hrana','Zelena štuka iz Modračkog jezera · Vraća 14 zdravlja u sljedećem potezu.'],
    catfish:['Som','Riba · Hrana','Teški brkati som · Vraća 16 zdravlja u sljedećem potezu.'],
    goldenCarp:['Zlatni šaran','Rijetka riba · Hrana','Legendarni ulov za Gazdu Čamdžeta · Vraća 24 zdravlja u sljedećem potezu.'],
    bell:['Crkveno zvono','Zadatak','Vrati zvono starcu Milutinu.'],
    timber:['Drvo','Zadatak','Za strašilo na Marinom polju.'],
    straw:['Slama','Zadatak','Za strašilo na Marinom polju.'],
    shell:['Školjka šuma','Zadatak','Dida čeka svoje zvučne školjke u Lukavcu.'],
    stone:['Vučja hamajlija','Amulet','Jednom te vraća u život sa 14 zdravlja.']
  })
  const counts={
    potion:player.potions,rakija:player.rakija||0,friedFish:player.friedFish||0,goatCheese:player.goatCheese||0,whiteBread:player.whiteBread||0,bell:+(player.quest===3),
    timber:+player.timber,straw:+player.straw,rod:+(hasFishingRod()),shell:player.shells||0
  }
  const edibleFish=new Set(['fish','carp','pike','catfish','goldenCarp'])
  for(const [key,{name,price,description}] of Object.entries(wares)){
    counts[key]=player[key]||0
    if(edibleFish.has(key))items[key][2]+=` Otkup: ${price} novčića.`
    else items[key]=[name,'Trgovačka roba',`${description} Otkup: ${price} novčića.`]
  }
  const owned=[...new Set([...player.owned,...(player.quest===4?['shield']:[])])]
  const equippedKeys=new Set(['helm','sword','armor','shield','boots'].map(s=>equippedKey(s)).filter(Boolean))
  const bag=owned.filter(k=>!equippedKeys.has(k)).concat(Object.keys(counts).filter(k=>counts[k]))
  const statPts=player.statPoints||0
  const attrHtml=attributes.map(([k,n,desc])=>`<span title="${desc}">${n} <b>${player[k]}</b>${statPts?` <button type="button" class="stat-up" data-stat="${k}" title="Povećaj: ${n} (${desc})">+</button>`:''}</span>`).join('')
  const statBanner=statPts?`<div class="order" style="margin:8px 0 0;padding:7px 10px;font-size:13px"><small>SLOBODNI BODOVI OSOBINA: ${statPts}</small><br>Klikni <b>+</b> uz Snagu, Spretnost ili Mudrost.</div>`:''
  const buffText=player.buffTurns>0?`<div class="recipe" style="color:#ffd987">Aktivno pojačanje (${player.buffTurns} pot.): +${player.buffAtk} napada${player.buffDef?` · +${player.buffDef} odbrane`:''}</div>`:''
  const charmText=player.shellCharm?'<div class="recipe" style="color:#9cf5ea">Didina školjka smiraja: +2 mudrosti i brži oporavak izdržljivosti</div>':''
  const zoraText=player.zoraCharm?'<div class="recipe" style="color:#a8ffbc">Zorina protivotrovna hamajlija: +15 zdravlja i otpornost na lužinu i usporavanje</div>':''
  const travelText=player.travelCharm?'<div class="recipe" style="color:#ffd8a6">Ćamilova putnička hamajlija: +6 brzine i +8 zdravlja</div>':''
  const dogText=player.hasDog?'<div class="recipe" style="color:#efe2bd">Šarplaninac Brundo: prati te na putu, laje na opasnost i kopa novčiće</div>':''
  const fishPerkText=player.camdzeBlessing?'<div class="recipe" style="color:#ffe28a">Čamdžina ribarska tajna: +1 mudrosti i lakše pecanje na svim obalama</div>':''
  dialog('NIVO '+player.level+' · '+player.xp+' / '+40*player.level+' ISKUSTVA','Oprema i torba',`
    <div class="pack">
      <div>
        <div id="wear"><canvas id="figure" width="58" height="62"></canvas></div>
        <div class="readout">Napad <b>${damage()}–${damage()+5}</b> Odbrana <b>${defense()}</b> Brzina <b>${Math.round(speed())}</b></div>
        <div class="readout attrs">${attrHtml}</div>
        ${statBanner}${buffText}${charmText}${zoraText}${travelText}${dogText}${fishPerkText}
      </div>
      <div>
        <div class="purse" title="Novčići u kesi"><i class="coin"></i><b>${player.coins}</b><span>novčića</span><small>TORBA</small></div>
        <div id="slots"></div>
        <div id="detail"></div>
        <small style="display:block;margin-top:12px">RECEPTI</small>
        ${recipes.map(r=>knowsRecipe(r.id)
          ?`<button id="recipe-${r.id}">${r.btn}</button><div class="recipe">${r.name} · ${r.text()}</div>`
          :`<div class="recipe locked">🔒 ${r.name} — ${r.unlock}</div>`).join('')}
      </div>
    </div>`)
  panel.classList.add('inventory')
  article.querySelector('h2').textContent=player.name
  for(const btn of article.querySelectorAll('.stat-up')){
    btn.onclick=()=>{
      if(!(player.statPoints>0))return
      const k=btn.dataset.stat
      player[k]++;player.statPoints--
      if(k==='strength')player.hp=Math.min(maxHP(),player.hp+3)
      if(k==='agility')player.sp=Math.min(maxSP(),player.sp+1)
      sfxClick();hud();save();inventory(selected)
    }
  }
  $('figure').getContext('2d').drawImage(heroes[0],0,0)
  let firstChoice=null
  function slot(parent,slotOrKey,equipped=false){
    const key=equipped?(slotOrKey==='stone'?(player.stone?'stone':null):equippedKey(slotOrKey)):slotOrKey
    const el=document.createElement('button')
    el.className='slot'
    if(equipped)el.classList.add(slotOrKey)
    if(key&&icons[key]){
      el.append(icons[key])
      el.title=items[key][0]
      if(!equipped&&counts[key])el.insertAdjacentHTML('beforeend',`<b>${counts[key]}</b>`)
      el.onclick=()=>{
        article.querySelector('.chosen')?.classList.remove('chosen')
        el.classList.add('chosen')
        const [name,kind,bonus]=items[key]
        $('detail').innerHTML=`<small>${kind}</small><strong>${name}</strong>${bonus}`
        const action=document.createElement('button')
        if(gear[key]){
          const price=gearBuyback[key]
          $('detail').insertAdjacentHTML('beforeend',`<div class="recipe">${typeof price==='number'?`Otkup kod kovača: <b>${price} novčića</b>`:price}</div>`)
          action.textContent=equipped?'Skini':'Opremi'
          action.onclick=()=>{
            const g=gear[key]
            player[g.slot]=equipped?false:key
            player.hp=Math.min(maxHP(),player.hp)
            sfxEquip(key);dress();save();inventory(key)
          }
        }else if(key==='potion'||key==='friedFish'||key==='goatCheese'||key==='whiteBread'||edibleFish.has(key)){
          action.textContent=consume===key?'Otkaži':key==='potion'?'Popij':'Pojedi'
          action.onclick=()=>{sfxClick();closePanel();queue(key)}
        }else if(key==='rakija'){
          action.textContent='Popij odmah'
          action.onclick=()=>{
            player.rakija--;player.buffTurns=12;player.buffAtk=3;player.buffDef=1
            sfxDrink();log('Popio si ljutu šljivovicu! +3 napada, +1 odbrane (12 poteza).')
            save();hud();inventory(player.rakija?'rakija':null)
          }
        }else if(key==='rod'){
          action.textContent=distance(player,camdze)<distance(player,pier)?'Do Modračkog jezera':'Do mola'
          action.onclick=()=>{closePanel();select(distance(player,camdze)<distance(player,pier)?{x:9095,y:5245}:pier)}
        }else if(wares[key]){
          action.textContent='Do trgovca'
          action.onclick=visitTrader
        }else return
        $('detail').append(action)
      }
      if(!firstChoice)firstChoice=el
      if(key===selected)el.classList.add('chosen')
    }else{
      el.disabled=true
      if(equipped)el.textContent=slotOrKey==='stone'?'Amulet':slotNames[slotOrKey]
    }
    $(parent).append(el)
  }
  for(const s of ['helm','armor','boots','stone','sword','shield'])slot('wear',s,true)
  const totalSlots=Math.max(24,Math.ceil(bag.length/6)*6)
  for(let i=0;i<totalSlots;i++)slot('slots',bag[i])
  const chosen=article.querySelector('.chosen')||firstChoice
  if(chosen)chosen.click()
  const craft=$('recipe-amulet'),brewHeart=$('recipe-heartBrew'),brewCoal=$('recipe-coalTonic')
  if(craft){craft.disabled=!!player.stone||!player.fang||player.potions<2
  if(player.stone)craft.textContent='Nosiš hamajliju'
  craft.onclick=()=>{
    player.potions-=2;player.fang--;player.stone=true
    if(!player.potions&&consume==='potion')consume=null
    dress();save();inventory('stone')
  }}
  if(brewHeart){brewHeart.disabled=!(player.woodHeart>0)
  brewHeart.onclick=()=>{
    player.woodHeart--;player.potions+=2
    sfxMagic();log('Skuhala su se 2 napitka zdravlja iz Srca šume!')
    save();hud();inventory('potion')
  }}
  if(brewCoal){brewCoal.disabled=!(player.coalCore>0)||player.potions<1
  brewCoal.onclick=()=>{
    player.coalCore--;player.potions--
    if(!player.potions&&consume==='potion')consume=null
    heal();player.sp=maxSP();player.buffTurns=15;player.buffAtk=4;player.buffDef=2
    sfxMagic();sfxDrink();log('Popio si žarni tonik! Zdravlje obnovljeno, +4 napada i +2 odbrane (15 poteza).')
    save();hud();inventory()
  }}
}
