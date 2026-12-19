const $=id=>document.getElementById(id)
const world=$('world'),panel=$('panel'),article=panel.querySelector('article')
const ctx=world.getContext('2d')
const elder={x:854,y:592,name:'Starac Milutin',type:'elder'}
const den={x:2180,y:700}
const initial={x:X,y:Y,hp:36,sp:6,level:1,xp:0,turn:1,quest:0,coins:3,potions:3,
  helm:false,sword:'sword',armor:false,shield:false,boots:false,owned:['sword'],
  pelt:0,fang:0,silverPelt:0,brooch:0,tusk:0,peltsSold:0,metHasan:false,
  bearPelt:0,woodHeart:0,baukHorn:0,wereFang:0,coalOre:0,coalCore:0,banditLoot:0,krecnjakClaw:0,juteRelic:0,
  rakija:0,shells:0,shellCharm:false,fortuneUsed:false,
  buffTurns:0,buffAtk:0,buffDef:0,corrodeTurns:0,slowTurns:0,
  name:'Vuk Radović',strength:3,agility:3,wisdom:3,statPoints:0,look:{...defaultLook},
  farm:0,timber:false,straw:false,trackFarm:false,cleared:[],clearedMines:[],fish:0,
  carp:0,pike:0,catfish:0,goldenCarp:0,friedFish:0,camdzeQuest:0,camdzeBlessing:false,
  vlahQuest:0,goatsHerded:0,goatCheese:0,whiteBread:0,gospojaLastTurn:-99,
  bijeloQuest:0,zoraCharm:false,hasDog:false,travelCharm:false,helpedTraveler:false,bestiary:{},fishLog:{},stecciFound:[],zoomMul:1,ngPlus:0,
  story:null,seal:0,water:0,dance:0,didaQuest:0,deathvetakQuest:0,krocaQuest:0,
  scale:0,claw:0,sfxMuted:false,tutorialSeen:false,powerUnlocked:false,mapVersion:2,
  visitedRegions:['Donji Lug'],havens:['lug'],recipes:[],metDzevad:false}
const saveKey='popovput-v1',activeSlotKey='popovput-active-slot'
const saveSlotKey=n=>'popovput-slot-'+n
let activeSlot=1
let audio
function chime(frequency,duration,volume=.07){
  if(!audio||player.sfxMuted)return
  const t=audio.currentTime
  for(const ratio of [1,2.01,2.72,4.13]){
    const osc=audio.createOscillator(),gain=audio.createGain()
    osc.frequency.value=frequency*ratio
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime(volume/ratio,t+.012)
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
    osc.connect(gain).connect(audio.destination)
    osc.start();osc.stop(t+duration)
  }
}
document.addEventListener('pointerdown',()=>{
  if(!window.AudioContext)return
  if(!audio){audio=new AudioContext();loadSounds()}
  if(audio.state==='suspended')audio.resume()
})
function hydratePlayer(parsed){
  const p={...initial,...parsed,look:{...defaultLook,...(parsed.look||{})},bestiary:{...(parsed.bestiary||{})},fishLog:{...(parsed.fishLog||{})},stecciFound:[...(parsed.stecciFound||[])]}
  for(const s of ['helm','sword','armor','shield','boots']){
    if(p[s]===true)p[s]=s
  }
  if(p.farm===3)p.trackFarm=false
  else if(p.quest===4&&p.farm>=1)p.trackFarm=true
  if(p.crystals)p.fang+=p.crystals
  if((parsed.mapVersion||1)<2){
    if(p.x>3200||p.y>1800){p.x=lukavac.x;p.y=lukavac.y}
    p.mapVersion=2
  }
  if(parsed.statPoints===undefined){
    const spent=Math.max(0,(p.strength+p.agility+p.wisdom)-9)
    p.statPoints=Math.max(0,(p.level-1)-spent)
  }
  if(parsed.tutorialSeen===undefined)p.tutorialSeen=(p.turn||1)>1
  if(parsed.powerUnlocked===undefined)p.powerUnlocked=(p.level||1)>=3
  if(parsed.visitedRegions===undefined)p.visitedRegions=[]
  if(parsed.havens===undefined)p.havens=['lug']
  // Older saves: grant the recipes their progress would already have taught
  if(parsed.recipes===undefined)p.recipes=[p.quest===4&&'amulet',p.level>=5&&'heartBrew',(p.krocaQuest||0)>=2&&'coalTonic'].filter(Boolean)
  delete p.crystals
  delete p.hit
  return p
}
function readSlot(n){
  try{
    const raw=localStorage.getItem(saveSlotKey(n))
    return raw?JSON.parse(raw):null
  }catch{return null}
}
function deleteSlot(n){
  try{
    localStorage.removeItem(saveSlotKey(n))
    if(n===1)localStorage.removeItem(saveKey)
  }catch{}
}
function loadSlot(n){
  const parsed=readSlot(n)
  if(!parsed)return false
  activeSlot=n
  try{localStorage.setItem(activeSlotKey,String(n))}catch{}
  player=hydratePlayer(parsed)
  if(typeof worldReady!=='undefined'&&worldReady){
    if(typeof activeDungeon!=='undefined'&&activeDungeon)exitDungeon(false)
    enemies.length=loot.length=effects.length=events.length=0
    route=[];target=hover=consume=null;guard=false;powerStrike=false;stopFishing()
    populate();dress();hud()
  }
  return true
}
function serializeSave(){
  return activeDungeon&&savedOverworld
    ?{...player,x:savedOverworld.x,y:savedOverworld.y,groundLoot:savedOverworld.loot}
    :{...player,groundLoot:loot}
}
function exportSaveJson(){
  const data=JSON.stringify(serializeSave(),null,2)
  const blob=new Blob([data],{type:'application/json'})
  const url=URL.createObjectURL(blob)
  const a=document.createElement('a')
  const slug=(player.name||'putnik').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'putnik'
  a.href=url;a.download=`popovput-slot${activeSlot}-${slug}.json`
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
  message(`Snimak (Slot ${activeSlot}) je izvezen u JSON datoteku.`)
}
function importSaveJson(text){
  try{
    const parsed=JSON.parse(text)
    if(!parsed||typeof parsed!=='object'||(!parsed.name&&!parsed.level))throw Error('invalid')
    player=hydratePlayer(parsed)
    if(typeof activeDungeon!=='undefined'&&activeDungeon)exitDungeon(false)
    enemies.length=loot.length=effects.length=events.length=0
    route=[];target=hover=consume=null;guard=false;powerStrike=false;stopFishing()
    ensureWorldReady();populate();dress();hud();save()
    closePanel()
    message(`Snimak „${player.name}“ (Nivo ${player.level}) je uvezen u Slot ${activeSlot}!`)
  }catch{
    message('Neispravna JSON datoteka snimka.')
  }
}
let player={...initial},error='',hasSave=false
try{
  // Seamless migration from single legacy saveKey to Slot 1
  const legacy=localStorage.getItem(saveKey)
  if(legacy&&!localStorage.getItem(saveSlotKey(1)))localStorage.setItem(saveSlotKey(1),legacy)
  const storedSlot=Number(localStorage.getItem(activeSlotKey))
  if(storedSlot>=1&&storedSlot<=3)activeSlot=storedSlot
  const initialSlot=[activeSlot,1,2,3].find(n=>!!readSlot(n))
  if(initialSlot){
    activeSlot=initialSlot
    player=hydratePlayer(readSlot(initialSlot))
    hasSave=true
  }
}catch{error='Nije moguće učitati snimljenu igru.'}
function save(){
  try{
    localStorage.setItem(saveSlotKey(activeSlot),JSON.stringify(serializeSave()))
    localStorage.setItem(activeSlotKey,String(activeSlot))
  }catch{if(!error){error='Igra se ne može sačuvati u ovom pregledniku.';log(error)}}
}

const enemies=[],loot=[],effects=[],events=[]
let route=[],target=null,hover=null,guard=false,powerStrike=false,consume=null,quickConsumable='rakija',remaining=3,now=0,previous=0
let camX=0,camY=0,scale=2,toast=0,walk=0,face=1,lastHit=-1,lastPower=-1,shake=0,wading=false
const impactTime=.29
let raisedAt=-1,blockedAt=-1

