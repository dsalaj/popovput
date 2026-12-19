const buildings=[
  [698,561,'inn','Krčma','Krčmar Prasa'],
  [813,510,'church','Crkva sv. Ilije','Otac Petar'],
  [963,553,'smith','Kovačnica','Kovač Husnija'],
  [987,756,'farm','Marina kuća','Mara'],
  [1363,359,'trader','Trgovačka kuća','Trgovac Hasan'],
  [1503,373,'healer','Travarka','Travarka Anđa'],
  [1539,482,'lodge','Lovački dom','Lovac Jovan']
].map(([x,y,kind,name,npc])=>({x,y,kind,name,npc,type:'door'}))
const farm=buildings.find(b=>b.kind==='farm')
const milkaStops=[[770,610],[710,610],[780,620],[830,650],[920,650],[940,590],[910,540],[790,540]]
let milka
function resetMilka(){
  const [x,y]=milkaStops[0]
  milka={x,y,stop:0,path:[],wait:0}
}
function updateMilka(dt){
  if(milka.wait>0){
    milka.wait=Math.max(0,milka.wait-dt)
    if(milka.wait)return
  }
  if(!milka.path.length){
    milka.stop=(milka.stop+1)%milkaStops.length
    const [x,y]=milkaStops[milka.stop]
    milka.left=x<milka.x
    milka.path=pathTo({x,y},milka)
    milka.scrap={x:x+(milka.left?-20:20),y}
  }
  const p=milka.path[0]
  if(!p)return
  const d=distance(milka,p),step=dt*19
  if(d<=step){
    milka.x=p.x;milka.y=p.y;milka.path.shift()
    if(!milka.path.length)milka.wait=2.4
  }else{
    milka.x+=(p.x-milka.x)*step/d;milka.y+=(p.y-milka.y)*step/d
  }
}
function drawScrap(x,y){
  oval(x,y,5,2,'#21181199')
  poly('#cfb388',x-4,y-1,x-2,y-5,x+1,y-3,x+4,y-4,x+3,y)
  line(x-2,y-4,x,y-1,'#8c6849');box(x+1,y-3,2,1,'#f4deb5')
}
function drawMilka(){
  const {x,y,left,wait}=milka
  const bend=Math.max(0,1-Math.abs(wait-1.35)/.72)
  const pose=wait?milkaBend[Math.round(bend*8)]:milkaWalk[Math.floor(now*5)%4]
  oval(x,y,16,5,'#06070699')
  blit(pose,x,y,left)
  if(wait>0.55&&wait<=1.35){
    const t=(1.35-wait)/.8
    drawScrap(x+(left?-1:1)*(20-35*t),y-9*t-15*Math.sin(t*Math.PI))
  }
}
const timber={x:875,y:842,name:'Drvo',type:'timber'}
const straw={x:1140,y:855,name:'Slama',type:'straw'}
const fieldPost={x:1040,y:911,name:'Mjesto za strašilo',type:'field'}
let room=null
let buildStart=-Infinity
function woodKnock(pitch){
  if(!audio||player.sfxMuted)return
  const t=audio.currentTime
  for(const ratio of [1,2.4,4.1]){
    const tone=audio.createOscillator(),gain=audio.createGain()
    tone.frequency.setValueAtTime(pitch*ratio,t)
    tone.frequency.exponentialRampToValueAtTime(pitch*ratio*.6,t+.065)
    gain.gain.setValueAtTime(.21/ratio,t)
    gain.gain.exponentialRampToValueAtTime(.0001,t+.19/Math.sqrt(ratio))
    tone.connect(gain).connect(audio.destination)
    tone.start(t);tone.stop(t+.2)
  }
}
function farmTarget(){
  if(player.farm===1)return !player.timber?timber:!player.straw?straw:fieldPost
  if(player.farm===0||player.farm===2)return farm
  return null
}
function farmGoal(){
  if(player.farm===3)return 'Mara je spasila žetvu.'
  if(player.farm===2)return 'Vrati se Mari po nagradu.'
  if(player.farm===0)return 'Posjeti Maru u kući južno od kovačnice.'
  if(!player.timber||!player.straw)return `Sakupi drvo (${+player.timber}/1) i slamu (${+player.straw}/1) kod polja.`
  return 'Napravi strašilo nasred polja.'
}
function farmTalk(){
  if(player.farm===0){
    dialog('MARINA KUĆA · MARA','Vrane nad žitom',`${speech('mara-intro')}
      <small>NAGRADA · ŠTAP ZA PECANJE, 8 NOVČIĆA I 20 ISKUSTVA</small><p></p>`,[
      ['Pomozi Mari',()=>{player.farm=1;player.story=null;player.trackFarm=true;closePanel();leaveRoom()}],['Kasnije',closePanel]])
  }else if(player.farm===2){
    dialog('MARINA KUĆA · MARA','Tišina nad poljem',`${speech('mara-reward')}<p>U torbi odaberi štap pa klikni na „Do mola“.</p>`,[
      ['Uzmi nagradu',()=>{player.farm=3;player.trackFarm=false;player.coins+=8;gain(20);sfxQuestDone();closePanel();leaveRoom();itemFanfare(icons.rod,'Štap za pecanje');message('Štap za pecanje je u torbi. +8 novčića · +20 iskustva')}]
    ])
  }else{
    const line=player.farm===3?'mara-done':player.timber&&player.straw?'mara-build':'mara-gather'
    dialog('MARINA KUĆA','Mara',speech(line)+`<p>${farmGoal()}</p>`,[['U redu',closePanel]])
  }
}
function farmObjects(){
  if(player.farm!==1)return []
  return [!player.timber&&timber,!player.straw&&straw,fieldPost].filter(Boolean)
}
function gather(o){
  player.story=null
  player.trackFarm=true
  if(o===fieldPost){
    if(!player.timber||!player.straw){message(farmGoal());return}
    dialog('MARINO POLJE','Vrane nad žitom','<p>Veži snop slame za drveni križ i postavi ga među klasove.</p>',[
      ['Napravi strašilo',()=>{
        player.farm=2;player.timber=player.straw=false
        buildStart=now
        closePanel();woodKnock(194);message('Strašilo je na polju. Vrati se Mari.')
      }]])
  }else{
    player[o.type]=true;chime(508,.45);message(o.name+' · '+farmGoal());hud();save()
  }
}
function farmArt(){
  for(const key of ['timber','straw']){
    icons[key]=sprite(36,36,()=>{
      if(key==='timber'){
        for(let i=0;i<4;i++){
          line(-15+i*4,-5,-5+i*4,-23,wood,6)
          line(-14+i*4,-5,-4+i*4,-23,'#98613a',3)
          oval(-12+i*4,-3,3,2,'#e3b77c')
        }
      }else{
        for(let i=-11;i<=11;i++)line(i,-1,i*.6,-20-rnd(10),pick(['#ffe097','#ab762b','#dcad53']))
        box(-10,-15,20,3,wood)
      }
    })
  }
}
function drawField(dt){
  if(distance(player,fieldPost)>650)return
  if(!player.timber&&player.farm<2)blit(icons.timber,timber.x,timber.y)
  if(!player.straw&&player.farm<2)blit(icons.straw,straw.x,straw.y)
  const {x,y}=fieldPost
  const age=player.farm>=2?now-buildStart:-1
  box(x-2,y-36,5,37,wood)
  if(age>=0)box(x-22,y-32,45,4,wood)
  if(age>=.32){
    if(age-dt<.32)woodKnock(163)
    poly('#662920',x-18,y-35,x+18,y-35,x+20,y-25,x+8,y-26,x+11,y-10,x-11,y-14,x-8,y-25,x-18,y-23)
  }
  if(age>=.72){
    if(age-dt<.72){woodKnock(218);sound('flock',fieldPost,.42)}
    oval(x,y-41,8,8,'#c99749');box(x-11,y-46,23,3,wood);box(x-7,y-52,14,7,'#774627')
    for(const side of [-1,1])box(x+side*4,y-43,2,3,ink)
    if(age>4.6)return
  }
  for(let i=0;i<8;i++){
    const flight=Math.max(0,age-.72-i*.055)
    const startX=950+(i*73)%190,dir=startX<x?-1:1
    const a=startX+Math.sin(now+i)*8+dir*flight*(55+(i*37)%70)
    const b=851+(i*39)%97+Math.sin(now*2+i)*4-flight*(75+i*6)-flight*flight*19
    const lift=Math.sin(now*9+i+flight*10)*(flight?10:6)
    c.save();c.translate(a,b)
    const size=Math.max(0,1-flight*.29)
    c.scale((flight?dir:1)*size,size)
    oval(0,0,5,3,'#11161d');oval(4,-3,3,3,ink)
    box(5,-4,1,1,gold);line(7,-3,10,-2,ink)
    for(const side of [-1,1])line(0,-1,side*10,-3+lift,'#20212a',2)
    c.restore()
  }
}

