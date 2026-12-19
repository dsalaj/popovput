// Hronika Bosnaee: Bestiary, Fish Log (with cm/kg records), and Carved Medieval Bosnian Stećci!
const bestiaryEntries=[
  {key:'wolf',name:'Šumski vuk',zone:'Vučji gaj · Mrka šuma',tip:'Brz u čoporu. Uči ritam odbrane prije dubljih šuma.',lore:'Gladni čopori s ruba Donjeg Luga koji prate miris logorske vatre.',img:()=>wolves[0][0]},
  {key:'chief',name:'Sivi predvodnik',zone:'Mrka šuma',tip:'Kad spusti glavu (Skok!), obavezno uključi Odbranu! Čuva ga vuk iz čopora — sredi prvo njega.',lore:'Ogromni sivi vuk koji je odnio crkveno zvono sv. Ilije u tamu Mrke šume.',img:()=>wolves[1][0]},
  {key:'boar',name:'Divlji vepar',zone:'Južna brda · Zagorska brda',tip:'Svaki drugi potez sprema Juriš — idealan za blok i protunapad.',lore:'Tvrdoglavi brdski vepar čije su kljove tražene za izradu Šumske sjekire.',img:()=>boars[0]},
  {key:'shade',name:'Utvara',zone:'Stare ruševine · Staro groblje',tip:'Hladni dodir zaobilazi oprezne — napadni snažno čim se ukaže.',lore:'Sjena putnika koji su skrenuli s Popovog Puta u noćnoj magli.',img:()=>shades[0]},
  {key:'drekavac',name:'Drekavac',zone:'Staro groblje · Perunovi klanci',tip:'Brani se kad udahne za Krik! Oklopljen je (tough 2).',lore:'Noćna avet čiji se krik čuje sve do lukavačke opštine — voli pečate i stare knjige.',img:()=>monsterTemplates.drekavac.images[0]},
  {key:'vodonoj',name:'Vodanoj',zone:'Vodanojev izvor · Sevap jezero',tip:'Njegov Val usporava kretanje — blokiraj ili očisti napitkom.',lore:'Drevni čuvar jezera i potoka. Ne voli kad mu se obeća riba, a pošalje slika.',img:()=>monsterTemplates.vodonoj.images[0]},
  {key:'bear',name:'Gorski medvjed',zone:'Perunovi klanci · Doložaj',tip:'Težak Zamah! Nosi bolji oklop i koristi Snažan udar.',lore:'Kralj bosanskih planina čije gusto krzno služi za Medvjeđi ogrtač.',img:()=>monsterTemplates.bear.images[0]},
  {key:'lesnik',name:'Šumski lesnik',zone:'Zagorska brda · Tamna dolina',tip:'Korijen usporava kretanje, a kora mu daje oklop (tough 3).',lore:'Živo stablo drevnih šuma — u njedrima nosi zeleno Srce šume.',img:()=>monsterTemplates.lesnik.images[0]},
  {key:'shellThief',name:'Školjkokradica',zone:'Šikara kod Macan Marije',tip:'Skače na svaki treći potez. Brz ali slabijeg oklopa.',lore:'Šumski lupež opsjednut Didinim zvučnim školjkama.',img:()=>monsterTemplates.shellThief.images[0]},
  {key:'bandit',name:'Razbojnik iz Huskića',zone:'Huskići (cesta)',tip:'Visok nivo (Nv.4+) i oklop (tough 3). Dođi spreman sa Snažnim udarom!',lore:'Drumski razbojnici sa sjekirama koji vrebaju karavane na cesti prema Lukavcu.',img:()=>monsterTemplates.bandit.images[0]},
  {key:'bauk',name:'Bauk',zone:'Deathvetak · Tamna dolina',tip:'Razorni Urlik i skok — bez Odbrane zadaje ogromnu štetu.',lore:'Crna neman iz južnih sjenki od koje drhte i najhrabriji polu-majmuni Deathvetka.',img:()=>monsterTemplates.bauk.images[0]},
  {key:'werewolf',name:'Vukodlak',zone:'Tamna dolina · Južna polja',tip:'Najbrži lovac juga. Čuvaj 3 SP za Rastrganje!',lore:'Zvijer mjesečine sa srebrnim očnjacima, brža od svakog običnog putnika.',img:()=>monsterTemplates.werewolf.images[0]},
  {key:'krecnjak',name:'Krečnjak',zone:'Bijelo More',tip:'Najtvrđi oklop (tough 5) i Lužina (−3 odbrane)! Koristi Snažan udar ili Zorinu hamajliju.',lore:'Krečom okamenjeni bijeli rak iz otrovnog Bijelog Mora. Njegova kliješta neutrališu otrov.',img:()=>monsterTemplates.krecnjak.images[0]},
  {key:'korlacan',name:'Korlaćan kopač',zone:'PK Šikulje · PK Lukavačka Rijeka',tip:'Parni klipovi i čelični oklop (tough 3) — probijaj Snažnim udarom.',lore:'Pola čovjek, pola ugljena mašina iz brda — štuje Jutanog Boga.',img:()=>monsterTemplates.korlacan.images[0]},
  {key:'stoker',name:'Korlaćan ložač',zone:'Duboki rudnici',tip:'Parni udar je smrtonosan bez Odbrane; oklop tough 4.',lore:'Gospodar rudničkih kotlova sa užarenim Ugljenim jezgrom u prsima.',img:()=>monsterTemplates.stoker.images[0]},
  {key:'jutePriest',name:'Žrec Jutanog Boga',zone:'Hram Jutanog Boga (PK Lukavačka Rijeka)',tip:'Konačni šef! Razjari se na 50% zdravlja — kombinuj Odbranu, Žarni tonik i Snažan udar.',lore:'Vrhovni sveštenik kulta Jutanog Boga i čuvar legendarne KROCE.',img:()=>monsterTemplates.jutePriest.images[0]}
]