const hasPowerStrike=()=>((player.level||1)>=3||!!player.powerUnlocked)
let tutorialOpen=false,tutorialStep=0,tutorialMode='intro',pendingPowerPopup=false
const introTutorialSteps=[
  {
    step:'UVOD · KORAK 1 OD 3',
    title:'Potezi svake 3 sekunde',
    focus:['clock','attack'],
    body:`<p>Borba i kretanje na Popovom Putu odvijaju se u <b>potezima od 3 sekunde</b> — sat u sredini donje trake odbrojava svaki potez.</p>
      <p>Dok sat teče, ti <b>unaprijed biraš svoj sljedeći potez</b> (napad, odbranu ili napitak). Čim odbrojavanje završi, tvoj lik i zvijeri istovremeno izvršavaju svoje radnje!</p>
      <div class="tut-tip"><b>Savjet:</b> Klikni bilo gdje na tlo za kretanje, na zvijer za napad ili koristi prečice <b>1 / 2 / 3 / 4</b> na tastaturi.</div>`
  },
  {
    step:'UVOD · KORAK 2 OD 3',
    title:'Napad vs. Snažan udar (Nv. 3)',
    focus:['attack','power'],
    body:`<p>Tvoja <b>izdržljivost (SP)</b> je najvažniji resurs u borbi — svaki potez bez trošenja vraća <b>+1 SP</b>.</p>
      <div class="tut-grid">
        <div class="tut-box"><strong>Napad [1 / A]</strong>Ne troši SP i puni izdržljivost za sljedeći potez. Pouzdan udarac koji koristiš većinu vremena.</div>
        <div class="tut-box"><strong>Snažan udar [4 / F] · Nv. 3</strong>Otključava se na <b>3. nivou</b>! Troši <b>3 SP</b>, nanosi <b>1.65× štete</b> i potpuno <b>probija oklop</b> teških zvijeri.</div>
      </div>
      <div class="tut-tip"><b>Kompromis:</b> Ako potrošiš 3 SP na <b>Udar</b>, možeš ostati bez izdržljivosti za <b>Odbranu</b> u sljedećem potezu! Koristi Udar kada si siguran ili da dokrajčiš oklopljenog protivnika.</div>`
  },
  {
    step:'UVOD · KORAK 3 OD 3',
    title:'Kada koristiti Odbranu i Napitak?',
    focus:['guard','potion'],
    body:`<div class="tut-grid">
        <div class="tut-box"><strong>Odbrana [2 / D / Space]</strong>Košta <b>3 SP</b>. Potpuno blokira neprijateljski udarac i odmah zadaje <b>protunapad</b>!</div>
        <div class="tut-box"><strong>Napitak [3 / Q]</strong>Zakazuje liječenje za sljedeći potez (umjesto napada). Brzi predmet <b>[5]</b> čuva ribu i rakiju.</div>
      </div>
      <div class="tut-tip"><b>Kada se braniti?</b> Ne troši Odbranu na obične ugrize! Kad zvijer zasvijetli i iznad nje se pojavi upozorenje (<b>Skok!</b>, <b>Juriš!</b>, <b>Sjekira!</b>, <b>Krik!</b>, <b>Lužina!</b>) uz pulsirajuću <b>⚠</b> ikonu kraj zdravlja, u sljedećem potezu slijedi žestok napad — tada uključi <b>Odbranu</b>!</div>`
  }
]
function clearTutorialFocus(){
  document.body.classList.remove('tutorial-active')
  for(const el of document.querySelectorAll('.tut-focus'))el.classList.remove('tut-focus')
}
function closeTutorial(){
  tutorialOpen=false
  $('tutorialOverlay').hidden=true
  clearTutorialFocus()
  if(tutorialMode==='intro'){player.tutorialSeen=true;save()}
  hud()
}
function renderTutorialCard(){
  clearTutorialFocus()
  document.body.classList.add('tutorial-active')
  $('tutorialOverlay').hidden=false
  if(tutorialMode==='powerUnlock'){
    $('tutStep').textContent='NOVA VJEŠTINA · NIVO 3'
    $('tutTitle').textContent='Otključan: Snažan udar!'
    $('tutBody').innerHTML=`<p>Dostigao si <b>3. nivo</b> i savladao novu borbenu vještinu — <b>Snažan udar [4 / F]</b>!</p>
      <div class="tut-grid">
        <div class="tut-box"><strong>Snažan udar (3 SP)</strong>Nanosi <b>1.65× štete</b> (sa KROCOM čak <b>1.8× i +6 zdravlja</b>) i u potpunosti <b>probija oklop</b> medvjeda, razbojnika, Korlačana i Krečnjaka.</div>
        <div class="tut-box"><strong>Pazi na izdržljivost!</strong>Dijeli istu cijenu (<b>3 SP</b>) sa <b>Odbranom</b>. Provjeri prvo sprema li zvijer specijalan napad prije nego što potrošiš SP na Udar!</div>
      </div>`
    $('tutDots').innerHTML=''
    $('tutPrev').hidden=true
    $('tutSkip').hidden=true
    $('tutNext').textContent='Sjajno!'
    for(const id of ['power','guard'])$(id)?.classList.add('tut-focus')
    return
  }
  const s=introTutorialSteps[tutorialStep]
  $('tutStep').textContent=s.step
  $('tutTitle').textContent=s.title
  $('tutBody').innerHTML=s.body
  $('tutDots').innerHTML=introTutorialSteps.map((_,i)=>`<i class="${i===tutorialStep?'on':''}"></i>`).join('')
  $('tutSkip').hidden=false
  $('tutPrev').hidden=tutorialStep===0
  $('tutNext').textContent=tutorialStep===introTutorialSteps.length-1?'Započni avanturu!':'Dalje →'
  for(const id of s.focus)$(id)?.classList.add('tut-focus')
}
function showIntroTutorial(step=0){
  tutorialMode='intro'
  tutorialStep=step
  tutorialOpen=true
  renderTutorialCard()
}
function showPowerUnlockPopup(){
  tutorialMode='powerUnlock'
  tutorialOpen=true
  renderTutorialCard()
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const slotBonus=(prop,p=player)=>['helm','sword','armor','shield','boots'].reduce((s,sl)=>s+(equippedItem(sl,p)?.[prop]||0),0)
const maxHP=(p=player)=>27+3*p.strength+(p.level-1)*6+slotBonus('hp',p)+(p.zoraCharm?15:0)+(p.travelCharm?8:0)
const maxSP=(p=player)=>3+p.agility+(p.shellCharm?2:0)
// 30% of max HP so potions keep pace with leveling, plus +3 per Mudrost point
const healing=(p=player)=>Math.round(maxHP(p)*.3)+3*(p.wisdom+(p.shellCharm?2:0)+(p.camdzeBlessing?1:0))
const roadBonus=1.35
const speed=(p=player)=>(30+3*p.agility+slotBonus('spd',p)+(p.travelCharm?6:0))*(!activeDungeon&&onRoad(p.x,p.y)?roadBonus:1)*((p.slowTurns||0)>0?.65:1)
const damage=(p=player)=>1+p.strength+p.level+slotBonus('atk',p)+((p.buffTurns||0)>0?(p.buffAtk||0):0)
const defense=(p=player)=>Math.max(0,slotBonus('def',p)+((p.buffTurns||0)>0?(p.buffDef||0):0)-((p.corrodeTurns||0)>0?3:0))

const goals=['Razgovaraj sa starcem Milutinom.','Pronađi sivog predvodnika i njegov čopor u Mrkoj šumi na istoku.','Uzmi zvono iz plijena.','Vrati zvono Milutinu.','Zvono je vraćeno u selo.']
// Act 2 spine: derived from existing quest state so it never needs its own save stage
const act2Goals=[
  'Sjedni u kola kod krčme u Donjem Lugu i otputuj u Lukavac.',
  'Javi se načelniku Dževadu Mujkiću u Opštini u Lukavcu.',
  'Raspitaj se kod Hrnje u kafani „Lovac“ o Korlačanima i rudnicima.',
  'Uđi u PK Šikulje sjeverozapadno od Lukavca i porazi korlačanskog ložača.',
  'Siđi u duboki PK Lukavačka Rijeka i osvoji KROCU od Žreca Jutanog Boga.',
  'Sjenka nad Lukavcem je razbijena — KROCA je tvoja!'
]
function act2Stage(){
  if(player.owned.includes('kroca')||(player.krocaQuest||0)>=3)return 5
  if(player.krocaQuest===2)return 4
  if(player.krocaQuest===1)return 3
  if(player.metDzevad||(player.seal||0)>=1)return 2
  return (player.visitedRegions||[]).includes('Lukavac')?1:0
}
function mainQuest(){
  if(player.quest<4)return {title:'Zvono u magli',text:goals[player.quest],done:false,
    target:()=>[elder,enemies.find(m=>m.chief),loot.find(m=>m.bell),elder][player.quest]}
  const st=act2Stage()
  return {title:'Sjenka nad Lukavcem',text:act2Goals[st],done:st===5,
    target:()=>[wagon,homeOf('hall'),homeOf('rest'),contractTarget('krocaQuest'),contractTarget('krocaQuest'),null][st]}
}
function region(){
  if(room)return room.name
  if(activeDungeon)return activeDungeon.name
  if(distance(player,macanMarija)<230)return 'Macan Marija'
  if(distance(player,camdze)<190)return 'Restoran Čamdže'
  if(basin(player.x-modrac.x,player.y-modrac.y,modrac.rx,modrac.ry)<1.14)return modrac.name
  if(distance(player,lukavac)<480)return 'Lukavac'
  if(distance(player,deathvetak)<420)return 'Deathvetak'
  if(distance(player,mineSikulje)<250)return 'PK Šikulje'
  if(distance(player,mineLukavacka)<260)return 'PK Lukavačka Rijeka'
  if(distance(player,bistaracko)<620)return bistaracko.name
  if(distance(player,zagorsko)<580)return zagorsko.name
  if(distance(player,stones)<220)return 'Vilino kolo'
  if(distance(player,graveyard)<280)return 'Staro groblje'
  if(distance(player,huskici)<380)return 'Huskići'
  if(inDolozaj(player.x,player.y)>.2)return 'Doložaj'
  if(inBijeloMore(player.x,player.y)>.18)return 'Bijelo More'
  if(inSwamp(player.x,player.y)>.22)return 'Zlatna močvara'
  if(player.y>=4300)return player.x<2800?'Šuma Deathvetka':player.x<6200?'Tamna dolina':'Južna lukavačka polja'
  if(player.y>=1900)return player.x<1750?'Zlatni rit':player.x<4600?'Huskići':player.x<7100?'Zagorska brda':'Lukavačka ravnica'
  if(player.x>=2600)return player.x<4100?'Sevap jezero':player.x<5600?'Perunovi klanci':'Gornja brda'
  if(distance(player,fieldPost)<145)return 'Marino polje'
  if(player.x>1700&&player.y>1100)return 'Jezero tišine'
  if(player.x>1820)return player.y<390?'Sjeverne ruševine':'Mrka šuma'
  if(player.x>1300&&player.y<545)return 'Gornje Polje'
  return player.y>870?'Južna brda':player.x<650?'Crno jezero':player.x>1100?'Vučji gaj':player.y<420?'Kamene kose':'Donji Lug'
}
function log(s){
  events.unshift(s);events.length=Math.min(30,events.length)
  $('feed').replaceChildren(...events.slice(0,3).map(t=>{
    const div=document.createElement('div');div.textContent=t;return div
  }))
}
function message(s){
  log(s);toast=now+2.8;$('hint').textContent=s
}
// New-item fanfare: sparkly zoom-in of the item sprite that then flies into the bag button.
// Queued so rewards granted inside dialogs play once the dialog is closed.
const fanfareQueue=[]
function itemFanfare(img,label){if(img)fanfareQueue.push([img,label])}
function playFanfare(){
  if(!fanfareQueue.length||$('fanfare')||panel.open||tutorialOpen||room||document.hidden||document.body.classList.contains('creating'))return
  const [img,label]=fanfareQueue.shift()
  const wrap=document.createElement('div');wrap.id='fanfare'
  const cv=surface(img.width,img.height);cv.getContext('2d').drawImage(img,0,0)
  cv.style.width=img.width*3+'px'
  wrap.append(cv)
  for(let k=0;k<14;k++){
    const s=document.createElement('i')
    s.style.setProperty('--a',k*(360/14)+Math.random()*12+'deg')
    s.style.setProperty('--d',58+Math.random()*58+'px')
    s.style.animationDelay=Math.random()*.5+'s'
    wrap.append(s)
  }
  wrap.insertAdjacentHTML('beforeend',`<b>NOVI PREDMET</b><strong>${label}</strong>`)
  document.body.append(wrap)
  chime(784,1,.07);chime(1175,1.3,.045);sfxMagic()
  const bag=$('bag').getBoundingClientRect()
  const dx=bag.left+bag.width/2-innerWidth/2,dy=bag.top+bag.height/2-innerHeight*.42
  const at=(x,y,s)=>`translate(-50%,-50%) translate(${x}px,${y}px) scale(${s})`
  const fly=wrap.animate([
    {transform:at(0,0,0),opacity:0},
    {transform:at(0,0,1.3),opacity:1,offset:.14},
    {transform:at(0,0,.9),offset:.24},
    {transform:at(0,0,1.12),offset:.34},
    {transform:at(0,0,1),offset:.62},
    {transform:at(dx,dy,.18),opacity:.5}
  ],{duration:2500,easing:'ease-in-out'})
  fly.onfinish=()=>{
    wrap.remove()
    $('bag').animate([{transform:'scale(1)'},{transform:'scale(1.3)'},{transform:'scale(1)'}],{duration:380})
    chime(1568,.4,.04)
  }
}
function hud(){
  $('heroName').textContent=player.name
  $('potion').title=`Napitak zdravlja · +${healing()} zdravlja`
  $('village').textContent=region()
  $('level').textContent=player.level
  const sa=$('statAlert')
  if(sa){
    const pts=player.statPoints||0
    sa.hidden=!pts
    if(pts){sa.textContent='+'+pts;sa.title=`Imaš ${pts} slobodan bod osobina — klikni za raspodjelu`}
  }
  $('hp').textContent=`${player.hp} / ${maxHP()}`
  $('sp').textContent=`${player.sp} / ${maxSP()}`
  $('health').style.width=Math.min(100,100*player.hp/maxHP())+'%'
  $('energy').style.width=Math.min(100,100*player.sp/maxSP())+'%'
  $('xpFill').style.width=Math.min(100,100*player.xp/(40*player.level))+'%'
  $('xpText').textContent=`Nv.${player.level} · ${player.xp} / ${40*player.level} XP`
  $('count').textContent=player.potions
  $('turn').textContent='POTEZ '+player.turn
  const story=contracts[player.story]
  const stage=story?(player[player.story]||0):0
  const main=mainQuest()
  $('goal').textContent=story?story.goals[stage]:player.trackFarm?farmGoal():main.text
  $('quest').querySelector('strong').textContent=story?story.title:player.trackFarm?'Vrane nad žitom':main.title
  $('quest').querySelector('small').textContent=(story?stage===story.goals.length-1:(player.trackFarm?player.farm===3:main.done))?'ZAVRŠEN ZADATAK':'AKTIVNI ZADATAK'
  $('guard').classList.toggle('selected',guard)
  if($('power')){
    const unlocked=hasPowerStrike()
    const isKroca=equippedKey('sword')==='kroca'
    $('power').classList.toggle('locked',!unlocked)
    $('power').classList.toggle('selected',unlocked&&powerStrike)
    if($('powerLock'))$('powerLock').hidden=unlocked
    $('power').title=!unlocked
      ?'Snažan udar [4 / F] · Otključava se na 3. nivou (1.65× štete, probija oklop za 3 SP)'
      :isKroca
        ?'Žar Kroce [4 / F] · 1.8× štete, probija oklop i +6 zdravlja (3 boda izdržljivosti)'
        :'Snažan udar [4 / F] · 1.65× štete i probija oklop (3 boda izdržljivosti)'
  }
  $('attack').classList.toggle('selected',target?.type==='enemy'&&!guard&&!powerStrike&&!consume)
  $('potion').classList.toggle('selected',consume==='potion')
  const cb=$('consumable')
  if(cb){
    const qOpts=[
      ['rakija','Rakija','Ljuta šljivovica [5] · +3 napada, +1 odbrane (12 poteza) · Desni klik / [R] za zamjenu'],
      ['friedFish','Prž. riba','Pržena riba [5] · +22 zdravlja u sljedećem potezu · Desni klik / [R] za zamjenu'],
      ['goatCheese','Kozji sir','Planinski kozji sir [5] · +18 zdravlja i +2 SP u sljedećem potezu · Desni klik / [R] za zamjenu'],
      ['fish','Smuđ',`Smuđ [5] · +${fishHealing} zdravlja u sljedećem potezu · Desni klik / [R] za zamjenu`]
    ]
    if(!(player[quickConsumable]>0)){
      const avail=qOpts.find(([k])=>(player[k]||0)>0)
      if(avail)quickConsumable=avail[0]
    }
    const [,lbl,ttl]=qOpts.find(([k])=>k===quickConsumable)||qOpts[0]
    const cnt=player[quickConsumable]||0
    $('consLabel').textContent=lbl
    $('consCount').textContent=cnt
    cb.classList.toggle('selected',consume===quickConsumable)
    cb.title=ttl
    const cv=cb.querySelector('canvas')
    if(cv&&icons[quickConsumable]){
      const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);g.drawImage(icons[quickConsumable],0,0)
    }
  }
  const bb=$('buffBadge')
  if(bb){
    const active=(player.buffTurns||0)>0
    bb.hidden=!active
    if(active){
      const parts=[player.buffAtk?`+${player.buffAtk} nap.`:'',player.buffDef?`+${player.buffDef} odb.`:''].filter(Boolean).join(' · ')
      bb.textContent=`★ ${parts} (${player.buffTurns} pot.)`
      bb.title=`Aktivno pojačanje (${player.buffTurns} poteza): ${parts}`
    }
  }
  const db=$('debuffBadge')
  if(db){
    const parts=[]
    if((player.corrodeTurns||0)>0)parts.push(`Lužina −3 odb. (${player.corrodeTurns})`)
    if((player.slowTurns||0)>0)parts.push(`Usporen (${player.slowTurns})`)
    db.hidden=!parts.length
    if(parts.length){
      db.textContent='⚠ '+parts.join(' · ')
      db.title='Negativni efekat — popij Napitak zdravlja ili pojedi Kozji sir za čišćenje!'
    }
  }
}
function dialog(label,title,text,buttons=[]){
  stopSounds()
  stopVoice()
  panel.classList.remove('inventory','cartography','market')
  panel.dataset.mode=''
  article.innerHTML=`<small>${label}</small><h2>${title}</h2>${text}`
  for(const [name,fn] of buttons){
    const button=document.createElement('button')
    button.textContent=name;button.onclick=fn;article.append(button)
  }
  $('tip').textContent=''
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
  const line=article.querySelector('[data-voice]')
  if(line)startVoice(line.dataset.voice)
}
function closePanel(){
  stopVoice();panel.close();hud();save()
  if(pendingPowerPopup&&!room){pendingPowerPopup=false;showPowerUnlockPopup()}
}
$('close').onclick=closePanel
panel.oncancel=e=>{e.preventDefault();closePanel()}
panel.onclick=e=>{if(e.target===panel)closePanel()}
function talk(){
  if(player.quest===0){
    dialog('DONJI LUG · STARAC MILUTIN','Zvono u magli',`${speech('milutin-intro')}<p><small>NAGRADA</small><br>Glogov štit · 10 novčića · 30 iskustva</p>`,[
      ['Prihvati zadatak',()=>{player.quest=1;player.story=null;player.trackFarm=false;spawnChiefPack();closePanel();message('Prati istočni put do Mrke šume. Predvodnika čuva vuk iz čopora!')}],['Kasnije',closePanel]])
  }else if(player.quest===3){
    dialog('STARAC MILUTIN','Povratak zvona',speech('milutin-bell','<p>Na prvi udar zvona iz šume se podiže jato gavranova. Milutin ti pruža štit od gloga.</p>'),[['Predaj zvono',()=>{
      player.quest=4;player.trackFarm=player.farm>=1&&player.farm!==3
      if(!player.owned.includes('shield'))player.owned.push('shield')
      if(!player.shield)player.shield='shield'
      player.coins+=10;gain(30);dress();closePanel();chime(196,5,.13);sfxQuestDone()
      itemFanfare(icons.shield,'Glogov štit')
      learnRecipe('amulet')
      log('Glogov štit je opremljen. +10 novčića')
      log('Novi glavni zadatak: Sjenka nad Lukavcem')
      message('Kola za Lukavac čekaju kod krčme! Novi zadatak: Sjenka nad Lukavcem.')
    }]])
  }else{
    const act2=player.quest===4&&act2Stage()<2?'<p class="recipe">„Nego, sinko… iz Lukavca stižu crne vijesti. Noću se nad rudnicima diže dim, a Korlačani silaze u dolinu. Sjedi u kola kod krčme i javi se načelniku Dževadu.“</p>':''
    dialog('DONJI LUG','Starac Milutin',`${speech(player.quest===4?'milutin-road':'milutin-trail')}${act2}<p>Novčići: ${player.coins}</p>`,[
      ['Odmori se',()=>{heal();player.sp=maxSP();closePanel();message('Odmorio si se kraj vatre.')}],
      ['Gdje je kovač?',()=>{closePanel();select(buildings.find(b=>b.kind==='smith'&&!b.role))}],
      ['Napitak · 4 novčića',()=>{if(player.coins<4){closePanel();message('Nemaš dovoljno novčića.');return}
        player.coins-=4;player.potions++;sfxCoin();closePanel();message('Napitak je u torbi.')}]
    ])
  }
}
function gain(amount){
  player.xp+=amount
  let unlockedNow=false
  while(player.xp>=40*player.level){
    player.xp-=40*player.level;player.level++;player.statPoints=(player.statPoints||0)+1;heal()
    if(player.level>=3&&!player.powerUnlocked){player.powerUnlocked=true;unlockedNow=true}
    if(player.level>=5)learnRecipe('heartBrew')
    sfxLevelUp()
    effects.push({t:now,levelUp:true})
    log('Novi nivo: '+player.level+' · +1 bod osobine (otvori Torbu)! Zdravlje obnovljeno.')
  }
  if(unlockedNow){
    log('Nova vještina otključana: Snažan udar [4 / F]!')
    if(!panel.open&&!room)showPowerUnlockPopup()
    else pendingPowerPopup=true
  }
}
function objective(){
  if(player.story)return contractTarget(player.story)
  if(player.trackFarm&&player.farm>=1)return farmTarget()
  return mainQuest().target()
}
function discoveredQuests(){
  const list=[{id:'main',...mainQuest()}]
  if(player.quest===4)list.push({id:'act1',title:'Zvono u magli',text:goals[4],done:true,target:()=>null})
  if(player.farm>=1){
    list.push({
      id:'farm',title:'Vrane nad žitom',text:farmGoal(),
      done:player.farm===3,
      target:farmTarget
    })
  }
  for(const [key,q] of Object.entries(contracts)){
    const st=player[key]||0
    if(st<1)continue
    list.push({
      id:key,title:q.title,text:q.goals[st],
      done:st===q.goals.length-1,
      target:()=>contractTarget(key)
    })
  }
  return list
}
function trackedQuestId(){
  if(player.story&&(player[player.story]||0)>=1)return player.story
  if(player.trackFarm&&player.farm>=1)return 'farm'
  return 'main'
}
function journal(selectedId=null){
  const list=discoveredQuests()
  const tracked=trackedQuestId()
  const sel=list.some(q=>q.id===selectedId)?selectedId:(list.some(q=>q.id===tracked)?tracked:list[0].id)
  const unlockedCarts=[...(wagonUnlocked()?[wagon]:[]),returnWagon,...(deathvetakWagonUnlocked()?[deathvetakWagon]:[])]
  const nearestCart=unlockedCarts.slice().sort((a,b)=>distance(player,a)-distance(player,b))[0]
  const setTrack=id=>{
    if(id==='main'){player.story=null;player.trackFarm=false}
    else if(id==='farm'){player.story=null;player.trackFarm=true}
    else{player.story=id;player.trackFarm=false}
    hud();journal(id)
  }
  const activeList=list.filter(q=>!q.done)
  const doneList=list.filter(q=>q.done)
  const renderCard=q=>{
    const isSel=q.id===sel,isTracked=q.id===tracked&&!q.done
    const badge=q.done?'ZAVRŠENO':isTracked?'PRAĆENO':'OTKRIVENO'
    return `<div class="quest-card${isSel?' selected':''}${q.done?' done':''}" data-qid="${q.id}" tabindex="0">
      <div class="quest-head"><strong>${q.title}</strong><span class="qbadge${isTracked?' active':''}">${badge}</span></div>
      <p>${q.text}</p>
      ${isSel?'<div id="questActions"></div>':''}
    </div>`
  }
  const travelHtml=activeDungeon
    ?`<div class="order"><small>RUDNIČKA PEĆINA</small><p>Trenutno si u rudniku <b>${activeDungeon.shortName}</b>.</p><button id="leaveMineBtn">Izađi iz rudnika</button></div>`
    :(wagonUnlocked()||deathvetakWagonUnlocked())
      ?`<div class="order"><small>PUTOVANJE · KOLA</small><p>Najbliža kočija: <b>${nearestCart.name}</b>.${deathvetakWagonUnlocked()?' Povezuje Donji Lug, Lukavac i Deathvetak.':''} Vožnja je besplatna.</p><button id="findCart">Do kola</button></div>`
      :''
  const hasanHtml=(player.metHasan||player.peltsSold>0)
    ?`<div class="order">${orderText()}<div style="margin-top:8px"><button id="findTrader">Do trgovca</button></div></div>`
    :''
  dialog('DNEVNIK · Bosnaee','Otkriveni zadaci',`
    <div style="margin-bottom:10px"><button type="button" id="openCodexBtn">📖 Hronika Bosnaee (Bestijarij · Ribe · Stećci) [C]</button></div>
    <p class="recipe" style="margin-top:0">Klikni na zadatak da ga odabereš i prikažeš opcije. Novi zadaci se upisuju kad razgovaraš s mještanima.</p>
    ${activeList.length?`<small>AKTIVNI ZADACI (${activeList.length})</small>${activeList.map(renderCard).join('')}`:'<p>Nema aktivnih zadataka. Razgovaraj s ljudima po selima!</p>'}
    ${doneList.length?`<small>ZAVRŠENI ZADACI (${doneList.length})</small>${doneList.map(renderCard).join('')}`:''}
    ${travelHtml}${hasanHtml}
    <small>POSLJEDNJI DOGAĐAJI</small><p>${events.slice(0,5).join('<br>')}</p>`)
  panel.dataset.mode='journal'
  for(const card of article.querySelectorAll('.quest-card')){
    card.onclick=e=>{
      if(e.target.closest('button'))return
      if(card.dataset.qid!==sel){sfxClick();journal(card.dataset.qid)}
    }
  }
  const chosen=list.find(q=>q.id===sel)
  const actionsEl=$('questActions')
  if(chosen&&actionsEl){
    const addBtn=(label,fn)=>{
      const b=document.createElement('button');b.textContent=label;b.onclick=fn;actionsEl.append(b)
    }
    if(!chosen.done&&chosen.id!==tracked)addBtn('Prati zadatak',()=>setTrack(chosen.id))
    const tgt=chosen.target()
    if(!chosen.done&&tgt)addBtn('Idi do cilja',()=>{
      if(chosen.id!==tracked){
        if(chosen.id==='main'){player.story=null;player.trackFarm=false}
        else if(chosen.id==='farm'){player.story=null;player.trackFarm=true}
        else{player.story=chosen.id;player.trackFarm=false}
      }
      closePanel();select(tgt)
    })
    addBtn('Otvori kartu',openMap)
  }
  if($('openCodexBtn'))$('openCodexBtn').onclick=()=>{sfxClick();openCodex('bestiary')}
  if($('findTrader'))$('findTrader').onclick=visitTrader
  if($('leaveMineBtn'))$('leaveMineBtn').onclick=()=>{closePanel();exitDungeon()}
  if($('findCart'))$('findCart').onclick=()=>{closePanel();select(nearestCart)}
}
function pause(){
  const musicOn=document.getElementById('music').getAttribute('aria-pressed')!=='false'
  const btns=[['Nastavi',closePanel],['Uputstvo za borbu',()=>{closePanel();showIntroTutorial(0)}]]
  if(player.owned.includes('kroca')||(player.ngPlus||0)>0)btns.push(['Hronika pobjednika',()=>{closePanel();openVictoryChronicle()}])
  if(activeDungeon)btns.push(['Izađi iz rudnika',()=>{closePanel();exitDungeon()}])
  btns.push(['Slotovi / Nova igra',()=>{closePanel();landing(true)}])
  dialog('POPOV PUT','Igra je zaustavljena',`
    <p>Klikni na sat za predah. Igra se automatski čuva u ovom pregledniku na kraju poteza (<b>Slot ${activeSlot}</b>).</p>
    <div class="order">
      <small>ZVUK I POSTAVKE</small>
      <div id="audioControls" style="margin-top:6px">
        <button type="button" id="optMusic">Muzika: ${musicOn?'Uključena':'Isključena'}</button>
        <button type="button" id="optSfx">Efekti (SFX): ${player.sfxMuted?'Isključeni':'Uključeni'}</button>
        <button type="button" id="optVoice">Glasovi: ${player.voiceMuted?'Isključeni':'Uključeni'}</button>
      </div>
    </div>
    <div class="order">
      <small>SNIMAK IGRE · SLOT ${activeSlot}</small>
      <div style="margin-top:6px">
        <button type="button" id="exportSave">Izvezi snimak (JSON)</button>
        <button type="button" id="importSave">Uvezi snimak (JSON)</button>
        <input type="file" id="importFile" accept=".json,application/json" hidden>
      </div>
    </div>
    <p class="recipe">Prečice: <b>1/A</b> Napad · <b>2/D/Space</b> Odbrana · <b>3/Q</b> Napitak · <b>4/F</b> Snažan udar · <b>5</b> Brzi predmet · <b>R</b> Zamijeni (Smuđ/Rakija) · <b>I/B</b> Torba · <b>J</b> Dnevnik · <b>M</b> Karta · <b>P/Esc</b> Pauza</p>`,btns)
  panel.dataset.mode='pause'
  $('optMusic').onclick=()=>{document.getElementById('music').click();pause()}
  $('optSfx').onclick=()=>{player.sfxMuted=!player.sfxMuted;if(player.sfxMuted)stopSounds();else sfxClick();save();pause()}
  $('optVoice').onclick=()=>{player.voiceMuted=!player.voiceMuted;save();pause()}
  $('exportSave').onclick=exportSaveJson
  $('importSave').onclick=()=>$('importFile').click()
  $('importFile').onchange=e=>{
    const file=e.target.files?.[0]
    if(!file)return
    file.text().then(importSaveJson)
  }
}

