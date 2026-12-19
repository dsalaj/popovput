// Enterable underground coal-mine dungeons: PK Šikulje & PK Lukavačka Rijeka
const DUN_W=1440,DUN_H=960,DUN_COLS=DUN_W/GRID,DUN_ROWS=DUN_H/GRID
let activeDungeon=null,savedOverworld=null

const dungeonDefs={
  sikulje:{
    id:'sikulje',
    name:'PK Šikulje · Rudnička pećina',
    shortName:'PK Šikulje',
    overworld:mineSikulje,
    tier:4,
    spawn:{x:160,y:480},
    exit:{x:110,y:480,type:'dungeonExit',name:'Izlaz na površinu'},
    npc:{x:255,y:430,type:'mineNpc',name:'Stari rudar Drago'},
    shrine:{x:1265,y:480,type:'shrine',name:'Oltar Jutanog Boga'},
    // Carved walkable rooms & corridors: [x, y, w, h]
    rooms:[
      [80,380,290,200],     // Entrance hall
      [350,435,170,90],     // West tunnel
      [500,200,320,560],    // Central coal gallery
      [800,250,180,85],     // Upper east tunnel
      [800,625,180,85],     // Lower east tunnel
      [960,180,380,600]     // Foreman's chamber & Jute Shrine
    ],
    pillars:[
      [620,340,26,26],[620,600,26,26],[710,480,28,28],[1110,360,28,28],[1110,600,28,28]
    ],
    tracks:[
      [[110,480],[620,480]],[[620,290],[1120,290]],[[620,665],[1120,665]]
    ],
    braziers:[
      [150,405],[150,555],[535,235],[785,235],[535,725],[785,725],[995,220],[995,740],[1230,430],[1230,530]
    ],
    sacks:[
      [290,545],[555,470],[745,355],[1040,240],[1055,710],[1285,435],[1290,525]
    ],
    spawns:[
      [590,275,'korlacan',4,false],
      [600,680,'korlacan',4,false],
      [750,480,'korlacan',4,false],
      [1035,300,'korlacan',5,false],
      [1040,660,'korlacan',5,false],
      [1185,480,'stoker',5,true] // Mine mini-boss: Nadzornik Šikulja
    ],
    objects:[
      {id:'s-ore1',x:545,y:255,kind:'ore',name:'Ugljena žila'},
      {id:'s-crate1',x:555,y:705,kind:'crate',name:'Rudarski sanduk'},
      {id:'s-rest1',x:890,y:290,kind:'rest',name:'Rudarski žar (Odmor)'},
      {id:'s-ore2',x:1265,y:245,kind:'ore',name:'Bogata ugljena žila'}
    ]
  },
  lukavacka:{
    id:'lukavacka',
    name:'PK Lukavačka Rijeka · Duboki kop',
    shortName:'PK Lukavačka Rijeka',
    overworld:mineLukavacka,
    tier:5,
    spawn:{x:160,y:480},
    exit:{x:110,y:480,type:'dungeonExit',name:'Izlaz na površinu'},
    npc:{x:255,y:535,type:'mineNpc',name:'Izvidnik Kemo'},
    shrine:{x:1285,y:480,type:'shrine',name:'Hram Jutanog Boga'},
    rooms:[
      [80,385,270,190],     // Deep lift entry
      [330,440,150,80],     // Main bridge
      [460,150,270,660],    // Furnace hall
      [710,195,180,85],     // North steam shaft
      [710,440,180,85],     // Center shaft
      [710,680,180,85],     // South steam shaft
      [870,150,490,660]     // Temple of the Jute God
    ],
    pillars:[
      [580,320,30,30],[580,640,30,30],[1010,300,32,32],[1010,660,32,32],[1160,360,26,26],[1160,600,26,26]
    ],
    tracks:[
      [[110,480],[1210,480]],[[580,235],[1080,235]],[[580,720],[1080,720]]
    ],
    braziers:[
      [145,410],[145,550],[490,185],[700,185],[490,775],[700,775],
      [910,195],[910,765],[1180,290],[1180,670],[1245,425],[1245,535]
    ],
    sacks:[
      [295,415],[510,470],[670,280],[670,675],[955,220],[955,735],[1295,420],[1295,540],[1315,480]
    ],
    spawns:[
      [540,235,'korlacan',5,false],
      [540,720,'korlacan',5,false],
      [660,480,'stoker',5,false],
      [960,245,'korlacan',5,false],
      [960,715,'stoker',6,false],
      [1080,480,'stoker',6,false],
      [1215,480,'jutePriest',6,true] // Deep Boss: Žrec Jutanog Boga!
    ],
    objects:[
      {id:'l-ore1',x:515,y:205,kind:'ore',name:'Ugljena žila'},
      {id:'l-crate1',x:515,y:745,kind:'crate',name:'Rudarski sanduk'},
      {id:'l-rest1',x:800,y:480,kind:'rest',name:'Rudarski žar (Odmor)'},
      {id:'l-crate2',x:1295,y:220,kind:'crate',name:'Sanduk ložača'},
      {id:'l-ore2',x:1295,y:740,kind:'ore',name:'Bogata ugljena žila'}
    ]
  }
}