// Small woodland songbird flocks perched across forests that startle and fly away when approached!
const birdSpecies=[
  {body:'#6e4930',belly:'#d96b34',wing:'#4d3321',head:'#5c3c27'}, // Crvendać (Robin)
  {body:'#4e6b82',belly:'#e6cb6e',wing:'#334b5e',head:'#2a3d4f'}, // Sjenica (Tit)
  {body:'#7a5d42',belly:'#d9c7a3',wing:'#57402c',head:'#664b35'}  // Zeba / Vrabac (Finch)
]
let forestFlocks=[],nextBirdChirp=0
function initForestBirds(){
  forestFlocks=[]
  const spots=[
    [680,460],[1120,520],[1310,640],[1580,530],[1780,740],[1980,820],[960,1180],[680,1040],
    [1640,1280],[2280,1060],[2720,620],[3260,1240],[3720,1780],[4420,1420],[5260,1360],
    [2480,2240],[3420,2520],[4780,2740],[5640,2620],[6880,2840],[7560,3180],
    [1220,2180],[1580,3420],[1820,4680],[1180,5340],[2040,5680],[3080,4920],
    [4340,4660],[5420,4620],[6620,4520],[7660,4860],[8480,4780],[8920,3560]
  ]
  let s=31337
  const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
  for(const [fx,fy] of spots){
    if(lake(fx,fy)<1.06)continue
    const count=2+Math.floor(r()*3)
    const birds=[]
    for(let i=0;i<count;i++){
      birds.push({
        ox:(r()-.5)*46,oy:(r()-.5)*28,
        sp:birdSpecies[Math.floor(r()*birdSpecies.length)],
        dir:r()<.5?-1:1,phase:r()*6.28,
        ang:0,spd:65+r()*40,climb:72+r()*35
      })
    }
    forestFlocks.push({x:fx,y:fy,fleeAt:-1,birds})
  }
}
function updateForestBirds(){
  if(activeDungeon)return
  for(const fl of forestFlocks){
    const d=distance(player,fl)
    if(fl.fleeAt<0){
      if(d<96){
        fl.fleeAt=now
        const away=Math.atan2(fl.y-player.y,fl.x-player.x)
        for(const b of fl.birds){
          b.ang=away+(Math.random()-.5)*1.25
          b.dir=Math.cos(b.ang)>=0?1:-1
        }
        sfxBirdFlush(fl)
      }else if(d<220&&now>=nextBirdChirp){
        sfxBirdChirp(fl)
        nextBirdChirp=now+5+Math.random()*7
      }
    }else if(now-fl.fleeAt>3.4&&d>420){
      fl.fleeAt=-1
    }
  }
}
function drawForestBirds(visible){
  for(const fl of forestFlocks){
    const fleeing=fl.fleeAt>=0
    const age=fleeing?now-fl.fleeAt:0
    if(fleeing&&age>3.1)continue
    if(!visible(fl.x,fl.y)&&(!fleeing||age>2))continue
    for(const [i,b] of fl.birds.entries()){
      const t=fleeing?Math.max(0,age-i*.055):0
      let bx=fl.x+b.ox,by=fl.y+b.oy,size=.72,dir=b.dir,lift=0,groundShadow=true
      if(fleeing&&t>0){
        bx+=Math.cos(b.ang)*t*b.spd
        by+=Math.sin(b.ang)*t*b.spd*.55-t*b.climb-t*t*18
        size=Math.max(0,.74*(1-t*.3))
        lift=Math.sin(now*26+b.phase)*8.5
        groundShadow=false
      }else{
        // Cute perched hopping & pecking animation
        const hopPhase=(now*1.9+b.phase)%3.2
        const hop=hopPhase<.35?Math.sin(hopPhase/.35*Math.PI)*3.5:0
        const peck=hopPhase>1.6&&hopPhase<1.95?1.5:0
        bx+=Math.sin(b.phase+Math.floor((now+b.phase)/4))*4
        by-=hop
        lift=peck
      }
      if(size<=.04)continue
      if(groundShadow)oval(bx,fl.y+b.oy+2,3.5,1.5,'#09100b66')
      c.save();c.translate(bx,by);c.scale(dir*size,size)
      // Tiny songbird reusing the crisp crow silhouette with woodland plumage
      oval(0,0,4.5,2.8,b.sp.body)
      oval(1,1,3,1.6,b.sp.belly)
      oval(3.5,-2.5+(groundShadow?lift:0),2.6,2.4,b.sp.head)
      box(4.5,-3.2+(groundShadow?lift:0),1,1,'#fff2c6')
      line(6,-2.5+(groundShadow?lift:0),8.5,-1.8+(groundShadow?lift:0),'#d4a652',1)
      // Tail
      line(-4,0,-8.5,-2,b.sp.wing,2)
      if(!groundShadow){
        // Flapping wings in flight!
        for(const side of [-1,1])line(0,-1,side*8,-2.5+lift,b.sp.wing,2)
      }else{
        // Folded wing while perched
        line(-2,-1,2,0,b.sp.wing,2)
      }
      c.restore()
    }
  }
}