// Fast A* pathfinding on 4x overworld grid OR dungeon grid
const free=new Uint8Array(COLS*ROWS)
function prepareGrid(){
  for(let y=2;y<ROWS-2;y++){
    const wy=y*GRID
    for(let x=2;x<COLS-2;x++){
      const wx=x*GRID
      if(lake(wx,wy)<1.01&&!onPier({x:wx,y:wy}))continue
      free[y*COLS+x]=1
    }
  }
  for(const [a,b,u,v] of blocks){
    for(let y=Math.max(0,Math.ceil(b/GRID));y<=Math.min(ROWS-1,Math.floor(v/GRID));y++){
      for(let x=Math.max(0,Math.ceil((a-2)/GRID));x<=Math.min(COLS-1,Math.floor((u+2)/GRID));x++)free[y*COLS+x]=0
    }
  }
}

// Reusable typed arrays for zero-GC A*
const astarG=new Int32Array(COLS*ROWS)
const astarPrev=new Int32Array(COLS*ROWS)
const astarSeen=new Int32Array(COLS*ROWS)
let astarRun=0

function pathTo(goal,origin=player){
  const inDun=!!activeDungeon
  const cols=inDun?DUN_COLS:COLS,rows=inDun?DUN_ROWS:ROWS
  const gridArr=inDun?activeDungeon.freeGrid:free
  const clampX=v=>Math.max(0,Math.min(cols-1,Math.round(v/GRID)))
  const clampY=v=>Math.max(0,Math.min(rows-1,Math.round(v/GRID)))
  const sx=clampX(origin.x),sy=clampY(origin.y)
  const gx=clampX(goal.x),gy=clampY(goal.y)
  const start=sy*cols+sx
  astarRun++
  const run=astarRun
  astarSeen[start]=run;astarG[start]=0;astarPrev[start]=start
  // Min-heap of [f, node]
  const heapF=[0],heapN=[start]
  const push=(f,n)=>{
    let i=heapN.length;heapF.push(f);heapN.push(n)
    while(i>0){
      const p=(i-1)>>1
      if(heapF[p]<=f)break
      heapF[i]=heapF[p];heapN[i]=heapN[p];i=p
    }
    heapF[i]=f;heapN[i]=n
  }
  const pop=()=>{
    const n=heapN[0],lf=heapF.pop(),ln=heapN.pop()
    if(heapN.length){
      let i=0,len=heapN.length
      while(true){
        let l=i*2+1,r=l+1,m=i
        if(l<len&&heapF[l]<lf)m=l
        if(r<len&&heapF[r]<(m===i?lf:heapF[m]))m=r
        if(m===i)break
        heapF[i]=heapF[m];heapN[i]=heapN[m];i=m
      }
      heapF[i]=lf;heapN[i]=ln
    }
    return n
  }
  const offsets=[1,-1,cols,-cols,cols+1,cols-1,1-cols,-cols-1]
  const stopDist=goal.type==='door'?20:11
  const maxExp=origin===player?90000:8000
  let best=start,bestD=Math.hypot((sx-gx)*GRID,(sy-gy)*GRID),expanded=0
  const useRoad=!inDun&&origin===player
  const hMul=useRoad?115:110

  while(heapN.length&&expanded<maxExp){
    const a=pop()
    expanded++
    const ax=a%cols,ay=(a-ax)/cols
    const d=Math.hypot((ax-gx)*GRID,(ay-gy)*GRID)
    if(d<bestD){best=a;bestD=d}
    if(d<stopDist)break
    const ga=astarG[a]
    for(let k=0;k<8;k++){
      const b=a+offsets[k]
      if(b<0||b>=cols*rows||!gridArr[b])continue
      const bx=b%cols
      if(Math.abs(bx-ax)>1)continue
      const diag=k>=4
      let step=diag?141:100
      if(useRoad&&roadSurface[b]===1)step=diag?105:74
      const ng=ga+step
      if(astarSeen[b]===run&&astarG[b]<=ng)continue
      astarSeen[b]=run;astarG[b]=ng;astarPrev[b]=a
      const by=(b-bx)/cols
      const h=Math.round(Math.hypot(bx-gx,by-gy)*hMul)
      push(ng+h,b)
    }
  }
  const path=[]
  let cur=best
  while(cur!==start){
    const cx=cur%cols,cy=(cur-cx)/cols
    path.push({x:cx*GRID,y:cy*GRID})
    cur=astarPrev[cur]
  }
  return path.reverse()
}

function select(obj){
  if(!obj||wagonRide)return
  stopFishing()
  target=obj.type?obj:null
  route=pathTo(obj);guard=false;if(obj.type!=='enemy')powerStrike=false;toast=0
  if(!route.length&&!target)message('Ovdje nema prolaza.')
  hud()
}
function move(dt){
  let budget=dt*speed()
  while(budget>0){
    if(target&&distance(target,player)<=(target.type==='enemy'?35:28)){
      route=[]
      if(target.type!=='enemy'){
        const obj=target;target=null
        if(obj===elder)talk()
        else if(obj===dida)talkDida()
        else if(obj===vlahElder)talkVlah()
        else if(obj===sevapLady)talkSevapLady()
        else if(obj===bego)talkBego()
        else if(obj===peddler)talkPeddler()
        else if(obj===strandedNpc)talkStranded()
        else if(obj.type==='stecak')inspectStecak(obj)
        else if(obj.type==='haven')visitHaven(obj)
        else if(obj.type==='strayGoat')penStrayGoat(obj,'uhvatio')
        else if(obj.type==='bjelan')rescueBjelan()
        else if(obj.type==='door')enterRoom(obj)
        else if(obj.type==='loot')collect(obj)
        else if(obj.type==='site')visitSite(obj)
        else if(obj.type==='dungeonExit')exitDungeon()
        else if(obj.type==='mineNpc')talkMineNpc(obj)
        else if(obj.type==='mineObj')interactMineObj(obj)
        else if(obj.type==='shrine')visitShrine()
        else gather(obj)
      }else face=Math.sign(target.x-player.x)||face
      return
    }
    if(!route.length)break
    const p=route[0],d=distance(p,player),step=Math.min(budget,d)
    if(p.x!==player.x)face=Math.sign(p.x-player.x)
    if(d<=budget){player.x=p.x;player.y=p.y;route.shift()}
    else{player.x+=(p.x-player.x)*step/d;player.y+=(p.y-player.y)*step/d}
    budget-=step;walk+=step
    const ground=activeDungeon?'mine':onRoad(player.x,player.y)?'road':onStream(player.x,player.y)?'water':'grass'
    if(ground==='water'&&!wading)sfxSplash(player,true)
    wading=ground==='water'
    sfxStep(ground)
  }
}