const mineMinerSprite=sprite(46,56,()=>{
  for(const s of [-1,1])box(s*4-2,-16,6,16,ink)
  poly('#3a444d',-10,-32,10,-32,11,-12,-11,-12)
  box(-9,-20,18,3,wood);box(-1,-20,3,3,gold)
  oval(0,-39,7,7,ink);oval(0,-39,6,6,'#c58a5e')
  box(-8,-46,16,5,'#d4a23b');box(-9,-42,18,2,ink)
  oval(0,-45,3,3,'#fff4b3');glow(0,-45,10,'#ffd96677')
  line(11,-14,17,-34,wood,3);line(12,-32,22,-29,'#96a2a8',3)
})

function buildDungeon(def){
  const img=surface(DUN_W,DUN_H)
  const oldC=c,oldSeed=seed
  c=img.getContext('2d')
  seed=def.id==='sikulje'?4041:9091
  const freeGrid=new Uint8Array(DUN_COLS*DUN_ROWS)
  // Fill solid dark coal rock
  box(0,0,DUN_W,DUN_H,'#0b0d10')
  for(let i=0;i<3600;i++){
    const x=rnd(DUN_W),y=rnd(DUN_H)
    box(x,y,4+rnd(14),3+rnd(10),pick(['#111519','#171b21','#0f1216','#1d2229']))
  }
  // Carve rooms and mark walkable grid
  for(const [rx,ry,rw,rh] of def.rooms){
    box(rx-6,ry-6,rw+12,rh+12,'#26292f')
    box(rx,ry,rw,rh,'#1d2025')
    for(let i=0;i<rw*rh/95;i++){
      const x=rx+rnd(rw-4),y=ry+rnd(rh-4)
      box(x,y,2+rnd(6),2+rnd(4),pick(['#252930','#16191e','#2e3239','#332c24']))
      if(rnd()<.03)box(x,y,2,2,'#ff8a3644') // coal ember glint
    }
    // Timber support arches along top wall
    for(let x=rx+20;x<rx+rw-20;x+=76){
      box(x,ry,8,14,wood);box(x+1,ry,2,14,'#7a512e')
    }
    const gx0=Math.ceil((rx+4)/GRID),gx1=Math.floor((rx+rw-4)/GRID)
    const gy0=Math.ceil((ry+4)/GRID),gy1=Math.floor((ry+rh-4)/GRID)
    for(let gy=gy0;gy<=gy1;gy++)for(let gx=gx0;gx<=gx1;gx++){
      if(gx>=0&&gx<DUN_COLS&&gy>=0&&gy<DUN_ROWS)freeGrid[gy*DUN_COLS+gx]=1
    }
  }
  // Coal rail tracks
  for(const [[x1,y1],[x2,y2]] of def.tracks){
    const n=Math.hypot(x2-x1,y2-y1)
    for(let j=0;j<=n;j+=12){
      const px=x1+(x2-x1)*j/n,py=y1+(y2-y1)*j/n
      box(px-2,py-11,4,22,wood)
    }
    line(x1,y1-7,x2,y2-7,'#7d8790',2)
    line(x1,y1+7,x2,y2+7,'#7d8790',2)
  }
  // Rock pillars (unwalkable)
  for(const [px,py,pw,ph] of def.pillars){
    masonry(px-pw,py-ph,pw*2,ph*2)
    box(px-pw,py-ph,pw*2,4,'#5a5f66')
    const gx0=Math.floor((px-pw-8)/GRID),gx1=Math.ceil((px+pw+8)/GRID)
    const gy0=Math.floor((py-ph-8)/GRID),gy1=Math.ceil((py+ph+8)/GRID)
    for(let gy=gy0;gy<=gy1;gy++)for(let gx=gx0;gx<=gx1;gx++){
      if(gx>=0&&gx<DUN_COLS&&gy>=0&&gy<DUN_ROWS)freeGrid[gy*DUN_COLS+gx]=0
    }
  }
  // Burlap jute coal sacks (Jutani Bog!)
  for(const [sx,sy] of def.sacks){
    for(const [dx,dy] of [[0,0],[11,4],[-9,5]]){
      oval(sx+dx,sy+dy,8,10,ink);oval(sx+dx,sy+dy,7,9,'#9e7c48')
      box(sx+dx-5,sy+dy-8,10,2,wood);line(sx+dx-3,sy+dy-2,sx+dx+3,sy+dy+3,'#6b4e27')
    }
  }
  // Shrine of the Jute God (Oltar Jutanog Boga)
  const {x:shx,y:shy}=def.shrine
  oval(shx,shy,42,24,'#342c20');oval(shx,shy,34,18,'#4a3b26')
  // Giant golden-stitched burlap sack idol!
  oval(shx,shy-18,18,22,ink);oval(shx,shy-18,16,20,'#ba9354')
  box(shx-10,shy-38,20,7,'#9e7a40');box(shx-12,shy-32,24,3,gold)
  line(shx-8,shy-24,shx+8,shy-10,'#765527',2);line(shx+8,shy-24,shx-8,shy-10,'#765527',2)
  oval(shx,shy-17,6,6,gold);oval(shx,shy-17,3,3,'#ff6e19')
  glow(shx,shy-18,46,'#ffb84d55')

  // Sunlit tunnel exit portal on the west wall
  const {x:ex,y:ey}=def.exit
  oval(ex-10,ey,24,36,'#8fd4f033')
  box(ex-22,ey-32,12,64,'#93d2e844')
  glow(ex-6,ey,48,'#c2f0ff44')

  c=oldC;seed=oldSeed
  return {img,freeGrid}
}

