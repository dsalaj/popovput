const lukavac={x:8200,y:3950}
const deathvetak={x:1550,y:5650}
const macanMarija={x:8860,y:4350}
const graveyard={x:7160,y:4760}
const huskici={x:3750,y:2350}
const modrac={x:10350,y:6600,rx:1750,ry:1820,name:'Modračko jezero'}
const camdze={x:9015,y:5190}
const bistaracko={x:8150,y:1450,name:'Bistaračko jezero'}
const zagorsko={x:5900,y:3650,name:'Zagorsko jezero'}
const district=[
  [7920,3770,'farm','Vjetrenjača','Mlinar Ilija','mill'],
  [8200,3790,'lodge','Opština','Načelnik Dževad Mujkić','hall'],
  [8480,3770,'lodge','Notar','Notar Mišo','archive'],
  [7890,3950,'inn','Kafana „Lovac“','Hrnja','rest'],
  [8510,3950,'healer','Biljna apoteka','Travarka Zora','herbs'],
  [7920,4130,'smith','Kovačnica','Kovač Vidan','forge'],
  [8120,4120,'church','Crkva sv. Ante Padovanskog','Otac Teofil','chapel'],
  [8320,4120,'trader','Pijaca','Trgovac Ismet','market'],
  [8500,4130,'farm','Ribarska kuća','Ribarka Jela','fish'],
  // Deathvetak (SW corner village of half-monkey folk)
  [1550,5540,'lodge','Mjesna zajednica Deathvetak','Starješina Banan','deathvetak'],
  [1390,5740,'healer','Šumska koliba','Travarka Mima','devRest'],
  // Restoran Čamdže on the shore of huge Modračko jezero (SE corner)
  [9015,5190,'inn','Restoran Čamdže','Gazda Čamdže','camdze'],
  // Enterable Doložaj mountain shepherd hut (Vlahova sirana)
  [8855,505,'farm','Vlahova sirana','Vlah Rade','vlahHut']
].map(([x,y,kind,name,npc,role])=>({x,y,kind,name,npc,role,type:'door'}))
buildings.push(...district)
const homeOf=role=>district.find(b=>b.role===role)

const wagon={x:700,y:650,type:'site',name:'Kola · Donji Lug'}
const returnWagon={x:8110,y:3960,type:'site',name:'Kola · Lukavac'}
const deathvetakWagon={x:1645,y:5650,type:'site',name:'Kola · Deathvetak'}
const spring={x:6480,y:3720,type:'site',name:'Vodonojev izvor'}
const stones={x:8080,y:5340,type:'site',name:'Vilino kolo'}
const fortuneSite={x:8860,y:4340,type:'site',name:'Gatara Senija · Macan Marija'}
const mineSikulje={x:6250,y:1180,type:'site',name:'PK Šikulje (Rudnik)',mine:'sikulje'}
const mineLukavacka={x:9350,y:2680,type:'site',name:'PK Lukavačka Rijeka (Rudnik)',mine:'lukavacka'}

const initialSites=[returnWagon,spring,stones,fortuneSite,mineSikulje,mineLukavacka]
function wagonUnlocked(){
  return player.quest===4
}
function deathvetakWagonUnlocked(){
  return (player.deathvetakQuest||0)>=3
}
function availableSites(){
  return [...(wagonUnlocked()?[wagon]:[]),...(deathvetakWagonUnlocked()?[deathvetakWagon]:[]),...initialSites]
}

// Dida — partisan boy with titovka cap roaming Lukavac & surrounding streets ("Ča-ča!")
const didaStops=[
  [8200,3950],[7960,3950],[7990,3830],[8200,3840],[8430,3840],
  [8430,4050],[8200,4060],[8010,4040],[8620,4180],[8340,4000]
]
let dida=null
function resetDida(){
  const [x,y]=didaStops[0]
  dida={x,y,name:'Dida (Partizan)',type:'dida',stop:0,path:[],wait:0,left:false,sayUntil:0,nextChirp:3}
}
function updateDida(dt){
  if(!dida)return
  if(now>=dida.nextChirp){
    dida.sayUntil=now+2.4
    dida.nextChirp=now+6+Math.random()*5
    if(!activeDungeon&&distance(player,dida)<360)sfxDida()
  }
  if(dida.wait>0){
    dida.wait=Math.max(0,dida.wait-dt)
    if(dida.wait)return
  }
  if(!dida.path.length){
    dida.stop=(dida.stop+1)%didaStops.length
    const [tx,ty]=didaStops[dida.stop]
    dida.left=tx<dida.x
    dida.path=pathTo({x:tx,y:ty},dida)
  }
  const p=dida.path[0]
  if(!p)return
  const d=distance(dida,p),step=dt*27
  if(d<=step){
    dida.x=p.x;dida.y=p.y;dida.path.shift()
    if(!dida.path.length)dida.wait=1.8
  }else{
    dida.x+=(p.x-dida.x)*step/d;dida.y+=(p.y-dida.y)*step/d
    dida.left=p.x<dida.x
  }
}
function drawDida(){
  if(!dida)return
  const {x,y,left,wait}=dida
  oval(x,y,13,4,'#06070699')
  const pose=didaWalk[wait?0:Math.floor(now*6)%4]
  blit(pose,x,y+(wait?Math.sin(now*3)*.5:0),left)
  if(now<dida.sayUntil){
    const by=y-54+Math.sin(now*7)*1.5
    box(x-22,by-11,44,14,'#141914dd');box(x-21,by-10,42,12,'#222c1e')
    label(x,by,'„Ča-ča!“','#ffe79c',9)
  }
}

// Animated wagon journeys between Donji Lug, Lukavac, and Deathvetak!
// Waypoints follow road vertices from art.js `roads` so the wagon never cuts across lakes
const wagonRoutes={
  'lug-lukavac':[
    [700,650],[702,616],[800,600],[875,561],[1064,588],[1270,621],[1450,603],[1670,640],[1940,600],[1840,840],[1650,1100],
    [1810,1500],[2260,1540],[2950,1920],[3750,2350],[4600,2680],[5550,2820],[6650,3150],[7420,3640],[7920,3950],[8110,3960]
  ],
  'lug-deathvetak':[
    [700,650],[702,616],[800,600],[699,746],[506,899],[214,934],[400,1360],[360,2150],[1460,2750],[1520,3850],[1550,4850],[1550,5650],[1645,5650]
  ],
  'lukavac-deathvetak':[
    [8110,3960],[7920,3950],[7920,4130],[7580,4420],[7160,4760],[5850,4740],[4550,4780],[3420,4920],[2450,5350],[1750,5650],[1645,5650]
  ]
}
const wagonStops={
  lug:{label:'DONJI LUG',name:'Donji Lug',x:X-40,y:Y+30},
  lukavac:{label:'LUKAVAC',name:'Lukavac',x:lukavac.x-40,y:lukavac.y+15},
  deathvetak:{label:'DEATHVETAK',name:'Deathvetak',x:deathvetak.x+45,y:deathvetak.y+15}
}
let wagonRide=null
const wagonBanters={
  'lug-lukavac':[
    '„Drži šešir! Krećemo iz Donjeg Luga prema Lukavcu!“',
    '„Vidiš Mrku šumu sjeverno? Kažu da sad lutaju i gorski medvjedi.“',
    '„Prolazimo kraj Huskića — drži se čvrsto, tamo na cesti logoruju razbojnici sa sjekirama!“',
    '„Eno Zagorskog jezera! Čuvaj se Vodonoja na obali.“',
    '„Dim iz lukavačkih krečana! Stižemo u Lukavac!“'
  ],
  'lukavac-lug':[
    '„Nazad u Donji Lug! Konji jedva čekaju svježu zob.“',
    '„Prolazimo kraj Zagorskih brda — drži se čvrsto!“',
    '„Huskići su iza nas — srećom konji jure brže od razbojničkih sjekira!“',
    '„Eno mirisa vatre Starca Milutina — stigli smo u Donji Lug!“'
  ],
  'deathvetak':[
    '„Pravac Deathvetak! Put je sad miran otkad si otjerao crnog Bauka.“',
    '„Načelnik Dževad je platio kočiju iz opštinskog budžeta!“',
    '„Osjetiš li svježi šumski zrak? Polu-majmuni već mašu s kapije!“',
    '„Stigli smo u Deathvetak! Pozdravi starješinu Banana!“'
  ],
  'from-deathvetak':[
    '„Krećemo iz Deathvetka! Konji vole ovu ravnicu kad nema Bauka.“',
    '„Prolazimo pored močvare i tamnih dolina — drži se čvrsto!“',
    '„Još malo i stižemo na odredište!“'
  ]
}
function startWagonRide(from,to){
  if(typeof from==='boolean'){to=from?'lukavac':'lug';from=from?'lug':'lukavac'}
  const direct=wagonRoutes[`${from}-${to}`]
  const pts=direct||[...wagonRoutes[`${to}-${from}`]].reverse()
  const lens=[0]
  let total=0
  for(let i=1;i<pts.length;i++){
    total+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])
    lens.push(total)
  }
  const lines=wagonBanters[`${from}-${to}`]||(to==='deathvetak'?wagonBanters.deathvetak:wagonBanters['from-deathvetak'])
  wagonRide={
    from,to,lines,pts,lens,total,t:0,duration:6.8,
    x:pts[0][0],y:pts[0][1],dir:pts[1][0]>=pts[0][0]?1:-1,hoofStep:0,nextHoof:0,dust:[]
  }
  target=hover=consume=null;route=[];guard=false;powerStrike=false;stopFishing()
  closePanel()
  chime(196,.6,.09)
  showRideBanner(true)
}
function finishWagonRide(){
  if(!wagonRide)return
  const dest=wagonStops[wagonRide.to]
  wagonRide=null
  showRideBanner(false)
  player.x=dest.x
  player.y=dest.y
  target=hover=consume=null;route=[]
  chime(294,.9,.08)
  message(`Stigao si u ${dest.name}!`)
  hud();save()
}
function showRideBanner(visible){
  const el=$('rideHud')
  if(!el)return
  el.hidden=!visible
  if(visible){
    $('rideDest').textContent=`${wagonStops[wagonRide.from].label} → ${wagonStops[wagonRide.to].label}`
    $('skipRide').onclick=finishWagonRide
  }
}
function updateWagonRide(dt){
  if(!wagonRide)return
  const r=wagonRide
  r.t+=dt
  const progress=Math.min(1,r.t/r.duration)
  // Smooth ease-in-out
  const eased=progress<.1?(progress/.1)*(progress/.1)*.1:progress>.9?1-Math.pow((1-progress)/.1,2)*.1:progress
  const dist=eased*r.total
  let seg=0
  while(seg<r.lens.length-2&&r.lens[seg+1]<dist)seg++
  const segLen=Math.max(1,r.lens[seg+1]-r.lens[seg])
  const f=(dist-r.lens[seg])/segLen
  const [ax,ay]=r.pts[seg],[bx,by]=r.pts[seg+1]
  const nx=ax+(bx-ax)*f,ny=ay+(by-ay)*f
  if(Math.abs(nx-r.x)>.2)r.dir=nx>r.x?1:-1
  r.x=nx;r.y=ny
  player.x=nx;player.y=ny
  if(now>=r.nextHoof){
    sfxWagonHoof(r.hoofStep++)
    r.nextHoof=now+.18
    r.dust.push({x:r.x-r.dir*24+(Math.random()*8-4),y:r.y+(Math.random()*4-2),born:now})
  }
  r.dust=r.dust.filter(d=>now-d.born<.9)
  const lines=r.lines
  const idx=Math.min(lines.length-1,Math.floor(progress*lines.length))
  if($('rideBar'))$('rideBar').style.width=Math.round(progress*100)+'%'
  if($('rideLine'))$('rideLine').textContent=lines[idx]
  if($('village'))$('village').textContent=region()
  if(progress>=1)finishWagonRide()
}
function drawMovingWagon(){
  if(!wagonRide)return
  const {x,y,dir,dust}=wagonRide
  const bounce=Math.sin(now*16)*1.6
  // Dust clouds kicked up behind wheels
  for(const d of dust){
    const age=(now-d.born)/.9
    c.save();c.globalAlpha=(1-age)*.55
    oval(d.x,d.y-age*12,4+age*9,3+age*5,'#c8b08a')
    c.restore()
  }
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1)
  // Shadow
  oval(12,2,54,8,'#0d100d99')
  // Horse pulling the wagon!
  const leg=Math.sin(now*18)*6
  line(28,-11,48,-14,wood,3) // harness shafts
  for(const [hx,ph] of [[44,0],[50,2.2],[62,1.1],[68,3.2]]){
    const swing=Math.sin(now*18+ph)*6
    line(hx,-14,hx+swing,-1,ink,4);line(hx,-14,hx+swing,-2,'#5f3b22',2)
  }
  oval(56,-19+bounce*.6,14,7,ink);oval(56,-19+bounce*.6,13,6,'#6e4326')
  poly('#57331c',65,-23+bounce*.6,73,-33+bounce*.6,79,-29+bounce*.6,72,-18+bounce*.6)
  box(74,-31+bounce*.6,3,2,ink);line(67,-26+bounce*.6,62,-20+bounce*.6,'#261810',3)
  line(42,-20+bounce*.6,35,-11+bounce*.6,'#261810',3) // horse tail
  // Covered wagon body
  c.translate(0,bounce)
  oval(0,-24,25,16,'#c4a377')
  for(let i=-16;i<=16;i+=8)line(i,-38+Math.abs(i)*.27,i,-20,'#705235',2)
  box(-26,-21,52,13,wood)
  for(let i=0;i<3;i++)box(-25,-20+i*4,50,3,'#885231')
  // Kočijaš Risto sitting up front with hat!
  oval(22,-31,5,5,'#d49b6c');box(16,-36,12,3,wood);box(18,-40,8,4,'#4d3423')
  line(25,-27,46,-23,'#c89c5a',1)
  // Spinning spoked wheels
  const rot=now*11
  for(const dx of [-16,16]){
    c.save();c.translate(dx,-7);c.rotate(rot)
    oval(0,0,8,8,ink);oval(0,0,6,6,'#734d30')
    line(-6,0,6,0,ink,1);line(0,-6,0,6,ink,1)
    box(-1,-1,3,3,gold);c.restore()
  }
  c.restore()
}