const fishLogEntries=[
  {key:'fish',name:'Smuđ',zone:'Crno jezero · Modračko jezero',minCm:28,maxCm:68,kgPerCm:.035,lore:'Bistar i oprezan lovac hladnih voda.'},
  {key:'carp',name:'Šaran',zone:'Modračko jezero',minCm:35,maxCm:84,kgPerCm:.085,lore:'Krupni jezerski šaran omiljen u Restoranu Čamdže.'},
  {key:'pike',name:'Štuka',zone:'Modračko jezero',minCm:45,maxCm:112,kgPerCm:.062,lore:'Zelena strijela iz trske — brza na udici.'},
  {key:'catfish',name:'Som',zone:'Modračko jezero',minCm:65,maxCm:168,kgPerCm:.13,lore:'Brkati div muljevitog dna Modračkog jezera.'},
  {key:'goldenCarp',name:'Zlatni šaran',zone:'Modračko jezero (rijedak)',minCm:48,maxCm:96,kgPerCm:.105,lore:'Kralj Modračkog jezera koji blista kao čisto zlato.'}
]

function recordFishCatch(key){
  const spec=fishLogEntries.find(f=>f.key===key)||fishLogEntries[0]
  const cm=Math.round(spec.minCm+Math.random()*(spec.maxCm-spec.minCm))
  const kg=Math.max(.4,Math.round(cm*spec.kgPerCm*(.85+Math.random()*.3)*10)/10)
  if(!player.fishLog)player.fishLog={}
  const rec=player.fishLog[key]||{count:0,maxCm:0,maxKg:0}
  const isRecord=cm>rec.maxCm
  rec.count++
  if(cm>rec.maxCm)rec.maxCm=cm
  if(kg>rec.maxKg)rec.maxKg=kg
  player.fishLog[key]=rec
  return {cm,kg,isRecord}
}