function resident(kind,role){
  if(role==='deathvetak')return apeFolk[2][0]
  if(role==='vlahHut')return vlahFolk[0][0]
  return sprite(48,60,()=>{
    const lady=(kind==='farm'&&role!=='mill')||kind==='healer',priest=kind==='church'
    const cloth={hall:'#245836',archive:'#2d3e52',fish:'#244d5e',mill:'#90714d',market:'#673c24',rest:'#2d472e',camdze:'#225066'}[role]||
      {church:'#22232a',smith:'#663b24',farm:'#773425',healer:'#365f51',inn:'#674525',lodge:'#314235',trader:'#52314a'}[kind]
    if(role==='hall'){
      // Načelnik Dževad Mujkić — charming plump little mayor from Deathvetak (SDA green/gold sash & monkey-folk ears!)
      for(const side of [-1,1]){
        box(side*5-3,-15,7,15,ink)
        line(side*11,-28,side*15,-14,cloth,5)
        oval(side*15,-13,3,3,'#cf9163')
      }
      // Plump torso & suit jacket
      oval(0,-23,14,13,ink);oval(0,-23,13,12,'#1e2e24')
      oval(0,-22,10,10,cloth)
      // Green-gold SDA faction sash across plump belly
      line(-9,-31,9,-14,'#228a44',4);line(-8,-31,8,-14,gold,1)
      box(-10,-19,20,3,wood);box(-2,-19,5,3,gold)
      // Charming round head with tufted monkey-folk ears & rosy cheeks
      oval(-9,-37,4,4,ink);oval(-9,-37,3,3,'#c98c5f')
      oval(9,-37,4,4,ink);oval(9,-37,3,3,'#c98c5f')
      oval(0,-38,9,9,ink);oval(0,-38,8,8,'#6a462d')
      oval(0,-37,7,7,'#cf9163')
      box(-4,-39,2,2,ink);box(2,-39,2,2,ink)
      oval(-4,-35,2,1,'#e28779');oval(4,-35,2,1,'#e28779')
      box(-3,-33,6,2,'#7b4032')
      // Green mayor cap with gold trim & official stamp in hand
      box(-8,-48,16,5,'#1d6334');box(-9,-44,18,2,gold)
      box(11,-22,7,9,'#e5c99b');box(12,-20,4,3,'#b32b22')
      return
    }
    for(const side of [-1,1]){
      box(side*5-3,-18,7,18,ink)
      line(side*9,-31,side*13,-16,cloth,5)
      oval(side*13+2,-13,3,4,'#ba7747')
    }
    poly(cloth,-11,-33,11,-33,priest||lady?14:9,-4,-12,-4)
    box(-9,-21,19,3,wood);box(-1,-21,4,3,gold)
    line(-8,-31,-6,-7,'#b3a580',2)
    oval(0,-40,9,10,lady?'#d3bc8f':'#412a1c')
    box(-6,-44,13,10,'#b5764a');box(-5,-41,10,2,'#452b20')
    if(lady){
      poly('#e0d2a7',-7,-22,7,-22,10,-6,-9,-6)
      line(-9,-41,-11,-31,'#c9b693',4)
    }else poly(priest?'#d0bfa5':'#392621',-7,-38,0,-35,7,-38,2,priest?-24:-31,-4,-31)
    if(priest){
      box(-8,-54,17,10,ink);box(-10,-46,21,3,'#12151a')
      for(const j of [-1,1])box(j*7,-33,3,28,'#bf903d')
      box(0,-25,2,10,gold);box(-3,-23,8,2,gold)
    }
    if(kind==='smith'){box(-10,-31,20,21,'#493123');line(9,-13,18,-24,wood,3);box(11,-27,14,7,'#78807d')}
    if(role==='rest'){
      // Hrnja in Kafana "Lovac" — apron + gleaming hunting knife tucked in belt
      box(-8,-22,16,16,'#d8cbb0')
      line(6,-21,15,-12,'#c7d4da',2);box(5,-22,3,3,wood)
    }
    if(role==='camdze'){
      // Gazda Čamdže — lakeside chef apron, fisherman cap & golden fish platter!
      box(-8,-22,16,16,'#ede2c6')
      box(-9,-50,18,5,'#2a4d5c');box(-10,-46,20,2,gold)
      oval(12,-17,6,3,'#9e6534');oval(12,-18,4,2,'#f2b346')
    }
    if(role==='archive'){
      // Notar Mišo — spectacles, notary seal, ledger
      box(-6,-42,5,3,'#d7e5ee');box(1,-42,5,3,'#d7e5ee')
      box(-8,-52,17,8,cloth);box(-10,-46,21,2,gold)
      line(-8,-31,0,-21,'#b5322b',2);line(8,-31,0,-21,'#b5322b',2);oval(0,-21,3,3,gold)
      box(7,-22,10,13,'#e5c99b');oval(12,-14,3,3,'#b5322b')
    }
  })
}
function tankard(x,y,tilt=0){
  c.save();c.translate(x,y);c.rotate(tilt)
  box(3,-7,4,6,'#c19a57');box(4,-6,2,4,wood)
  box(-4,-8,8,9,'#633a1d');box(-3,-8,3,8,'#a5692d')
  for(const dy of [-7,-1])box(-4,dy,8,1,'#d5b379')
  oval(0,-8,4,1,'#fff0be');box(-3,-9,3,4,'#f2d594')
  c.restore()
}
function tavern(){
  box(0,0,360,240,'#1e130f')
  for(let y=0;y<240;y+=9){
    for(let x=-rnd(55);x<360;){
      const w=43+Math.floor(rnd(46))
      box(x,y,w-1,8,pick(y<99?['#42281c','#382219','#492e1f']:['#593624','#69432a','#503220']))
      box(x,y,w-1,1,'#f8c77924')
      for(let j=0;j<6;j++)box(x+rnd(w-18),y+1+rnd(6),rnd(18),1,'#170e0a38')
      box(x+2,y+4,1,1,ink);x+=w
    }
  }
  for(const x of [0,92,262,349]){
    box(x,0,11,108,'#211409');box(x+1,0,3,108,'#714529')
    for(const y of [18,78,95])box(x,y,11,4,'#272423')
  }
  box(0,4,360,11,'#21140f');box(0,5,360,2,'#74472e')
  masonry(16,0,70,105);box(16,0,70,105,'#29191577')
  oval(51,69,26,23,ink);box(25,68,53,34,ink)
  box(11,38,80,7,wood);box(10,37,82,2,'#b67b43')
  for(const y of [38,61,83]){
    box(108,y,149,5,'#1a110c');box(107,y,151,2,'#976039')
    for(let x=111;x<249;x+=9+Math.round(rnd(4))){
      if(rnd()<.18)continue
      const h=6+rnd(6),color=pick(['#48603d','#8e3b21','#996125','#4b655d'])
      box(x,y-h,7,h,color);box(x+2,y-h-5,3,6,color)
      box(x+2,y-h-5,3,2,'#c18b50');box(x+1,y-h+1,1,h-3,'#ffe4a36b')
      box(x+1,y-5,5,3,'#c5a472')
    }
  }
  for(const [x,y] of [[293,72],[328,72],[310,42]]){
    oval(x,y,18,18,ink);oval(x,y,16,16,'#8d572a');oval(x,y,14,14,wood)
    for(let j=-11;j<=11;j+=4)box(x+j,y-10,2,21,'#744025')
    oval(x,y+7,3,3,'#ba8548');box(x-1,y+7,3,6,gold)
  }
  for(const x of [102,262]){
    box(x,0,2,34,ink);box(x-7,30,16,21,ink);box(x-5,33,12,15,'#ef8726')
    box(x-3,35,8,12,gold);box(x,32,2,17,wood);glow(x,40,48,'#ff8c2788')
  }
  for(const [x,y] of [[116,137],[245,137],[74,215],[294,217]]){
    box(x-9,y,4,14,wood);box(x+6,y,4,14,wood)
    oval(x,y,12,6,'#251612');oval(x,y-2,12,5,'#895633')
  }
  box(0,0,360,240,'#180c0838')
  return [[22,37],[77,37],[126,103],[244,103],[62,165],[297,182]]
}
function drinker(x,y,dir,shirt,hair,phase){
  const sip=Math.max(0,Math.sin(now*1.65+phase)*1.7-.62)
  c.save();c.translate(x,y);c.scale(dir,1)
  oval(0,10,15,5,'#100c09aa');box(-9,-8,16,17,'#211b18')
  box(-12,-26,21,25,shirt);box(-11,-24,4,21,'#0004')
  oval(0,-26,11,5,shirt)
  c.translate(0,Math.round(Math.sin(now*2+phase)))
  oval(0,-34,9,10,hair);box(-4,-38,12,10,'#b16c43')
  box(7,-35,3,4,'#d68f52');box(4,-36,4,2,'#271b13')
  poly(hair,-5,-33,2,-30,9,-31,7,-24,0,-22,-5,-27)
  if(phase>3){oval(0,-41,10,5,shirt);box(-10,-41,20,3,'#b28045')}
  const handX=16-5*sip,handY=-11-15*sip
  line(-7,-23,-4,-10,shirt,7);line(-2,-10,handX-2,handY,'#985531',5)
  tankard(handX,handY,-sip*.76);box(handX-5,handY-5,4,5,'#d08c53')
  c.restore()
}
function tavernLife(){
  for(let j=0;j<16;j++){
    const x=30+j*2.7,h=10+Math.sin(j*4+now*7)*7+Math.sin(j*2+now*4)*5
    line(x,96,x+3*Math.sin(now*5+j),85-h,'#df5117',3)
    line(x,96,x+1,91-h*.7,'#ffb12c',3)
  }
  for(const side of [-1,1])line(33,94+side*3,68,94-side*3,wood,4)
  glow(51,90,86+5*Math.sin(now*7),'#ff8529bd')
  blit(room.resident,193,121+Math.sin(now*3)*.6,true)
  box(105,104,157,24,'#2f190f')
  for(let x=108;x<260;x+=9)box(x,109,8,17,'#63361c')
  box(101,98,165,12,'#8b532a');box(101,108,165,2,'#d4944f')
  for(const x of [142,154,220])tankard(x,105)
  for(const [x,y] of [[62,166],[297,183]]){
    const left=x<180
    drinker(x-9,y-22,1,left?'#664828':'#783327','#40251b',left?1:4)
    oval(x,y+20,42,12,'#150e0c88')
    for(const dx of [-22,18])box(x+dx,y,6,24,wood)
    oval(x,y+5,39,17,'#321d12');oval(x,y,39,17,'#86542f')
    for(let j=-2;j<=2;j++)box(x-32,y+j*5,64,1,'#693d21')
    oval(x+10,y+4,9,5,'#bfa47b');oval(x+10,y+3,7,4,'#6b3923')
    box(x+6,y+1,8,3,'#d09346');tankard(x-13,y+6)
    drinker(x-38,y+13,1,left?'#40534b':'#644335',left?'#94816a':'#342018',left?0:5.4)
    drinker(x+38,y+14,-1,left?'#843b26':'#344857',left?'#302018':'#92502a',left?3.3:2.2)
  }
}
function tradingHouse(){
  box(0,0,360,240,'#241710')
  for(let y=0;y<240;y+=10)for(let x=-rnd(60);x<360;x+=60){
    box(x,y,59,9,pick(['#5e3925','#67432e','#4b3023']))
    box(x,y,59,1,'#b67f483d')
    for(let i=0;i<5;i++)box(x+rnd(36),y+rnd(8),rnd(22),1,'#24130744')
  }
  box(0,0,360,104,'#100c0a77')
  for(const x of [4,98,255,346]){
    box(x,0,10,112,'#2e1b12');box(x+1,0,3,111,'#946338')
    for(const y of [4,87,102])box(x,y,10,4,'#202122')
  }
  for(const x of [20,269]){
    box(x,10,72,86,'#201610')
    for(let i=0;i<3;i++){
      const y=34+i*27
      box(x-2,y,76,4,'#734323');box(x-2,y,76,1,'#bd894e')
      for(let j=0;j<3;j++){
        const u=x+5+j*22
        if(i===1){
          const col=pick(['#7b3324','#536856','#b2864d'])
          box(u,y-16,18,16,col);box(u+3,y-16,2,16,gold);box(u+13,y-16,2,16,gold)
        }else{
          oval(u+8,y-7,9,7,'#875735');box(u+4,y-18,9,8,'#b17841')
          box(u+3,y-14,11,2,'#e3be79');box(u+3,y-8,2,5,'#c39359')
        }
      }
    }
  }
  box(116,12,132,76,'#402219');box(118,14,128,72,'#703123')
  for(let j=0;j<13;j++)for(const y of [19,81])oval(122+j*10,y,2,2,'#c88b47')
  for(const x of [140,218])c.drawImage(icons.pelt,x-27,21,53,55)
  for(const x of [48,307]){
    for(let j=0;j<3;j++){
      const u=x-25+j*8,y=150+j*21
      box(u,y,51,31,wood);box(u+1,y+2,49,26,'#774428')
      for(let k=0;k<4;k++)box(u+3,y+6*k+4,45,1,'#402619')
      line(u+2,y+2,u+45,y+24,'#a6723f',4)
      box(u-2,y-3,55,6,'#a97543')
      for(const dx of [6,39])box(u+dx,y-3,5,33,'#362b21')
    }
    blit(icons[x<100?'bag':'tusk'],x,150)
  }
  box(123,158,116,82,'#34271e');box(126,161,110,79,'#304841')
  for(let j=0;j<4;j++)for(const x of [132,229])oval(x,170+j*17,3,5,'#ae7e42')
  return [[30,111],[333,111],[97,145],[258,145]]
}
function tradeCounter(){
  box(85,107,189,26,'#381f14')
  for(let x=88;x<271;x+=10)box(x,110,9,21,'#65391c')
  box(81,97,197,15,'#865632');box(81,110,197,2,'#cb975b')
  blit(icons.book,237,111)
  for(let i=0;i<4;i++){
    const x=159+i*9
    for(let j=0;j<=i%3;j++)oval(x,106-j*3,4,2,'#d29738')
    box(x-3,104-i%3*3,5,1,gold)
  }
  box(123,69,3,37,gold);box(113,103,22,3,'#ce904b')
  const sway=Math.sin(now*1.5)*2
  line(105,75-sway,143,75+sway,gold,2)
  for(const j of [-1,1]){
    const x=124+j*18,y=75+j*sway
    for(const dx of [-9,9])line(x,y,x+dx,y+15,'#dfbe79')
    oval(x,y+16,10,3,'#b57937');box(x-10,y+14,21,2,gold)
  }
}
function interior(kind,role){
  const old=c,oldSeed=seed
  const img=surface(360,240)
  seed=931;c=img.getContext('2d')
  if(kind==='inn'||kind==='trader'){
    const lights=kind==='inn'?tavern():tradingHouse()
    if(role==='rest'){
      // Kafana "Lovac" antlers trophy & crossed blades behind Hrnja
      oval(180,22,12,9,'#583721');oval(180,21,8,6,'#7a4f30')
      for(const s of [-1,1]){
        line(180+s*5,19,180+s*22,7,'#d7c59c',2);line(180+s*14,13,180+s*18,5,'#d7c59c',2)
        line(180+s*11,16,180+s*9,8,'#d7c59c',2)
      }
      line(164,34,196,24,'#c7d4da',2);line(196,34,164,24,'#c7d4da',2)
    }
    if(role==='camdze'){
      // Restoran Čamdže — lakeside fishing net & trophy Golden Carp mounted on wall!
      for(let j=0;j<10;j++){
        line(120+j*12,12,135+j*11,56,'#c7b89255')
        line(118,16+j*4,242,22+j*4,'#d8c89e44')
      }
      blit(icons.goldenCarp,180,44)
      blit(icons.friedFish,148,107);blit(icons.friedFish,214,107)
    }
    c=old;seed=oldSeed
    return {img,lights}
  }
  const church=kind==='church',smith=kind==='smith'
  box(0,0,360,240,'#101312')
  for(let y=100;y<240;y+=10)for(let x=-20;x<360;x+=32){
    const u=x+y%20
    box(u,y,31,9,pick(church?['#555454','#444441','#4f504e']:['#684529','#593a24','#4c301f']))
    box(u,y,30,1,'#ffffff20')
  }
  masonry(0,0,360,101);box(0,0,360,101,'#0e101696')
  for(let j=0;j<5;j++){
    const x=12+j*84
    box(x-5,0,11,108,ink);box(x-3,0,4,103,church?'#696358':'#6d482e')
    box(x-9,94,19,12,'#28211d')
    if(j<4){
      line(x,47,x+40,0,'#211d19',6);line(x+40,0,x+83,47,'#211d19',6)
    }
  }
  const rug={fish:'#254852',hall:'#1f5c35',archive:'#293947',deathvetak:'#36582a'}[role]||(church?'#71252a':kind==='farm'?'#4a5032':'#6a3525')
  box(146,91,68,149,rug)
  for(const x of [149,209])box(x,93,2,147,'#bc9051')
  for(let y=105;y<240;y+=16)for(const x of [155,204])oval(x,y,2,3,'#d2984c')
  if(church){
    for(const x of [54,138,222,306]){
      oval(x,44,19,25,ink);box(x-19,44,39,38,ink)
      for(let i=-15;i<=15;i+=5)for(let y=29+Math.abs(i);y<77;y+=6){
        box(x+i-2,y,4,5,pick(['#b3442f','#427a94','#edb04c','#3d4c85','#9ab0ac']))
      }
      box(x-2,27,4,53,ink);box(x-16,52,33,3,ink)
      glow(x,48,48,'#e8b86859')
      poly('#ffda9a17',x-16,53,x+15,53,x+78,203,x+12,199)
    }
    box(176,18,9,63,wood);box(157,33,47,9,wood)
    box(178,20,4,57,gold);box(159,35,42,4,gold)
    glow(180,39,53,'#ffd36666')
    masonry(132,86,96,29);box(128,82,104,6,'#b5a17e')
    box(163,83,34,31,rug);box(179,87,3,22,gold);box(173,93,15,3,gold)
    for(let y=147;y<235;y+=31)for(const x of [14,247]){
      box(x,y,99,13,wood);box(x,y,99,4,'#a27140');box(x,y+13,99,4,ink)
      for(const dx of [0,94])box(x+dx,y-3,5,23,'#59371d')
    }
  }else{
    for(const x of [56,302]){
      windowAt(x,40);box(x-31,72,62,34,wood);box(x-32,72,64,4,'#90663c')
      for(let i=0;i<6;i++){
        const u=x-25+i*10
        box(u,64,5,8,pick(['#787c52','#a44a23','#477367']));box(u+1,61,3,4,gold)
      }
    }
    if(smith){
      masonry(115,5,124,100);oval(176,80,44,39,ink);box(132,74,88,27,ink)
      for(let i=0;i<63;i++){
        const x=140+rnd(72)
        line(x,99,x+rnd(8),98-rnd(34),pick(['#c4360c','#fc8023','#ffca41']),3)
      }
      glow(176,87,88,'#ff77169e')
      box(46,159,38,28,wood);box(38,152,58,12,'#414649')
      poly('#89908b',24,146,97,146,88,155,43,155)
    }else{
      box(119,14,120,79,'#35251c');box(122,17,114,73,rug)
      for(let i=0;i<6;i++)ring(180,54,10+i*6,'#c09051')
      for(const x of [47,290]){
        oval(x,167,33,17,wood);oval(x,161,33,16,'#926137')
        if(role==='fish')blit(icons.fish,x,162)
        else if(role==='vlahHut')blit(icons.goatCheese,x,162)
        else if(role==='archive')blit(icons.book,x,162)
        else if(kind==='farm')blit(icons.straw,x,162)
        else blit(icons[kind==='healer'?'potion':'map'],x,162)
      }
      if(role==='vlahHut'){
        // Cozy Doložaj mountain cheese racks lined with goat cheese wheels!
        for(const x of [19,264])for(let y=34;y<92;y+=22){
          box(x,y,76,4,wood);box(x,y,76,1,'#a87b4a')
          for(let i=8;i<70;i+=20){
            oval(x+i,y-4,8,4,'#ded3a8');oval(x+i,y-6,8,3,'#f7f0cf')
          }
        }
        blit(icons.shepherdStaff,180,58)
      }
      if(role==='archive')for(const x of [19,264])for(let y=30;y<94;y+=19){
        box(x,y,76,18,wood)
        for(let i=1;i<74;i+=6){
          const h=10+rnd(7)
          box(x+i,y+17-h,5,h,pick(['#8b3732','#414b3a','#91653e','#3a4a52']))
          box(x+i,y+14,5,1,gold)
        }
      }
      if(role==='hall')blit(icons.shield,180,59)
      if(role==='fish')for(let j=0;j<12;j++){
        line(122+j*9,17,141+j*8,77,'#bcab8588')
        line(122,17+j*5,235,28+j*5,'#d5ba8888')
      }
    }
  }
  const lights=church?[[140,82],[149,82],[211,82],[220,82],[118,151],[242,151],[118,213],[242,213]]:[[91,98],[263,98],[27,146],[330,146]]
  for(const [x,y] of lights){box(x-1,y-10,3,10,'#c9b682');glow(x,y-11,36,'#ff982387')}
  c=old;seed=oldSeed
  return {img,lights}
}
function enterRoom(b){
  stopSounds()
  sfxDoor()
  room={...b,...interior(b.kind,b.role),resident:resident(b.kind,b.role),x:180,y:209,goal:null}
  document.body.classList.add('inside')
  $('speak').textContent='Razgovaraj · '+b.npc
  $('speak').onclick=()=>room.goal={x:180,y:151,talk:true}
  $('leave').onclick=leaveRoom
  $('tip').textContent='';hud();save()
}
function leaveRoom(){
  if(!room)return
  sfxDoor()
  room=null;document.body.classList.remove('inside')
  hover=null;toast=0;$('tip').textContent='';hud();save()
  if(typeof pendingPowerPopup!=='undefined'&&pendingPowerPopup&&!panel.open){pendingPowerPopup=false;showPowerUnlockPopup()}
}
function roomScale(){
  return Math.min(world.width/360,world.height*.77/240)
}
function roomPoint(e){
  const x=(e.clientX/innerWidth-.5)*world.width/roomScale()+180
  const y=(e.clientY/innerHeight-.5)*world.height/roomScale()+120
  return {x,y,talk:Math.abs(x-188)<30&&y>=54&&y<=136}
}
function roomClick(e){
  const p=roomPoint(e)
  if(p.talk){$('speak').click();return}
  if(p.y>=218&&Math.abs(p.x-180)<40){leaveRoom();return}
  room.goal={x:Math.max(130,Math.min(230,p.x)),y:Math.max(141,Math.min(214,p.y))}
}
function drawRoom(dt){
  const s=roomScale(),w=world.width,h=world.height
  c=ctx;c.setTransform(1,0,0,1,0,0);box(0,0,w,h,'#070a0a')
  c.setTransform(s,0,0,s,w/2-180*s,h/2-120*s)
  c.drawImage(room.img,0,0)
  if(room.kind==='inn')tavernLife()
  else blit(room.resident,193,126+Math.sin(now*3)*.6,true)
  if(room.kind==='trader')tradeCounter()
  for(const [x,y] of room.lights){
    const t=Math.sin(now*8+x)
    if(room.kind==='inn'||room.kind==='trader')box(x-1,y-10,3,10,'#e9ca92')
    oval(x,y-12,1,3+t,gold);glow(x,y-12,19+t*3,'#ffe16985')
  }
  if(room.kind==='smith')glow(177,89,55+Math.sin(now*6)*9,'#ff731e9a')
  label(193,66,room.npc,gold)
  if(room.goal){
    const p=room.goal,d=distance(room,p),step=dt*65
    if(d<=step){
      room.x=p.x;room.y=p.y;room.goal=null
      if(p.talk)residentTalk()
    }else{
      room.x+=(p.x-room.x)*step/d;room.y+=(p.y-room.y)*step/d;walk+=step
    }
  }
  ring(room.x,room.y,15,gold)
  blit(heroes[room.goal?Math.floor(walk/5)%4:0],room.x,room.y)
  label(180,233,'↓ Izlaz',gold)
  drawEffects(room)
}
function residentTalk(){
  const b=room
  sfxGreet(b.role||b.kind)
  if(b.role)return lukavacTalk()
  if(b.kind==='farm'){farmTalk();return}
  if(b.kind==='smith'){shop();return}
  if(b.kind==='trader'){market();return}
  const rest=()=>{heal();player.sp=maxSP();sfxMagic();closePanel()}
  const services={
    church:[speech(player.quest===4?'petar-peace':'petar-warning'),'Blagoslov · Obnovi zdravlje',rest],
    inn:['<p>„U kući ispod kovačnice živi Mara. Kaže da joj vrane odnesoše žetvu. Odmori se prije puta.“</p>','Prenoći i obnovi snagu',rest],
    healer:[speech('andja-potions'),'Kupi napitak · 3 novčića',()=>{
      if(player.coins<3)return
      player.coins-=3;player.potions++;closePanel();chime(510,.5)
    }],
    lodge:[speech('jovan-hunt'),'Povratak u Donji Lug',()=>{
      player.x=X;player.y=Y;closePanel();leaveRoom()
    }]
  }
  const [line,action,fn]=services[b.kind]
  const coins=b.kind==='healer'?`<p>Novčići: ${player.coins}</p>`:''
  dialog(b.name,b.npc,line+coins,[[action,fn],['Zbogom',closePanel]])
  article.querySelector('button').disabled=b.kind==='healer'&&player.coins<3
}