// Quests / Contracts across Lukavac, Deathvetak, Macan Marija & Coal Mines!
const contracts={
  seal:{
    title:'Pečat iz Kikinde',role:'hall',coins:26,xp:55,
    goals:[
      'Posjeti načelnika Dževada Mujkića u Opštini u Lukavcu.',
      'Provjeri Savinu ispravu kod notara Miše.',
      'Porazi drekavca na starom groblju jugozapadno od Lukavca.',
      'Vrati pečat načelniku Dževadu Mujkiću.',
      'Pečat je vraćen. Nedjeljom se više ne ovjerava.'
    ],
    intro:'„Dobro došao u moju opštinu! Ja sam Dževad Mujkić — iz najjače sekte, SDA, a srce mi je u mom Deathvetku! Slušaj muku: došao neki s potvrdom da je Sveti Sava iz Kikinde. Kažem ja: gdje ti je pečat? A sa starog groblja jugozapadno od Lukavca nešto dreknu: kod mene! Idi kod notara Miše da provjeri šta je zaveo.“',
    ending:'„Original! Eto, napokon mogu ovjeriti prijavu da nam je pečat nestao — i odmah odobriti budžet za rasvjetu u Deathvetku!“',
    boss:[graveyard.x,graveyard.y,'drekavac',4]
  },
  water:{
    title:'Dug pod vodom',role:'mill',coins:22,xp:48,
    goals:[
      'Potraži mlinara Iliju u Lukavcu.',
      'Na istočnoj obali Zagorskog jezera ponudi smuđa ili izazovi Vodonoja.',
      'Savladaj Vodonoja kod izvora.',
      'Javi Iliji da je izvor slobodan.',
      'Voda opet teče do sela.'
    ],
    intro:'„Vjetra ima, a pšenica se suši. Moj je djed obećao Vodonoju prvog smuđa svake zime. Ja mu poslao sliku ribe. Sad mi šalje sliku vode.“',
    ending:'„Čuješ potok? Proključao je usred njive! Od danas mu nosim ribu lično.“',
    boss:[spring.x+60,spring.y-10,'vodonoj',4]
  },
  dance:{
    title:'Kolo bez muzike',role:'chapel',coins:18,xp:42,
    goals:[
      'Razgovaraj s ocem Teofilom u Crkvi sv. Ante Padovanskog.',
      'Nađi vilino kolo južno od Lukavca. Zapamti: korijen, grana, nebo.',
      'Vrati se ocu Teofilu po blagoslov.',
      'Vile su vratile glasove svatovima.'
    ],
    intro:'„Mir tebi u Crkvi sv. Ante Padovanskog. Kum se zakleo da bolje igra od vila. Sad svi svatovi šute, samo harmonika sama svira. Kod tri kamena na jugu ponovi zavjet: od korijena, preko grane, do neba.“',
    ending:'„Vratili su im se glasovi. Kum opet pjeva. Možda smo prenaglili.“'
  },
  didaQuest:{
    title:'Školjke za Didu',role:'dida',coins:24,xp:60,
    goals:[
      'Pronađi partizana Didu na ulicama Lukavca.',
      'Porazi školjkokradice u šikari jugoistočno od Macan Marije i sakupi 3 zvučne školjke.',
      'Vrati 3 zvučne školjke Didi u Lukavcu.',
      'Dida opet sluša šum mora iz svojih školjki. Ča-ča!'
    ],
    intro:'„Ča-ča! Zdravo druže! Šumski lupeži — školjkokradice iz šikare kod Macan Marije — ukrali su mi moje tri zvučne školjke! Kad ih stavim na uši, one šume i smiruju moj znatiželjni um. Pomozi mi da ih vratim! Ča-ča!“',
    ending:'„Ča-ča! Čuješ li more?! Glava mi je opet mirna kao Bistaračko jezero! Uzmi jednu moju školjku smiraja — nek ti čuva um i snagu!“'
  },
  deathvetakQuest:{
    title:'Pozdrav iz Deathvetka',role:'deathvetak',coins:34,xp:80,
    goals:[
      'Posjeti Deathvetak u jugozapadnom ćošku mape ili pitaj načelnika Dževada.',
      'Porazi strašnog Bauka na putu istočno od Deathvetka.',
      'Vrati se starješini Bananu u Deathvetku po nagradu.',
      'Put prema Deathvetku je opet siguran za sve polu-majmune.'
    ],
    intro:'„Dobro došao u Deathvetak, najdraže selo našeg načelnika Dževada! Naši polu-majmuni ne smiju u šumu otkad se istočno od sela nastanio crni Bauk. Ako ga otjeraš, cio Deathvetak će te slaviti!“',
    ending:'„Bravo, junačino! Dževad će pasti u nesvijest od sreće kad čuje! Evo ti novčića i boca najbolje deathvetačke rakije!“',
    boss:[2140,5470,'bauk',5]
  },
  krocaQuest:{
    title:'Kult Jutanog Boga',role:'kroca',coins:45,xp:120,
    goals:[
      'Raspitaj se kod Hrnje u kafani „Lovac“ ili kovača Vidana o rudnicima i Kroci.',
      'Uđi u rudnik PK Šikulje (sjeverozapadno od Lukavca) i porazi korlačanskog ložača.',
      'Uđi u duboki rudnik PK Lukavačka Rijeka i savladaj Žreca Jutanog Boga da osvojiš KROCU!',
      'Savladala te nije ni čakija ni glad — majstor si KROCE!'
    ],
    intro:'„Čuješ li za Korlačane? Pleme iz gornjih brda — pola ljudi, pola parna mehanizacija na crnu ugljenu prašinu! Žive u rudnicima PK Šikulje i PK Lukavačka Rijeka, štuju Jutanog Boga u ugljenim vrećama i nose KROCU. Ko nauči njome vladati, nikad neće osjetiti ni tuđu čakiju u trbuščini, a ni glad!“',
    ending:'„KROCA je tvoja! Čelična ruka rudara i blagoslov teškog rada!“'
  },
  camdzeQuest:{
    title:'Kralj Modračkog jezera',role:'camdze',coins:38,xp:95,
    goals:[
      'Posjeti Restoran Čamdže na obali velikog Modračkog jezera jugoistočno od Lukavca.',
      'Pecaj uz obalu Modračkog jezera i ulovi Štuku, Soma i rijetkog Zlatnog šarana.',
      'Donesi ulov (Štuku, Soma i Zlatnog šarana) Gazdi Čamdžetu u Restoran Čamdže.',
      'Gazda Čamdže je priredio gozbu stoljeća, a ti si kralj Modračkog jezera!'
    ],
    intro:'„Dobro došao u Restoran Čamdže! Kod mene se peče i služi samo jedno — najhrskavija pržena riba na cijelom jezeru! Ali za subotnju gozbu fali mi trio iz dubina Modračkog jezera: jedna Štuka, jedan Som i legendarni Zlatni šaran. Ako nemaš štap, posudit ću ti svoj bambus — stani bilo gdje uz obalu jezera i zabaci udicu!“',
    ending:'„Mašallah, kakav ulov! Zlatni šaran kakvog dvadeset godina nismo vidjeli na obali! Evo ti novčića, tri porcije moje najbolje pržene ribe i moja ribarska tajna — od danas ribe same skaču na tvoju udicu!“'
  },
  vlahQuest:{
    title:'Bijeli jarac',role:'vlah',coins:0,xp:0,
    goals:[
      'Razgovaraj sa Vlahom Radetom na planini Doložaj iznad Bistaračkog jezera.',
      'Uhvati ili potjeraj 3 odbjegle koze nazad u tor na Doložaju (bježe u suprotnom smjeru kad im priđeš!).',
      'Porazi planinskog medvjeda i spasi Bijelog jarca Bjelana s medenicom na istočnoj litici.',
      'Vrati se Vlahu Radetu na Doložaju po svog vjernog Šarplaninca.',
      'Medenica opet zvoni po Doložaju — Bjelan i stado su na sigurnom!'
    ],
    intro:'„Pomaže Bog, putniče! Ja sam Vlah Rade. Jutros nam je planinski medvjed prepao stado! Moj predvodnik — Bijeli jarac Bjelan — pobjegao je na istočnu liticu s našom mjedenom medenicom, a bez zvona razbježale su mi se još tri koze po brdu! Bježe čim im priđeš — uhvati ih ili ih potjeraj nazad u tor, pa onda spasi Bjelana!“',
    ending:'„Čuješ li tu medenicu?! E, to je zvuk Doložaja! Stado je opet na okupu! Nemam ništa vrednije od mog vjernog Šarplaninca Brunda — od danas neka te prati na Popovom Putu, laje na opasnost i kopa izgubljene novčiće!“',
    boss:[9610,435,'bear',4]
  },
  bijeloQuest:{
    title:'Otrov Bijelog Mora',role:'herbs',coins:42,xp:110,
    goals:[
      'Posjeti travarku Zoru u Biljnoj apoteci u Lukavcu.',
      'Idi do otrovnog Bijelog Mora na jugu i sakupi 3 Krečnjačka kliješta od bijelih rakova Krečnjaka.',
      'Donesi 3 Krečnjačka kliješta travarki Zori u Lukavac.',
      'Travarka Zora je skuhala protivotrov za Bijelo More i nagradila te svojom hamajlijom!'
    ],
    intro:'„Vjetar s juga nosi bijelu prašinu sa otrovnog Bijelog Mora! Oko tih bijelih obala namnožili su se okamenjeni rakovi — Krečnjaci — čija lužina topi i čelični oklop. Donesi mi 3 Krečnjačka kliješta da skuham protivotrov, a zauzvrat ću ti napraviti svoju protivotrovnu hamajliju!“',
    ending:'„Sjajno! Iz ovih bijelih kliješta izvući ću čist neutralizator! Uzmi moju Protivotrovnu hamajliju — od danas ti daje +15 zdravlja i štiti te od otrovne lužine i usporavanja!“'
  }
}

function contractTarget(key){
  const q=contracts[key],stage=player[key]
  if(key==='seal'){
    if(stage===1)return homeOf('archive')
    if(stage===2)return enemies.find(m=>m.contract==='seal')||{x:graveyard.x,y:graveyard.y,name:'Staro groblje'}
    return stage<q.goals.length-1?homeOf('hall'):null
  }
  if(key==='water'){
    if(stage===1)return spring
    if(stage===2)return enemies.find(m=>m.contract==='water')||spring
    return stage<q.goals.length-1?homeOf('mill'):null
  }
  if(key==='dance'){
    if(stage===1)return stones
    return stage<q.goals.length-1?homeOf('chapel'):null
  }
  if(key==='didaQuest'){
    if(stage===1)return enemies.find(m=>m.contract==='didaQuest')||loot.find(o=>o.goods?.includes('shell'))||{x:9080,y:4560,name:'Šikara kod Macan Marije'}
    if(stage===2)return dida
    return stage===0?dida:null
  }
  if(key==='deathvetakQuest'){
    if(stage===0)return homeOf('deathvetak')
    if(stage===1)return enemies.find(m=>m.contract==='deathvetakQuest')||{x:2140,y:5470,name:'Bauk kod Deathvetka'}
    if(stage===2)return homeOf('deathvetak')
    return null
  }
  if(key==='krocaQuest'){
    if(stage===1)return activeDungeon?.id==='sikulje'?enemies.find(m=>m.mineBoss)||activeDungeon.exit:mineSikulje
    if(stage===2)return activeDungeon?.id==='lukavacka'?enemies.find(m=>m.mineBoss)||activeDungeon.exit:mineLukavacka
    return stage===0?homeOf('rest'):null
  }
  if(key==='camdzeQuest'){
    if(stage===1)return {x:9095,y:5245,name:'Obala Modračkog jezera'}
    if(stage===0||stage===2)return homeOf('camdze')
    return null
  }
  if(key==='vlahQuest'){
    if(stage===0||stage===3)return vlahElder
    if(stage===1)return strayGoats.find(g=>!g.penned&&!g.returning)||vlahElder
    if(stage===2)return enemies.find(m=>m.contract==='vlahQuest')||bjelanNpc||{x:9655,y:410,name:'Bijeli jarac Bjelan'}
    return null
  }
  if(key==='bijeloQuest'){
    if(stage===1)return enemies.find(m=>m.kind==='krecnjak')||{x:4740,y:5260,name:'Obala Bijelog Mora'}
    if(stage===0||stage===2)return homeOf('herbs')
    return null
  }
  return null
}

function spawnShellThieves(){
  const spots=[[9060,4520],[9190,4320],[8980,4660]]
  const needed=Math.max(0,3-(player.shells||0)-enemies.filter(m=>m.contract==='didaQuest').length-loot.filter(o=>o.goods?.includes('shell')).length)
  for(let i=0;i<needed;i++){
    const [x,y]=spots[i%spots.length]
    spawn(x,y,'shellThief','didaQuest',4)
  }
}