const stecciList=[
  {id:'lug',x:1120,y:310,place:'Kamene kose',title:'Stećak kovača Bogdana',text:'„A se leži Bogdan kovač. Dok sam kovao sablje, svako me zvao bratom; kad mi čekić utihnu, osta samo kamen i vjetar.“'},
  {id:'mrka',x:2380,y:760,place:'Mrka šuma',title:'Stećak lovca Vukašina',text:'„A se leži Vukašin što po mraku hodi bez luči. Ne boj se vuka u šumi, sine — boj se prazne torbe bez napitka.“'},
  {id:'sevap',x:3780,y:990,place:'Sevap jezero',title:'Stećak ribara Omera',text:'„Ovdje počiva Omer što je cijeli život bacao udicu, a ribe mu se smijale dok je Gospoja bacala cijeli hljeb.“'},
  {id:'zlatna',x:1240,y:2180,place:'Zlatna močvara',title:'Stećak putnika Dobrila',text:'„Ko kroz močvaru žuri, čizme izgubi. Ko mudro gazi po cesti, do Deathvetka suv stigne.“'},
  {id:'huskici',x:4160,y:1980,place:'Brdo iznad Huskića',title:'Stećak karavandžije Marka',text:'„Zapisah u kamen da se zna: ne idi kroz Huskiće sa drvenim štapom, jer tamo sjekira pita za zdravlje prije nego što kažeš dobar dan.“'},
  {id:'perun',x:5180,y:560,place:'Perunovi klanci',title:'Stećak mudraca Radina',text:'„Gledah munje nad klancima i naučih jednu istinu: snaga ruši zid, brzina bježi od groma, a mudrost čuva život.“'},
  {id:'dolozaj',x:9560,y:620,place:'Visovi Doložaja',title:'Stećak čobana Vlaha',text:'„A se leži stari Vlah pod bijelim nebom. Neka mi nad glavom zvoni medenica i pase stado, ništa mi drugo ne treba.“'},
  {id:'bijelo',x:4320,y:5940,place:'Rub Bijelog Mora',title:'Stećak rudara Saliha',text:'„Bijelo More sjaji kao snijeg, ali snijeg ne grize. Čuvaj se bijelih rakova i čuvaj čistu vodu dok je ima.“'},
  {id:'modrac',x:8640,y:6080,place:'Rt Modračkog jezera',title:'Stećak lađara Ibre',text:'„Preplovih jezero sto puta i na obali kod Čamdžeta ostavih brige. Ko prženu ribu s prijateljem podijeli, taj je bogat čovjek.“'}
].map(s=>({...s,type:'stecak',name:s.title}))

const stecakSprite=sprite(34,44,()=>{
  // Classic medieval Bosnian carved limestone stećak (sljemenak)
  oval(0,0,15,5,'#090d0b88')
  poly(ink,-13,-2,-13,-24,0,-32,13,-24,13,-2)
  poly('#93948b',-11,-3,-11,-23,0,-30,11,-23,11,-3)
  poly('#b8bab0',-11,-3,-11,-23,0,-30,0,-3)
  // Carved medieval rosette / solar spiral & raised border
  oval(0,-18,5,5,'#6a6c64');oval(0,-18,3,3,'#d4d6cc')
  box(-1,-22,2,8,'#6a6c64');box(-4,-19,8,2,'#6a6c64')
  line(-8,-10,8,-10,'#5d5f57',2);line(-7,-6,7,-6,'#5d5f57',1)
  box(-14,-3,28,3,'#61635b')
})

function drawStecci(visible){
  const found=player.stecciFound||[]
  for(const s of stecciList){
    if(!visible(s.x,s.y))continue
    const isFound=found.includes(s.id)
    if(!isFound)glow(s.x,s.y-16,22,'#ffe79944')
    blit(stecakSprite,s.x,s.y)
    if(hover===s||(!isFound&&distance(player,s)<150)){
      label(s.x,s.y-36,s.title,isFound?'#d8d2be':'#ffe89c',8)
    }
  }
}