// Sivi predvodnik never hunts alone: a regular pack wolf guards him
function spawnChiefPack(){
  spawn(den.x,den.y,'chief',null,2)
  spawn(den.x-48,den.y+36,'wolf',null,2)
}
// Dynamic monster scaling — preserves Quest 1 balance, scales all monsters with player level!
function spawn(x,y,kind,contract=null,tier=1){
  const tpl=monsterTemplates[kind]
  const scout=kind==='scout',chief=kind==='chief',boar=kind==='boar',shade=kind==='shade'
  const spirit=spirits[kind]||null
  // Preserve Quest 1 balance in Donji Lug/Mrka šuma until bell is returned
  const keepStarter=chief||(tier===1&&player.quest<4&&!contract&&!tpl)
  const lv=keepStarter?tier:Math.max(tier,Math.round(player.level*.95+(tier-1)*.5))
  let hp,atk,specAtk,xp,coinDrop,tough,name
  if(tpl){
    hp=Math.round((tpl.baseHP+(lv-1)*tpl.hpPerLv)*(contract?1.35:1))
    atk=Math.round(tpl.baseAtk+(lv-1)*tpl.atkPerLv)
    specAtk=atk+tpl.specBonus
    xp=Math.round(tpl.xp+(lv-1)*5)
    coinDrop=tpl.coins||0
    tough=(tpl.tough||0)+Math.floor(Math.max(0,lv-4)/2)
    name=tpl.name
  }else if(chief){
    hp=56;atk=8;specAtk=13;xp=35;coinDrop=0;tough=0;name='Sivi predvodnik'
  }else if(boar){
    hp=38+(lv-1)*12;atk=6+Math.floor((lv-1)*1.5);specAtk=atk+7;xp=20+(lv-1)*4;coinDrop=0;tough=lv>=4?1:0;name='Divlji vepar'
  }else if(shade){
    hp=32+(lv-1)*11;atk=6+Math.floor((lv-1)*1.5);specAtk=atk+5;xp=18+(lv-1)*4;coinDrop=0;tough=lv>=4?1:0;name='Utvara'
  }else{
    hp=22+(lv-1)*10;atk=5+Math.floor((lv-1)*1.35);specAtk=atk+4;xp=15+(lv-1)*3;coinDrop=0;tough=lv>=5?1:0;name='Šumski vuk'
  }
  const ng=player.ngPlus||0
  if(ng>0){
    hp=Math.round(hp*(1+.35*ng))
    atk=Math.round(atk*(1+.25*ng))
    specAtk=Math.round(specAtk*(1+.25*ng))
    xp=Math.round(xp*(1+.35*ng))
    if(coinDrop)coinDrop=Math.round(coinDrop*(1+.35*ng))
  }
  const m={
    x,y,home:{x,y},type:'enemy',kind,tier,lv,name,contract,spirit,tpl,
    chief,shade,boar,scout,hp,max:hp,atk,specAtk,tough,xp,coinDrop,born:now,attacks:0
  }
  enemies.push(m)
  return m
}

// Monster dens across the 4x expanded world: [x, y, kind, tier]
const dens=[
  // Donji Lug, Vučji gaj, Južna brda, Mrka šuma (Tier 1-2 — exact opening balance!)
  [1250,615,'scout',1],[1660,625,'scout',1],[765,280,'shade',1],[564,960,'shade',1],
  [1180,1120,'boar',2],[1730,980,'shade',2],[2280,330,'shade',2],[2360,1130,'wolf',2],
  [805,1430,'boar',2],[2030,1550,'wolf',2],[320,1270,'boar',2],
  // Sevap jezero & Perunovi klanci (Tier 3 — Bears, Lesniks, Spirits)
  [2920,420,'wolf',3],[3520,520,'vodonoj',3],[4250,480,'bear',3],[4880,760,'lesnik',3],
  [3180,1280,'bear',3],[4320,1360,'drekavac',3],[5120,1240,'bear',3],
  // Gornja brda & approach to PK Šikulje (Tier 4 — Bears, Bauks, Korlačan scouts)
  [5750,1080,'korlacan',4],[6680,1320,'korlacan',4],[7020,920,'bear',4],[7480,1640,'vodonoj',4],
  // Huskići (roadside camp of 3 tough Lv.4+ axe bandits!) & Zagorska brda
  [2880,2100,'bear',3],[3700,2340,'bandit',4],[3755,2365,'bandit',4],[3810,2345,'bandit',4],[4680,2640,'boar',3],[5450,2780,'bear',4],
  [6550,3100,'lesnik',4],[5320,3550,'vodonoj',4],[6420,3420,'drekavac',4],
  // Lukavac outskirts, Bistaračko & PK Lukavačka Rijeka approach (Tier 4-5)
  [7450,2650,'lesnik',4],[8850,1920,'bear',4],[9020,2950,'korlacan',5],[9150,3450,'bauk',5],
  [7350,4320,'shade',4],[6350,4350,'drekavac',4],[7550,5180,'lesnik',4],[8680,4920,'werewolf',5],
  [9260,4860,'bauk',5],[8240,5640,'werewolf',5],
  // Zlatni rit & Deathvetak wilds (SW quadrant — Tier 3-5)
  [520,2240,'boar',3],[1360,2650,'vodonoj',3],[1480,3680,'bear',4],[2350,3480,'lesnik',4],
  [1460,4620,'bauk',4],[2380,4780,'werewolf',5],[920,5620,'bear',4],[2020,6040,'bauk',5],
  // Tamna dolina & Bijelo More toxic shore (Deep South — Tier 5 apex beasts & Krečnjaci!)
  [3350,4960,'bauk',5],[4280,4720,'werewolf',5],[5250,4820,'lesnik',5],[6180,4760,'werewolf',5],
  [3950,5820,'werewolf',5],[4460,5480,'krecnjak',5],[4740,5260,'krecnjak',5],[5240,5280,'krecnjak',5],
  [5480,5660,'krecnjak',5],[4960,6020,'krecnjak',5],[5860,5720,'bauk',5],[7080,5850,'werewolf',5]
]

function nearAnyRoad(x,y){
  for(const dy of [-75,-40,0,40,75])for(const dx of [-75,-40,0,40,75]){
    if(onRoad(x+dx,y+dy))return true
  }
  return false
}
function offRoadSpot(x,y){
  const isWalkable=(px,py)=>{
    if(px<80||py<80||px>W-80||py>H-80||lake(px,py)<1.07)return false
    const gx=Math.round(px/GRID),gy=Math.round(py/GRID)
    return free[gy*COLS+gx]===1
  }
  if(!nearAnyRoad(x,y)&&isWalkable(x,y))return [x,y]
  for(const r of [95,125,160,200]){
    for(let k=0;k<16;k++){
      const a=k*Math.PI/8+((x*7+y*13)%7)*.15
      const nx=Math.round(x+Math.cos(a)*r),ny=Math.round(y+Math.sin(a)*r)
      if(!nearAnyRoad(nx,ny)&&isWalkable(nx,ny))return [nx,ny]
    }
  }
  return [x,y]
}
function spawnDens(respawn=false){
  if(activeDungeon)return
  ensureContractSpawns()
  for(const [x,y,kind,tier] of dens){
    if(player.quest!==4&&player.cleared.includes(x))continue
    const [sx,sy]=kind==='bandit'?[x,y]:offRoadSpot(x,y)
    if(respawn&&(distance({x:sx,y:sy},player)<=260||enemies.some(m=>m.denX===x)))continue
    if(!loot.some(o=>o.den===x)){
      const m=spawn(sx,sy,kind,null,tier)
      if(m)m.denX=x
    }
  }
}
function populate(){
  nextCrow=nextHowl=nextMineSound=nextStepSound=nextBirdChirp=0
  raisedAt=blockedAt=-1
  resetMilka()
  resetDida()
  resetBego()
  resetPeddler()
  resetDog()
  initDolozajQuest()
  initForestBirds()
  for(const [key,q] of Object.entries(contracts)){
    if(q.boss&&((key==='deathvetakQuest'&&player[key]===1)||(key!=='deathvetakQuest'&&player[key]===2))){
      spawnContractBoss(key)
    }
  }
  if(player.didaQuest===1)spawnShellThieves()
  if(player.quest===1)spawnChiefPack()
  if(player.groundLoot)loot.push(...player.groundLoot)
  if(player.quest===2&&!loot.some(o=>o.bell))loot.push(dropFor({...player.drop,chief:true}))
  delete player.drop
  delete player.groundLoot
  spawnDens()
}

function pursue(dt){
  for(const m of enemies){
    const d=distance(m,player)
    const safe=activeDungeon
      ?distance(player,activeDungeon.spawn)<140
      :(distance(player,{x:X,y:Y})<230||distance(player,{x:1440,y:390})<157||distance(player,lukavac)<420||distance(player,deathvetak)<300||distance(player,macanMarija)<165||distance(player,dolozaj)<240||havens.some(h=>knownHaven(h)&&distance(player,h)<150))
    const isWolf=!m.boar&&!m.shade&&!m.spirit&&!m.tpl||m.kind==='werewolf'
    const chasing=!safe&&d<(m.angry?(isWolf?460:380):165)&&distance(player,m.home)<(isWolf?540:400)
    if(chasing&&((!m.angry&&target?.type!=='enemy')||(target?.type==='enemy'&&distance(target,player)>165))){
      select(m);message(`${m.name} (Nv.${m.lv}) napada!`)
    }
    if(m.angry!==chasing){
      if(chasing)monsterAggroSound(m)
      m.angry=chasing;m.path=null
    }
    const dest=chasing?player:m.home
    if(distance(m,dest)<(chasing?31:8)){m.moving=false;continue}
    if(!m.path||now>=m.repath){
      m.path=pathTo(dest,m);m.repath=now+.45
    }
    const p=m.path[0]
    if(!p)continue
    const spd=chasing?(m.kind==='werewolf'?90:m.chief?84:isWolf?76:m.boar||m.tpl?.isHeavy?62:58):33
    const delta=distance(p,m),s=spd*dt
    if(delta<=s){m.x=p.x;m.y=p.y;m.path.shift()}
    else{m.x+=(p.x-m.x)*s/delta;m.y+=(p.y-m.y)*s/delta}
    m.moving=true
    if(target===m&&(!route.length||distance(route.at(-1),m)>22))route=pathTo(m)
  }
}
function dropFor(foe){
  const goods=foe.tpl?[foe.tpl.drop]:foe.chief?['silverPelt','fang']:foe.boar?['tusk']:foe.shade?['brooch']:['pelt']
  if(goods[0]==='pelt'&&(foe.scout||rnd()<.4))goods.push('fang')
  const name=foe.chief?'Crkveno zvono':goods[0]==='shell'?'Školjka šuma':goods.map(k=>wares[k]?.name||k).join(' · ')
  return {x:foe.x,y:foe.y,type:'loot',den:foe.denX??foe.home?.x,bell:foe.chief,goods,name}
}
function collect(item){
  loot.splice(loot.indexOf(item),1)
  chime(item.bell?392:660,item.bell?2:.5)
  for(const key of item.goods){
    if(key==='shell'){
      player.shells=(player.shells||0)+1
      if(player.shells>=3&&player.didaQuest===1){
        player.didaQuest=2;player.story='didaQuest'
        message('Sakupio si sve 3 zvučne školjke! Vrati ih Didi u Lukavcu.')
      }else message(`Zvučna školjka (${player.shells}/3) je u torbi!`)
    }else{
      player[key]=(player[key]||0)+1
      if(key==='krecnjakClaw'&&player.bijeloQuest===1&&player.krecnjakClaw>=3){
        player.bijeloQuest=2;player.story='bijeloQuest'
        sfxQuestDone();message('Sakupio si 3 Krečnjačka kliješta! Vrati ih travarki Zori u Lukavac.')
      }
    }
  }
  const names=item.goods.map(k=>k==='shell'?'Školjka šuma':wares[k]?.name||k).join(' · ')
  if(item.bell){player.quest=3;log('U torbi: '+names);message('Zvono je u torbi. Vrati se Milutinu.');itemFanfare(icons.bell,'Crkveno zvono')}
  else if(item.goods.includes('shell'))itemFanfare(icons.shell,'Zvučna školjka')
  else if(!item.goods.includes('shell'))message('U torbi: '+names)
  save();hud()
}