const bossTitles={
  seal:'Drekavac s pečatom',
  water:'Vodonoj sa izvora',
  deathvetakQuest:'Crni Bauk iz Deathvetka',
  vlahQuest:'Planinski medvjed kod Bjelana'
}
function spawnContractBoss(key){
  const b=contracts[key]?.boss
  if(!b)return null
  const [x,y,kind,tier]=b
  const m=spawn(x,y,kind,key,tier||4)
  if(m&&bossTitles[key])m.name=bossTitles[key]
  return m
}
function ensureContractSpawns(){
  if(activeDungeon)return
  if(player.seal===2&&!enemies.some(m=>m.contract==='seal'))spawnContractBoss('seal')
  if(player.water===2&&!enemies.some(m=>m.contract==='water'))spawnContractBoss('water')
  if(player.deathvetakQuest===1&&!enemies.some(m=>m.contract==='deathvetakQuest'))spawnContractBoss('deathvetakQuest')
  if(player.vlahQuest===2&&!enemies.some(m=>m.contract==='vlahQuest')&&!bjelanNpc?.bearDead)spawnContractBoss('vlahQuest')
  if(player.didaQuest===1&&!enemies.some(m=>m.contract==='didaQuest')&&(player.shells||0)<3&&!loot.some(o=>o.goods?.includes('shell')))spawnShellThieves()
}

function advanceContract(key,stage){
  player[key]=stage
  player.story=key
  if(key==='seal'&&stage===2&&!enemies.some(m=>m.contract==='seal'))spawnContractBoss('seal')
  if(key==='water'&&stage===2&&!enemies.some(m=>m.contract==='water'))spawnContractBoss('water')
  if(key==='deathvetakQuest'&&stage===1&&!enemies.some(m=>m.contract==='deathvetakQuest'))spawnContractBoss('deathvetakQuest')
  if(key==='vlahQuest'&&stage===1)spawnStrayGoats()
  if(key==='vlahQuest'&&stage===2){spawnBjelan();if(!enemies.some(m=>m.contract==='vlahQuest'))spawnContractBoss('vlahQuest')}
  if(key==='didaQuest'&&stage===1)spawnShellThieves()
  closePanel()
  if(room)leaveRoom()
  message(contracts[key].goals[stage])
  hud();save()
}

function talkDida(){
  const q=contracts.didaQuest,stage=player.didaQuest||0
  sfxDida()
  if(stage===0){
    dialog('LUKAVAC · DIDA (PARTIZAN)',q.title,`<p>${q.intro}</p><small>NAGRADA · ${q.coins} novčića · ${q.xp} iskustva · Didina školjka smiraja</small><p></p>`,[
      ['Pomozi Didi',()=>advanceContract('didaQuest',1)],['Kasnije',closePanel]
    ])
  }else if(stage===1){
    const have=player.shells||0
    if(have>=3){
      player.didaQuest=2
      return talkDida()
    }
    dialog('LUKAVAC · DIDA',q.title,`<p>„Ča-ča! Našao si ${have}/3 zvučne školjke. Lupeži se kriju u šikari jugoistočno od Macan Marije!“</p>`,[
      ['Prati zadatak',()=>{player.story='didaQuest';closePanel()}],['Zbogom',closePanel]
    ])
  }else if(stage===2){
    dialog('LUKAVAC · DIDA',q.title,`<p>${q.ending}</p><small>NAGRADA · ${q.coins} novčića · ${q.xp} iskustva · +2 mudrosti i +2 izdržljivosti</small><p></p>`,[
      ['Predaj školjke',()=>{
        player.shells=Math.max(0,(player.shells||0)-3)
        player.didaQuest=3;player.shellCharm=true;player.story=null
        player.coins+=q.coins;gain(q.xp);player.sp=maxSP()
        closePanel();sfxQuestDone();itemFanfare(icons.shell,'Didina školjka smiraja');message('Dida opet sluša svoje školjke! Dobio si Didinu školjku smiraja!')
      }]
    ])
  }else{
    dialog('LUKAVAC · DIDA','Partizan sa školjkama','<p>„Ča-ča! Slušaj kako šume! Kad god prođeš kroz Lukavac, svrati da čujemo more! Ča-ča!“</p>',[['Ča-ča!',closePanel]])
  }
}

function contractTalk(key){
  const q=contracts[key],stage=player[key]||0,done=q.goals.length-1
  const reward=`${q.coins} novčića · ${q.xp} iskustva`
  let text=stage===0?q.intro:stage===done-1?q.ending:q.goals[stage]
  if(key==='seal'){
    if(player.quest===4&&!player.metDzevad&&(player.krocaQuest||0)===0)text+='</p><p class="recipe">„I još nešto, putniče: nad Lukavcem se nadvila sjenka. Noću iz rudnika PK Šikulje sukne crni dim, a Korlačani silaze do krečana. Hrnja u kafani „Lovac“ zna o njima više od mene — idi do njega!“'
    player.metDzevad=true;hud()
  }
  const actions=[]
  if(!stage)actions.push(['Prihvati zadatak',()=>advanceContract(key,1)])
  else if(stage===done-1)actions.push(['Uzmi nagradu',()=>{
    player[key]=done;player.story=null;player.coins+=q.coins
    if(key==='deathvetakQuest')player.rakija=(player.rakija||0)+1
    gain(q.xp)
    closePanel();leaveRoom();sfxCoin();sfxQuestDone()
    if(key==='deathvetakQuest')itemFanfare(icons.rakija,'Deathvetačka rakija')
    message(key==='deathvetakQuest'?`${reward} · Kola za Deathvetak su sada otključana!`:reward)
  }])
  else if(stage<done)actions.push(['Prati zadatak',()=>{player.story=key;closePanel();leaveRoom()}])
  // Extra banter for Načelnik Dževad Mujkić about Deathvetak!
  if(key==='seal'&&stage>=1&&player.deathvetakQuest===0){
    actions.push(['Pitaj za selo Deathvetak',()=>{
      dialog('OPŠTINA · NAČELNIK DŽEVAD MUJKIĆ','Moje selo Deathvetak',
        '<p>„Eh, moj Deathvetak! U jugozapadnom ćošku mape, tamo žive moji najbolji ljudi — naši šumski polu-majmuni! Nego, čuo sam da neki crni Bauk plaši narod na putu prema selu. Ako svratiš kod starješine Banana i otjeraš zvijer, imaš moju vječnu zahvalnost!“</p>',
        [['Prihvati: Pozdrav iz Deathvetka',()=>advanceContract('deathvetakQuest',1)],['Nazad',()=>contractTalk('seal')]])
    }])
  }
  actions.push(['Zbogom',closePanel])
  dialog(room.npc,q.title,`<p>${text}</p>${stage<done?`<small>NAGRADA · ${reward}</small><p></p>`:''}`,actions)
}

function lukavacTalk(){
  const {role,name,npc}=room
  if(role==='hall')return contractTalk('seal')
  if(role==='mill')return contractTalk('water')
  if(role==='chapel')return contractTalk('dance')
  if(role==='deathvetak')return contractTalk('deathvetakQuest')
  if(role==='vlahHut')return talkVlah()
  if(role==='forge')return shop()
  if(role==='market')return market('','',true)
  const say=(text,actions=[])=>dialog(name,npc,`<p>„${text}“</p><p>Novčići: ${player.coins}</p>`,[...actions,['Zbogom',closePanel]])
  if(role==='archive'){
    if(player.seal!==1){
      return say('Ja sam notar Mišo. Bez taksene marke i dva svjedoka ne priznajem ni da stojiš ovdje! Hoćeš li da ti ovjerim putni dnevnik?',[
        ['Ovjeri dnevnik (pečat)',()=>{
          sfxStamp()
          dialog('NOTAR · NOTAR MIŠO','Ovjereno!',`<p><i>*TUP!*</i></p><p>„Evo pečata! Zapisano: ${player.name}, Nivo ${player.level}, Potez ${player.turn}, novčića ${player.coins}. Sad si pravno živ i na papiru!“</p>`,[['Hvala, Mišo',closePanel]])
        }]
      ])
    }
    return say('Evo ga u mom notarskom registru! Mjesto rođenja: prazno. Mjesto predaje zahtjeva: Kikinda. To ti nije isto! Drekavac je odnio opštinski pečat na staro groblje jugozapadno od Lukavca. Kad udahne za krik, brani se!',[
      ['Ovjeri i potraži drekavca',()=>{sfxStamp();advanceContract('seal',2)}]
    ])
  }
  if(role==='rest'){
    // Kafana "Lovac" — Hrnja!
    const actions=[
      ['Odmori se besplatno',()=>{heal();player.sp=maxSP();sfxMagic();closePanel();message('Odspavao si u „Lovcu“ s jednim okom otvorenim.')}],
      ['Kupi ljutu šljivovicu · 12 novčića',()=>{
        if(player.coins<12)return
        player.coins-=12;player.rakija=(player.rakija||0)+1;sfxCoin();closePanel();message('Ljuta šljivovica je u torbi (+3 napada, +1 odbrane na 12 poteza).')
      }]
    ]
    if((player.krocaQuest||0)===0){
      actions.push(['Pitaj za rudnike i KROCU',()=>{
        dialog('KAFANA „LOVAC“ · HRNJA','Kult Jutanog Boga',`<p>${contracts.krocaQuest.intro}</p><small>NAGRADA · Legendarno oružje KROCA · 45 novčića · 120 iskustva</small><p></p>`,[
          ['Prihvati zadatak',()=>advanceContract('krocaQuest',1)],['Nazad',lukavacTalk]
        ])
      }])
    }
    actions.push(['Igraj Kartanje sudbine',()=>openFateCardsPrompt('Hrnja','KAFANA „LOVAC“ · HRNJA')])
    actions.push(['Požuri konobara',()=>{
      sfxKnife()
      dialog('KAFANA „LOVAC“ · HRNJA','Brži nož od usluge!',
        '<p><i>*ZING!*</i> Hrnja munjevito zabija lovački nož milimetar od tvoje krigle, ne skidajući osmijeh s lica.</p><p>„U „Lovcu“ je ubod nožem brži od usluge konobara, prijatelju! Ali za tebe — evo tura na kuću da se zagriješ.“</p>',
        [['Svaka čast, Hrnja',()=>{player.sp=maxSP();closePanel();message('Hrnja te dobro razbudio! Izdržljivost obnovljena.')}]])
    }])
    say('Dobro došao u „Lovac“! Ovdje je ubod nožem brži od usluge konobara, ali je rakija poštena. Šta piješ, putniče?',actions)
    const btns=article.querySelectorAll('button')
    if(btns[1])btns[1].disabled=player.coins<12
    return
  }
  if(role==='devRest'){
    return say('U Deathvetku se gosti ne tjeraju gladni. Odmori se uz naš čaj od šumskog bilja!',[
      ['Odmori se',()=>{heal();player.sp=maxSP();sfxMagic();closePanel();message('Zdravlje i snaga obnovljeni u Deathvetku.')}],
      ['Kupi napitak · 4 novčića',()=>{if(player.coins<4)return;player.coins-=4;player.potions++;sfxCoin();closePanel();message('Napitak je u torbi.')}]
    ])
  }
  if(role==='camdze'){
    // Restoran Čamdže — ONLY sells fried fish + fishing quest "Kralj Modračkog jezera"!
    const q=contracts.camdzeQuest,stage=player.camdzeQuest||0
    const hasPike=(player.pike||0)>=1,hasCat=(player.catfish||0)>=1,hasGold=(player.goldenCarp||0)>=1
    const allCaught=hasPike&&hasCat&&hasGold
    const actions=[
      ['Kupi prženu ribu · 7 novčića (+22 zdravlja)',()=>{
        if(player.coins<7)return
        player.coins-=7;player.friedFish=(player.friedFish||0)+1
        sfxCoin();closePanel();message('Vruća pržena riba iz Čamdžeta je u torbi (+22 zdravlja)!')
      }]
    ]
    let extra=''
    if(stage===0){
      actions.push(['Zadatak: Kralj Modračkog jezera',()=>{
        dialog('RESTORAN ČAMDŽE · GAZDA ČAMDŽE',q.title,`<p>${q.intro}</p><small>NAGRADA · ${q.coins} novčića · ${q.xp} iskustva · 3× Pržena riba · Čamdžina ribarska tajna (+1 mudrosti i lakše pecanje)</small><p></p>`,[
          ['Prihvati zadatak',()=>{
            advanceContract('camdzeQuest',1)
            message('Dobili ste zadatak! Stani na obalu Modračkog jezera i klikni „Pecaj“.')
          }],
          ['Kasnije',lukavacTalk]
        ])
      }])
    }else if(stage===1||stage===2){
      extra=`<div class="order"><small>KRALJ MODRAČKOG JEZERA</small><p style="margin:4px 0 0">Štuka: <b>${Math.min(1,player.pike||0)}/1</b> · Som: <b>${Math.min(1,player.catfish||0)}/1</b> · Zlatni šaran: <b>${Math.min(1,player.goldenCarp||0)}/1</b></p></div>`
      if(allCaught){
        actions.push(['Predaj ulov Gazdi Čamdžetu',()=>{
          player.pike=Math.max(0,(player.pike||0)-1)
          player.catfish=Math.max(0,(player.catfish||0)-1)
          player.goldenCarp=Math.max(0,(player.goldenCarp||0)-1)
          player.camdzeQuest=3;player.camdzeBlessing=true;player.story=null
          player.coins+=q.coins;player.friedFish=(player.friedFish||0)+3
          gain(q.xp);sfxCoin();sfxQuestDone();hud();save()
          itemFanfare(icons.friedFish,'3× Pržena riba');itemFanfare(icons.goldenCarp,'Čamdžina ribarska tajna')
          dialog('RESTORAN ČAMDŽE · GAZDA ČAMDŽE','Kralj Modračkog jezera!',`<p>${q.ending}</p><small>NAGRADA · +${q.coins} novčića · +${q.xp} iskustva · +3 Pržene ribe · Čamdžina ribarska tajna</small>`,[['Hvala, Čamdže!',closePanel]])
        }])
      }else{
        actions.push(['Prati ribarski zadatak',()=>{player.story='camdzeQuest';closePanel();leaveRoom()}])
      }
    }
    const greeting=stage===3
      ?'Dobro došao nazad, kralju Modračkog jezera! Tava cvrči, pržena riba je vrela — ovdje ionako ne pravimo ništa drugo!'
      :'Dobro došao u Restoran Čamdže! Na meniju imamo samo jednu stvar — svježe prženu ribu s našeg jezera. Najbolja u cijeloj Bosnaei!'
    dialog('RESTORAN ČAMDŽE · OBALA MODRAČKOG JEZERA','Gazda Čamdže',`<p>„${greeting}“</p>${extra}<p>Novčići: ${player.coins} · Pržena riba u torbi: ${player.friedFish||0}</p>`,[...actions,['Zbogom',closePanel]])
    const firstBtn=article.querySelector('button')
    if(firstBtn)firstBtn.disabled=player.coins<7
    return
  }
  if(role==='herbs'){
    // Travarka Zora — Potions + "Otrov Bijelog Mora" quest!
    const q=contracts.bijeloQuest,stage=player.bijeloQuest||0
    const claws=player.krecnjakClaw||0
    const actions=[
      ['Kupi napitak · 4 novčića',()=>{
        if(player.coins<4)return
        player.coins-=4;player.potions++;sfxCoin();closePanel();chime(510,.5)
      }]
    ]
    let extra=''
    if(stage===0){
      actions.push(['Zadatak: Otrov Bijelog Mora',()=>{
        dialog('BILJNA APOTEKA · TRAVARKA ZORA',q.title,`<p>${q.intro}</p><small>NAGRADA · ${q.coins} novčića · ${q.xp} iskustva · 3× Napitak · Zorina protivotrovna hamajlija (+15 zdravlja i otpornost na efekte)</small><p></p>`,[
          ['Prihvati zadatak',()=>advanceContract('bijeloQuest',1)],
          ['Kasnije',lukavacTalk]
        ])
      }])
    }else if(stage===1||stage===2){
      extra=`<div class="order"><small>OTROV BIJELOG MORA</small><p style="margin:4px 0 0">Krečnjačka kliješta: <b>${Math.min(3,claws)}/3</b></p></div>`
      if(claws>=3){
        actions.push(['Predaj 3 Krečnjačka kliješta',()=>{
          player.krecnjakClaw=Math.max(0,claws-3)
          player.bijeloQuest=3;player.zoraCharm=true;player.story=null
          player.coins+=q.coins;player.potions+=3
          player.hp=Math.min(maxHP(),player.hp+15)
          gain(q.xp);sfxCoin();sfxMagic();sfxQuestDone();hud();save()
          itemFanfare(icons.potion,'3× Napitak zdravlja');itemFanfare(icons.stone,'Zorina protivotrovna hamajlija')
          dialog('BILJNA APOTEKA · TRAVARKA ZORA','Protivotrov gotov!',`<p>${q.ending}</p><small>NAGRADA · +${q.coins} novčića · +${q.xp} iskustva · +3 Napitka · Zorina protivotrovna hamajlija</small>`,[['Hvala, Zora!',closePanel]])
        }])
      }else{
        actions.push(['Prati zadatak',()=>{player.story='bijeloQuest';closePanel();leaveRoom()}])
      }
    }
    const line=stage===3
      ?'Moj protivotrov radi čuda! Od ove trave i mrtav bi ustao — a tvoja hamajlija čuva te i od lužine i od uroka.'
      :'Od ove trave i mrtav bi ustao. Mada, na starom groblju već imamo takvih.'
    dialog('BILJNA APOTEKA · TRAVARKA ZORA','Travarka Zora',`<p>„${line}“</p>${extra}<p>Novčići: ${player.coins}</p>`,[...actions,['Zbogom',closePanel]])
    article.querySelector('button').disabled=player.coins<4
    return
  }
  const fish=role==='fish',price=fish?5:4
  say(fish?'Jutros sam išla na Bistaračko jezero. Smuđ je svjež. Ako ti šta šapne, ne odgovaraj.':'Od ove trave i mrtav bi ustao. Mada, na starom groblju već imamo takvih.',[
    [`Kupi ${fish?'smuđa':'napitak'} · ${price} novčića`,()=>{
      player.coins-=price;player[fish?'fish':'potions']++;sfxCoin();closePanel();chime(510,.5)
    }]
  ])
  article.querySelector('button').disabled=player.coins<price
}