function inspectStecak(s){
  if(!player.stecciFound)player.stecciFound=[]
  const fresh=!player.stecciFound.includes(s.id)
  if(fresh){
    player.stecciFound.push(s.id)
    gain(18);chime(440,1.2,.08);sfxQuestDone();hud();save()
  }
  const count=player.stecciFound.length
  dialog(`STEĆAK · ${s.place.toUpperCase()}`,s.title,`
    <p style="font-style:italic;font-size:17px;color:#fff0c4">${s.text}</p>
    <p class="recipe">${fresh?`Otkriven novi stećak! +18 iskustva · Ukupno otkriveno: ${count}/${stecciList.length}`:`Već upisano u Hroniku Bosnaee (${count}/${stecciList.length} stećaka).`}</p>`,[
    ['Otvori Hroniku (Stećci)',()=>openCodex('stecci')],
    ['Zatvori',closePanel]
  ])
}

// Stećak havens — block-form (sanduk) stećci that act as sanctuaries: rest there, and wake at the nearest discovered one after defeat
const havens=[
  {id:'lug',x:640,y:705,place:'Donji Lug',keeper:'STARAC MILUTIN'},
  {id:'sevap',x:3110,y:1090,place:'Sevap jezero',keeper:'GOSPOJA SA KORPOM HLJEBA',line:'Jesi živ, sinko? Izvukla sam te s obale i stavila ti hljeb pod glavu. Sevap je i putnika nahranit!'},
  {id:'dolozaj',x:8780,y:600,place:'Doložaj',keeper:'VLAH RADE',line:'Pomaže Bog! Moji čobani su te snijeli s padine na ramenima. Popij malo surutke pa nazad u planinu.'},
  {id:'lukavac',x:8285,y:3990,place:'Lukavac',keeper:'HRNJA IZ KAFANE „LOVAC“',line:'Hej, junačino! Donijeli su te pravo pred „Lovac“. Prva rakija je na kuću — ali sljedeći put ti plaćaš!'},
  {id:'camdze',x:8890,y:5140,place:'Restoran Čamdže',keeper:'GAZDA ČAMDŽE',line:'Ribari su te izvukli iz trske ko najvećeg soma! Sjedi — pržena riba liječi i mrtve.'},
  {id:'deathvetak',x:1460,y:5665,place:'Deathvetak',keeper:'STARJEŠINA BANAN',line:'Polu-majmuni su te donijeli na nosilima od lijana! U Deathvetku niko ne ostaje na putu.'}
].map(h=>({...h,type:'haven',name:`Stećak utočište · ${h.place}`}))
const knownHaven=h=>(player.havens||[]).includes(h.id)

const havenSprite=sprite(56,48,()=>{
  // Sanduk: block-form stećak — chest-shaped limestone block with carved rope border, spiral and sword relief
  oval(2,0,24,6,'#090d0b88')
  poly(ink,-20,-25,-14,-32,26,-32,20,-25)
  poly('#bfc1b6',-18,-26,-13,-31,24,-31,19,-26)
  poly(ink,20,-25,26,-32,26,-7,20,0)
  poly('#73746b',21,-25,25,-30,25,-8,21,-2)
  box(-20,-25,41,25,ink)
  box(-19,-24,39,23,'#9d9e94')
  box(-19,-24,39,2,'#cfd1c6')
  for(let i=-17;i<18;i+=4){box(i,-21,2,1,'#62645c');box(i+2,-20,2,1,'#62645c');box(i,-5,2,1,'#62645c');box(i+2,-4,2,1,'#62645c')}
  oval(-9,-12,4,4,'#62645c');oval(-9,-12,2,2,'#dadcd1');box(-9,-13,4,1,'#62645c')
  box(6,-18,2,11,'#565850');box(2,-15,10,2,'#565850');box(6,-7,2,2,'#565850')
  for(let i=-10;i<20;i+=6)box(i,-29,3,1,'#8d8f86')
})

function drawHavens(visible){
  for(const h of havens){
    if(!visible(h.x,h.y))continue
    const lit=knownHaven(h)
    if(lit){
      glow(h.x,h.y-16,30+Math.sin(now*2.4)*3,'#c9a6ff40')
      for(let i=0;i<4;i++){
        const t=(now*.6+i*.25)%1
        box(h.x-12+i*8+Math.sin(now*2+i)*3,h.y-14-t*34,2,2,`rgba(225,205,255,${(1-t).toFixed(2)})`)
      }
    }
    blit(havenSprite,h.x,h.y)
    if(hover===h||distance(player,h)<160)label(h.x,h.y-42,lit?h.name:'Stećak utočište · ?',lit?'#e4d2ff':'#cfc6b2',8)
  }
}