const pier={x:570,y:650},fishHealing=10
const edibleHeal={fish:10,carp:12,pike:14,catfish:16,goldenCarp:24,friedFish:22,goatCheese:18,whiteBread:10}
const edibleNames={fish:'smuđa',carp:'šarana',pike:'štuku',catfish:'soma',goldenCarp:'zlatnog šarana',friedFish:'prženu ribu',goatCheese:'planinski kozji sir',whiteBread:'hljeb'}
const modracFish=[
  {key:'fish',name:'Smuđ',weight:24},
  {key:'carp',name:'Šaran',weight:26},
  {key:'pike',name:'Štuka',weight:22},
  {key:'catfish',name:'Som',weight:18},
  {key:'goldenCarp',name:'Zlatni šaran',weight:10}
]
const sweepSeconds=2.2
const onPier=({x,y})=>x>=552&&x<642&&y>=634&&y<666
function nearBigLakeShore(p){
  const b=basin(p.x-modrac.x,p.y-modrac.y,modrac.rx,modrac.ry)
  return b>=.95&&b<=1.075
}
const hasFishingRod=()=>player.farm===3||(player.camdzeQuest||0)>=1
const canFish=()=>!activeDungeon&&!wagonRide&&hasFishingRod()&&(onPier(player)||nearBigLakeShore(player))&&!room&&!target&&!route.length
function currentBiteWidth(){return player.camdzeBlessing?.28:.2}
let cast=null,fishCooldownUntil=0
function stopFishing(){
  cast=null
  $('gauge').hidden=true
  $('fishing').classList.remove('ready')
  $('cast').querySelector('span').textContent='Pecaj'
  $('cast').disabled=false
}
function rollLakeFish(){
  if(onPier(player))return {key:'fish',name:'Smuđ'}
  const boostGold=(player.camdzeQuest===1&&!(player.goldenCarp>0))?18:0
  const pool=modracFish.map(f=>({...f,w:f.weight+(f.key==='goldenCarp'?boostGold:0)}))
  let r=rnd(pool.reduce((s,f)=>s+f.w,0))
  for(const f of pool){r-=f.w;if(r<=0)return f}
  return pool[0]
}
function fishAction(){
  if(!canFish())return
  if(!cast){
    if(now<fishCooldownUntil){
      message('Voda se još smiruje nakon ulova… sačekaj malo.')
      return
    }
    const onModrac=nearBigLakeShore(player)&&!onPier(player)
    let wx=Math.min(521,player.x-90),wy=player.y+15
    if(onModrac){
      const ang=Math.atan2(modrac.y-player.y,modrac.x-player.x)
      wx=player.x+Math.cos(ang)*92;wy=player.y+Math.sin(ang)*78
      face=Math.cos(ang)>=0?1:-1
    }else face=-1
    const bw=currentBiteWidth()
    toast=0;guard=false;powerStrike=false;consume=null;hud()
    cast={
      start:now,sweepAt:now+(player.camdzeBlessing?1.0+rnd(1.7):1.4+rnd(2.4)),
      bite:.3+rnd(.7-bw-.06),bw,wx,wy,onModrac,catchKey:'fish',
      pose:traveller({...player,sword:false,shield:false},0)
    }
    $('bite').style.left=cast.bite*100+'%'
    $('bite').style.width=bw*100+'%'
    $('cast').querySelector('span').textContent='Čekaj…'
    updateFishing()
    return
  }
  if(cast.caught)return
  if(!biting()){
    message(sweepProgress()<cast.bite?'Prerano! Riba se uplašila.':'Prekasno! Riba je pobjegla.')
    stopFishing()
    return
  }
  const caught=rollLakeFish()
  const sz=recordFishCatch(caught.key)
  cast.caught=now
  cast.catchKey=caught.key
  fishCooldownUntil=now+(player.camdzeBlessing?4:6.5)
  player[caught.key]=(player[caught.key]||0)+1
  chime(caught.key==='goldenCarp'?880:659,caught.key==='goldenCarp'?1.3:.8)
  $('gauge').hidden=true
  $('cast').disabled=true
  $('cast').querySelector('span').textContent=caught.name+'!'
  const sizeStr=`(${sz.cm} cm · ${sz.kg} kg${sz.isRecord?' · NOVI REKORD!':''})`
  if(player.camdzeQuest===1&&(player.pike||0)>=1&&(player.catfish||0)>=1&&(player.goldenCarp||0)>=1){
    player.camdzeQuest=2;player.story='camdzeQuest'
    sfxQuestDone()
    message(`Ulovio si ${caught.name} ${sizeStr}! Imaš sve 3 vrste — vrati se u Restoran Čamdže!`)
  }else{
    message(`Ulovio si: ${caught.name} ${sizeStr}! U torbi: ${player[caught.key]}`)
  }
  save();hud()
}
function sweepProgress(){return (now-cast.sweepAt)/sweepSeconds}
function biting(){const p=sweepProgress();return p>=cast.bite&&p<cast.bite+(cast.bw||.2)}
function updateFishing(){
  $('fishing').hidden=!canFish()
  if(!cast)return
  if(!canFish()||cast.caught&&now-cast.caught>.75){stopFishing();return}
  if(cast.caught)return
  const progress=sweepProgress()
  if(progress<0)return
  if(progress>=1){stopFishing();message('Riba je pobjegla. Pokušaj ponovo.');return}
  if($('gauge').hidden){
    $('gauge').hidden=false
    $('cast').querySelector('span').textContent='Povuci'
  }
  $('needle').style.left=progress*100+'%'
  $('fishing').classList.toggle('ready',biting())
  if(biting()&&!cast.sounded){chime(440,.22);cast.sounded=true}
}
function drawFishing(){
  const {x,y}=player
  const t=now-cast.start,flight=Math.min(1,t/.65)
  const reel=cast.caught?Math.min(1,(now-cast.caught)/.75):0
  const dir=face>=0?1:-1
  const angle=1.96-Math.min(1,t/.33)*1.35+reel
  const rx=x+dir*13,u=rx+dir*44*Math.cos(angle),v=y-15-44*Math.sin(angle)
  line(rx,y-15,u,v,wood,2);line(rx,y-15,u,v,'#e7b66c')
  const length=flight*(1-reel)
  const bx=x+(cast.wx-x)*length
  const by=y-25+(cast.wy-(y-25))*length-39*Math.sin(length*Math.PI)+(biting()?6:1)*Math.sin(now*14)
  line(u,v,bx,by,'#e3e8cbac')
  if(flight===1&&!reel){
    ring(bx,cast.wy,6+(t*15)%12,'#9de9ed99')
    if(biting())ring(bx,cast.wy,12+(t*20)%12,'#f5ffe8')
  }
  if(reel)blit(icons[cast.catchKey||'fish'],bx,by+12)
  else{box(bx-2,by-5,4,5,'#e83e21');box(bx-2,by,4,3,'#fffad6')}
}
function useQuickConsumable(){
  if(wagonRide)return
  if(quickConsumable==='friedFish'||quickConsumable==='goatCheese'||quickConsumable==='fish'){queue(quickConsumable);return}
  if(!(player.rakija>0)){
    if(player.friedFish>0){quickConsumable='friedFish';queue('friedFish');return}
    if(player.goatCheese>0){quickConsumable='goatCheese';queue('goatCheese');return}
    if(player.fish>0){quickConsumable='fish';queue('fish');return}
    message('Nemaš ljute šljivovice, pržene ribe, kozjeg sira ni smuđa.');return
  }
  player.rakija--;player.buffTurns=12;player.buffAtk=3;player.buffDef=1
  sfxDrink();message('Popio si ljutu šljivovicu! +3 napada, +1 odbrane (12 poteza).')
  save();hud()
}
function cycleQuickConsumable(){
  const order=['rakija','friedFish','goatCheese','fish']
  quickConsumable=order[(order.indexOf(quickConsumable)+1)%order.length]
  sfxClick();hud()
  const names={rakija:'Ljuta šljivovica',friedFish:'Pržena riba',goatCheese:'Planinski kozji sir',fish:'Smuđ'}
  message('Brzi predmet: '+names[quickConsumable])
}
function queue(action){
  if(wagonRide)return
  stopFishing()
  if(action==='potion'||edibleHeal[action]){
    if(consume===action)consume=null
    else{
      if(player.hp===maxHP()){message('Zdravlje je već potpuno.');return}
      const have=action==='potion'?player.potions:(player[action]||0)
      if(!have){message(action==='potion'?'Nemaš napitaka.':'Nemaš tog jela u torbi.');return}
      consume=action
    }
    guard=false;powerStrike=false
  }else if(action==='guard'){
    if(player.sp<3){message('Za odbranu su potrebna 3 boda izdržljivosti.');return}
    guard=!guard;powerStrike=false;consume=null
    if(guard){
      raisedAt=now
      sound('brace',player,.44)
    }
  }else if(action==='power'){
    if(!hasPowerStrike()){message('Snažan udar se otključava na 3. nivou!');return}
    if(player.sp<3){message('Za snažan udar su potrebna 3 boda izdržljivosti.');return}
    powerStrike=!powerStrike;guard=false;consume=null
    if(powerStrike){
      sfxClick()
      if(target?.type!=='enemy'){
        const nearest=enemies.slice().sort((a,b)=>distance(a,player)-distance(b,player))[0]
        if(nearest&&distance(nearest,player)<=260)select(nearest)
      }
    }
  }else{
    guard=false;powerStrike=false;consume=null
    const nearest=enemies.slice().sort((a,b)=>distance(a,player)-distance(b,player))[0]
    if(!nearest||distance(nearest,player)>260){message('U blizini nema zvijeri.');return}
    select(nearest)
  }
  toast=0;hud()
}
function heal(amount=maxHP()){
  const restored=Math.min(amount,maxHP()-player.hp)
  if(restored<=0)return
  player.hp+=restored
  effects.push({t:now,restored})
}
function hit(obj,n,crit=false,labelOverride=null){
  obj.hp=Math.max(0,obj.hp-n);obj.hit=now+(obj===player?impactTime:0)
  effects.push({x:obj.x,y:obj.y-35,t:obj.hit,text:labelOverride||(crit?`−${n}!`:'−'+n),color:obj===player?'#ff8566':crit?'#ffe55c':'#ffdc98',big:crit})
  if(crit||obj===player&&n>=8)shake=Math.max(shake,crit?4.5:3.5)
  // Boss Mid-Fight Enrage Telegraph at <= 50% HP!
  if(obj!==player&&obj.hp>0&&!obj.enraged&&(obj.chief||obj.contract||obj.mineBoss)&&obj.hp<=obj.max*.5){
    obj.enraged=true
    obj.atk=Math.round((obj.atk||8)*1.22)
    obj.specAtk=Math.round((obj.specAtk||14)*1.2)
    shake=Math.max(shake,6)
    monsterAggroSound(obj)
    effects.push({x:obj.x,y:obj.y-58,t:now,text:'BIJES!',color:'#ff5a36',big:true})
    message(`${obj.name} je razjaren! Udarci su mu sada snažniji!`)
  }
}
function nextSpecial(m){
  if(m.tpl&&m.attacks%3===2)return m.tpl.special
  if(m.chief&&m.attacks%3===2)return 'leap'
  if(m.boar&&m.attacks%2===1)return 'charge'
  return null
}

function handleEnemyDeath(foe){
  const idx=enemies.indexOf(foe)
  if(idx!==-1)enemies.splice(idx,1)
  if(target===foe){target=null;route=[]}
  if(!player.bestiary)player.bestiary={}
  const bKey=foe.kind==='scout'?'wolf':foe.kind
  player.bestiary[bKey]=(player.bestiary[bKey]||0)+1
  loot.push(dropFor(foe))
  if(foe.scout&&!player.cleared.includes(foe.denX??foe.home.x))player.cleared=[...player.cleared,foe.denX??foe.home.x]
  if(foe.chief)player.quest=2
  if(foe.coinDrop){player.coins+=foe.coinDrop;sfxCoin()}
  if(equippedKey('sword')==='kroca')player.sp=Math.min(maxSP(),player.sp+1)
  gain(foe.xp||15)
  if(foe.mineBoss==='sikulje'){
    player.clearedMines=[...new Set([...(player.clearedMines||[]),'sikulje'])]
    if((player.krocaQuest||0)<2){
      player.krocaQuest=2;player.story='krocaQuest'
    }
    learnRecipe('coalTonic')
    hud();save()
    message('Porazio si Nadzornika Šikulja! Sad idi u duboki rudnik PK Lukavačka Rijeka po KROCU!')
    return
  }
  if(foe.mineBoss==='lukavacka'){
    player.clearedMines=[...new Set([...(player.clearedMines||[]),'lukavacka'])]
    if(!player.owned.includes('kroca'))claimKroca()
    else{hud();save();message('Žrec Jutanog Boga je poražen!')}
    return
  }
  if(foe.contract==='seal'||(player.seal===2&&foe.kind==='drekavac'&&distance(foe,graveyard)<550)){
    player.seal=3;player.story='seal'
    sfxQuestDone()
    message('Pronašao si pečat! Vrati pečat načelniku Dževadu Mujkiću.')
  }else if(foe.contract==='water'||(player.water===2&&foe.kind==='vodonoj'&&distance(foe,spring)<500)){
    player.water=3;player.story='water'
    sfxQuestDone()
    message(contracts.water.goals[3])
  }else if(foe.contract==='deathvetakQuest'||(player.deathvetakQuest===1&&foe.kind==='bauk'&&distance(foe,deathvetak)<1000)){
    player.deathvetakQuest=2;player.story='deathvetakQuest'
    sfxQuestDone()
    message(contracts.deathvetakQuest.goals[2])
  }else if(foe.contract==='vlahQuest'){
    if(bjelanNpc)bjelanNpc.bearDead=true
    sfxQuestDone()
    message('Medvjed je poražen! Priđi Bijelom jarcu Bjelanu da ga vratiš na Doložaj!')
  }else if(foe.contract==='didaQuest'){
    message(`Pokupi zvučnu školjku iz plijena!${foe.coinDrop?` (+${foe.coinDrop} novč.)`:''}`)
  }else message(`Porazio si ${foe.name}!${foe.coinDrop?` +${foe.coinDrop} novčića ·`:''} Klikni na plijen.`)
  hud();save()
}

function tick(){
  player.turn++
  if(player.buffTurns>0){
    player.buffTurns--
    if(player.buffTurns===0){player.buffAtk=0;player.buffDef=0;log('Pojačanje je isteklo.')}
  }
  if((player.corrodeTurns||0)>0)player.corrodeTurns--
  if((player.slowTurns||0)>0)player.slowTurns--
  if(consume&&player.hp<maxHP()){
    if(edibleHeal[consume]){
      heal(edibleHeal[consume])
      if(consume==='goatCheese'){
        player.sp=Math.min(maxSP(),player.sp+2)
        if(player.corrodeTurns||player.slowTurns){player.corrodeTurns=player.slowTurns=0;log('Kozji sir je očistio negativne efekte!')}
      }
      player[consume]=Math.max(0,(player[consume]||0)-1)
      log(`Pojeo si ${edibleNames[consume]||consume}.`)
    }else{
      heal(healing())
      player.potions--;sfxDrink()
      if(player.corrodeTurns||player.slowTurns){player.corrodeTurns=player.slowTurns=0;log('Napitak zdravlja je očistio negativne efekte!')}
      log('Popio si napitak zdravlja.')
    }
  }
  const foe=target?.type==='enemy'?target:null
  const wep=equippedItem('sword')
  const wepKey=equippedKey('sword')
  const isKroca=wepKey==='kroca'
  const canPower=powerStrike&&!guard&&!consume&&player.sp>=3&&foe&&distance(player,foe)<=38
  const spGain=1+(player.shellCharm?1:0)+(wep?.spRegen||0)
  player.sp=(guard||canPower)?player.sp-3:Math.min(maxSP(),player.sp+spGain)
  if(foe&&distance(player,foe)<=38&&!consume){
    lastHit=now
    if(canPower){
      lastPower=now
      const mult=isKroca?1.8:1.65
      const dmg=Math.max(2,Math.round((damage()+Math.floor(rnd(5)))*mult))
      sfxWeaponHit(wepKey,foe,true);sfxCrit(isKroca)
      hit(foe,dmg,true,`${isKroca?'Žar Kroce':'Snažan udar'} −${dmg}!`)
      log(`${isKroca?'Žar Kroce':'Snažan udar'} na ${foe.name} za ${dmg}!`)
      if(wep?.leech)heal(wep.leech)
      if(isKroca)heal(6)
      powerStrike=false
      if(!foe.hp)handleEnemyDeath(foe)
    }else{
      const crit=Math.random()<(isKroca?.18:.12)
      let raw=damage()-(guard?2:0)+Math.floor(rnd(5))
      if(crit)raw=Math.round(raw*1.5)
      const armor=foe.tough||0
      const dmg=Math.max(1,raw-(crit?Math.floor(armor/2):armor))
      sfxWeaponHit(wepKey,foe,crit)
      hit(foe,dmg,crit)
      if(crit)log(`Kritični udar na ${foe.name} za ${dmg}!`)
      if(wep?.leech)heal(wep.leech)
      if(!foe.hp)handleEnemyDeath(foe)
    }
  }else if(powerStrike&&!foe)powerStrike=false
  for(const m of [...enemies]){
    const d=distance(m,player)
    if(d<=39){
      const special=nextSpecial(m)
      m.strike={t:now,special,blocked:guard,dir:Math.sign(player.x-m.x)||-face}
      m.attacks++
      m.warning=nextSpecial(m)
      monsterAttack(m)
      const power=special?(m.specAtk||12):(m.atk||5)
      if(!guard){
        hit(player,Math.max(1,power+Math.floor(rnd(3))-defense()))
        // Light Status Effects on unblocked regional special attacks!
        if(special&&!player.zoraCharm){
          if(m.kind==='krecnjak'){
            player.corrodeTurns=2
            message('Lužina Krečnjaka nagriza oklop (−3 odbrane na 2 poteza)!')
          }else if(m.kind==='vodonoj'||m.kind==='lesnik'){
            player.slowTurns=2
            message(`${m.kind==='vodonoj'?'Val Vodonoja':'Korijen lesnika'} te usporio na 2 poteza!`)
          }
        }
      }else{
        blockedAt=now;face=-m.strike.dir
        const shieldItem=equippedItem('shield')
        const counterDmg=Math.max(1,Math.round(damage()*.45)+(shieldItem?.counter||0)-(m.tough||0))
        hit(m,counterDmg,false,`Protunapad −${counterDmg}`)
        log(`Zaustavio si udarac i uzvratio za ${counterDmg}!`)
        if(!m.hp){handleEnemyDeath(m);continue}
      }
      if(m.warning==='leap')message(`${m.name} se sprema na skok! Odbrani se!`)
      else if(m.warning==='charge')message(`${m.name} priprema snažan nalet! Odbrani se!`)
      else if(m.warning&&m.tpl)message(`${m.name} priprema napad: ${m.tpl.warning} Odbrani se!`)
      if(!target&&!route.length)target=m
    }
  }
  guard=false;consume=null
  if(player.hp<=0){
    if(player.stone){player.stone=false;dress();heal(14);message('Vučja hamajlija te spasila.')}
    else $('play').inert=true
  }
  if(player.turn%6===0)spawnDens(true)
  hud()
  if(player.hp>0)save()
}