function visitSite(o){
  if(o===wagon||o===returnWagon||o===deathvetakWagon){
    const from=o===wagon?'lug':o===returnWagon?'lukavac':'deathvetak'
    if(from==='lug'&&!wagonUnlocked())return message('Prvo vrati crkveno zvono Milutinu.')
    const dests=[]
    if(from!=='lukavac')dests.push(['Kreni u Lukavac (besplatno)',()=>startWagonRide(from,'lukavac')])
    if(from!=='lug')dests.push(['Kreni u Donji Lug (besplatno)',()=>startWagonRide(from,'lug')])
    if(from!=='deathvetak'&&deathvetakWagonUnlocked())dests.push(['Kreni u Deathvetak (besplatno)',()=>startWagonRide(from,'deathvetak')])
    dests.push(['Ostani',closePanel])
    const line=from==='deathvetak'
      ?'Načelnik Dževad plaća kočiju iz Deathvetka kad god zaželiš! Kud idemo danas, junačino?'
      :from==='lug'
        ?'Kad ugledaš dim iz krečana, stigli smo u Lukavac. Tamo i drekavac ima kućni broj, a načelnik Dževad priča samo o Deathvetku. Sjedaj!'
        :'Kud vozimo danas? Drži šešir — ovi putevi znaju svaku rupu.'
    dialog('KOČIJAŠ RISTO',o.name,`<p>„${line}“</p>`,dests)
  }else if(o.mine){
    enterMinePrompt(o.mine)
  }else if(o===fortuneSite){
    const cost=player.fortuneUsed?6:0
    dialog('MACAN MARIJA · GATARA SENIJA','Proročanstvo uz vatru',
      `<p>„Dobro došao u naš šareni kvart Macan Mariju! Svirka grije noć, a karte vide put pred tobom. Želiš li da ti pogledam u sudbinu i dam blagoslov za borbu?“</p><p>${cost?`Cijena: ${cost} novčića · Novčići: ${player.coins}`:'Prvo proročanstvo je na kuću!'}</p>`,[
      [cost?`Proročanstvo · ${cost} novčića`:'Primi proročanstvo besplatno',()=>{
        if(player.coins<cost)return
        player.coins-=cost;player.fortuneUsed=true
        player.buffTurns=15;player.buffAtk=2;player.buffDef=2
        if(cost)sfxCoin();sfxMagic()
        const lines=[
          '„Vidim čelik iz Lukavca i sjaj ugljene prašine. Ruka će ti biti čvrsta!“',
          '„Čuvaj se krika sa starog groblja — ali štit će ti izdržati!“',
          '„U dubini rudnika čeka te alat jači od mača. Ne okreći leđa Jutanom!“'
        ]
        dialog('MACAN MARIJA · GATARA SENIJA','Blagoslov karata',`<p>${pick(lines)}</p><p>Dobio si blagoslov (+2 napada, +2 odbrane na 15 poteza).</p>`,[['Hvala, Senija',closePanel]])
      }],['Igraj Kartanje sudbine',()=>openFateCardsPrompt('Gatara Senija','MACAN MARIJA · GATARA SENIJA')],['Kasnije',closePanel]])
    if(cost)article.querySelector('button').disabled=player.coins<cost
  }else if(o===spring){
    if(player.water!==1)return message(!player.water?'Tragovi vode prema vjetrenjači u Lukavcu.':player.water===2?'Vodonoj je izašao iz dubine.':'Voda opet teče.')
    dialog('VODONOJ',o.name,'<p>„Jedna riba, jedna rijeka. Ili ćeš i ti da mi nacrtaš ručak?“</p><p>Smuđa možeš upecati ili kupiti kod Jele u Lukavcu.</p>',[
      ['Ponudi smuđa',()=>{player.fish--;if(!player.fish&&consume==='fish')consume=null;advanceContract('water',3)}],
      ['Izazovi Vodonoja',()=>advanceContract('water',2)],['Vrati se kasnije',closePanel]])
    article.querySelector('button').disabled=!player.fish
  }else if(player.dance===1)stoneRiddle(0)
  else message(player.dance?'Kamenje tiho pjeva.':'U kamenu je urezano ime oca Teofila.')
}

function stoneRiddle(step){
  const verse=['Korijen','Grana','Nebo']
  dialog('VILINO KOLO','Tri kamena',`<p>Iz trave dopire šapat: „Čime počinje pjesma stabla?“</p><p>${verse.slice(0,step).join(' · ')} …</p>`,
    [2,0,1].map(i=>[verse[i],()=>{
      if(i!==step){closePanel();chime(97,.8);message('Kolo se rasulo. Pokušaj ponovo.');return}
      chime([294,370,440][step],1.5)
      if(step===2)advanceContract('dance',2)
      else stoneRiddle(step+1)
    }]))
}