function discoverHaven(h){
  if(knownHaven(h))return
  player.havens=[...(player.havens||[]),h.id]
  gain(10);chime(392,1.2,.07);chime(587,1.4,.05)
  message(`Otkriveno utočište: ${h.place}! Ako padneš u blizini, probudit ćeš se ovdje. (+10 iskustva)`)
  hud();save()
}

function visitHaven(h){
  discoverHaven(h)
  dialog(`STEĆAK UTOČIŠTE · ${h.place.toUpperCase()}`,'Kameni sanduk predaka',`
    <p style="font-style:italic;color:#e9dcff">„A se leže stari putnici. Ko ovdje počine, neka mu se snaga vrati.“</p>
    <p class="recipe">Ako padneš u borbi, probudit ćeš se kod <b>najbližeg otkrivenog</b> stećka-utočišta. Otkriveno: ${(player.havens||[]).length}/${havens.length}</p>`,[
    ['Odmori se uz stećak',()=>{heal();player.sp=maxSP();sfxMagic();closePanel();message(`Odmorio si se uz stećak · ${h.place}.`)}],
    ['Zatvori',closePanel]
  ])
}

function respawnAtHaven(){
  if(activeDungeon)exitDungeon(false)
  const known=havens.filter(knownHaven)
  const h=(known.length?known:havens).reduce((a,b)=>distance(b,player)<distance(a,player)?b:a)
  player.x=h.x;player.y=h.y+30
  heal();player.sp=maxSP();route=[];target=null
  hud();save()
  const text=h.id==='lug'?speech('milutin-rescue'):`<p>„${h.line}“</p>`
  dialog(`${h.place.toUpperCase()} · ${h.keeper}`,'Probudio si se kod stećka',`${text}<p>Predmeti i napredak su sačuvani.</p>`,[['Ustani',closePanel]])
}

// Region discovery: first visit to every named region pops a golden banner and +15 XP
let regionBannerTimer=0
function showRegionBanner(name){
  const el=$('regionBanner')
  el.innerHTML=`<small>NOVO PODRUČJE OTKRIVENO</small><strong>${name}</strong><span>+15 iskustva</span>`
  el.hidden=false
  el.classList.remove('show');void el.offsetWidth;el.classList.add('show')
  clearTimeout(regionBannerTimer)
  regionBannerTimer=setTimeout(()=>{el.hidden=true},3600)
}
function checkDiscovery(){
  if(room||activeDungeon||wagonRide)return
  for(const h of havens)if(!knownHaven(h)&&distance(player,h)<110)discoverHaven(h)
  const r=region()
  if((player.visitedRegions||[]).includes(r))return
  player.visitedRegions=[...(player.visitedRegions||[]),r]
  gain(15);chime(523,1.1,.07);chime(784,1.5,.05)
  showRegionBanner(r)
  log(`Novo područje otkriveno: ${r} · +15 iskustva`)
  hud();save()
}