function enterMinePrompt(mineId){
  const def=dungeonDefs[mineId]
  const cleared=(player.clearedMines||[]).includes(mineId)
  const warn=mineId==='lukavacka'
    ?'Duboki rudnik PK Lukavačka Rijeka — dom najjačih Korlaćana i Žreca Jutanog Boga. Preporučena je čelična oprema iz Lukavca!'
    :'Rudnik PK Šikulje — pun crne ugljene prašine i korlaćanskih kopača. Ponesi dovoljno napitaka i dobru opremu!'
  const status=cleared
    ?'<p style="color:#97ffae">Već si porazio vođu ovog rudnika! Možeš ući u mirni obilazak po rudu i sanduke ili zatražiti revanš.</p>'
    :'<p>Unutra možeš istraživati, kopati ugljene žile, otvarati sanduke i vratiti se na površinu kroz izlazni tunel.</p>'
  const btns=cleared
    ?[['Mirno istraživanje',()=>{closePanel();enterDungeon(mineId,true)}],['Revanš sa šefom',()=>{closePanel();enterDungeon(mineId,false)}],['Ostani napolju',closePanel]]
    :[['Uđi u rudnik',()=>{closePanel();enterDungeon(mineId,false)}],['Ostani napolju',closePanel]]
  dialog('RUDNIČKA PEĆINA',def.name,`<p>${warn}</p>${status}`,btns)
}

function enterDungeon(mineId,peaceful=false){
  const def=dungeonDefs[mineId]
  const built=buildDungeon(def)
  savedOverworld={
    x:def.overworld.x,y:def.overworld.y+45,
    enemies:[...enemies],loot:[...loot]
  }
  enemies.length=0;loot.length=0
  const objects=(def.objects||[]).map(o=>({...o,type:'mineObj',used:false}))
  activeDungeon={
    ...def,...built,objects,peaceful,
    actors:[def.exit,def.npc,def.shrine,...objects]
  }
  player.x=def.spawn.x;player.y=def.spawn.y
  route=[];target=hover=consume=null;guard=false;powerStrike=false;stopFishing()
  // Spawn Korlaćani inside the dungeon!
  for(const [x,y,kind,tier,isBoss] of def.spawns){
    if(peaceful&&isBoss)continue
    const m=spawn(x,y,kind,null,tier)
    if(isBoss){
      m.mineBoss=mineId
      m.name=mineId==='sikulje'?'Nadzornik Šikulja (Korlaćan)':'Žrec Jutanog Boga'
      m.max=Math.round(m.max*1.35);m.hp=m.max
    }
  }
  sfxSteam(.1)
  chime(146,.9,.08)
  message('Ušao si u '+def.name)
  hud();save()
}