// Fast 4x world map atlas (1040 x 672 = W/10 x H/10, baked lazily on first map render)
const ATLAS_SCALE=10
const atlas=surface(W/ATLAS_SCALE,H/ATLAS_SCALE)
let atlasReady=false
function bakeMap(){
  if(atlasReady)return
  atlasReady=true
  const aw=atlas.width,ah=atlas.height
  const g=atlas.getContext('2d')
  const img=g.createImageData(aw,ah),p=img.data
  for(let y=0;y<ah;y++){
    const wy=y*ATLAS_SCALE
    for(let x=0;x<aw;x++){
      const wx=x*ATLAS_SCALE
      const l=lake(wx,wy)
      const i=(y*aw+x)*4
      if(l<1){
        if(Math.hypot(wx-bijeloMore.x,wy-bijeloMore.y)<540){
          p[i]=224;p[i+1]=238;p[i+2]=232
        }else{
          p[i]=22;p[i+1]=64;p[i+2]=76
        }
      }else{
        const [dr,dg,db]=biomeTint(wx,wy)
        const n=vnoise(wx,wy,120)*18
        p[i]=Math.max(10,Math.min(255,48+n+dr*.7))
        p[i+1]=Math.max(14,Math.min(255,60+n+dg*.7))
        p[i+2]=Math.max(10,Math.min(255,34+n*.5+db*.7))
      }
      p[i+3]=255
    }
  }
  g.putImageData(img,0,0)
  // Winding blue streams on the world atlas
  g.lineWidth=2.2;g.strokeStyle='#3d8fa3';g.lineCap='round'
  for(const st of streams){
    g.beginPath();for(const [sx,sy] of st)g.lineTo(sx/ATLAS_SCALE,sy/ATLAS_SCALE)
    g.stroke()
  }
  // Roads
  g.lineWidth=1.8;g.strokeStyle='#d5b67c'
  for(const r of roads){
    g.beginPath();for(const [rx,ry] of r)g.lineTo(rx/ATLAS_SCALE,ry/ATLAS_SCALE)
    g.stroke()
  }
  // Swamp & settlement halos
  for(const [sx,sy,sr] of swamps){
    g.beginPath();g.arc(sx/ATLAS_SCALE,sy/ATLAS_SCALE,sr/ATLAS_SCALE,0,Math.PI*2)
    g.fillStyle='#2a664638';g.fill()
  }
  g.beginPath();g.arc(bijeloMore.x/ATLAS_SCALE,bijeloMore.y/ATLAS_SCALE,bijeloMore.r/ATLAS_SCALE,0,Math.PI*2)
  g.fillStyle='#e4f2ec48';g.fill()
  for(const [sx,sy,rad,col] of [
    [X,Y,22,'#ffe19c33'],[lukavac.x,lukavac.y,36,'#ffe19c33'],
    [deathvetak.x,deathvetak.y,30,'#8ef07a33'],[macanMarija.x,macanMarija.y,18,'#ff9b6a33'],
    [graveyard.x,graveyard.y,20,'#a8a2d433'],[huskici.x,huskici.y,26,'#e44e3440'],[dolozaj.x,dolozaj.y,44,'#d2dfd436'],[mineSikulje.x,mineSikulje.y,18,'#ff8c4233'],
    [mineLukavacka.x,mineLukavacka.y,20,'#ff662233']
  ]){
    g.beginPath();g.arc(sx/ATLAS_SCALE,sy/ATLAS_SCALE,rad,0,Math.PI*2)
    g.fillStyle=col;g.fill()
  }
}

function drawCompassArrow(g,obj,z){
  const el=$('compass')
  if(!obj){if(el)el.hidden=true;return}
  const dx=obj.x-player.x,dy=obj.y-player.y
  const ang=Math.atan2(dy,dx)
  const dist=Math.hypot(dx,dy)
  if(el){
    const dirs=['→','↘','↓','↙','←','↖','↑','↗']
    const arrow=dirs[(Math.round(ang/(Math.PI/4))+8)%8]
    el.hidden=false
    el.textContent=`${arrow} ${Math.max(1,Math.round(dist/10))}m`
  }
  if(dist*z>58){
    const r=60,ax=72+Math.cos(ang)*r,ay=72+Math.sin(ang)*r
    g.save();g.translate(ax,ay);g.rotate(ang)
    g.beginPath();g.moveTo(8,0);g.lineTo(-5,-5);g.lineTo(-2,0);g.lineTo(-5,5);g.closePath()
    g.fillStyle='#ffd862';g.fill();g.strokeStyle='#140e07';g.lineWidth=1.5;g.stroke()
    g.restore()
  }
}
function paintMap(canvas,full){
  const g=canvas.getContext('2d')
  if(activeDungeon){
    const z=full?Math.min(canvas.width/DUN_W,canvas.height/DUN_H):.14
    const ox=full?(canvas.width-DUN_W*z)/2:72-player.x*z
    const oy=full?(canvas.height-DUN_H*z)/2:72-player.y*z
    g.fillStyle='#090b0d';g.fillRect(0,0,canvas.width,canvas.height)
    g.drawImage(activeDungeon.img,ox,oy,DUN_W*z,DUN_H*z)
    const mark=(o,r,col)=>{
      g.beginPath();g.arc(ox+o.x*z,oy+o.y*z,r,0,Math.PI*2)
      g.fillStyle=col;g.fill();g.strokeStyle='#0c0c0c';g.lineWidth=1.4;g.stroke()
    }
    mark(activeDungeon.exit,full?7:4,'#84e4ff')
    mark(activeDungeon.shrine,full?7:4,'#ffd250')
    mark(activeDungeon.npc,full?5:3,'#e0c49a')
    for(const o of (activeDungeon.objects||[]))if(!o.used)mark(o,full?4.5:2.8,o.kind==='rest'?'#7effa1':'#f5c06b')
    for(const m of enemies)mark(m,full?6:3.5,'#e45a39')
    for(const item of loot)mark(item,3,'#bdf0e8')
    mark(player,full?8:4.5,'#ffffed')
    if(!full)drawCompassArrow(g,enemies.find(m=>m.mineBoss)||activeDungeon.shrine,z)
    return
  }
  bakeMap()
  const z=full?1/ATLAS_SCALE:.16
  const x=full?0:72-player.x*z,y=full?0:72-player.y*z
  g.fillStyle='#182323';g.fillRect(0,0,canvas.width,canvas.height)
  g.drawImage(atlas,x,y,W*z,H*z)
  if(full){
    g.textAlign='center';g.font='bold 18px Georgia';g.fillStyle='#fff3cc';g.shadowColor='#000';g.shadowBlur=4
    for(const [wx,wy,name] of [
      [800,450,'Donji Lug'],[2150,580,'Mrka šuma'],[3380,960,'Sevap jezero'],
      [4920,680,'Perunovi klanci'],[6250,1040,'PK Šikulje'],[8150,1450,'Bistaračko jezero'],[9060,520,'Doložaj'],
      [9350,2520,'PK Lukavačka Rijeka'],[1060,2960,'Zlatna močvara'],[3750,2210,'Huskići'],
      [5900,3650,'Zagorsko jezero'],[8200,3660,'Lukavac'],[9100,4450,'Macan Marija'],
      [7160,4960,'Staro groblje'],[8020,5560,'Vilino kolo'],[1550,5400,'Deathvetak'],
      [4950,5420,'Bijelo More'],[9040,5100,'Restoran Čamdže'],[9480,6080,'Modračko jezero']
    ])g.fillText(name,wx*z,wy*z)
    g.shadowBlur=0
  }
  function mark(o,r,color){
    g.beginPath();g.arc(x+o.x*z,y+o.y*z,r,0,Math.PI*2)
    g.fillStyle=color;g.fill();g.strokeStyle='#160f09';g.lineWidth=1.5;g.stroke()
  }
  for(const m of enemies)mark(m,full?4:2.8,'#e45a39')
  for(const b of buildings)mark(b,full?5:2.8,'#e0c49a')
  for(const site of availableSites())mark(site,full?5.5:3.2,site.mine?'#ff9847':'#84ddcb')
  for(const npc of [dida,bego,peddler,vlahElder,sevapLady])if(npc)mark(npc,full?5:3,'#ff9ee0')
  for(const g of strayGoats)if(!g.penned&&!g.returning)mark(g,full?4.5:3,'#ffe78a')
  if(bjelanNpc&&!bjelanNpc.rescued&&!bjelanNpc.returning)mark(bjelanNpc,full?5.5:3.5,'#ffffff')
  for(const s of stecciList)if(!(player.stecciFound||[]).includes(s.id))mark(s,full?3.8:2.2,'#d4ccad')
  for(const h of havens)mark(h,full?(knownHaven(h)?6:3.5):(knownHaven(h)?3.6:2.2),knownHaven(h)?'#c9a6ff':'#6f6680')
  if(full)for(const d of [huskici,bijeloMore])drawSkull(g,d.x*z,d.y*z+10)
  for(const item of loot)mark(item,3,'#bdf0e8')
  const obj=objective()
  if(obj)mark(obj,full?8.5:5,'#ffd250')
  mark(player,full?7.5:4.5,'#ffffed')
  if(!full)drawCompassArrow(g,obj,z)
}
function drawSkull(g,x,y){
  g.save();g.translate(Math.round(x),Math.round(y));g.globalAlpha=.85
  g.fillStyle='#160f09';g.beginPath();g.arc(0,0,9,0,Math.PI*2);g.fill();g.fillRect(-6,4,12,8)
  g.fillStyle='#efe6d2';g.beginPath();g.arc(0,0,7.5,0,Math.PI*2);g.fill();g.fillRect(-4.5,4,9,6.5)
  g.fillStyle='#160f09';g.fillRect(-5,-2,4,4);g.fillRect(1,-2,4,4);g.fillRect(-1,3,2,2)
  for(const tx of [-3,0,3])g.fillRect(tx-.5,7,1,3.5)
  g.restore()
}
const mapLegend=`<div class="map-legend">${[['#ffffed','Ti'],['#ffd250','Cilj'],['#e45a39','Zvijeri'],['#e0c49a','Kuće'],['#84ddcb','Kola i svetilišta'],['#ff9847','Rudnici'],['#c9a6ff','Stećak-utočište'],['#d4ccad','Stećci'],['#ff9ee0','Likovi'],['#bdf0e8','Plijen']]
  .map(([c,t])=>`<span><i style="background:${c}"></i>${t}</span>`).join('')}<span><b>☠</b>Opasno</span></div>`
function openMap(){
  if(activeDungeon){
    dialog('RUDNIČKA KARTA',activeDungeon.name,
      `<canvas id="atlas" width="720" height="480"></canvas><p>Bijela tačka si ti, crvene su Korlačani, plava je izlaz na površinu, zlatna je Oltar Jutanog Boga.</p>`,
      [['Izađi iz rudnika',()=>{closePanel();exitDungeon()}],['Zatvori',closePanel]])
    const map=$('atlas')
    panel.classList.add('cartography')
    paintMap(map,true)
    map.onclick=e=>{
      const r=map.getBoundingClientRect()
      const p={x:(e.clientX-r.left)*DUN_W/r.width,y:(e.clientY-r.top)*DUN_H/r.height}
      closePanel();select(p)
    }
    return
  }
  dialog('Bosnaee · 4× Proširena karta','Karta svijeta',`<canvas id="atlas" width="${atlas.width}" height="${atlas.height}"></canvas>${mapLegend}<p class="recipe">Klikni na kartu da kreneš.</p>`,
    objective()?[['Idi do cilja',()=>{closePanel();select(objective())}]]:[])
  const map=$('atlas')
  panel.classList.add('cartography')
  paintMap(map,true)
  map.onclick=e=>{
    const r=map.getBoundingClientRect()
    const p={x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}
    closePanel();select([...buildings,...availableSites(),...havens,bego,dida,vlahElder,sevapLady].filter(Boolean).find(b=>distance(b,p)<85)||p)
  }
}

