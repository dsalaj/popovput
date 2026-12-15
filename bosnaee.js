const lukavac={x:4520,y:2600}
const bistaracko={x:4500,y:1180,name:'Bistaracko jezero'}
const zagorsko={x:3470,y:2410,name:'Zagorsko Jezero'}
const district=[
  [4240,2420,'farm','Vjetrenjača','Mlinar Ilija','mill'],
  [4500,2440,'lodge','Općina','Načelnik Pero','hall'],
  [4780,2420,'lodge','Pisarnica','Pisar Ćiro','archive'],
  [4210,2590,'inn','Kod tri kuma','Krčmar Mujo','rest'],
  [4810,2590,'healer','Biljna apoteka','Travarka Zora','herbs'],
  [4240,2770,'smith','Kovačnica','Kovač Vidan','forge'],
  [4430,2760,'church','Crkva sv. Save','Otac Teofil','chapel'],
  [4620,2760,'trader','Pijaca','Trgovac Ismet','market'],
  [4800,2770,'farm','Ribarska kuća','Ribarka Jela','fish']
].map(([x,y,kind,name,npc,role])=>({x,y,kind,name,npc,role,type:'door'}))
buildings.push(...district)
const homeOf=role=>district.find(b=>b.role===role)
const wagon={x:700,y:650,type:'site',name:'Kola za Lukavac'}
const returnWagon={x:4420,y:2620,type:'site',name:'Kola za Donji Lug'}
const spring={x:3830,y:2510,type:'site',name:'Vodonojev izvor'}
const stones={x:4060,y:2870,type:'site',name:'Vilino kolo'}
const initialSites=[returnWagon,spring,stones]
const sites=[wagon,...initialSites]
function wagonUnlocked(){
  return player.quest===4
}
function availableSites(){
  return wagonUnlocked()?sites:initialSites
}
const contracts={
  seal:{
    title:'Pečat iz Kikinde',role:'hall',coins:19,xp:35,
    goals:['Posjeti načelnika u Lukavcu.','Provjeri Savinu ispravu u pisarnici.','Porazi drekavca na groblju sjeveroistočno od sela.','Vrati pečat načelniku.','Pečat je vraćen. Nedjeljom se više ne ovjerava.'],
    intro:'„Došao neki s potvrdom da je Sveti Sava iz Kikinde. Kažem ja: gdje ti je pečat? A s groblja nešto dreknu: kod mene! Pitaj Ćiru šta je upisao.“',
    ending:'„Original! Eto, napokon mogu ovjeriti prijavu da nam je pečat nestao.“',
    boss:[4920,2200,'drekavac']
  },
  water:{
    title:'Dug pod vodom',role:'mill',coins:16,xp:30,
    goals:['Potraži mlinara u Lukavcu.','Na istočnoj obali Zagorskog jezera ponudi smuđa ili izazovi Vodonoja.','Savladaj Vodonoja kod izvora.','Javi Iliji da je izvor slobodan.','Voda opet teče do sela.'],
    intro:'„Vjetra ima, a pšenica se suši. Moj je djed obećao Vodonoju prvog smuđa svake zime. Ja mu poslao sliku ribe. Sad mi šalje sliku vode.“',
    ending:'„Čuješ potok? Proključao je usred njive! Od danas mu nosim ribu lično.“',
    boss:[3890,2500,'vodonoj']
  },
  dance:{
    title:'Kolo bez muzike',role:'chapel',coins:12,xp:25,
    goals:['Razgovaraj s ocem Teofilom u Lukavcu.','Nađi vilino kolo na jugozapadu. Zapamti: korijen, grana, nebo.','Vrati se Teofilu po blagoslov.','Vile su vratile glasove svatovima.'],
    intro:'„Kum se zakleo da bolje igra od vila. Sad svi svatovi šute, samo harmonika sama svira. Kod tri kamena ponovi zavjet: od korijena, preko grane, do neba.“',
    ending:'„Vratili su im se glasovi. Kum opet pjeva. Možda smo prenaglili.“'
  }
}
function contractTarget(key){
  const q=contracts[key],stage=player[key]
  if(stage===1)return {seal:homeOf('archive'),water:spring,dance:stones}[key]
  if(stage===2&&q.boss)return enemies.find(m=>m.contract===key)
  return stage<q.goals.length-1?homeOf(q.role):null
}
function advanceContract(key,stage){
  player[key]=stage
  player.story=key
  if(stage===2&&contracts[key].boss)spawn(...contracts[key].boss,key)
  closePanel()
  if(room)leaveRoom()
  message(contracts[key].goals[stage])
}
function contractTalk(key){
  const q=contracts[key],stage=player[key],done=q.goals.length-1
  const reward=`${q.coins} novčića · ${q.xp} iskustva`
  const text=stage===0?q.intro:stage===done-1?q.ending:q.goals[stage]
  const actions=[]
  if(!stage)actions.push(['Prihvati zadatak',()=>advanceContract(key,1)])
  else if(stage===done-1)actions.push(['Uzmi nagradu',()=>{
    player[key]=done;player.story=null;player.coins+=q.coins;gain(q.xp)
    closePanel();leaveRoom();chime(440,1);message(reward)
  }])
  else if(stage<done)actions.push(['Prati zadatak',()=>{player.story=key;closePanel();leaveRoom()}])
  actions.push(['Zbogom',closePanel])
  dialog(room.npc,q.title,`<p>${text}</p>${stage<done?`<small>NAGRADA · ${reward}</small><p></p>`:''}`,actions)
}
function lukavacTalk(){
  const {role,name,npc}=room
  const key=Object.keys(contracts).find(k=>contracts[k].role===role)
  if(key)return contractTalk(key)
  if(role==='forge')return shop()
  const say=(text,actions=[])=>dialog(name,npc,`<p>„${text}“</p><p>Novčići: ${player.coins}</p>`,[...actions,['Zbogom',closePanel]])
  if(role==='archive'){
    if(player.seal!==1)return say('Za izvod iz knjige živih treba ti potvrda da nisi mrtav. Za nju dođi sutra.')
    return say('Evo ga! Mjesto rođenja: prazno. Mjesto predaje zahtjeva: Kikinda. To ti nije isto. Drekavac je odnio pečat na staro groblje. Kad udahne, brani se!',[['Potraži drekavca',()=>advanceContract('seal',2)]])
  }
  if(role==='rest')return say('Kod nas se spava besplatno. Plaća samo onaj ko hrče.',[['Odmori se',()=>{
    heal();player.sp=maxSP();closePanel();chime(294,2)
  }]])
  if(role==='market'){
    const goods=Object.keys(wares).filter(k=>player[k]&&k!=='silverPelt')
    return say(goods.length?'Kupujem po komadu. Srebrno krzno čuvaj za Hasana.':'Donesi krzno, ribu ili kakvu starinu. Ne primam dugme umjesto novca.',
      goods.map(k=>[`Prodaj: ${wares[k].name} · +${wares[k].price}`,()=>{
        player[k]--;player.coins+=wares[k].price
        if(!player.fish&&consume==='fish')consume=null
        save();chime(620,.3);lukavacTalk()
      }]))
  }
  const fish=role==='fish',price=fish?4:3
  say(fish?'Jutros sam išla na Bistaracko jezero. Smuđ je svjež. Ako ti šta šapne, ne odgovaraj.':'Od ove trave i mrtav bi ustao. Mada, po selu već imamo takvih.',[
    [`Kupi ${fish?'smuđa':'napitak'} · ${price} novčića`,()=>{
      player.coins-=price;player[fish?'fish':'potions']++;closePanel();chime(510,.5)
    }]
  ])
  article.querySelector('button').disabled=player.coins<price
}
function visitSite(o){
  if(o===wagon||o===returnWagon){
    const east=o===wagon
    if(east&&!wagonUnlocked())return message('Prvo vrati crkveno zvono Milutinu.')
    dialog('KOČIJAŠ RISTO',o.name,`<p>„${east?'Kad ugledaš dim iz krečana, stigli smo u Lukavac. Tamo i drekavac ima kućni broj. Pitaj načelnika za posao.':'Do Donjeg Luga? Drži šešir. Ovaj put zna svaku rupu.'}“</p>`,[
      ['Kreni besplatno',()=>{
        player.x=east?lukavac.x:X;player.y=east?lukavac.y:Y
        target=hover=consume=null;route=[];guard=false;stopFishing()
        closePanel();chime(196,.7);message(region())
      }],['Ostani',closePanel]])
  }else if(o===spring){
    if(player.water!==1)return message(!player.water?'Tragovi vode prema vjetrenjači.':player.water===2?'Vodonoj je izašao iz dubine.':'Voda opet teče.')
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
  for(const [x,y,height] of [[4350,2420,105],[4400,2420,137],[4660,2415,125],[4320,2760,87]]){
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
  for(const side of [-1,1]){
    for(let i=0;i<10;i++)place(trees[12+i%6],4520+side*(66+i*22),2320+i%3*7,5,6)
    for(const y of [2510,2695]){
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
      }),4520+side*118,y,36,17)
    }
    for(const x of [4520+side*53,4520+side*220]){
      torch(x,2550);torch(x,2650)
    }
  }
  for(const x of [4100,4940])for(const y of [2520,2680]){
    place(sprite(86,134,()=>{
      masonry(-24,-79,48,79);box(-29,-88,58,21,wood)
      for(let j=-24;j<=24;j+=12)box(j,-86,5,14,ink)
      roof(0,-120,72,34,32,true)
      poly('#78282b',-10,-68,10,-68,10,-22,0,-13,-10,-22)
      line(-7,-50,7,-36,gold,2);line(7,-50,-7,-36,gold,2)
      box(-1,-58,2,31,gold)
    }),x,y,24,24)
    torch(x+28,y)
  }
  for(let i=0;i<22;i++){
    const x=4780+i%8*38,y=2080+Math.floor(i/8)*39+rnd(9)
    place(sprite(28,38,()=>{
      masonry(-7,-20,15,20);box(-3,-18,6,12,ink);box(-5,-15,10,2,ink)
      oval(0,-2,11,3,'#404531')
    }),x,y)
  }
  for(const [x,y] of [[940,1870],[1970,2340],[2870,1230],[3350,1740],[3800,690],[4710,1650],[4160,2370],[4640,2880]]){
    fence(x,y,7)
    for(let i=0;i<500;i++){
      const a=x+rnd(100),b=y-rnd(65)-5
      line(a,b,a+2,b-8,'#918039');box(a+1,b-10,2,4,'#dfb757')
    }
  }
}
const townsfolk=[
  [4394,2528,'farm'],[4655,2528,'trader'],[4382,2708,'lodge'],[4668,2708,'healer'],
  [4300,2572,'smith'],[4720,2640,'lodge']
].map(([x,y,kind])=>({x,y,img:resident(kind)}))
function drawLukavac(visible){
  for(const [i,person] of townsfolk.entries()){
    const {x,y,img}=person
    if(!visible(x,y))continue
    const phase=now*.43+i*2,walking=i>=4
    const u=x+(walking?60*Math.sin(phase):0)
    oval(u,y,12,4,'#07070688')
    blit(img,u,y+(walking?Math.sin(now*9+i)*1.4:Math.sin(now*2+i)*.7),walking?Math.cos(phase)<0:i%2===1)
  }
  for(const cart of [wagon,returnWagon]){
    const {x,y}=cart
    if((cart===wagon&&!wagonUnlocked())||!visible(x,y))continue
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
  if(visible(4240,2420)){
    c.save();c.translate(4240,2355);c.rotate(now*.48)
    for(let i=0;i<4;i++){
      c.rotate(Math.PI/2);box(-1,-61,4,61,wood);box(3,-59,11,40,'#c6ac78')
      for(let j=-58;j<-18;j+=8)box(3,j,11,1,'#775230')
    }
    oval(0,0,6,6,wood);oval(0,0,3,3,gold);c.restore()
  }
  if(visible(lukavac.x,lukavac.y)){
    for(const side of [-1,1])for(let i=0;i<11;i++){
      const x=4520+side*(66+i*15),y=2523+Math.sin(i*.31)*12
      line(x,y,x+side*15,y+Math.cos(i*.31)*4,wood)
      poly(i%2?'#a34338':'#c49643',x,y,x+side*11,y+3,x+side*6+Math.sin(now*3+i)*2,y+14)
    }
  }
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