function openCodex(tab='bestiary'){
  const kills=player.bestiary||{}
  const fishRec=player.fishLog||{}
  const found=player.stecciFound||[]
  const bCount=bestiaryEntries.filter(e=>(kills[e.key]||0)>0).length
  const fCount=fishLogEntries.filter(e=>(fishRec[e.key]?.count||0)>0).length
  const sCount=found.length
  let body=''
  if(tab==='bestiary'){
    body=`<div class="codex-grid">`+bestiaryEntries.map(e=>{
      const n=kills[e.key]||0
      return `<div class="codex-card${n?'':' locked'}">
        <canvas class="codex-img" data-bkey="${e.key}" width="52" height="52"></canvas>
        <div>
          <strong>${n?e.name:'??? (Neotkriveno)'}</strong>
          <div class="recipe">${e.zone}${n?` · Poraženo: <b>${n}</b>`:''}</div>
          <p>${n?e.lore:'Sretni i savladaj ovu zvijer da je upišeš u Bestijarij.'}</p>
          ${n?`<div class="codex-tip">Savjet: ${e.tip}</div>`:''}
        </div>
      </div>`
    }).join('')+`</div>`
  }else if(tab==='fish'){
    body=`<div class="codex-grid">`+fishLogEntries.map(f=>{
      const r=fishRec[f.key]
      return `<div class="codex-card${r?'':' locked'}">
        <canvas class="codex-img" data-fkey="${f.key}" width="36" height="36"></canvas>
        <div>
          <strong>${r?f.name:'??? (Neulovljeno)'}</strong>
          <div class="recipe">${f.zone}${r?` · Ulovljeno: <b>${r.count}</b>`:''}</div>
          ${r?`<div class="codex-tip">Rekord: <b>${r.maxCm} cm · ${r.maxKg} kg</b></div>`:''}
          <p>${r?f.lore:'Zabaci udicu na Crnom ili Modračkom jezeru.'}</p>
        </div>
      </div>`
    }).join('')+`</div>`
  }else{
    body=`<div class="codex-grid">`+stecciList.map(s=>{
      const ok=found.includes(s.id)
      return `<div class="codex-card${ok?'':' locked'}">
        <canvas class="codex-img" data-skey="${s.id}" width="34" height="44"></canvas>
        <div>
          <strong>${ok?s.title:`Neotkriven stećak · ${s.place}`}</strong>
          <div class="recipe">${s.place}</div>
          <p style="${ok?'font-style:italic;color:#f3e4bd':''}">${ok?s.text:'Istraži ovaj kraj mape da pronađeš uklesani natpis.'}</p>
        </div>
      </div>`
    }).join('')+`</div>`
  }
  dialog('HRONIKA BOSNAEE','Bestijarij, Ulov i Stećci',`
    <div class="codex-tabs">
      <button type="button" class="${tab==='bestiary'?'active':''}" data-tab="bestiary">Bestijarij (${bCount}/${bestiaryEntries.length})</button>
      <button type="button" class="${tab==='fish'?'active':''}" data-tab="fish">Ribe (${fCount}/${fishLogEntries.length})</button>
      <button type="button" class="${tab==='stecci'?'active':''}" data-tab="stecci">Stećci (${sCount}/${stecciList.length})</button>
    </div>
    ${body}`,[['Nazad u Dnevnik',()=>journal()],['Zatvori',closePanel]])
  panel.classList.add('inventory')
  panel.dataset.mode='codex'
  for(const btn of article.querySelectorAll('.codex-tabs button')){
    btn.onclick=()=>{sfxClick();openCodex(btn.dataset.tab)}
  }
  for(const cv of article.querySelectorAll('.codex-img')){
    const g=cv.getContext('2d')
    if(cv.dataset.bkey){
      const e=bestiaryEntries.find(x=>x.key===cv.dataset.bkey)
      const img=e?.img()
      if(img){
        const sc=Math.min(48/img.width,48/img.height)
        const dw=img.width*sc,dh=img.height*sc
        g.drawImage(img,(52-dw)/2,(52-dh)/2,dw,dh)
      }
    }else if(cv.dataset.fkey&&icons[cv.dataset.fkey]){
      g.drawImage(icons[cv.dataset.fkey],0,0)
    }else if(cv.dataset.skey){
      g.drawImage(stecakSprite,0,0)
    }
  }
}