function resize(){
  const base=Math.max(1.15,Math.min(3,innerWidth/355,Math.max(innerWidth/670,innerHeight/430)))
  scale=Math.max(.85,Math.min(3.6,base*(player.zoomMul||1)))
  world.width=Math.round(innerWidth/scale);world.height=Math.round(innerHeight/scale)
  ctx.imageSmoothingEnabled=false
}
function adjustZoom(delta){
  const levels=[.75,1,1.25]
  const cur=player.zoomMul||1
  const idx=Math.max(0,Math.min(levels.length-1,(levels.indexOf(cur)===-1?1:levels.indexOf(cur))+delta))
  player.zoomMul=levels[idx]
  sfxClick();resize();render();save()
  if($('zoomVal'))$('zoomVal').textContent=Math.round(player.zoomMul*100)+'%'
}
function blit(img,x,y,flip=false){
  c.save();c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1)
  c.drawImage(img,-(img.width>>1),4-img.height);c.restore()
}
function ring(x,y,r,color){
  c.beginPath();c.ellipse(x,y,r,r*.36,0,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=1;c.stroke()
}
function drawEffects(hero){
  let row=0
  for(let i=effects.length-1;i>=0;i--){
    const e=effects[i],age=now-e.t
    if(age<0)continue
    if(age>=(e.levelUp?2.4:e.restored?1.9:1.25)){effects.splice(i,1);continue}
    if(e.levelUp){
      c.save();c.globalAlpha=Math.min(1,(2.4-age)*1.4)
      glow(hero.x,hero.y-20,38+age*26,'#ffd86b88')
      ring(hero.x,hero.y,14+age*38,'#ffe98c')
      label(hero.x,hero.y-58-age*24,'NOVI NIVO '+player.level+'!','#fff099',13)
      c.restore()
      continue
    }
    if(!e.restored){
      if(hero===player)label(e.x,e.y-age*28,e.text,e.color,e.big?12:9)
      continue
    }
    c.save()
    c.globalAlpha=Math.min(1,(1.9-age)*2)
    if(age<.65)glow(hero.x,hero.y-17,28+age*16,'#65ff9977')
    const rise=30*(1-Math.exp(-age*1.5))
    label(hero.x+19,hero.y-45-rise-row++*16,'+'+e.restored,'#97ffae',13)
    c.restore()
  }
}
function label(x,y,text,color,size=9){
  c.font=`bold ${size}px Georgia`;c.textAlign='center';c.lineWidth=2.5
  c.strokeStyle='#0e100e';c.strokeText(text,x,y);c.fillStyle=color;c.fillText(text,x,y)
}
// Pulsing ⚠ beside an enemy's HP bar the turn before its special attack
function drawIntentIcon(x,y){
  const p=1+.2*Math.sin(now*11)
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(p,p)
  glow(0,-1,13,'#ff4a2a77')
  poly(ink,0,-10,9,6,-9,6);poly('#ffcf4a',0,-7.5,6.6,4.6,-6.6,4.6)
  box(-1,-4,2,5,ink);box(-1,2,2,2,ink)
  c.restore()
}
function intentLabel(m){
  if(m.warning==='leap')return 'Skok!'
  if(m.warning==='charge')return 'Juriš!'
  return m.warning&&m.tpl?m.tpl.warning:''
}
const engageRange=110
let targetBarKey=''
function updateTargetBar(){
  const el=$('targetBar')
  // Only once you're close enough to engage, not when a far-off quest target is selected
  const m=room||wagonRide?null:[hover,target].find(o=>o?.type==='enemy'&&enemies.includes(o)&&distance(o,player)<engageRange)
  if(!m){if(!el.hidden){el.hidden=true;targetBarKey=''}return}
  const warn=intentLabel(m)
  const key=[m.name,m.lv,m.hp,m.max,m.tough,m.atk,warn,m.enraged].join('|')
  if(key===targetBarKey&&!el.hidden)return
  targetBarKey=key;el.hidden=false
  const special=m.tpl?m.tpl.warning:m.chief?'Skok!':m.boar?'Juriš!':''
  const every=m.boar?'svaki 2. potez':'svaki 3. potez'
  el.innerHTML=`<div class="tb-head"><strong>${m.name}</strong><small>NV.${m.lv}${m.enraged?' · BIJES':''}</small></div>
    <div class="tb-hp"><i style="width:${Math.max(0,100*m.hp/m.max)}%"></i><span>${m.hp} / ${m.max}</span></div>
    <div class="tb-stats"><span title="Oklop umanjuje običan udarac; Snažan udar ga probija">🛡 Oklop ${m.tough||0}</span><span>⚔ Napad ~${m.atk}</span>${special?`<span>✦ ${special} ${every}</span>`:''}</div>
    <div class="tb-intent${warn?' warn':''}">${warn?`⚠ Sljedeći potez: ${warn} (~${m.specAtk}) — Odbrani se!`:'⚔ Sljedeći potez: običan udar'}</div>`
}
function guardLift(){
  if(guard)return Math.min(1,(now-raisedAt)*6)
  return Math.max(0,Math.min(1,(blockedAt+.75-now)*6))
}
function leapHeight(age){
  return 26*Math.sin(Math.min(1,age/impactTime)*Math.PI)+6*Math.max(0,1-(age-impactTime)/.45)
}
function drawEnemy(m,frame){
  const {x,y,strike,warning}=m
  const age=strike?now-strike.t:Infinity
  const attacking=age<.74
  const dir=attacking?strike.dir:Math.sign(player.x-x)||-1
  const special=attacking&&strike.special
  const ready=!attacking&&warning
  const pulse=.5+.5*Math.sin(now*12)
  let dx=0,dy=0,tilt=0
  if(attacking){
    const approach=Math.min(1,age/impactTime),recover=Math.max(0,(age-impactTime)/.45)
    const recoil=strike.blocked?7*Math.sin(recover*Math.PI):0
    dx=(strike.blocked?4:special?14:7)*approach*(1-recover)-recoil
    if(special==='leap'){
      dy=-leapHeight(age)
      tilt=.43*Math.sin((approach-.5)*Math.PI)*(1-recover)
    }else if(special==='charge'){
      dx-=9*Math.sin(approach*Math.PI)
      dy=3*(1-recover)+Math.sin(age*63)
      tilt=.19*(1-recover)
      for(let i=0;i<9;i++){
        const t=age-i*.032
        if(t>0&&t<.45)oval(x-dir*(13+t*75),y-2-t*(12+i%4*8),2+t*8,2+t*4,'#b5956755')
      }
    }else if((m.spirit||m.tpl)&&special){
      const col=m.tpl?.color||m.spirit?.color||'#ffae66'
      const water=special==='chill'
      dy=-12*Math.sin(approach*Math.PI)
      for(let i=0;i<3;i++){
        const t=age-i*.08
        if(t<0||t>.53)continue
        c.save();c.globalAlpha=1-t/.53
        const radius=5+105*t
        if(water){
          ring(x,y,radius,col)
          for(let j=-4;j<=4;j++)box(x+j*radius/4,y-20*Math.sin(t*6)+j%2*5,2,5,col)
        }else{
          c.beginPath();c.arc(x,y-34,radius,0,Math.PI*2)
          c.strokeStyle=col;c.lineWidth=2;c.stroke()
        }
        c.restore()
      }
    }
  }else if(ready){
    dx=-4-pulse*2;dy=3+pulse*2;tilt=ready==='charge'?.24:.08
    glow(x,y-14,33+pulse*8,(m.tpl?.color||m.spirit?.color||'#f53c27')+'88')
  }
  const step=attacking?Math.floor(age*20)%4:m.moving?frame:0
  const image=m.tpl?m.tpl.images[Math.floor(now*(attacking?14:5))%4]:m.shade?shades[Math.floor(now*5)%4]:m.boar?boars[step]:wolves[+m.chief][step]
  c.save()
  c.translate(Math.round(x+dx*dir),Math.round(y+dy+Math.sin(now*4)*(m.shade?2:1)))
  c.rotate(dir*tilt)
  blit(image,0,0,dir>0)
  c.restore()
}
function combatOverlay(){
  const {x,y}=player,lift=guardLift()
  if(lift){
    c.save()
    c.translate(x,y-21);c.scale(face,1)
    c.globalAlpha=lift
    glow(14,0,26,'#6aceff55')
    c.beginPath();c.arc(1,0,23+Math.sin(now*7),-1.13,1.13)
    c.strokeStyle='#429bc899';c.lineWidth=5;c.stroke()
    c.strokeStyle='#c1f5ff';c.lineWidth=1.5;c.stroke()
    c.restore()
    label(x,y-55,now-blockedAt>=impactTime&&now-blockedAt<.75?'Blok · Protunapad!':'Odbrana','#b4edff',11)
  }
  for(const m of enemies){
    if(!m.strike)continue
    const {t,blocked,special,dir}=m.strike
    const phase=(now-t-impactTime)/.4
    if(phase<0||phase>=1||(!special&&!blocked))continue
    c.save()
    c.translate(x-dir*(blocked?21:8),y-21)
    c.globalAlpha=1-phase
    glow(0,0,special?35:23,blocked?'#a7eaffa8':'#ff7b39a8')
    if(!blocked&&special==='leap'){
      for(let i=-1;i<=1;i++)line(i*6-dir*9,-18,i*6+dir*14,10,'#ffb598',2)
    }else{
      for(let i=0;i<13;i++){
        const a=i*2.4,r=(6+i%4*3)*(1+phase*2)
        line(Math.cos(a)*r*.6,Math.sin(a)*r*.6,Math.cos(a)*r,Math.sin(a)*r,blocked?'#dcfaff':gold,2)
      }
    }
    c.restore()
  }
}
function drawFireObject(f){
  const x=f.x,y=f.fy,big=f.big
  glow(x,y,big?65:39,'#ff812966')
  glow(x,y,13+Math.sin(now*8+x)*2,'#ffad3588')
  if(big){
    line(x-10,y+4,x+7,y-2,'#372618',4)
    line(x+9,y+5,x-8,y-1,'#51321e',4)
    for(let i=-7;i<=7;i+=2){
      const top=y-13+Math.abs(i)+Math.sin(now*10+i)*4
      line(x+i,y,x+i+Math.sin(i+now*6)*2,top,'#ee5419',2)
      line(x+i,y+1,x+i,(top+y)/2,'#ffb02e',2)
      box(x+i,y-1,2,3,'#fff8aa')
    }
  }
  for(let i=0;i<(big?9:2);i++){
    const t=(now*1.2+i*.37)%1,dx=Math.sin(i*15)*(big?8:2)
    if(!big)oval(x+dx,y-t*4,1,2+t*2,t>.6?'#ff7b19':'#ffea72')
    box(x+dx+t*5,y-t*25,1,1,gold)
  }
}
function renderActor(o){
  const {x,y}=o
  const frame=Math.floor(now*8)%4
  if(o.type==='fire'){
    drawFireObject(o)
    return
  }
  if(o===player){
    if(wagonRide)return
    oval(x,y,15,5,'#06070699')
    if(wading&&!activeDungeon)for(let j=0;j<2;j++)ring(x,y+1,9+((now*22+j*9)%18),'#c8f1ffaa')
    ring(x,y,16+Math.sin(now*3),player.buffTurns>0?'#ff9d47':gold)
    const lift=guardLift(),strike=now-lastHit<.26
    const pose=cast?cast.pose:lift?guardPoses[Math.round(lift*6)]:heroes[route.length?Math.floor(walk/5)%4:0]
    const recoil=Math.max(0,1-Math.abs(now-blockedAt-impactTime-.05)*7)
    blit(pose,x+face*((strike&&!lift?7:0)-5*recoil),y+Math.sin(now*3)*.65,face<0)
    if(cast)drawFishing()
    if(strike&&player.sword){
      const isKroca=equippedKey('sword')==='kroca',isPwr=now-lastPower<.32
      c.beginPath();c.arc(x,y-20,isPwr?36:isKroca?32:27,face>0?-1.1:1.9,face>0?.75:3.8)
      c.strokeStyle=isPwr?'#ff8828':isKroca?'#ffaa44':'#fff4c2';c.lineWidth=isPwr?4.2:isKroca?3.2:2;c.stroke()
      if(isPwr)glow(x+face*18,y-20,24,'#ff8a2866')
    }
  }else if(o===milka){
    drawMilka()
  }else if(o===dida){
    drawDida()
  }else if(o===elder){
    oval(x,y,15,5,'#06070699');blit(oldMan,x,y+Math.sin(now*2)*.7,true)
  }else if(o.type==='loot'){
    glow(x,y-6,27,'#ffd46299');ring(x,y,11,gold)
    blit(icons[o.bell?'bell':o.goods[0]],x,y+3+Math.sin(now*3)*3)
  }else if(o.type==='enemy'){
    oval(x,y,19,6,'#070706aa')
    if(o.enraged){glow(x,y-22,36+Math.sin(now*10)*5,'#ff3c1a55');ring(x,y,29+Math.sin(now*8)*2,'#ff6633')}
    if(o.contract||o.mineBoss)ring(x,y,26,'#ffd86b')
    if(o===target||o===hover)ring(x,y,24,'#ee6434')
    c.save();c.globalAlpha=Math.min(1,(now-o.born)*1.6)
    drawEnemy(o,frame);c.restore()
    if(now-o.born<1)glow(x,y-13,33,'#c1d5d879')
  }else{
    oval(x,y,o.sw||14,o.sd||4,'#07101355')
    c.save()
    if(o.y>player.y&&o.y-player.y<o.img.height&&Math.abs(o.x-player.x)<o.img.width*.4)c.globalAlpha=.42
    blit(o.img,x,y);c.restore()
  }
}

function render(dt=0){
  const w=world.width,h=world.height
  const sx=shake>0?(Math.random()*2-1)*shake:0,sy=shake>0?(Math.random()*2-1)*shake:0
  camX=Math.round(player.x-w*.48+sx);camY=Math.round(player.y-h*.52+sy)
  const visible=(x,y)=>x>camX-90&&x<camX+w+90&&y>camY-50&&y<camY+h+200
  c=ctx;c.setTransform(1,0,0,1,-camX,-camY)
  if(activeDungeon){
    box(camX,camY,w,h,'#080a0c')
    drawDungeon()
    if(route.length){
      for(const p of route)box(p.x,p.y,2,2,'#ffe498a6')
      const p=route.at(-1);ring(p.x,p.y,9,gold)
    }
    const actors=[player,...enemies,...loot].filter(o=>visible(o.x,o.y))
    actors.sort((a,b)=>a.y-b.y).forEach(o=>{
      if(o!==player||!guardLift())renderActor(o)
    })
    if(guardLift())renderActor(player)
    // Underground torchlight halo around hero
    glow(player.x,player.y-18,125,'#ffaa4c2e')
    for(const o of [...enemies,...loot]){
      if(!visible(o.x,o.y))continue
      const offset=62
      if(o.type==='loot'||o===hover||o===target||o.mineBoss)label(o.x,o.y-offset-5,o.type==='enemy'?`${o.name} (Nv.${o.lv})`:o.name,o.mineBoss?'#ffe29d':'#f3e8cf')
      if(o.type==='enemy'){
        box(o.x-17,o.y-offset,34,4,ink);box(o.x-16,o.y-offset+1,32*o.hp/o.max,2,'#d44733')
        if(o.warning)drawIntentIcon(o.x+26,o.y-offset+2)
        if(o.warning&&o.tpl)label(o.x,o.y-46,o.tpl.warning,o.tpl.color)
      }
    }
    if(now>=player.hit&&now-player.hit<.3)glow(player.x,player.y-17,33,'#fa3d2288')
    combatOverlay()
    drawEffects(player)
    paintMap($('mini'),false)
    return
  }

  box(camX,camY,w,h,'#0c191a')
  drawGround(camX,camY,w,h)
  if(player.farm===3&&!onPier(player)&&visible(pier.x,622))label(pier.x,622,'Mol · Pecanje',gold)
  if(hasFishingRod()&&!nearBigLakeShore(player)&&visible(9095,5235))label(9095,5235,'Obala · Pecanje',gold)
  if(route.length){
    for(const p of route)box(p.x,p.y,2,2,'#ffe498a6')
    const p=route.at(-1);ring(p.x,p.y,9,gold)
  }
  const visScenery=visibleScenery(camX,camY,w,h)
  for(const o of visScenery)renderActor(o)
  drawField(dt)
  drawLukavac(visible)
  drawHavens(visible)
  if(milka.scrap&&(!milka.wait||milka.wait>1.35)&&visible(milka.scrap.x,milka.scrap.y))drawScrap(milka.scrap.x,milka.scrap.y)
  box(camX,camY,w,h,'#08142422')
  // Dynamic Day / Dusk / Night / Dawn atmospheric lighting cycle (4-min cycle)
  const dayP=((now+18)/240)%1
  if(dayP>=.44&&dayP<.58){
    const a=Math.sin((dayP-.44)/.14*Math.PI)
    box(camX,camY,w,h,`rgba(195,96,36,${(a*.22).toFixed(3)})`)
  }else if(dayP>=.58&&dayP<.84){
    const a=Math.min(1,(dayP-.58)/.07,(.84-dayP)/.07)
    box(camX,camY,w,h,`rgba(6,18,46,${(a*.44).toFixed(3)})`)
    glow(player.x,player.y-18,125,`rgba(255,190,96,${(a*.26).toFixed(3)})`)
  }else if(dayP>=.84){
    const a=Math.sin((dayP-.84)/.16*Math.PI)
    box(camX,camY,w,h,`rgba(215,138,84,${(a*.16).toFixed(3)})`)
  }
  const timeTag=dayP<.44?'☀ Dan':dayP<.58?'🌇 Sumrak':dayP<.84?'🌙 Noć':'🌅 Zora'
  const locSmall=$('location')?.querySelector('small')
  if(locSmall)locSmall.textContent=`POPOV PUT · ${timeTag}`
  // Regional Weather: gentle lake rain over Modračko jezero & alpine mist on Doložaj!
  if(basin(player.x-modrac.x,player.y-modrac.y,modrac.rx,modrac.ry)<1.18){
    for(let i=0;i<44;i++){
      const rx=camX+((i*173-now*72)%w+w)%w
      const ry=camY+((i*97+now*220)%h)
      line(rx,ry,rx-4,ry+9,'#b8e4f555',1)
    }
  }
  const dolMist=inDolozaj(player.x,player.y)
  if(dolMist>.2){
    c.save();c.globalAlpha=Math.min(.65,dolMist*.8)
    for(let j=0;j<5;j++){
      const mx=camX+((now*11+j*187)%(w+160))-80
      const my=camY+((j*103+Math.sin(now*.6+j)*22)%h)
      glow(mx,my,96,'#edf5f026')
    }
    c.restore()
  }
  // Atmospheric darkness in Mrka šuma & Staro groblje
  const darkWood=Math.max(0,Math.min(1,(player.x-1750)/230,(2740-player.x)/220,(player.y-330)/130,(1130-player.y)/190))
  const darkGrave=Math.max(0,1-distance(player,graveyard)/340)*.75
  const darkness=Math.max(darkWood,darkGrave)
  if(darkness>0){
    c.save();c.globalAlpha=darkness
    box(camX,camY,w,h,'#03132d77')
    glow(player.x,player.y-18,115,'#ffb05246')
    for(let j=0;j<7;j++)glow(camX+(now*9+j*139)%(w+190)-95,camY+(j*99)%h,94,'#7291a72b')
    c.restore()
  }
  const swampFog=inSwamp(player.x,player.y)
  if(swampFog>.12){
    c.save();c.globalAlpha=Math.min(.75,swampFog*1.1)
    box(camX,camY,w,h,'#0c261c44')
    for(let j=0;j<6;j++){
      const wx=camX+((now*7+j*157)%(w+140))-70
      const wy=camY+((j*113+Math.sin(now*.7+j)*28)%h)
      glow(wx,wy,85,'#64a87d24')
    }
    // Floating swamp will-o'-the-wisps (močvarne svjećice)
    for(let j=0;j<5;j++){
      const fx=camX+((j*193+Math.sin(now*.9+j*2)*48+w)%w)
      const fy=camY+((j*127+Math.cos(now*1.1+j)*34+h)%h)
      glow(fx,fy,16+Math.sin(now*4+j)*4,'#7cffb555')
      box(fx,fy,2,2,'#d6ffe8')
    }
    c.restore()
  }
  const bmFog=inBijeloMore(player.x,player.y)
  if(bmFog>.12){
    c.save();c.globalAlpha=Math.min(.78,bmFog*1.05)
    box(camX,camY,w,h,'#d6ece424')
    for(let j=0;j<6;j++){
      const wx=camX+((now*8+j*163)%(w+140))-70
      const wy=camY+((j*109+Math.sin(now*.8+j)*24)%h)
      glow(wx,wy,92,'#e6f8f030')
    }
    // Toxic caustic vapor bubbles drifting up from Bijelo More
    for(let j=0;j<7;j++){
      const bx=camX+((j*177+Math.sin(now*.7+j*2)*36+w)%w)
      const by=camY+((h-(now*16+j*95)%h))
      glow(bx,by,12,'#9affcc44')
      oval(bx,by,2.5,2.5,'#e9fff4aa')
    }
    c.restore()
  }
  const visFires=[]
  for(const [fx,fy] of fires)if(visible(fx,fy)){
    const big=fx===867||fx===8860||fx===3752||fx===8975
    visFires.push({type:'fire',x:fx,y:big?fy+4:fy+18,fy,big})
  }
  const actors=[elder,milka,dida,player,...enemies,...loot,...visFires].filter(o=>o&&visible(o.x,o.y))
  actors.sort((a,b)=>a.y-b.y).forEach(o=>{
    if(o!==player||!guardLift())renderActor(o)
  })
  if(guardLift())renderActor(player)
  if(wagonRide)drawMovingWagon()
  drawForestBirds(visible)
  if(visible(milka.x,milka.y))label(milka.x,milka.y-47,'Milka','#eddbba')
  if(dida&&visible(dida.x,dida.y)){
    label(dida.x,dida.y-46,'Dida',hover===dida?'#fff':'#c6f5de')
    if((player.didaQuest||0)===0||(player.didaQuest||0)===2)label(dida.x,dida.y-58,'!',gold)
  }
  for(const [x,y] of smoke)if(visible(x,y)){
    for(let i=0;i<14;i++){
      const t=(i+now*2.8)%14
      oval(x-t*.95+Math.sin(t*.6+now)*2,y-2*t,2+t*.37,2+t*.25,'#bec3b217')
    }
  }
  for(let i=0;i<56;i++){
    const x=(i*139+now*2)%w,y=(i*371+now*4)%h
    box(camX+x+Math.sin(now+i)*3,camY+y,1,1,i%3?'#ffdb7488':'#f6e1ad66')
  }
  const goal=objective()
  for(const o of [...buildings,...availableSites(),...farmObjects(),elder,...enemies,...loot]){
    const {x,y}=o
    if(!visible(x,y))continue
    const active=goal===o
    if(o.type==='door'){
      label(x,y-33,o.name,hover===o?'#fff':'#f3d794')
      if(!active&&((o===farm&&player.farm===0)||Object.entries(contracts).some(([k,q])=>o.role===q.role&&!(player[k]||0))))label(x,y-48,'!',gold)
      if(!active)continue
    }
    if(o.type==='site')label(x,y-(o.mine?74:50),o.name,o.mine?'#ffb978':'#b9f3df')
    if(['field','straw','timber'].includes(o.type))label(x,y-37,o.name,gold)
    const offset=o.shade||o.spirit||o.tpl?58:o.strike?.special==='leap'?42+leapHeight(now-o.strike.t):42
    if(o===elder||o.type==='loot'||(o.type==='enemy'&&(active||o===hover||o===target||o.contract))){
      const nm=o.type==='enemy'?`${o.name} (Nv.${o.lv})`:o.name
      label(x,y-(o===elder?52:offset+5),nm,active?'#ffe29d':'#f3e8cf')
    }
    if(o.type==='enemy'){
      box(x-17,y-offset,34,4,ink);box(x-16,y-offset+1,32*o.hp/o.max,2,'#d44733')
      if(o.warning)drawIntentIcon(x+26,y-offset+2)
      if(o.warning==='leap')label(x,y-31,'Skok!','#ff9869')
      else if(o.warning==='charge')label(x,y-32,'Juriš!','#ffb171')
      else if(o.warning&&o.tpl)label(x,y-45,o.tpl.warning,o.tpl.color)
    }
    if(active){
      const a=y-(o===elder?74:70)+Math.sin(now*3)*2
      glow(x,a,24,'#f5ae3788')
      poly('#ffde79',x,a-13,x+10,a,x,a+13,x-10,a)
      poly('#382007',x,a-11,x+8,a,x,a+11,x-8,a)
      box(x-1,a-6,3,8,'#ffdf76');box(x-1,a+4,3,2,'#ffdf76')
    }
  }
  if(now>=player.hit&&now-player.hit<.3)glow(player.x,player.y-17,33,'#fa3d2288')
  combatOverlay()
  drawEffects(player)
  paintMap($('mini'),false)
}

function underMouse(e){
  const x=camX+e.clientX*world.width/innerWidth,y=camY+e.clientY*world.height/innerHeight
  if(activeDungeon){
    return [...activeDungeon.actors,...loot,...enemies].find(o=>Math.abs(o.x-x)<30&&y<=o.y+12&&y>=o.y-74)||{x,y}
  }
  return [elder,dida,bego,peddler,!player.helpedTraveler?strandedNpc:null,vlahElder,sevapLady,...stecciList,...havens,...strayGoats.filter(g=>!g.penned&&!g.returning),bjelanNpc&&!bjelanNpc.rescued&&!bjelanNpc.returning?bjelanNpc:null,...loot,...enemies,...farmObjects(),...availableSites()].filter(Boolean)
    .find(o=>Math.abs(o.x-x)<(o.mine?42:28)&&y<=o.y+10&&y>=o.y-(o.mine?84:o.type==='site'?58:84))||
    buildings.find(b=>Math.abs(b.x-x)<49&&y<=b.y+5&&y>=b.y-82)||{x,y}
}

let nextDiscoveryCheck=0
function frame(time){
  const dt=Math.min(.15,(time-previous)/1000);previous=time
  playFanfare()
  if(!document.hidden&&!document.body.classList.contains('creating'))updateAreaMusic()
  if(!panel.open&&!tutorialOpen&&!document.hidden&&!document.body.classList.contains('creating')){
    now+=dt
    if(shake>0)shake=Math.max(0,shake-dt*14)
    if(player.hp<=0){
      if(now-player.hit<.48)render(dt)
      else{
        $('play').inert=false
        respawnAtHaven()
      }
      requestAnimationFrame(frame);return
    }
    if(room){drawRoom(dt);requestAnimationFrame(frame);return}
    if(wagonRide){
      updateWagonRide(dt)
      updateForestBirds()
      render(dt)
      requestAnimationFrame(frame);return
    }
    move(dt)
    if(!panel.open&&!room){
      if(!activeDungeon){updateMilka(dt);updateDida(dt);updateBego(dt);updatePeddler(dt);updateDog(dt);updateDolozajQuest(dt);updateForestBirds()}
      pursue(dt)
      wildlife()
      if(now>=nextDiscoveryCheck){nextDiscoveryCheck=now+.5;checkDiscovery()}
      remaining-=dt
      if(remaining<=0){remaining+=3;tick()}
    }
    $('clock').style.setProperty('--elapsed',remaining*120+'deg')
    $('seconds').textContent=Math.ceil(remaining)
    updateFishing()
    updateTargetBar()
    if(now>toast)$('hint').textContent=edibleNames[consume]?`Sljedeći potez: pojedi ${edibleNames[consume]}`:consume?'Sljedeći potez: napitak':powerStrike?(equippedKey('sword')==='kroca'?'Sljedeći potez: Žar Kroce':'Sljedeći potez: snažan udar'):guard?'Sljedeći potez: odbrana':route.length?'U pokretu · Klikni za promjenu puta':target?'Napad · '+target.name:''
    render(dt)
  }
  requestAnimationFrame(frame)
}
let worldReady=false
function ensureWorldReady(){
  if(worldReady)return
  worldReady=true
  landscape();farmArt();prepareGrid();populate();resize();dress()
  hud()
}
function start(){
  for(const button of document.querySelectorAll('[data-icon]')){
    const a=surface(36,36);a.getContext('2d').drawImage(icons[button.dataset.icon],0,0);button.prepend(a)
  }
  updateActionIcons()
  for(const [id,fn] of Object.entries({map:openMap,radar:openMap,quest:journal,journal,bag:inventory,hero:inventory,clock:pause,
    cast:fishAction,attack:()=>queue('attack'),power:()=>queue('power'),guard:()=>queue('guard'),potion:()=>queue('potion'),consumable:useQuickConsumable}))$(id).onclick=()=>fn()
  $('consumable').oncontextmenu=e=>{e.preventDefault();cycleQuickConsumable()}
  // Phones: Torba / Dnevnik / Karta move to a slim side strip so the combat bar can stay large
  const narrow=matchMedia('(max-width:600px)')
  const placeUtil=()=>{const host=narrow.matches?$('util'):document.querySelector('nav');for(const id of ['bag','journal','map'])host.append($(id))}
  narrow.addEventListener('change',placeUtil);placeUtil()
  if($('zoomOut'))$('zoomOut').onclick=()=>adjustZoom(-1)
  if($('zoomIn'))$('zoomIn').onclick=()=>adjustZoom(1)
  if($('zoomVal'))$('zoomVal').textContent=Math.round((player.zoomMul||1)*100)+'%'
  $('tutSkip').onclick=()=>{sfxClick();closeTutorial()}
  $('tutPrev').onclick=()=>{sfxClick();if(tutorialStep>0){tutorialStep--;renderTutorialCard()}}
  $('tutNext').onclick=()=>{
    sfxClick()
    if(tutorialMode==='powerUnlock'||tutorialStep>=introTutorialSteps.length-1)closeTutorial()
    else{tutorialStep++;renderTutorialCard()}
  }
  world.onclick=e=>{if(room)roomClick(e);else if(!wagonRide)select(underMouse(e));$('tip').textContent=''}
  world.onmousemove=e=>{
    if(wagonRide){world.style.cursor='default';$('tip').textContent='';return}
    if(room){world.style.cursor=roomPoint(e).talk?'pointer':'crosshair';return}
    const o=underMouse(e);hover=o.type?o:null
    world.style.cursor=hover?'pointer':'crosshair'
    const verb={elder:'Razgovaraj',dida:'Razgovaraj',bego:'Razgovaraj',peddler:'Trguj',stranded:'Pomozi',vlah:'Razgovaraj',sevapLady:'Razgovaraj',stecak:'Pročitaj',haven:'Odmori se',strayGoat:'Uhvati',bjelan:'Spasi',loot:'Pokupi',enemy:'Napadni',door:'Uđi',site:'Priđi',field:'Napravi strašilo',timber:'Sakupi',straw:'Sakupi',dungeonExit:'Izađi',mineNpc:'Razgovaraj',mineObj:'Istraži',shrine:'Istraži'}
    const suffix=hover?.type==='enemy'?` (Nv.${hover.lv})`:''
    $('tip').textContent=hover?(verb[o.type]||'Priđi')+' · '+o.name+suffix:''
    $('tip').style.left=Math.min(innerWidth-255,e.clientX+16)+'px'
    $('tip').style.top=Math.max(0,e.clientY-50)+'px'
  }
  world.onmouseleave=()=>{hover=null;$('tip').textContent=''}
  window.onresize=resize
  window.addEventListener('keydown',e=>{
    if(document.body.classList.contains('creating'))return
    if(e.ctrlKey||e.metaKey||e.altKey)return
    const tag=document.activeElement?.tagName
    if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT')return
    const k=e.key.toLowerCase()
    if(tutorialOpen){
      if(k==='escape'){e.preventDefault();closeTutorial();return}
      if(k==='enter'||k===' '||k==='arrowright'){e.preventDefault();$('tutNext').click();return}
      if(k==='arrowleft'&&!$('tutPrev').hidden){e.preventDefault();$('tutPrev').click();return}
      return
    }
    if(panel.open){
      if(k==='escape'){e.preventDefault();closePanel();return}
      if((k==='i'||k==='b')&&panel.classList.contains('inventory')){e.preventDefault();closePanel();return}
      if(k==='m'&&panel.classList.contains('cartography')){e.preventDefault();closePanel();return}
      if(k==='j'&&panel.dataset.mode==='journal'){e.preventDefault();closePanel();return}
      if(k==='c'&&panel.dataset.mode==='codex'){e.preventDefault();closePanel();return}
      if(k==='p'&&panel.dataset.mode==='pause'){e.preventDefault();closePanel();return}
      return
    }
    if(room){
      if(k==='e'||k==='enter'){e.preventDefault();$('speak').click()}
      else if(k==='escape'||k==='backspace'){e.preventDefault();leaveRoom()}
      return
    }
    if(k==='escape'||k==='p'){e.preventDefault();pause()}
    else if(k==='1'||k==='a'){e.preventDefault();queue('attack')}
    else if(k==='2'||k==='d'||k===' '){e.preventDefault();queue('guard')}
    else if(k==='3'||k==='q'){e.preventDefault();queue('potion')}
    else if(k==='4'||k==='f'){e.preventDefault();queue('power')}
    else if(k==='5'){e.preventDefault();useQuickConsumable()}
    else if(k==='r'){e.preventDefault();cycleQuickConsumable()}
    else if(k==='i'||k==='b'){e.preventDefault();inventory()}
    else if(k==='j'){e.preventDefault();journal()}
    else if(k==='c'){e.preventDefault();openCodex('bestiary')}
    else if(k==='-'||k==='['){e.preventDefault();adjustZoom(-1)}
    else if(k==='='||k==='+'||k===']'){e.preventDefault();adjustZoom(1)}
    else if(k==='m'){e.preventDefault();openMap()}
    else if((k==='e'||k==='enter')&&canFish()){e.preventDefault();fishAction()}
  })
  log('Klikni na tlo za kretanje.')
  log('Dobro došao na Popov Put.')
  $('seconds').textContent=3
  $('clock').style.setProperty('--elapsed','360deg')
  requestAnimationFrame(frame)
  // Pre-build world asynchronously right after landing screen paints!
  setTimeout(ensureWorldReady,40)
}
paintVista()
landing(hasSave)
start()
if(location.search.includes('testsave=1')&&['127.0.0.1','localhost'].includes(location.hostname)){
  fetch('test-save.json').then(r=>r.ok?r.text():Promise.reject()).then(text=>{
    activeSlot=3
    importSaveJson(text)
    document.body.classList.remove('creating','in-creator')
    resize();render()
  }).catch(()=>{})
}