function lukavacLandscape(){
  // Lukavac lime kilns / smokestacks
  for(const [x,y,height] of [[8030,3770,105],[8080,3770,137],[8360,3765,125],[8000,4115,87]]){
    place(sprite(64,160,()=>{
      box(-10,-height,20,height,ink)
      for(let j=0;j<height;j+=4){
        for(let i=-9;i<8;i+=6)box(i,-height+j,5,3,i<0?'#955438':'#633825')
        if(j%24===0)box(-11,-height+j,22,3,'#393233')
      }
      box(-12,-height-3,24,5,'#43332b');box(-11,-height-3,22,1,'#c29473')
      masonry(-21,-38,42,38)
      oval(0,-13,12,15,ink);box(-12,-13,25,13,ink)
      oval(0,-10,9,11,'#be411a');box(-9,-10,19,9,'#ff972c')
      for(let i=-10;i<=10;i+=5)box(i,-20,2,20,ink)
      glow(0,-10,26,'#ff702676')
    }),x,y,21,26)
    smoke.push([x,y-height-3])
    fires.push([x,y-6])
  }
  // Lukavac market stalls, trees, torches & gate towers
  for(const side of [-1,1]){
    for(let i=0;i<10;i++)place(trees[12+i%6],8200+side*(66+i*22),3665+i%3*7,5,6)
    for(const y of [3860,4045]){
      place(sprite(92,72,()=>{
        for(const j of [-34,31])box(j,-39,4,38,wood)
        box(-38,-15,76,15,wood)
        for(let i=-35;i<35;i+=6){
          box(i,-13,5,11,'#825532')
          oval(i,-17,3,3,pick(['#c77828','#9f3a22','#73813d']))
        }
        for(let i=-4;i<=4;i++){
          const color=i%2?'#d7bc82':side>0?'#773638':'#365253'
          box(i*9-4,-45,9,14,color);oval(i*9,-31,4,4,color)
        }
        box(-41,-47,83,3,wood)
      }),8200+side*118,y,36,17)
    }
    for(const x of [8200+side*53,8200+side*220]){
      torch(x,3900);torch(x,4000)
    }
  }
  const gateImg=sprite(86,134,()=>{
    masonry(-24,-79,48,79);box(-29,-88,58,21,wood)
    for(let j=-24;j<=24;j+=12)box(j,-86,5,14,ink)
    roof(0,-120,72,34,32,true)
    poly('#78282b',-10,-68,10,-68,10,-22,0,-13,-10,-22)
    line(-7,-50,7,-36,gold,2);line(7,-50,-7,-36,gold,2)
    box(-1,-58,2,31,gold)
  })
  for(const x of [7780,8620])for(const y of [3870,4030]){
    place(gateImg,x,y,24,24)
    torch(x+28,y)
  }
  // Staro groblje — SW corner from Lukavac (7160, 4760)
  const tombImg=sprite(28,42,()=>{
    masonry(-7,-22,15,22);box(-3,-19,6,12,ink);box(-5,-16,10,2,ink)
    oval(0,-2,11,3,'#404531')
  })
  for(let i=0;i<30;i++){
    const x=7020+i%10*32,y=4640+Math.floor(i/10)*42+rnd(10)
    place(tombImg,x,y)
  }
  fence(7000,4840,14);torch(7090,4730);torch(7230,4730)

  // Macan Marija — vibrant tent quarter SE of Lukavac (8860, 4350)
  for(const [tx,ty,col1,col2] of [
    [8770,4285,'#a33530','#e0b86b'],
    [8945,4290,'#2c6b66','#e0b86b'],
    [8780,4425,'#6b376e','#d9a659'],
    [8955,4420,'#9e5524','#d7c089']
  ]){
    place(sprite(86,74,()=>{
      poly(ink,-36,0,0,-58,36,0)
      poly(col1,-33,-2,0,-54,33,-2)
      poly(col2,-16,-2,0,-54,16,-2)
      poly('#141010',-10,-2,0,-28,10,-2)
      box(-2,-62,4,8,gold);oval(0,-63,3,3,'#ffdf7e')
    }),tx,ty,28,18)
  }
  // Bonfire & festive torches in Macan Marija
  fires.push([8860,4355]);smoke.push([8860,4348])
  torch(8815,4310);torch(8905,4310);torch(8815,4400);torch(8905,4400)

  // Deathvetak — SW corner village of half-monkey folk (1550, 5650)
  const devHutImg=sprite(108,118,()=>{
    box(-38,-38,76,38,'#543722')
    for(let i=-36;i<=36;i+=12)box(i,-38,3,38,wood)
    windowAt(-22,-26);windowAt(14,-26)
    poly(ink,-46,-36,0,-82,46,-36)
    poly('#6a5b2c',-43,-36,0,-78,43,-36)
    for(let i=-34;i<=34;i+=7)line(0,-76,i,-37,'#947e3d',2)
    box(-9,-22,18,22,ink);box(-7,-20,14,20,'#694124');box(3,-11,2,2,gold)
  })
  for(const [hx,hy] of [[1360,5540],[1730,5540],[1720,5750]]){
    place(devHutImg,hx,hy,38,34)
    smoke.push([hx+16,hy-80])
    torch(hx-22,hy+4)
  }
  // Deathvetak central carved forest totem & banner
  place(sprite(44,96,()=>{
    box(-7,-68,14,68,wood);box(-5,-66,10,64,'#7a5130')
    oval(0,-58,11,9,'#5d3b22');box(-5,-60,3,2,gold);box(2,-60,3,2,gold)
    poly('#256d38',-14,-44,14,-44,10,-22,-10,-22)
    box(-4,-38,8,8,gold)
  }),1550,5650,10,10)
  torch(1515,5645);torch(1585,5645)
  fence(1320,5810,9);fence(1600,5810,9)

  // Huskići — roadside axe-bandit camp (3750, 2350)
  const banditTent=sprite(80,68,()=>{
    poly(ink,-34,0,-2,-52,34,0)
    poly('#4a201c',-31,-2,-2,-48,31,-2)
    poly('#2b2523',-10,-2,-2,-48,14,-2)
    poly('#120d0c',-9,-2,0,-24,9,-2)
    line(-30,-2,-2,-48,'#7c3a2d',2);box(-3,-54,4,6,'#5c3c22')
  })
  for(const [tx,ty] of [[3665,2275],[3835,2285]])place(banditTent,tx,ty,26,16)
  // Sharpened roadside stakes & bandit supply barrels
  const stakeImg=sprite(34,36,()=>{
    for(const sx of [-10,0,10]){
      line(sx,0,sx+(sx<0?-4:sx>0?4:0),-22,ink,5)
      line(sx,0,sx+(sx<0?-4:sx>0?4:0),-22,'#5e3b22',3)
      box(sx+(sx<0?-5:sx>0?3:-1),-24,3,4,'#b89364')
    }
    box(-13,-8,26,3,wood)
  })
  for(const [sx,sy] of [[3655,2395],[3845,2395],[3750,2248]])place(stakeImg,sx,sy,13,6)
  const banditLootPile=sprite(36,28,()=>{
    box(-14,-14,16,14,ink);box(-13,-13,14,12,'#6b4223');box(-13,-9,14,2,'#2c3035')
    oval(7,-6,7,8,wood);box(2,-10,10,2,ink);box(2,-4,10,2,ink)
    line(-4,-16,12,-24,'#7a512b',2);poly('#9aaab2',8,-25,15,-23,14,-16,8,-19)
  })
  place(banditLootPile,3705,2288,12,8);place(banditLootPile,3798,2296,12,8)
  // Campfire ring right beside the road in Huskići
  fires.push([3752,2316]);smoke.push([3752,2308])
  torch(3690,2312);torch(3815,2318)

  // Restoran Čamdže lakeside fishing terrace, drying nets, lanterns & moored boats on Modračko jezero!
  const netRack=sprite(46,42,()=>{
    box(-18,-32,3,32,wood);box(15,-32,3,32,wood);box(-20,-32,40,3,'#9e7346')
    for(let i=-15;i<=15;i+=5)line(i,-30,i+2,-5,'#d4c6a199',1)
    for(let y=-26;y<=-8;y+=5)line(-16,y,16,y+2,'#c7b89288',1)
    for(const fx of [-8,5])oval(fx,-16,4,2,'#96b8ab')
  })
  place(netRack,8945,5220,16,6);place(netRack,9085,5170,16,6)
  const lakeTable=sprite(36,28,()=>{
    oval(0,-4,14,7,wood);oval(0,-6,13,6,'#966338')
    oval(-3,-7,5,2,'#d9842b');oval(5,-6,3,2,'#c99c4e')
  })
  place(lakeTable,8968,5250,12,6);place(lakeTable,9058,5240,12,6)
  torch(8960,5195);torch(9070,5195);torch(9092,5255)
  smoke.push([9046,5094])

  // Doložaj mountain katun (shepherd huts, stone goat pen, mountain hearth & hay bales)
  const katunImg=sprite(98,108,()=>{
    masonry(-36,-34,72,34)
    windowAt(-19,-24);windowAt(11,-24)
    poly(ink,-44,-33,0,-74,44,-33)
    poly('#524c44',-41,-33,0,-70,41,-33)
    for(let i=-32;i<=32;i+=8)line(0,-68,i,-34,'#7a7368',2)
    box(-8,-20,16,20,ink);box(-6,-18,12,18,'#6b4426');box(3,-10,2,2,gold)
  })
  place(katunImg,9135,525,36,30)
  smoke.push([9152,450])
  torch(8822,510);torch(9102,530)
  // Wooden & stone goat pen (tor) on the Doložaj slope
  fence(8890,695,8);fence(8890,625,3);fence(9016,625,3)
  fires.push([8975,565]);smoke.push([8975,556])
  const hayBale=sprite(26,22,()=>{
    oval(0,-6,11,7,ink);oval(0,-6,10,6,'#c29848')
    for(let i=-7;i<=7;i+=3)line(i,-11,i,-1,'#8a6324',1)
    box(-9,-6,18,2,'#5e3d1e')
  })
  for(const [hx,hy] of [[8905,535],[8926,542],[9085,555],[8935,660]])place(hayBale,hx,hy,9,5)

  // Wheat fields scattered across fertile valleys (pooled wheat tuft sprite!)
  const wheatImg=sprite(18,18,()=>{
    for(let k=0;k<8;k++){
      const a=rnd(12)-6,b=-rnd(6)
      line(a,b,a+1,b-8,'#918039');box(a+1,b-10,2,4,'#dfb757')
    }
  })
  for(const [x,y] of [[940,1870],[1970,2340],[3150,2100],[4680,2560],[7320,3500],[8480,3540],[7820,4250],[1780,5420]]){
    fence(x,y,7)
    for(let i=0;i<16;i++)place(wheatImg,x+10+i%8*13,y-14-Math.floor(i/8)*14)
  }
}

// Townsfolk in Lukavac, Macan Marija, and half-monkey villagers in Deathvetak!
const townsfolk=[
  [8080,3880,'farm'],[8340,3880,'trader'],[8065,4060,'lodge'],[8355,4060,'healer'],
  [7980,3930,'smith'],[8400,3995,'lodge'],
  // Macan Marija lively musicians & travelers
  [8830,4375,'trader'],[8905,4365,'healer']
].map(([x,y,kind])=>({x,y,img:resident(kind)}))

const deathvetakFolk=[
  {x:1480,y:5620,v:0,r:52,sp:.48,line:'„Dževad nam je obećao asfalt do proljeća!“'},
  {x:1630,y:5640,v:1,r:46,sp:.55,line:'„U Deathvetku je zrak najbolji na svijetu!“'},
  {x:1530,y:5725,v:0,r:60,sp:.42,line:'„Čuvaj se Bauka istočno od sela, komšija!“'},
  {x:1665,y:5580,v:1,r:38,sp:.61,line:'„Nema sela nad Deathvetkom!“'},
  {x:1440,y:5695,v:0,r:44,sp:.51,line:'„Pozdravi načelnika u Lukavcu!“'}
]

// Doložaj elder shepherd (quest giver) + „Bijeli jarac“ goat herding chase minigame!
const vlahElder={x:8965,y:578,name:'Vlah Rade',type:'vlah'}
const goatPenCenter={x:8960,y:662}
let strayGoats=[],bjelanNpc=null,nextAmbientGoatBleat=0,bleatingAmbientIdx=-1,bleatingAmbientUntil=0
function spawnStrayGoats(){
  const spots=[
    {id:0,x:8615,y:445,v:0,name:'Odbjegla koza'},
    {id:1,x:9375,y:410,v:1,name:'Odbjegla koza'},
    {id:2,x:9275,y:745,v:2,name:'Odbjegla koza'}
  ]
  const done=(player.vlahQuest||0)>=2?3:(player.goatsHerded||0)
  strayGoats=spots.map((s,i)=>({
    ...s,type:'strayGoat',penned:i<done,returning:false,counted:i<done,
    destX:goatPenCenter.x+(i-1)*24,destY:goatPenCenter.y+(i%2?5:-5),
    left:false,moving:false,nextBleat:now+2+i*1.8,bleatUntil:0,
    ...(i<done?{x:goatPenCenter.x+(i-1)*24,y:goatPenCenter.y+(i%2?5:-5)}:{})
  }))
}
function spawnBjelan(){
  bjelanNpc={x:9665,y:405,type:'bjelan',name:'Bijeli jarac Bjelan',rescued:false,returning:false,destX:8992,destY:660,bearDead:false,left:false,nextBleat:now+1.5}
}
function initDolozajQuest(){
  strayGoats=[];bjelanNpc=null;nextAmbientGoatBleat=now+2.5;bleatingAmbientIdx=-1;bleatingAmbientUntil=0
  if((player.vlahQuest||0)>=1)spawnStrayGoats()
  if(player.vlahQuest===2)spawnBjelan()
  if(player.vlahQuest===3||player.vlahQuest===4){
    bjelanNpc={x:8992,y:660,type:'bjelan',name:'Bijeli jarac Bjelan',rescued:true,returning:false,destX:8992,destY:660,bearDead:true,left:false,nextBleat:now+5}
  }
}
function completeStrayGoatCount(){
  player.goatsHerded=Math.min(3,(player.goatsHerded||0)+1)
  if(player.goatsHerded>=3&&player.vlahQuest===1){
    player.vlahQuest=2;player.story='vlahQuest'
    spawnBjelan()
    if(!enemies.some(m=>m.contract==='vlahQuest'))spawnContractBoss('vlahQuest')
    sfxQuestDone()
    message('Sve 3 odbjegle koze se vraćaju u tor! Sad spasi Bijelog jarca Bjelana na istočnoj litici!')
  }
  hud();save()
}
function penStrayGoat(g,method='uhvatio'){
  if(g.penned||g.returning)return
  if(target===g){target=null;route=[]}
  g.bleatUntil=now+2.4
  sfxGoatBleat(g,true);chime(587,.5)
  if(method==='utjerao'){
    // Already herded right into the pen!
    g.penned=true;g.returning=false;g.moving=false
    if(!g.counted){g.counted=true;completeStrayGoatCount()}
    if(player.vlahQuest===1)message(`Odbjegla koza je ušla u tor (${player.goatsHerded}/3)!`)
  }else{
    // Caught by clicking! Animate the goat running swiftly back to the Tor pen!
    g.returning=true;g.moving=true
    if(!g.counted){g.counted=true;completeStrayGoatCount()}
    if(player.vlahQuest===1)message(`Uhvatio si kozu! Trči nazad prema toru (${player.goatsHerded}/3)!`)
  }
}
function rescueBjelan(){
  if(!bjelanNpc||bjelanNpc.rescued||bjelanNpc.returning)return
  if(enemies.some(m=>m.contract==='vlahQuest')){
    message('Prvo otjeraj planinskog medvjeda koji čuva Bjelana!')
    return
  }
  bjelanNpc.returning=true
  player.vlahQuest=3;player.story='vlahQuest'
  chime(523,.9,.1);chime(659,1.1,.08);sfxGoatBleat(bjelanNpc,true);sfxQuestDone()
  message('Bijeli jarac Bjelan je spašen i trči nazad u tor! Vrati se Vlahu Radetu!')
  hud();save()
}
function updateDolozajQuest(dt){
  if(activeDungeon)return
  // Ambient Doložaj goat bleats ("Meee!") for lively mountain atmosphere!
  if(typeof inDolozaj==='function'&&inDolozaj(player.x,player.y)>.12&&now>=nextAmbientGoatBleat){
    nextAmbientGoatBleat=now+3.4+Math.random()*3.4
    let bestIdx=-1,bestD=380,bestPos=null
    for(const [i,g] of dolozajGoats.entries()){
      const ph=now*g.sp+g.ph
      const gx=g.x+Math.sin(ph)*g.rx,gy=g.y+Math.cos(ph*.78)*g.ry
      const d=distance(player,{x:gx,y:gy})
      if(d<bestD&&(Math.random()<.45||bestIdx<0)){bestD=d;bestIdx=i;bestPos={x:gx,y:gy}}
    }
    if(bestPos){
      bleatingAmbientIdx=bestIdx;bleatingAmbientUntil=now+1.9
      sfxGoatBleat(bestPos)
    }
  }
  // Update stray goats: returning goats sprint smoothly back into the Tor; free goats actively evade the player!
  for(const g of strayGoats){
    if(g.returning){
      const dx=g.destX-g.x,dy=g.destY-g.y,dist=Math.hypot(dx,dy)
      const step=138*dt
      if(dist<=step){
        g.x=g.destX;g.y=g.destY;g.returning=false;g.penned=true;g.moving=false
        sfxGoatBleat(g)
      }else{
        g.x+=dx/dist*step;g.y+=dy/dist*step;g.left=dx<0;g.moving=true
      }
      continue
    }
    if(g.penned||player.vlahQuest!==1)continue
    if(now>=g.nextBleat){
      g.nextBleat=now+4.2+Math.random()*3.2
      if(distance(player,g)<420){g.bleatUntil=now+1.8;sfxGoatBleat(g)}
    }
    const d=distance(player,g)
    if(d<155&&d>1){
      // Actively flee in the opposite direction away from the player!
      let fx=(g.x-player.x)/d,fy=(g.y-player.y)/d
      // Gently steer along mountain rim walls so goats don't get stuck in corners
      if(g.x<8480&&fx<0)fx=.4
      if(g.x>9660&&fx>0)fx=-.4
      if(g.y<340&&fy<0)fy=.4
      if(g.y>860&&fy>0)fy=-.4
      const fl=Math.hypot(fx,fy)||1
      const spd=44
      const nx=Math.max(8430,Math.min(9700,g.x+fx/fl*spd*dt))
      const ny=Math.max(310,Math.min(890,g.y+fy/fl*spd*dt))
      if(lake(nx,ny)>=1.05){g.x=nx;g.y=ny;g.left=fx<0;g.moving=true}
      if(target===g&&(!route.length||distance(route.at(-1),g)>24))route=pathTo(g)
      if(now>=g.bleatUntil&&Math.random()<.025){g.bleatUntil=now+1.8;sfxGoatBleat(g)}
    }else{
      g.moving=false
    }
    if(distance(g,goatPenCenter)<64)penStrayGoat(g,'utjerao')
  }
  // Animate Bijeli jarac Bjelan sprinting joyfully back to the Tor once rescued!
  if(bjelanNpc){
    if(bjelanNpc.returning){
      const dx=bjelanNpc.destX-bjelanNpc.x,dy=bjelanNpc.destY-bjelanNpc.y,dist=Math.hypot(dx,dy)
      const step=145*dt
      if(dist<=step){
        bjelanNpc.x=bjelanNpc.destX;bjelanNpc.y=bjelanNpc.destY
        bjelanNpc.returning=false;bjelanNpc.rescued=true
        chime(659,.6,.06);sfxGoatBleat(bjelanNpc)
      }else{
        bjelanNpc.x+=dx/dist*step;bjelanNpc.y+=dy/dist*step;bjelanNpc.left=dx<0
      }
    }else if(!bjelanNpc.rescued&&now>=bjelanNpc.nextBleat){
      bjelanNpc.nextBleat=now+4+Math.random()*3
      if(distance(player,bjelanNpc)<420){sfxGoatBleat(bjelanNpc);chime(698,.45,.04)}
    }
  }
}
function talkVlah(){
  const q=contracts.vlahQuest,stage=player.vlahQuest||0
  sfxGreet('vlahHut')
  const restBtn=['Odmori kraj vatre (besplatno)',()=>{heal();player.sp=maxSP();sfxMagic();closePanel();message('Odspavao si uz planinsku vatru na Doložaju.')}]
  if(stage===0){
    dialog('DOLOŽAJ · VLAH RADE',q.title,`<p>${q.intro}</p><small>JEDINSTVENA NAGRADA · Vjerni pas Šarplaninac „Brundo“ (prati te na putu, laje na opasnost i kopa novčiće)</small><p></p>`,[
      ['Pomozi Vlahu Radetu',()=>advanceContract('vlahQuest',1)],
      restBtn,
      ['Kasnije',closePanel]
    ])
  }else if(stage===1){
    const have=player.goatsHerded||0
    dialog('DOLOŽAJ · VLAH RADE',q.title,`<p>„Vratio si <b>${have}/3</b> odbjegle koze u tor! Bježe u suprotnom smjeru kad im priđeš — potjeraj ih prema toru ili ih sustigni i uhvati da same otrče kući!“</p>`,[
      ['Prati zadatak',()=>{player.story='vlahQuest';closePanel()}],
      restBtn,
      ['Zbogom',closePanel]
    ])
  }else if(stage===2){
    dialog('DOLOŽAJ · VLAH RADE',q.title,'<p>„Svaka čast za koze! Ali moj Bijeli jarac Bjelan je još na istočnoj litici sa medenicom, a uz njega vreba planinski medvjed! Čuvaj se i vrati mi Bjelana!“</p>',[
      ['Prati zadatak',()=>{player.story='vlahQuest';closePanel()}],
      restBtn,
      ['Zbogom',closePanel]
    ])
  }else if(stage===3){
    dialog('DOLOŽAJ · VLAH RADE',q.title,`<p>${q.ending}</p><small>JEDINSTVENA NAGRADA · Vjerni pas Šarplaninac „Brundo“</small><p></p>`,[
      ['Primi Šarplaninca Brunda',()=>{
        player.vlahQuest=4;player.story=null;player.hasDog=true
        resetDog()
        sfxDogBark(player);sfxQuestDone();dress();hud();save();closePanel()
        itemFanfare(dogSprites[0],'Šarplaninac Brundo')
        message('Vjerni Šarplaninac Brundo ti se pridružio na Popovom Putu!')
      }]
    ])
  }else{
    const hasStaff=player.owned.includes('shepherdStaff')
    const staffBtn=['Kupi Čobanski štap · 48 novčića',()=>{
      if(player.coins<48||player.owned.includes('shepherdStaff'))return
      player.coins-=48;player.owned.push('shepherdStaff');player.sword='shepherdStaff'
      sfxCoin();sfxEquip('shepherdStaff');dress();save();hud()
      itemFanfare(icons.shepherdStaff,'Čobanski štap')
      closePanel();message('Čobanski štap je opremljen: +7 napada, +10 brzine i +1 izdržljivosti po potezu!')
    }]
    dialog('DOLOŽAJ · VLAH RADE','Vlahova sirana',`<p>„Medenica zvoni, stado mirno pase! Hoćeš li svježeg planinskog kozjeg sira (+18 zdravlja i +2 izdržljivosti) za put?“</p>${hasStaff?'':'<p class="recipe">„A vidim da ti valja i štap. Moj stari <b>Čobanski štap</b> od drijenka — lak u ruci, brz na nozi, a dah ti nikad ne fali (+7 napada · +1 odbrane · +10 brzine · +1 izdržljivosti po potezu).“</p>'}<p>Novčići: ${player.coins} · Kozji sir u torbi: ${player.goatCheese||0}</p>`,[
      ['Kupi planinski kozji sir · 6 novčića',()=>{
        if(player.coins<6)return
        player.coins-=6;player.goatCheese=(player.goatCheese||0)+1
        sfxCoin();save();hud();talkVlah()
      }],
      ...(hasStaff?[]:[staffBtn]),
      [player.hasDog?'Ostavi Šarplaninca kod stada':'Povedi Šarplaninca Brunda sa sobom',()=>{
        player.hasDog=!player.hasDog
        if(player.hasDog){resetDog();sfxDogBark(player)}
        save();hud();talkVlah()
      }],
      restBtn,
      ['Zbogom',closePanel]
    ])
    const btns=article.querySelectorAll('button')
    if(btns[0])btns[0].disabled=player.coins<6
    if(!hasStaff&&btns[1])btns[1].disabled=player.coins<48
  }
}