function startNewGamePlus(){
  if(typeof activeDungeon!=='undefined'&&activeDungeon)exitDungeon(false)
  if(room)leaveRoom()
  const nextNg=(player.ngPlus||0)+1
  player={
    ...player,
    x:X,y:Y,turn:1,ngPlus:nextNg,
    quest:0,farm:0,timber:false,straw:false,trackFarm:false,cleared:[],clearedMines:[],
    story:null,seal:0,water:0,dance:0,didaQuest:0,deathvetakQuest:0,krocaQuest:0,
    camdzeQuest:0,vlahQuest:0,goatsHerded:0,bijeloQuest:0,shells:0,peltsSold:0,
    helpedTraveler:false,corrodeTurns:0,slowTurns:0,buffTurns:0,buffAtk:0,buffDef:0
  }
  player.hp=maxHP();player.sp=maxSP()
  enemies.length=loot.length=effects.length=events.length=0
  route=[];target=hover=consume=null;guard=false;powerStrike=false;stopFishing()
  populate();dress();hud();save();closePanel()
  sfxLevelUp()
  message(`Nova igra+ ${nextNg} započeta! Zvijeri su snažnije (+${nextNg*35}% HP, +${nextNg*25}% napada)!`)
}

function openVictoryChronicle(){
  const kills=Object.values(player.bestiary||{}).reduce((s,n)=>s+n,0)
  const bFound=bestiaryEntries.filter(e=>(player.bestiary?.[e.key]||0)>0).length
  const fishTotal=Object.values(player.fishLog||{}).reduce((s,r)=>s+(r.count||0),0)
  const fFound=fishLogEntries.filter(f=>(player.fishLog?.[f.key]?.count||0)>0).length
  const sFound=(player.stecciFound||[]).length
  const questsDone=[
    player.quest===4,player.farm===3,player.seal===4,player.water===4,player.dance===3,
    player.didaQuest===3,player.deathvetakQuest===3,player.krocaQuest===3,
    player.camdzeQuest===3,player.vlahQuest===4,player.bijeloQuest===3
  ].filter(Boolean).length
  const ng=player.ngPlus||0
  const canNg=player.owned.includes('kroca')||ng>0
  const btns=[['Otvori Hroniku (Bestijarij)',()=>openCodex('bestiary')]]
  if(canNg){
    btns.push([`Započni Novu igru+ ${ng+1}`,()=>{
      dialog('NOVA IGRA+','Teži izazov Bosnaee',`
        <p>U <b>Novoj igri+ ${ng+1}</b> zadržavaš svog lika, nivo, osobine, svu opremu (uključujući <b>KROCU</b>), novčiće i <b>Hroniku</b>.</p>
        <p>Svi zadaci i rudnici se obnavljaju, a zvijeri postaju <b>+${(ng+1)*35}%</b> izdržljivije i <b>+${(ng+1)*25}%</b> jače (uz +${(ng+1)*35}% više iskustva)!</p>`,[
        ['Potvrdi Novu igru+',startNewGamePlus],
        ['Nazad',openVictoryChronicle]
      ])
    }])
  }
  btns.push(['Zatvori',closePanel])
  dialog(`HRONIKA POBJEDNIKA${ng?` · NG+${ng}`:''}`,`${player.name} · Nivo ${player.level}`,`
    <p>Sačuvani trag tvojih podviga širom Donjeg Luga, Lukavca, Deathvetka, Doložaja, Bijelog Mora i dubokih rudnika.</p>
    <div class="codex-grid">
      <div class="codex-card"><div><strong>Opšti napredak</strong><p>Potezi: <b>${player.turn}</b><br>Novčići: <b>${player.coins}</b><br>Završeni zadaci: <b>${questsDone}/11</b></p></div></div>
      <div class="codex-card"><div><strong>Borba i Bestijarij</strong><p>Poraženo zvijeri: <b>${kills}</b><br>Bestijarij: <b>${bFound}/${bestiaryEntries.length}</b></p></div></div>
      <div class="codex-card"><div><strong>Ribolov</strong><p>Ulovljeno riba: <b>${fishTotal}</b><br>Vrste riba: <b>${fFound}/${fishLogEntries.length}</b></p></div></div>
      <div class="codex-card"><div><strong>Istraživanje</strong><p>Otkriveni stećci: <b>${sFound}/${stecciList.length}</b><br>Nova igra+: <b>${ng||'Osnovna'}</b></p></div></div>
    </div>`,btns)
  panel.classList.add('inventory')
}