function interactMineObj(o){
  if(o.used){message('Ovo mjesto je već iskorišteno.');return}
  o.used=true
  if(o.kind==='ore'){
    player.coalOre=(player.coalOre||0)+1
    player.coins+=5
    sfxCrit(false);sfxCoin()
    message('Iskopao si Ugljenu rudu i 5 novčića!')
  }else if(o.kind==='crate'){
    player.coins+=8
    if(o.id==='l-crate2'){
      player.rakija=(player.rakija||0)+1
      sfxCoin();message('U sanduku si našao 8 novčića i Ljutu šljivovicu!')
    }else{
      player.potions++
      sfxCoin();message('U sanduku si našao 8 novčića i Napitak zdravlja!')
    }
  }else if(o.kind==='rest'){
    heal();player.sp=maxSP()
    sfxMagic();message('Ugrijao si se kraj rudarskog žara — zdravlje i snaga obnovljeni!')
  }
  hud();save()
}

function exitDungeon(announce=true){
  if(!activeDungeon||!savedOverworld)return
  const prev=savedOverworld
  const name=activeDungeon.shortName
  activeDungeon=null;savedOverworld=null
  enemies.length=0;loot.length=0
  enemies.push(...prev.enemies);loot.push(...prev.loot)
  player.x=prev.x;player.y=prev.y
  route=[];target=hover=consume=null;guard=false
  if(announce){
    chime(294,.7,.07)
    message('Izašao si iz rudnika '+name+'.')
  }
  hud();save()
}

function talkMineNpc(o){
  if(activeDungeon.id==='sikulje'){
    dialog('PK ŠIKULJE · STARI RUDAR DRAGO','Tajna Korlaćana',
      '<p>„Pazi glavu, sinko! Ovo su Korlaćani — pleme iz gornjih brda, pola ljudi a pola parna mehanizacija na crnu ugljenu prašinu! Štuju Jutanog Boga — one vreće u koje pakuju ugalj.“</p>'+
      '<p>„Njihovo oružje se zove <b>KROCA</b> — liči na krampu, ali ko nauči njome vladati, nikad neće osjetiti ni tuđu čakiju u trbuščini, a ni glad bogami! Na kraju ovog kopa je Nadzornik Šikulja, a prava majstorska Kroca čeka u dubljem rudniku <b>PK Lukavačka Rijeka</b>!“</p>',
      [['Hvala, Drago',closePanel],['Izađi iz rudnika',()=>{closePanel();exitDungeon()}]])
  }else{
    dialog('PK LUKAVAČKA RIJEKA · IZVIDNIK KEMO','Hram Jutanog Boga',
      '<p>„Došao si čak do dubokog kopa! Ispred tebe su ložači pod punom parom, a u samom Hramu Jutanog Boga sjedi <b>Žrec Jutanog Boga</b>. Kad pusti parni udar — drži štit!“</p>'+
      '<p>„Savladaj ga i osvoji legendarnu <b>KROCU</b>!“</p>',
      [['Idem naprijed!',closePanel],['Izađi iz rudnika',()=>{closePanel();exitDungeon()}]])
  }
}

function visitShrine(){
  const bossAlive=enemies.some(m=>m.mineBoss===activeDungeon.id)
  if(activeDungeon.id==='lukavacka'&&!player.owned.includes('kroca')&&!bossAlive){
    claimKroca()
    return
  }
  const btns=[['Dalje',closePanel]]
  if(!bossAlive)btns.unshift(['Povratak na površinu',()=>{closePanel();exitDungeon()}])
  if(activeDungeon.id==='lukavacka'&&player.owned.includes('kroca'))btns.push(['Hronika pobjednika',()=>{closePanel();openVictoryChronicle()}])
  if(activeDungeon.id==='sikulje'){
    dialog('PK ŠIKULJE','Oltar Jutanog Boga',
      '<p>Pred tobom stoje zlatom prošivene jutane vreće pune crnog sjajnog uglja. Iz njih dopire topao, ritmičan šum parnih klipova.</p>'+
      (player.krocaQuest>=2||!bossAlive?'<p>Put te dalje vodi u duboki rudnik <b>PK Lukavačka Rijeka</b> istočno od Lukavca!</p>':'<p>Porazi Nadzornika Šikulja da otkriješ put do Hrama Jutanog Boga!</p>'),
      btns)
  }else{
    dialog('PK LUKAVAČKA RIJEKA','Hram Jutanog Boga',
      player.owned.includes('kroca')||!bossAlive
        ?'<p>Jutani Bog ćuti u poštovanju. KROCA mirno tinja u tvojoj ruci — ni čakija ni glad ti ne mogu ništa.</p>'
        :'<p>Oltar je okružen gustom ugljenom parom. Moraš prvo poraziti Žreca Jutanog Boga!</p>',
      btns)
  }
}