// Doložaj mountain shepherds ("Vlah") and roaming highland goats!
const dolozajVlahs=[
  {x:9150,y:620,v:1,r:72,sp:.38,name:'Vlah',line:'„Nema ljepšeg pašnjaka od našeg Doložaja!“'},
  {x:8740,y:630,v:2,r:68,sp:.35,name:'Vlah',line:'„Na Doložaju se koze penju đe ni orao ne slijeće.“'},
  {x:9380,y:510,v:0,r:76,sp:.4,name:'Vlah',line:'„Čuvaj se planinskih medvjeda niz padinu, putniče!“'}
]
const dolozajGoats=[
  {x:8950,y:655,v:0,rx:44,ry:20,sp:.62,ph:0},
  {x:8985,y:668,v:1,rx:38,ry:18,sp:.55,ph:1.4},
  {x:8925,y:648,v:2,rx:35,ry:16,sp:.7,ph:2.8},
  {x:8810,y:575,v:0,rx:72,ry:32,sp:.58,ph:.7},
  {x:8760,y:680,v:2,rx:65,ry:34,sp:.66,ph:2.1},
  {x:9060,y:615,v:1,rx:58,ry:28,sp:.6,ph:3.5},
  {x:9210,y:575,v:0,rx:75,ry:36,sp:.52,ph:4.2},
  {x:9310,y:475,v:2,rx:68,ry:28,sp:.64,ph:5.1},
  {x:9460,y:545,v:1,rx:78,ry:35,sp:.56,ph:1.9},
  {x:9120,y:435,v:0,rx:62,ry:24,sp:.61,ph:3.9},
  {x:8650,y:535,v:1,rx:68,ry:30,sp:.59,ph:2.6},
  {x:9280,y:690,v:2,rx:70,ry:34,sp:.63,ph:4.8}
]
function drawDolozaj(visible){
  // Highlight goat pen drop-zone while herding stray goats!
  if(player.vlahQuest===1&&visible(goatPenCenter.x,goatPenCenter.y)){
    ring(goatPenCenter.x,goatPenCenter.y,58+Math.sin(now*3)*3,'#ffd86b99')
    label(goatPenCenter.x,goatPenCenter.y-36,`Tor za koze (${player.goatsHerded||0}/3)`,gold,9)
  }
  // Ambient goats
  for(const [i,g] of dolozajGoats.entries()){
    const phase=now*g.sp+g.ph
    const gx=g.x+Math.sin(phase)*g.rx,gy=g.y+Math.cos(phase*.78)*g.ry
    if(!visible(gx,gy))continue
    oval(gx,gy,10,3.5,'#07070677')
    const moving=Math.abs(Math.cos(phase))>.22
    const frame=moving?Math.floor(now*7+i)%4:0
    blit(goatSprites[g.v][frame],gx,gy,Math.cos(phase)>0)
    if(i===bleatingAmbientIdx&&now<bleatingAmbientUntil){
      label(gx,gy-30,'Meee!','#f7f4dc',8)
    }
  }
  // Stray quest goats (evasive chase + fast animated sprint back to the Tor!)
  for(const g of strayGoats){
    if(!visible(g.x,g.y))continue
    oval(g.x,g.y,11,4,'#07070688')
    if(!g.penned&&!g.returning){
      ring(g.x,g.y,16+Math.sin(now*5)*2,'#ffd86b')
      glow(g.x,g.y-12,20,'#ffd86b44')
    }
    const frame=g.returning?Math.floor(now*15)%4:g.moving?Math.floor(now*10)%4:0
    blit(goatSprites[g.v][frame],g.x,g.y,!g.left)
    if(g.returning)label(g.x,g.y-33,'Meee! → Tor','#fff2b8',8)
    else if(!g.penned)label(g.x,g.y-33,now<g.bleatUntil?'Odbjegla koza · Meee!':'Odbjegla koza','#ffe89c',8)
  }
  // Bijeli jarac Bjelan with golden horns & brass Medenica bell!
  if(bjelanNpc&&visible(bjelanNpc.x,bjelanNpc.y)){
    const bx=bjelanNpc.x,by=bjelanNpc.y
    oval(bx,by,12,4,'#07070688')
    if(!bjelanNpc.rescued&&!bjelanNpc.returning)ring(bx,by,18+Math.sin(now*4)*2,gold)
    const frame=bjelanNpc.returning?Math.floor(now*15)%4:bjelanNpc.rescued?0:Math.floor(now*5)%4
    blit(bjelanSprites[frame],bx,by,bjelanNpc.returning?!bjelanNpc.left:bx<player.x)
    label(bx,by-38,bjelanNpc.returning?'Bjelan → Tor!':bjelanNpc.rescued?'Bjelan (u toru)':'Bijeli jarac Bjelan',gold,9)
  }
  // Interactive Elder Shepherd Vlah Rade
  if(visible(vlahElder.x,vlahElder.y)){
    oval(vlahElder.x,vlahElder.y,14,4.5,'#07070699')
    blit(vlahFolk[0][0],vlahElder.x,vlahElder.y+Math.sin(now*2.2)*.6,vlahElder.x>player.x)
    label(vlahElder.x,vlahElder.y-50,'Vlah Rade',hover===vlahElder?'#fff':'#ffe7a8',9)
    if((player.vlahQuest||0)===0||player.vlahQuest===3)label(vlahElder.x,vlahElder.y-62,'!',gold,11)
  }
  // Patrolling ambient Vlah shepherds
  for(const [i,v] of dolozajVlahs.entries()){
    const phase=now*v.sp+i*1.9
    const vx=v.x+Math.sin(phase)*v.r,vy=v.y+Math.cos(phase*.65)*20
    if(!visible(vx,vy))continue
    oval(vx,vy,12,4,'#07070688')
    const frame=Math.floor(now*5+i)%4
    blit(vlahFolk[v.v][frame],vx,vy,Math.cos(phase)<0)
    label(vx,vy-47,v.name,'#efe2bd',8)
    if(distance(player,{x:vx,y:vy})<120&&Math.floor(now/4.5+i)%3===0){
      label(vx,vy-58,v.line,'#ffe8a6',8)
    }
  }
}

// Floating bones, skulls, and ribcages bobbing on the toxic white water of Bijelo More!
const bijeloBones=(()=>{
  const list=[]
  let s=5519
  const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
  for(let i=0;i<56;i++){
    const a=r()*6.28,d=i<28?(.58+r()*.33):Math.sqrt(r())*.72
    const x=bijeloMore.x+Math.cos(a)*430*d
    const y=bijeloMore.y+Math.sin(a)*290*d
    list.push({x,y,kind:i%3,phase:r()*6.28,dir:r()<.5?-1:1})
  }
  return list
})()
function drawBijeloMore(visible){
  for(const b of bijeloBones){
    if(!visible(b.x,b.y))continue
    const bob=Math.sin(now*1.9+b.phase)*1.6
    const x=b.x,y=b.y+bob
    // Caustic pale-green toxic ring around floating remains
    ring(b.x,b.y+3,11+Math.sin(now*2.4+b.phase)*2.5,'#48b88599')
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(b.dir,1)
    if(b.kind===0){
      // Floating bleached skull half-submerged in toxic white water
      oval(0,-1,8,7,'#2c3834');oval(0,-2,6,5,'#f5f3e8')
      box(-4,-2,2,2,'#141c19');box(1,-2,2,2,'#141c19')
      box(-1,0,1,2,'#242f2b');box(-4,2,7,2,'#d0cfc2')
      for(let tx=-3;tx<=2;tx+=2)box(tx,2,1,2,'#34403c')
    }else if(b.kind===1){
      // Half-submerged skeletal ribcage floating on the surface
      line(-10,0,10,-1,'#2c3834',5);line(-9,-1,9,-2,'#f2efe3',2)
      for(const rx of [-6,-2,2,6]){
        line(rx,-1,rx-1,-8,'#2c3834',4);line(rx,-1,rx-1,-7,'#faf8ee',2)
      }
    }else{
      // Crossed floating femurs & vertebrae
      line(-11,2,10,-4,'#2c3834',5);line(-10,1,9,-5,'#f4f1e4',2)
      line(-7,-5,9,2,'#2c3834',5);line(-6,-6,8,1,'#e6e3d5',2)
      oval(-10,1,2,2,'#faf9f0');oval(9,-5,2,2,'#faf9f0')
    }
    // Toxic green scum bubble right next to the bones
    if(Math.sin(now*3+b.phase)>.3)oval(9,2,2.5,1.5,'#72e8a8cc')
    c.restore()
  }
}

// Gospoja by Sevap jezero throwing whole white loaves of bread + Bego swimming to collect them!
const sevapLady={x:3225,y:1020,name:'Gospoja',type:'sevapLady'}
const begoRoadPoints=[
  [800,600],[875,561],[1064,588],[1270,621],[1450,603],[1670,640],[1940,600],[1840,840],[1650,1100],
  [1810,1500],[2260,1540],[2780,1310],[3195,1020],[3560,1660],[3750,2350],[4600,2680],[5550,2820],[6650,3150],[7420,3640],[7920,3950],[8110,3960]
]
const begoSevapIdx=12
const begoSoloLines=[
  '„Tražim hljeba… treba mi još hljeba!“',
  '„Gdje ima još svježeg hljeba uz ovaj put?“',
  '„Pun mi ruksak, a opet fali još koji hljeb!“',
  '„Miriše li to negdje svjež hljeb?“'
]
const begoAskLines=[
  '„Ej, putniče! Imaš li hljeba za mene?“',
  '„Prijatelju, imaš li koji hljeb za Begu?“',
  '„Imaš li hljeba za mene? Treba mi još hljeba!“'
]
let bego=null
function resetBego(){
  bego={
    x:2260,y:1540,name:'Bego',type:'bego',
    idx:11,dir:1,left:false,mode:'road',swimming:false,
    sayText:'',sayUntil:0,nextSolo:3,askedAt:-99,loavesCollected:0,
    lastGrabThrow:-1,sevapGrabsThisVisit:0,leftSevapAt:-99
  }
}
function sevapState(){
  const period=9.4
  const cycle=now%period
  const throwIdx=Math.floor(now/period)
  const lx=sevapLady.x+105+(throwIdx%3)*24
  const ly=sevapLady.y-72-(throwIdx%2)*18
  return {period,cycle,throwIdx,lx,ly}
}
function updateBego(dt){
  if(!bego||activeDungeon)return
  const nearSevapPlayer=distance(player,sevapLady)<440
  // If player visits Sevap jezero directly while Bego is far away on the road, bring Bego onto the lakeside path!
  if(nearSevapPlayer&&bego.mode==='road'&&distance(bego,sevapLady)>380&&now-bego.leftSevapAt>25){
    bego.x=3125;bego.y=1065;bego.idx=begoSevapIdx;bego.dir=1
  }
  if(bego.mode==='sevap'){
    const {cycle,throwIdx,lx,ly}=sevapState()
    const shoreX=sevapLady.x-28,shoreY=sevapLady.y-42
    if(cycle>=1.4&&cycle<4.5&&bego.lastGrabThrow!==throwIdx){
      // Swim straight out into Sevap jezero to collect the floating loaf!
      const f=Math.min(1,(cycle-1.4)/2.7)
      bego.x=shoreX+(lx-shoreX)*f
      bego.y=shoreY+(ly-shoreY)*f
      const wasSwim=bego.swimming
      bego.swimming=f>.14
      if(bego.swimming&&!wasSwim)sfxSplash(bego,true)
      bego.left=lx<shoreX
      if(f>=.92){
        bego.lastGrabThrow=throwIdx
        bego.loavesCollected++
        bego.sevapGrabsThisVisit++
        bego.sayText='„Uhvatih ga! Moj hljeb!“'
        bego.sayUntil=now+2.6
        sfxSplash(bego,false);chime(587,.4,.05)
      }else if(f>.2&&f<.55){
        bego.sayText='„Eno hljeba! Plivam po njega!“'
        bego.sayUntil=now+1.8
      }
    }else if(cycle>=4.5&&cycle<7.6&&bego.lastGrabThrow===throwIdx){
      // Swim happily back to shore with the bread safely in his backpack!
      const f=Math.min(1,(cycle-4.5)/2.9)
      bego.x=lx+(shoreX-lx)*f
      bego.y=ly+(shoreY-ly)*f
      bego.swimming=f<.84
      bego.left=shoreX<lx
    }else{
      bego.x=shoreX;bego.y=shoreY;bego.swimming=false;bego.left=false
      // After fetching at least 1 loaf at Sevap jezero, continue along the road toward Lukavac / Donji Lug!
      if(bego.sevapGrabsThisVisit>=1&&cycle>=7.6){
        bego.mode='road';bego.swimming=false;bego.leftSevapAt=now
        bego.sevapGrabsThisVisit=0
        bego.idx=begoSevapIdx+bego.dir
        bego.sayText='„Dobar ulov hljeba! Idem dalje putem!“'
        bego.sayUntil=now+3.0
        return
      }
      if(cycle<.6){
        bego.sayText='„Još jedan hljeb, gospojo!“'
        bego.sayUntil=now+1.4
      }
    }
    return
  }
  const [tx,ty]=begoRoadPoints[bego.idx]
  const d=Math.hypot(tx-bego.x,ty-bego.y),step=dt*48
  if(d<=step){
    bego.x=tx;bego.y=ty
    // Pause at Sevap jezero shore to wait for Gospoja's loaf and swim out for it!
    if(bego.idx===begoSevapIdx&&now-bego.leftSevapAt>20){
      bego.mode='sevap';bego.sevapGrabsThisVisit=0
      bego.sayText='„Miriše hljeb na Sevap jezeru!“'
      bego.sayUntil=now+2.2
      return
    }
    bego.idx+=bego.dir
    if(bego.idx>=begoRoadPoints.length){bego.dir=-1;bego.idx=begoRoadPoints.length-2}
    else if(bego.idx<0){bego.dir=1;bego.idx=1}
  }else{
    bego.x+=(tx-bego.x)*step/d;bego.y+=(ty-bego.y)*step/d
    bego.left=tx<bego.x
  }
  // Ask the player for bread when passing by!
  const dp=distance(player,bego)
  if(dp<145&&now-bego.askedAt>8){
    bego.askedAt=now
    bego.sayText=pick(begoAskLines)
    bego.sayUntil=now+3.6
  }else if(now>=bego.nextSolo&&now>=bego.sayUntil){
    bego.nextSolo=now+6.5+Math.random()*5
    bego.sayText=pick(begoSoloLines)
    bego.sayUntil=now+3.2
  }
}
function drawBego(visible){
  if(!bego||!visible(bego.x,bego.y))return
  const {x,y,left,swimming}=bego
  if(swimming){
    ring(x,y+2,16+Math.sin(now*6)*3,'#c8f5f599')
    const frame=Math.floor(now*7)%4
    blit(begoSwim[frame],x,y+Math.sin(now*5)*1.2,left)
    label(x,y-34,'Bego (pliva!)',hover===bego?'#fff':'#fff0b5',8)
  }else{
    oval(x,y,13,4.5,'#06070699')
    const frame=bego.mode==='road'?Math.floor(now*6)%4:0
    blit(begoWalk[frame],x,y,left)
    label(x,y-50,'Bego',hover===bego?'#fff':'#fff0b5',9)
  }
  if(now<bego.sayUntil&&bego.sayText){
    const sy=swimming?y-45:y-62
    label(x,sy,bego.sayText,'#fff6c7',8)
  }
}
function talkBego(){
  sfxGreet('bego')
  const hasBread=(player.whiteBread||0)>0
  const actions=[]
  if(hasBread){
    actions.push(['Pokloni Begi hljeb (+10 novčića · +15 iskustva)',()=>{
      player.whiteBread--
      player.coins+=10;bego.loavesCollected++
      gain(15);sfxCoin();sfxMagic();hud();save();closePanel()
      message('Bego je presretan! Stavio je tvoj hljeb u ruksak (+10 novčića, +15 iskustva).')
    }])
  }
  actions.push(['Zbogom, Bego',closePanel])
  dialog('PUT DONJI LUG – LUKAVAC · BEGO','Čovjek s ruksakom punim hljeba',`
    <p>„Imaš li hljeba za mene, putniče? Tražim hljeb od Donjeg Luga do Lukavca! Pogledaj ovaj ruksak — pun ko oko, ali Begi nikad dosta hljeba!“</p>
    <p class="recipe">${hasBread?`Imaš <b>${player.whiteBread}× Hljeb</b> u torbi — Bego gleda pravo u tvoju torbu!`:'Glasina: Gospoja na obali Sevap jezera svaki dan baca cijele hljebove ribama u vodu!'}</p>`,actions)
}
function drawBreadLoaf(x,y,scale=1){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale)
  oval(0,0,8.5,4.8,ink);oval(0,0,7.5,3.8,'#c98c2c');oval(-1,-1,6,2.4,'#f5ce62')
  for(const sx of [-3,0,3])line(sx,-2.5,sx+1,1.2,'#8f5a16',1)
  c.restore()
}
function drawSevapLake(visible){
  const {x,y}=sevapLady
  if(!visible(x,y)&&!visible(x+130,y-80))return
  const {cycle,throwIdx,lx,ly}=sevapState()
  const throwing=cycle>=.2&&cycle<1.1
  const flying=cycle>=.4&&cycle<1.25
  const begoGrabbed=bego&&bego.mode==='sevap'&&bego.lastGrabThrow===throwIdx
  const floating=cycle>=1.25&&cycle<7.2&&!begoGrabbed
  const speaking=cycle>=.3&&cycle<4.2

  // Wicker basket stacked with whole white loaves beside Nana on the shore!
  oval(x-18,y+2,11,4,'#07070677')
  oval(x-18,y-4,10,7,ink);oval(x-18,y-4,9,6,'#8c5c2e')
  for(let by=-7;by<=0;by+=3)line(x-26,y+by,x-10,y+by,'#5e3a1a',1)
  drawBreadLoaf(x-20,y-10,.78);drawBreadLoaf(x-15,y-9,.78)

  // Lady standing on the shore facing northeast toward Sevap jezero
  oval(x,y,13,4.5,'#07070688')
  blit(throwing?sevapLadyThrow:sevapLadyIdle,x,y+Math.sin(now*2)*.5)
  if(!throwing&&cycle<.4)drawBreadLoaf(x+14,y-21,.92)

  // Whole white loaf of bread sailing through the air!
  if(flying){
    const f=(cycle-.4)/.85
    const bx=x+16+(lx-(x+16))*f
    const by=y-36+(ly-(y-36))*f-46*Math.sin(f*Math.PI)
    drawBreadLoaf(bx,by,1)
  }
  // Splash + whole loaf floating on Sevap jezero until Bego swims out & grabs it!
  if(floating){
    const age=cycle-1.25
    if(age<.12&&sevapLady.lastSplashThrow!==throwIdx){
      sevapLady.lastSplashThrow=throwIdx
      sfxSplash({x:lx,y:ly},true)
    }
    if(age<.65){
      const sp=age/.65
      ring(lx,ly,8+sp*28,'#e8fff8aa')
      for(let k=-2;k<=2;k++)box(lx+k*6*sp,ly-10*Math.sin(sp*Math.PI)+Math.abs(k)*2,2,2,'#e6f9ff')
    }else{
      ring(lx,ly+2,11+(age*7)%14,'#a8e8e488')
    }
    const bob=Math.sin(now*3.4)*1.6
    drawBreadLoaf(lx,ly-1+bob,.95)
    if(age>1.1&&Math.sin(now*5)>0)ring(lx+10,ly+3,5,'#d4fff688')
  }
  if(speaking){
    label(x+8,y-56,'„Sevap je nahranit ribe hljebom!“','#fff2b8',9)
  }else{
    label(x,y-49,'Gospoja','#efe2bd',8)
  }
}
function talkSevapLady(){
  sfxGreet('sevapLady')
  const last=player.gospojaLastTurn??-99
  const wait=Math.max(0,5-(player.turn-last))
  const ready=wait===0
  const body=ready
    ?'<p>„Neka, sinko, neka! Svaki dan ispečem punu korpu cijelih hljebova pa bacam u jezero. <b>Sevap je nahranit ribe hljebom!</b>“</p><p>„Samo onaj Bego vazda uskoči u vodu pa ga odnese prije riba! Evo i tebi jedan komad hljeba — ali samo jedan svakih 5 poteza, ostalo je za ribe!“</p>'
    :`<p>„Polako, sinko, tek si uzeo hljeba! Ostalo mora ribama u jezero — <b>sevap je nahranit ribe hljebom!</b>“</p><p>„Navrati opet za <b>${wait} ${wait===1?'potez':'poteza'}</b> pa će biti još jedan komad.“</p>`
  dialog('SEVAP JEZERO','Gospoja sa korpom hljeba',body,[
    [ready?'Uzmi komad hljeba (+10 zdravlja ili za Begu)':`Pričekaj još ${wait} ${wait===1?'potez':'poteza'}`,()=>{
      if(!ready)return
      player.gospojaLastTurn=player.turn
      player.whiteBread=(player.whiteBread||0)+1
      sfxMagic();save();hud();closePanel()
      message('Gospoja ti je dala komad hljeba! Sljedeći možeš uzeti za 5 poteza.')
    }],
    ['Zbogom, gospojo',closePanel]
  ])
  const btn=article.querySelector('button')
  if(btn&&!ready)btn.disabled=true
}