function claimKroca(){
  if(!player.owned.includes('kroca'))player.owned.push('kroca')
  player.sword='kroca'
  player.hp=Math.min(maxHP(),player.hp+15)
  player.sp=maxSP()
  if((player.krocaQuest||0)<3){
    player.krocaQuest=3;player.story=null
    player.coins+=contracts.krocaQuest.coins
    gain(contracts.krocaQuest.xp)
  }
  dress();sfxLevelUp();sfxCrit(true);hud();save()
  itemFanfare(icons.kroca,'KROCA')
  dialog('PK LUKAVAČKA RIJEKA · HRAM JUTANOG BOGA','Osvojio si KROCU!',
    '<p>Iz žara ugljenog oltara podižeš legendarnu <b>KROCU</b> — univerzalni alat i oružje Korlaćana!</p>'+
    '<p><i>„Ko nauči njome vladati, nikad neće osjetiti ni tuđu čakiju u trbuščini, a ni glad bogami!“</i></p>'+
    '<p><small>OPREMLJENO</small><br><b>KROCA</b> · +14 napada · +3 odbrane · +12 zdravlja · +4 zdravlja po udarcu<br>+45 novčića · +120 iskustva</p>',
    [['Slava rudarima!',closePanel],['Hronika pobjednika',()=>{closePanel();openVictoryChronicle()}]])
}

function drawDungeon(){
  const d=activeDungeon
  c.drawImage(d.img,0,0)
  // Animated braziers
  for(const [bx,by] of d.braziers){
    oval(bx,by,8,5,'#2a2c30')
    glow(bx,by-4,44+Math.sin(now*7+bx)*5,'#ff77225c')
    for(let i=-4;i<=4;i+=2){
      const h=6+Math.sin(now*11+bx+i)*3
      line(bx+i,by-2,bx+i+Math.sin(now*5+i),by-2-h,'#ff6118',2)
      box(bx+i,by-3,2,2,'#ffdf73')
    }
  }
  // Drifting black coal dust & embers
  for(let i=0;i<44;i++){
    const px=(i*97+now*14)%DUN_W,py=(i*131+Math.sin(now+i)*18+DUN_H)%DUN_H
    box(px,py,2,2,i%4===0?'#ff984277':'#14161b99')
  }
  // Interactive mine objects (coal veins, supply crates, warming campfires)
  for(const o of (d.objects||[])){
    if(o.kind==='ore'){
      oval(o.x,o.y,14,9,'#14171c');oval(o.x-1,o.y-2,11,7,o.used?'#23262b':'#2f343d')
      if(!o.used){
        box(o.x-4,o.y-5,3,3,'#ff8324');box(o.x+3,o.y-2,2,2,gold)
        glow(o.x,o.y-3,18,'#ff882844')
      }
    }else if(o.kind==='crate'){
      box(o.x-12,o.y-14,24,15,ink);box(o.x-10,o.y-12,20,11,o.used?'#3a2a1e':'#7c4f2a')
      box(o.x-11,o.y-9,22,2,'#343a40');if(!o.used){box(o.x-2,o.y-9,4,3,gold);glow(o.x,o.y-7,16,'#ffd86b38')}
    }else if(o.kind==='rest'){
      oval(o.x,o.y,14,8,'#2b2723')
      if(!o.used){
        glow(o.x,o.y-4,34+Math.sin(now*6)*4,'#6eff9c44')
        for(let i=-4;i<=4;i+=2)line(o.x+i,o.y-1,o.x+i,o.y-8-Math.sin(now*10+i)*3,'#ff942e',2)
        box(o.x-2,o.y-4,4,3,'#fff4a6')
      }else oval(o.x,o.y-1,7,3,'#3c3c40')
    }
    if(!o.used)label(o.x,o.y-20,o.name,o.kind==='rest'?'#9effb6':'#ffe09e',8)
  }
  // Mine NPC
  const n=d.npc
  oval(n.x,n.y,13,4,'#050608aa')
  blit(mineMinerSprite,n.x,n.y+Math.sin(now*2.5)*.6,n.x>player.x)
  label(n.x,n.y-50,n.name,'#ffe3a3')
  // Exit & Shrine labels
  ring(d.exit.x,d.exit.y,18+Math.sin(now*4)*2,'#9ce8ff')
  label(d.exit.x,d.exit.y-38,'← '+d.exit.name,'#b9f4ff')
  label(d.shrine.x,d.shrine.y-46,d.shrine.name,'#ffdf8a')
}