// Loyal Šarplaninac companion dog ("Brundo"), Wandering Peddler Ćamil, & Stranded Traveler!
let dog=null
function resetDog(){
  dog=player.hasDog?{x:player.x-28,y:player.y+12,left:false,moving:false,barkUntil:0,nextDig:now+28,lastBark:-10}:null
}
function updateDog(dt){
  if(!player.hasDog||activeDungeon){return}
  if(!dog)resetDog()
  const gx=player.x-(face>=0?26:-26),gy=player.y+10
  const d=Math.hypot(gx-dog.x,gy-dog.y)
  if(d>240){dog.x=gx;dog.y=gy;dog.moving=false}
  else if(d>14){
    const spd=Math.max(46,speed()*.96)
    const step=Math.min(d-10,spd*dt)
    dog.x+=(gx-dog.x)*step/d;dog.y+=(gy-dog.y)*step/d
    dog.left=(gx-dog.x)<0;dog.moving=true
  }else dog.moving=false
  // Bark warning when a nearby enemy aggros!
  const threat=enemies.find(m=>m.angry&&distance(m,player)<260)
  if(threat&&now-dog.lastBark>9){
    dog.lastBark=now;dog.barkUntil=now+2.2;sfxDogBark(dog)
  }
  // Occasionally dig up 1–3 stray coins while exploring!
  if(now>=dog.nextDig&&!enemies.some(m=>m.angry)&&route.length){
    dog.nextDig=now+36+Math.random()*22
    const found=1+Math.floor(Math.random()*3)
    player.coins+=found;sfxDogBark(dog);sfxCoin()
    dog.barkUntil=now+2.5;dog.say=`+${found} novč.!`
    message(`Šarplaninac Brundo je iskopao ${found} novčića kraj staze!`)
    hud();save()
  }
}
function drawDog(visible){
  if(!player.hasDog||!dog||!visible(dog.x,dog.y))return
  oval(dog.x,dog.y,11,3.5,'#07070688')
  const frame=dog.moving?Math.floor(now*8)%4:0
  // Dog sprite faces left by default -> flip when moving right (!dog.left)
  blit(dogSprites[frame],dog.x,dog.y,!dog.left)
  if(now<dog.barkUntil){
    label(dog.x,dog.y-28,dog.say||'Av-av!','#ffe79c',8)
    if(now>dog.barkUntil-.1)dog.say=null
  }
}

// Wandering Peddler Ćamil patrolling southern & central roads
const peddlerRoute=[
  [1750,5650],[2450,5350],[3420,4920],[4550,4780],[5850,4740],[7160,4760],[7580,4420],[7920,4130],
  [7420,3640],[6650,3150],[5550,2820],[4600,2680]
]
let peddler=null
function resetPeddler(){
  peddler={x:5850,y:4740,name:'Putujući trgovac Ćamil',type:'peddler',idx:4,dir:1,left:false,sayUntil:0,nextSay:5}
}
function updatePeddler(dt){
  if(!peddler||activeDungeon)return
  const [tx,ty]=peddlerRoute[peddler.idx]
  const d=Math.hypot(tx-peddler.x,ty-peddler.y),step=dt*34
  if(d<=step){
    peddler.x=tx;peddler.y=ty;peddler.idx+=peddler.dir
    if(peddler.idx>=peddlerRoute.length){peddler.dir=-1;peddler.idx=peddlerRoute.length-2}
    else if(peddler.idx<0){peddler.dir=1;peddler.idx=1}
  }else{
    peddler.x+=(tx-peddler.x)*step/d;peddler.y+=(ty-peddler.y)*step/d
    peddler.left=tx<peddler.x
  }
  if(distance(player,peddler)<165&&now>=peddler.nextSay){
    peddler.nextSay=now+8;peddler.sayUntil=now+3.2
  }
}
function drawPeddler(visible){
  if(!peddler||!visible(peddler.x,peddler.y))return
  oval(peddler.x,peddler.y,14,4.5,'#07070699')
  blit(peddlerWalk[Math.floor(now*5)%4],peddler.x,peddler.y,peddler.left)
  label(peddler.x,peddler.y-50,'Trgovac Ćamil',hover===peddler?'#fff':'#ffd98a',8)
  if(now<peddler.sayUntil)label(peddler.x,peddler.y-61,'„Povoljna roba na drumu! Priđi!“','#fff2b8',8)
}
function talkPeddler(){
  sfxGreet('peddler')
  const items=[
    ['Napitak zdravlja · 3 novč.',3,()=>{player.potions++;message('Kupio si jeftin napitak od Ćamila!')}],
    ['Ljuta šljivovica · 9 novč.',9,()=>{player.rakija=(player.rakija||0)+1;message('Kupio si šljivovicu po drumskoj cijeni!')}],
    ['Pržena riba · 5 novč.',5,()=>{player.friedFish=(player.friedFish||0)+1;message('Kupio si prženu ribu od Ćamila!')}],
    ['Planinski kozji sir · 5 novč.',5,()=>{player.goatCheese=(player.goatCheese||0)+1;message('Kupio si kozji sir od Ćamila!')}]
  ]
  const actions=items.map(([lbl,cost,fn])=>[lbl,()=>{
    if(player.coins<cost)return
    player.coins-=cost;fn();sfxCoin();save();hud();talkPeddler()
  }])
  if(!player.travelCharm){
    actions.push(['Putnička hamajlija (+6 brzine · +8 zdravlja) · 28 novč.',()=>{
      if(player.coins<28)return
      player.coins-=28;player.travelCharm=true;player.hp=Math.min(maxHP(),player.hp+8)
      sfxCoin();sfxMagic();save();hud();talkPeddler()
      message('Kupio si Ćamilovu Putničku hamajliju (+6 brzine, +8 zdravlja)!')
    }])
  }
  actions.push(['Zbogom, Ćamile',closePanel])
  dialog('DRUMSKI TRGOVAC · ĆAMIL','Putujuća tezga',`<p>„Selam i dobro došao! Lutam od Deathvetka do Lukavca i nudim putnicima robu jeftinije nego u gradu!“</p><p>Novčići: <b>${player.coins}</b></p>`,actions)
  const btns=article.querySelectorAll('button')
  items.forEach(([,cost],i)=>{if(btns[i])btns[i].disabled=player.coins<cost})
  if(!player.travelCharm&&btns[items.length])btns[items.length].disabled=player.coins<28
}

// Stranded roadside traveler random encounter on the Perunovi klanci highland road
const strandedNpc={x:4580,y:790,name:'Zalutali putnik',type:'stranded'}
function drawStranded(visible){
  if(player.helpedTraveler||!visible(strandedNpc.x,strandedNpc.y))return
  blit(strandedSprite,strandedNpc.x,strandedNpc.y)
  label(strandedNpc.x,strandedNpc.y-36,'Zalutali putnik',hover===strandedNpc?'#fff':'#ffe2a6',8)
  if(distance(player,strandedNpc)<150)label(strandedNpc.x,strandedNpc.y-47,'„Imaš li napitak, prijatelju?“','#fff4c4',8)
}
function talkStranded(){
  if(player.helpedTraveler)return
  sfxGreet('stranded')
  dialog('PERUNOVI KLANCI · ZALUTALI PUTNIK','Uganuti zglob na drumu',
    '<p>„Uh, hvala Bogu da je neko naišao! Medvjed me natjerao u trk pa sam izvrnuo nogu. Ako mi udijeliš jedan <b>Napitak zdravlja</b>, pošteno ću ti se odužiti!“</p>',[
    ['Daj 1 Napitak zdravlja (+14 novč. · +25 iskustva)',()=>{
      if(player.potions<1)return
      player.potions--;player.helpedTraveler=true
      player.coins+=14;gain(25)
      sfxDrink();sfxCoin();sfxQuestDone();hud();save();closePanel()
      message('Pomogao si zalutalom putniku! +14 novčića · +25 iskustva.')
    }],
    ['Nemam sad',closePanel]
  ])
  const b=article.querySelector('button')
  if(b)b.disabled=player.potions<1
}

function drawLukavac(visible){
  drawBijeloMore(visible)
  drawStecci(visible)
  drawSevapLake(visible)
  drawBego(visible)
  drawPeddler(visible)
  drawStranded(visible)
  drawDog(visible)
  drawDolozaj(visible)
  // Moored wooden fishing rowboats gently bobbing on Modračko jezero near Restoran Čamdže!
  for(const [bx,by,ph] of [[9160,5320,0],[9020,5470,2.1],[9360,5120,4.2]]){
    if(!visible(bx,by))continue
    const bob=Math.sin(now*2+ph)*1.8
    ring(bx,by+4,22+Math.sin(now*2.2+ph)*3,'#9ee6e855')
    c.save();c.translate(Math.round(bx),Math.round(by+bob))
    poly(ink,-22,-4,22,-4,14,6,-14,6)
    poly('#6e4426',-20,-3,20,-3,13,5,-13,5)
    box(-14,-3,28,2,'#a87444');box(-8,-3,3,7,wood);box(5,-3,3,7,wood)
    line(-4,-2,-15,-12,'#c99a5e',2);c.restore()
  }
  for(const [i,person] of townsfolk.entries()){
    const {x,y,img}=person
    if(!visible(x,y))continue
    const phase=now*.43+i*2,walking=i>=4&&i<6
    const u=x+(walking?55*Math.sin(phase):0)
    oval(u,y,12,4,'#07070688')
    blit(img,u,y+(walking?Math.sin(now*9+i)*1.4:Math.sin(now*2+i)*.7),walking?Math.cos(phase)<0:i%2===1)
  }
  // Floating musical notes over Macan Marija campfire
  if(visible(macanMarija.x,macanMarija.y)){
    for(let i=0;i<3;i++){
      const t=(now*.8+i*.33)%1
      c.save();c.globalAlpha=1-t
      label(8830+Math.sin(now*3+i)*12,4338-t*28,i%2?'♪':'♫','#ffd87d',10)
      c.restore()
    }
  }
  // Deathvetak half-monkey villagers (polu-majmuni ljudi)
  for(const [i,v] of deathvetakFolk.entries()){
    const phase=now*v.sp+i*1.7
    const u=v.x+Math.sin(phase)*v.r,w=v.y+Math.cos(phase*.7)*14
    if(!visible(u,w))continue
    oval(u,w,12,4,'#07070688')
    const frame=Math.floor(now*5+i)%4
    blit(apeFolk[v.v][frame],u,w,Math.cos(phase)<0)
    if(distance(player,{x:u,y:w})<110&&Math.floor(now/4+i)%3===0){
      label(u,w-52,v.line,'#e8f5b8',8)
    }
  }
  // Parked wagons (hidden while actively riding!)
  if(!wagonRide){
    for(const cart of [wagon,returnWagon,deathvetakWagon]){
      const {x,y}=cart
      if((cart===wagon&&!wagonUnlocked())||(cart===deathvetakWagon&&!deathvetakWagonUnlocked())||!visible(x,y))continue
      oval(x,y,32,6,'#17160d99')
      oval(x,y-24,24,16,'#c4a377')
      for(let i=-16;i<=16;i+=8)line(x+i,y-38+Math.abs(i)*.27,x+i,y-20,'#705235',2)
      box(x-26,y-21,52,13,wood)
      for(let i=0;i<3;i++)box(x-25,y-20+i*4,50,3,'#885231')
      line(x+22,y-11,x+38,y-3,wood,3)
      for(const dx of [-16,16]){
        oval(x+dx,y-7,8,8,ink);oval(x+dx,y-7,6,6,'#734d30')
        line(x+dx-6,y-7,x+dx+6,y-7,ink);line(x+dx,y-13,x+dx,y-1,ink)
        box(x+dx-1,y-8,3,3,gold)
      }
    }
  }
  // Lukavac windmill sails
  if(visible(7920,3770)){
    c.save();c.translate(7920,3705);c.rotate(now*.48)
    for(let i=0;i<4;i++){
      c.rotate(Math.PI/2);box(-1,-61,4,61,wood);box(3,-59,11,40,'#c6ac78')
      for(let j=-58;j<-18;j+=8)box(3,j,11,1,'#775230')
    }
    oval(0,0,6,6,wood);oval(0,0,3,3,gold);c.restore()
  }
  // Lukavac festive pennants
  if(visible(lukavac.x,lukavac.y)){
    for(const side of [-1,1])for(let i=0;i<11;i++){
      const x=8200+side*(66+i*15),y=3873+Math.sin(i*.31)*12
      line(x,y,x+side*15,y+Math.cos(i*.31)*4,wood)
      poly(i%2?'#a34338':'#c49643',x,y,x+side*11,y+3,x+side*6+Math.sin(now*3+i)*2,y+14)
    }
  }
  // Vodonojev izvor & Vilino kolo standing stones
  for(const site of [spring,stones]){
    const {x,y}=site
    if(!visible(x,y))continue
    const water=site===spring,color=water?'#79dfef':'#ffe39a'
    if(water)oval(x,y,27,10,'#244c55')
    for(let i=-1;i<=1;i++){
      const u=x+i*21,v=y+Math.abs(i)*8-10
      poly(ink,u-10,v,u-8,v-25,u-1,v-32,u+8,v-27,u+10,v)
      poly('#66665a',u-8,v-2,u-6,v-24,u,v-30,u+6,v-25,u+8,v-2)
      line(u,v-22,u,v-7,color);line(u-4,v-19,u+4,v-12,color);line(u+4,v-19,u-4,v-12,color)
    }
    for(let j=0;j<4;j++)ring(x,y,7+((now*8+j*9)%36),color+'77')
    for(let j=0;j<12;j++){
      const a=now+j*3.6,u=x+Math.cos(a)*32,v=y-15+15*Math.sin(a*2)-j
      glow(u,v,6,color+'88');box(u,v,2,2,color)
    }
  }
}
