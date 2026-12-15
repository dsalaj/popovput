const $=id=>document.getElementById(id)
const world=$('world'),panel=$('panel'),article=panel.querySelector('article')
const ctx=world.getContext('2d')
const elder={x:854,y:592,name:'Starac Milutin',type:'elder'}
const den={x:2180,y:700}
const initial={x:X,y:Y,hp:36,sp:6,level:1,xp:0,turn:1,quest:0,coins:5,potions:3,shield:false,
  pelt:0,fang:0,silverPelt:0,brooch:0,tusk:0,peltsSold:0,
  name:'Vuk Radović',strength:3,agility:3,wisdom:3,sword:true,owned:['sword'],
  farm:0,timber:false,straw:false,trackFarm:false,cleared:[],fish:0,
  story:null,seal:0,water:0,dance:0,scale:0,claw:0}
const saveKey='popovput-v1'
let audio
function chime(frequency,duration,volume=.07){
  if(!audio)return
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
let player={...initial},error='',hasSave=false
try{
  const saved=localStorage.getItem(saveKey)
  if(saved){
    player={...initial,...JSON.parse(saved)}
    if(player.farm===3)player.trackFarm=false
    else if(player.quest===4)player.trackFarm=true
    // Old crystals bought the same five coins and filled the same crafting slot.
    if(player.crystals)player.fang+=player.crystals
    delete player.crystals
    delete player.hit
    hasSave=true
  }
}catch{error='Nije moguće učitati snimljenu igru.'}
function save(){
  try{localStorage.setItem(saveKey,JSON.stringify({...player,groundLoot:loot}))}
  catch{if(!error){error='Igra se ne može sačuvati u ovom pregledniku.';log(error)}}
}
const enemies=[],loot=[],effects=[],events=[]
let route=[],target=null,hover=null,guard=false,consume=null,remaining=3,now=0,previous=0
let camX,camY,scale,toast=0,walk=0,face=1,lastHit=-1
const impactTime=.29
let raisedAt=-1,blockedAt=-1
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const maxHP=(p=player)=>27+3*p.strength+(p.level-1)*6
const maxSP=(p=player)=>3+p.agility
const healing=(p=player)=>6+3*p.wisdom
const roadBonus=1.35
const speed=(p=player)=>(30+3*p.agility+(p.boots?6:0))*(onRoad(p.x,p.y)?roadBonus:1)
const damage=(p=player)=>1+p.strength+p.level+(p.sword?3:0)
const defense=()=> (player.shield?3:0)+(player.armor?2:0)+(player.helm?1:0)
const goals=['Razgovaraj sa starcem Milutinom.','Pronađi sivog predvodnika u Mrkoj šumi na istoku.','Uzmi zvono iz plijena.','Vrati zvono Milutinu.','Zvono je vraćeno u selo.']
function region(){
  if(room)return room.name
  if(distance(player,lukavac)<430)return 'Lukavac'
  if(distance(player,bistaracko)<520)return bistaracko.name
  if(distance(player,zagorsko)<490)return zagorsko.name
  if(distance(player,stones)<190)return 'Vilino kolo'
  if(distance(player,{x:4920,y:2200})<230)return 'Staro groblje'
  if(player.y>=1680)return player.x<1100?'Zlatni rit':player.x<2600?'Kneževa visoravan':player.x<3980?'Zagorska brda':'Lukavačka ravnica'
  if(player.x>=2600)return player.x<3750?'Srebreno jezero':'Perunovi klanci'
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
  log(s);toast=now+2.6;$('hint').textContent=s
}
function hud(){
  $('heroName').textContent=player.name
  $('potion').title=`Napitak zdravlja · +${healing()} zdravlja`
  $('village').textContent=region()
  $('level').textContent=player.level
  $('hp').textContent=`${player.hp} / ${maxHP()}`
  $('sp').textContent=`${player.sp} / ${maxSP()}`
  $('health').style.width=100*player.hp/maxHP()+'%'
  $('energy').style.width=100*player.sp/maxSP()+'%'
  $('count').textContent=player.potions
  $('turn').textContent='POTEZ '+player.turn
  const story=contracts[player.story]
  $('goal').textContent=story?story.goals[player[player.story]]:player.trackFarm?farmGoal():goals[player.quest]
  $('quest').querySelector('strong').textContent=story?story.title:player.trackFarm?'Vrane nad žitom':'Zvono u magli'
  $('quest').querySelector('small').textContent=!story&&(player.trackFarm?player.farm===3:player.quest===4)?'ZAVRŠEN ZADATAK':'AKTIVNI ZADATAK'
  $('guard').classList.toggle('selected',guard)
  $('attack').classList.toggle('selected',target?.type==='enemy'&&!guard&&!consume)
  $('potion').classList.toggle('selected',consume==='potion')
}
function dialog(label,title,text,buttons=[]){
  stopSounds()
  stopVoice()
  panel.classList.remove('inventory','cartography','market')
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
function closePanel(){stopVoice();panel.close();hud();save()}
$('close').onclick=closePanel
panel.oncancel=e=>{e.preventDefault();closePanel()}
panel.onclick=e=>{if(e.target===panel)closePanel()}
function talk(){
  if(player.quest===0){
    dialog('DONJI LUG · STARAC MILUTIN','Zvono u magli',`${speech('milutin-intro')}<p><small>NAGRADA</small><br>Glogov štit · 12 novčića · 30 iskustva</p>`,[
      ['Prihvati zadatak',()=>{player.quest=1;player.story=null;player.trackFarm=false;spawn(den.x,den.y,'chief');closePanel();message('Prati istočni put do Mrke šume.')}],['Kasnije',closePanel]])
  }else if(player.quest===3){
    dialog('STARAC MILUTIN','Povratak zvona',speech('milutin-bell','<p>Na prvi udar zvona iz šume se podiže jato gavranova. Milutin ti pruža štit od gloga.</p>'),[['Predaj zvono',()=>{
      player.quest=4;player.trackFarm=player.farm!==3;player.shield=true;player.coins+=12;gain(30);dress();closePanel();chime(196,5,.13)
      log('Glogov štit je opremljen. +12 novčića')
      message('Kola za Lukavac čekaju kod krčme!')
    }]])
  }else{
    dialog('DONJI LUG','Starac Milutin',`${speech(player.quest===4?'milutin-road':'milutin-trail')}<p>Novčići: ${player.coins}</p>`,[
      ['Odmori se',()=>{heal();player.sp=maxSP();closePanel();message('Odmorio si se kraj vatre.')}],
      ['Gdje je kovač?',()=>{closePanel();select(buildings.find(b=>b.kind==='smith'))}],
      ['Napitak · 4 novčića',()=>{if(player.coins<4){closePanel();message('Nemaš dovoljno novčića.');return}
        player.coins-=4;player.potions++;closePanel();message('Napitak je u torbi.')}]
    ])
  }
}
function gain(amount){
  player.xp+=amount
  while(player.xp>=40*player.level){
    player.xp-=40*player.level;player.level++;heal()
    log('Novi nivo: '+player.level+' · Zdravlje je obnovljeno.')
  }
}
function objective(){
  if(player.story)return contractTarget(player.story)
  if(player.trackFarm)return farmTarget()
  return [elder,enemies.find(m=>m.chief),loot.find(m=>m.bell),elder,null][player.quest]
}
function journal(){
  const east=distance(player,wagon)<distance(player,returnWagon)
  const canRide=!east||wagonUnlocked()
  const track=(on,key=null)=>{player.story=key;if(!key)player.trackFarm=on;hud();journal()}
  const tracking='<div id="tracking"></div>'
  dialog('DNEVNIK · Bosnaee','Zadaci',`<strong>Zvono u magli</strong><p>${goals[player.quest]}</p>
    ${player.trackFarm||player.story?'':tracking}
    <strong>Vrane nad žitom</strong><p>${farmGoal()}</p>
    ${player.trackFarm&&!player.story?tracking:''}
    <div class="order"><small>LUKAVAC · JUGOISTOK</small>
    ${canRide?`<p>${east?'Kola za Lukavac čekaju kod krčme u Donjem Lugu.':'Kola za Donji Lug čekaju na trgu u Lukavcu.'} Vožnja je besplatna.</p>
    <button id="findCart">Do kola</button>`:'<p>Vrati crkveno zvono Milutinu da otključaš kola za Lukavac.</p>'}</div>
    ${Object.entries(contracts).map(([key,q])=>`<strong>${q.title}</strong><p>${q.goals[player[key]]}</p>
      ${player.story===key?tracking:player[key]<q.goals.length-1?`<button data-story="${key}">Prati zadatak</button>`:'<small>ZAVRŠENO</small>'}<p></p>`).join('')}
    <div class="order">${orderText()}</div>
    <button id="findTrader">Do Hasana</button>
    <p>Svaki potez traje tri sekunde. Putem se krećeš 35% brže. Klikni na tlo za kretanje, a na zvijer za uzastopne napade. Odbrana zaustavlja udarce i omogućava protunapad. Napitak zamjenjuje napad u sljedećem potezu.</p>
    <small>POSLJEDNJI DOGAĐAJI</small><p>${events.slice(0,6).join('<br>')}</p>`)
  const actions=[]
  if(objective())actions.push(['Idi do cilja',()=>{closePanel();select(objective())}])
  if((player.story||player.trackFarm)&&player.quest!==4)actions.push(['Prati zvono',()=>track(false)])
  if((player.story||!player.trackFarm)&&player.farm!==3)actions.push(['Prati vrane',()=>track(true)])
  actions.push(['Otvori kartu',openMap])
  $('findTrader').onclick=visitTrader
  if(canRide)$('findCart').onclick=()=>{closePanel();select(east?wagon:returnWagon)}
  for(const button of article.querySelectorAll('[data-story]'))button.onclick=()=>track(false,button.dataset.story)
  for(const [name,fn] of actions){
    const b=document.createElement('button');b.textContent=name;b.onclick=fn
    $('tracking').append(b)
  }
}
function pause(){
  dialog('POPOV PUT','Igra je zaustavljena',`<p>Klikni na sat za predah. Igra se automatski čuva u ovom pregledniku na kraju poteza.</p>`,[
    ['Nastavi',closePanel],['Nova igra',()=>{closePanel();landing(true)}]])
}
const grid=10,cols=W/grid,rows=H/grid,free=new Uint8Array(cols*rows)
const cell=(x,y)=>Math.round(y/grid)*cols+Math.round(x/grid)
const point=i=>({x:i%cols*grid,y:Math.floor(i/cols)*grid})
function prepareGrid(){
  for(let i=0;i<free.length;i++){
    const {x,y}=point(i)
    if(x<20||x>W-20||y<20||y>H-20)continue
    if(lake(x,y)<1.01&&!onPier({x,y}))continue
    free[i]=1
  }
  for(const [a,b,u,v] of blocks){
    for(let y=Math.max(0,Math.ceil(b/grid));y<=Math.min(rows-1,Math.floor(v/grid));y++){
      for(let x=Math.max(0,Math.ceil((a-2)/grid));x<=Math.min(cols-1,Math.floor((u+2)/grid));x++)free[y*cols+x]=0
    }
  }
}
function pathTo(goal,origin=player){
  const start=cell(origin.x,origin.y),queue=[[start]],prev=new Int32Array(free.length).fill(-1)
  const cost=new Int32Array(free.length).fill(-1)
  cost[start]=0
  prev[start]=start
  let best=start,d=Infinity
  // Group grid cells by travel time so a slightly longer road can beat a shortcut.
  search: for(let i=0;i<queue.length;i++){
    if(!queue[i])continue
    for(const a of queue[i]){
      if(cost[a]!==i)continue
      const r=distance(point(a),goal)
      if(r<d){best=a;d=r}
      if(d<(goal.type==='door'?16:7.1))break search
      for(const offset of [1,-1,cols,-cols,cols+1,cols-1,1-cols,-cols-1]){
        const b=a+offset
        if(!free[b])continue
        let step=1
        if(origin===player){
          const diagonal=Math.abs(offset)!==1&&Math.abs(offset)!==cols
          const road=onRoad(b%cols*grid,Math.floor(b/cols)*grid)
          step=Math.round(100*(diagonal?Math.SQRT2:1)/(road?roadBonus:1))
        }
        const next=i+step
        if(cost[b]!==-1&&cost[b]<=next)continue
        cost[b]=next;prev[b]=a
        if(!queue[next])queue[next]=[]
        queue[next].push(b)
      }
    }
  }
  const path=[]
  while(best!==start){path.push(point(best));best=prev[best]}
  return path.reverse()
}
function select(obj){
  if(!obj)return
  stopFishing()
  target=obj.type?obj:null
  route=pathTo(obj);guard=false;toast=0
  if(!route.length&&!target)message('Ovdje nema prolaza.')
  hud()
}
function move(dt){
  let budget=dt*speed()
  while(budget>0){
    if(target&&distance(target,player)<=(target.type==='enemy'?34:26)){
      route=[]
      if(target.type!=='enemy'){
        const obj=target;target=null
        if(obj===elder)talk()
        else if(obj.type==='door')enterRoom(obj)
        else if(obj.type==='loot')collect(obj)
        else if(obj.type==='site')visitSite(obj)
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
  }
}
function spawn(x,y,kind,contract=null){
  const scout=kind==='scout',chief=kind==='chief',boar=kind==='boar',shade=kind==='shade'
  const spirit=spirits[kind]
  const hp=contract?68:spirit?42:chief?62:boar?36:shade?31:22
  const m={x,y,home:{x,y},type:'enemy',name:spirit?spirit.name:chief?'Sivi predvodnik':boar?'Divlji vepar':shade?'Utvara':'Šumski vuk',contract,spirit,chief,shade,boar,scout,hp,max:hp,born:now,attacks:0}
  enemies.push(m)
}
const dens=[
  [1250,615,'scout'],[1660,625,'scout'],[765,280,'shade'],[564,960,'shade'],
  [1180,1120,'boar'],[1730,980,'shade'],[2280,330,'shade'],[2360,1130,'wolf'],
  [805,1430,'boar'],[2030,1550,'wolf'],[320,1270,'boar'],
  [2760,370,'wolf'],[3440,440,'vodonoj'],[3990,490,'drekavac'],[4780,620,'boar'],
  [2680,900,'drekavac'],[3050,1030,'vodonoj'],[3620,1100,'wolf'],[4140,1350,'vodonoj'],
  [4890,1490,'shade'],[2750,1650,'boar'],[3410,1840,'drekavac'],[3930,1860,'wolf'],
  [4560,1880,'shade'],[4080,2180,'boar'],[266,1930,'wolf'],[238,2540,'vodonoj'],
  [750,3010,'boar'],[1300,1970,'wolf'],[1600,2220,'shade'],[2150,2190,'drekavac'],
  [1430,2630,'wolf'],[2120,3060,'vodonoj'],[2420,2790,'boar'],[2930,2430,'wolf'],
  [2880,3020,'drekavac'],[3520,2910,'shade'],[3860,3120,'boar'],[5020,2910,'vodonoj']
]
function spawnDens(respawn=false){
  for(const [x,y,kind] of dens){
    if(player.quest!==4&&player.cleared.includes(x))continue
    if(respawn&&(distance({x,y},player)<=180||enemies.some(m=>m.home.x===x)))continue
    if(!loot.some(o=>o.den===x))spawn(x,y,kind)
  }
}
function populate(){
  nextCrow=nextHowl=0
  raisedAt=blockedAt=-1
  resetMilka()
  for(const [key,q] of Object.entries(contracts))if(q.boss&&player[key]===2)spawn(...q.boss,key)
  if(player.quest===1)spawn(den.x,den.y,'chief')
  if(player.groundLoot)loot.push(...player.groundLoot)
  if(player.quest===2&&!loot.some(o=>o.bell))loot.push(dropFor({...player.drop,chief:true}))
  delete player.drop
  delete player.groundLoot
  spawnDens()
}
function pursue(dt){
  for(const m of enemies){
    const d=distance(m,player)
    const safe=distance(player,{x:X,y:Y})<230||distance(player,{x:1440,y:390})<157||distance(player,lukavac)<385
    const chasing=!safe&&d<(m.angry?360:155)&&distance(player,m.home)<360
    if(chasing&&((!m.angry&&target?.type!=='enemy')||(target?.type==='enemy'&&distance(target,player)>155))){
      select(m);message(m.name+' napada!')
    }
    if(m.angry!==chasing){
      if(chasing)sound(m.boar?'snort':m.shade||m.spirit?'wail':'snarl',m,.43,m.chief?.74:1)
      m.angry=chasing;m.path=null
    }
    const dest=chasing?player:m.home
    if(distance(m,dest)<(chasing?30:8)){m.moving=false;continue}
    if(!m.path||now>=m.repath){
      m.path=pathTo(dest,m);m.repath=now+.4
    }
    const p=m.path[0]
    if(!p)continue
    const delta=distance(p,m),s=(chasing?(m.chief?66:m.boar?60:55):33)*dt
    if(delta<=s){m.x=p.x;m.y=p.y;m.path.shift()}
    else{m.x+=(p.x-m.x)*s/delta;m.y+=(p.y-m.y)*s/delta}
    m.moving=true
    if(target===m&&(!route.length||distance(route.at(-1),m)>20))route=pathTo(m)
  }
}
function dropFor(foe){
  const goods=foe.spirit?[foe.spirit.drop]:foe.chief?['silverPelt','fang']:foe.boar?['tusk']:foe.shade?['brooch']:['pelt']
  if(goods[0]==='pelt'&&(foe.scout||rnd()<.4))goods.push('fang')
  return {x:foe.x,y:foe.y,type:'loot',den:foe.home?.x,bell:foe.chief,goods,
    name:foe.chief?'Crkveno zvono':goods.map(k=>wares[k].name).join(' · ')}
}
function collect(item){
  loot.splice(loot.indexOf(item),1)
  chime(item.bell?392:660,item.bell?2:.5)
  for(const key of item.goods)player[key]++
  const names=item.goods.map(k=>wares[k].name).join(' · ')
  if(item.bell){player.quest=3;log('U torbi: '+names);message('Zvono je u torbi. Vrati se Milutinu.')}
  else message('U torbi: '+names)
  save();hud()
}
const pier={x:570,y:650},fishHealing=10
const sweepSeconds=2.2,biteWidth=.2
const onPier=({x,y})=>x>=552&&x<642&&y>=634&&y<666
const canFish=()=>player.farm===3&&onPier(player)&&!room&&!target&&!route.length
let cast=null
function stopFishing(){
  cast=null
  $('gauge').hidden=true
  $('fishing').classList.remove('ready')
  $('cast').querySelector('span').textContent='Pecaj'
  $('cast').disabled=false
}
function fishAction(){
  if(!canFish())return
  if(!cast){
    face=-1;toast=0;guard=false;consume=null;hud()
    cast={start:now,sweepAt:now+1+rnd(2),bite:.35+rnd(.39),pose:traveller({...player,sword:false,shield:false},0)}
    $('bite').style.left=cast.bite*100+'%'
    $('bite').style.width=biteWidth*100+'%'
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
  cast.caught=now
  player.fish++;save();chime(659,.8)
  $('gauge').hidden=true
  $('cast').disabled=true
  $('cast').querySelector('span').textContent='Smuđ!'
  message('Ulovio si smuđa! U torbi: '+player.fish)
}
function sweepProgress(){
  return (now-cast.sweepAt)/sweepSeconds
}
function biting(){
  const progress=sweepProgress()
  return progress>=cast.bite&&progress<cast.bite+biteWidth
}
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
  const angle=1.96-Math.min(1,t/.33)*1.35+reel
  const u=x-13-44*Math.cos(angle),v=y-15-44*Math.sin(angle)
  line(x-13,y-15,u,v,wood,2);line(x-13,y-15,u,v,'#e7b66c')
  const length=flight*(1-reel)
  const bx=x+(Math.min(521,x-90)-x)*length
  const by=y-25+40*length-39*Math.sin(length*Math.PI)+(biting()?6:1)*Math.sin(now*14)
  line(u,v,bx,by,'#e3e8cbac')
  if(flight===1&&!reel){
    ring(bx,y+15,6+(t*15)%12,'#9de9ed99')
    if(biting())ring(bx,y+15,12+(t*20)%12,'#f5ffe8')
  }
  if(reel)blit(icons.fish,bx,by+12)
  else{box(bx-2,by-5,4,5,'#e83e21');box(bx-2,by,4,3,'#fffad6')}
}
function queue(action){
  stopFishing()
  if(action==='potion'||action==='fish'){
    if(consume===action)consume=null
    else{
      if(player.hp===maxHP()){message('Zdravlje je već potpuno.');return}
      if(action==='fish'?!player.fish:!player.potions){message(action==='fish'?'Nemaš ribe.':'Nemaš napitaka.');return}
      consume=action
    }
    guard=false
  }else if(action==='guard'){
    if(player.sp<3){message('Za odbranu su potrebna 3 boda izdržljivosti.');return}
    guard=!guard;consume=null
    if(guard){
      raisedAt=now
      sound('brace',player,.44)
    }
  }else{
    guard=false;consume=null
    const nearest=enemies.slice().sort((a,b)=>distance(a,player)-distance(b,player))[0]
    if(!nearest||distance(nearest,player)>220){message('U blizini nema zvijeri.');return}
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
function hit(obj,n){
  obj.hp=Math.max(0,obj.hp-n);obj.hit=now+(obj===player?impactTime:0)
  effects.push({x:obj.x,y:obj.y-35,t:obj.hit,text:'−'+n,color:obj===player?'#ff8566':'#ffdc98'})
}
function nextSpecial(m){
  if(m.spirit&&m.attacks%3===2)return m.spirit.special
  if(m.chief&&m.attacks%3===2)return 'leap'
  if(m.boar&&m.attacks%2===1)return 'charge'
  return null
}
function tick(){
  player.turn++
  if(consume&&player.hp<maxHP()){
    const fish=consume==='fish'
    heal(fish?fishHealing:healing())
    if(fish)player.fish--
    else player.potions--
    log(fish?'Pojeo si smuđa.':'Popio si napitak zdravlja.')
  }
  player.sp=guard?player.sp-3:Math.min(maxSP(),player.sp+1)
  const foe=target?.type==='enemy'?target:null
  if(foe&&distance(player,foe)<=37&&!consume){
    lastHit=now
    sound('slash',foe,.39)
    hit(foe,damage()-(guard?2:0)+Math.floor(rnd(6)))
    if(!foe.hp){
      enemies.splice(enemies.indexOf(foe),1);target=null;route=[]
      loot.push(dropFor(foe))
      if(foe.scout&&!player.cleared.includes(foe.home.x))player.cleared=[...player.cleared,foe.home.x]
      if(foe.chief)player.quest=2
      gain(foe.spirit?24:foe.boar?20:15)
      if(foe.contract){
        player[foe.contract]=3;player.story=foe.contract
        message(contracts[foe.contract].goals[3])
      }else message('Klikni na plijen da ga pokupiš.')
    }
  }
  for(const m of enemies){
    const d=distance(m,player)
    if(d<=38){
      const special=nextSpecial(m)
      m.strike={t:now,special,blocked:guard,dir:Math.sign(player.x-m.x)||-face}
      m.attacks++
      m.warning=nextSpecial(m)
      monsterAttack(m)
      const power=m.spirit?(special?13:6):m.chief?(special?14:8):m.boar?(special?11:5):m.shade?6:5
      if(!guard)hit(player,Math.max(1,power+Math.floor(rnd(3))-defense()))
      else{
        blockedAt=now;face=-m.strike.dir
        log('Zaustavio si udarac.')
      }
      if(m.warning==='leap')message('Predvodnik se sprema na skok! Odbrani se!')
      if(m.warning==='charge')message('Vepar spušta glavu. Spremi se za juriš!')
      if(m.warning&&m.spirit)message(`${m.name} priprema napad: ${m.spirit.warning} Odbrani se!`)
      if(!target&&!route.length)target=m
    }
  }
  guard=false;consume=null
  if(player.hp<=0){
    if(player.stone){player.stone=false;dress();heal(12);message('Vučja hamajlija te spasila.')}
    else $('play').inert=true
  }
  if(player.turn%6===0)spawnDens(true)
  hud()
  if(player.hp>0)save()
}
const atlas=surface(W/4,H/4)
function bakeMap(){
  const g=atlas.getContext('2d')
  g.drawImage(ground,0,0,atlas.width,atlas.height)
  for(const o of scenery){
    const w=o.img.width/4,h=o.img.height/4
    g.drawImage(o.img,o.x/4-w/2,o.y/4-h+1,w,h)
  }
  g.fillStyle='#101b1599';g.fillRect(0,0,atlas.width,atlas.height)
  g.lineWidth=1.6;g.strokeStyle='#d5b67c'
  for(const r of roads){
    g.beginPath();for(const [x,y] of r)g.lineTo(x/4,y/4)
    g.stroke()
  }
}
function paintMap(canvas,full){
  const g=canvas.getContext('2d'),z=full?.25:.32
  const x=full?0:72-player.x*z,y=full?0:72-player.y*z
  g.fillStyle='#182323';g.fillRect(0,0,canvas.width,canvas.height)
  g.drawImage(atlas,x,y,W*z,H*z)
  if(full){
    g.textAlign='center';g.font='bold 21px Georgia';g.fillStyle='#fff3cc';g.shadowColor='#000';g.shadowBlur=3
    for(const [a,b,name] of [
      [200,118,'Donji Lug'],[82,137,'Crno jezero'],[359,72,'Gornje Polje'],[310,139,'Vučji gaj'],
      [220,274,'Južna brda'],[534,145,'Mrka šuma'],[513,325,'Jezero tišine'],[264,248,'Marino polje'],
      [554,55,'Ruševine'],[800,185,'Srebreno jezero'],[1100,190,'Perunovi klanci'],[150,600,'Zlatni rit'],
        [490,640,'Kneževa visoravan'],[1125,585,'Lukavac'],[1210,530,'Staro groblje'],[1030,750,'Vilino kolo']
    ])g.fillText(name,a,b)
    for(const lake of [bistaracko,zagorsko])g.fillText(lake.name,lake.x*z,lake.y*z)
    g.shadowBlur=0
  }
  function mark(o,r,color){
    g.beginPath();g.arc(x+o.x*z,y+o.y*z,r,0,Math.PI*2)
    g.fillStyle=color;g.fill();g.strokeStyle='#160f09';g.lineWidth=1.5;g.stroke()
  }
  for(const m of enemies)mark(m,full?5:3,'#e45a39')
  for(const b of buildings)mark(b,full?6:3,'#e0c49a')
  for(const site of availableSites())mark(site,full?5:3,'#84ddcb')
  for(const item of loot)mark(item,3,'#bdf0e8')
  if(objective())mark(objective(),full?9:5,'#ffd250')
  mark(player,full?8:4.5,'#ffffed')
}
function openMap(){
  dialog('Bosnaee','Karta svijeta',`<canvas id="atlas" width="${atlas.width}" height="${atlas.height}"></canvas><p>Klikni na kartu da kreneš. Bijela tačka označava tebe, zlatna cilj, crvene zvijeri, a tirkizne kola i svetilišta.</p>`,
    objective()?[['Idi do cilja',()=>{closePanel();select(objective())}]]:[])
  const map=$('atlas')
  panel.classList.add('cartography')
  paintMap(map,true)
  map.onclick=e=>{
    const r=map.getBoundingClientRect()
    const p={x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}
    closePanel();select([...buildings,...availableSites()].find(b=>distance(b,p)<40)||p)
  }
}
function resize(){
  scale=Math.max(1.15,Math.min(3,innerWidth/355,Math.max(innerWidth/670,innerHeight/430)))
  world.width=Math.round(innerWidth/scale);world.height=Math.round(innerHeight/scale)
  ctx.imageSmoothingEnabled=false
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
    if(age>=(e.restored?1.9:1.2)){effects.splice(i,1);continue}
    if(!e.restored){
      if(hero===player)label(e.x,e.y-age*28,e.text,e.color)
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
    }else if(m.spirit&&special){
      const water=special==='chill'
      dy=-12*Math.sin(approach*Math.PI)
      for(let i=0;i<3;i++){
        const t=age-i*.08
        if(t<0||t>.53)continue
        c.save()
        c.globalAlpha=1-t/.53
        const radius=5+105*t
        if(water){
          ring(x,y,radius,m.spirit.color)
          for(let j=-4;j<=4;j++)box(x+j*radius/4,y-20*Math.sin(t*6)+j%2*5,2,5,m.spirit.color)
        }else{
          c.beginPath();c.arc(x,y-34,radius,0,Math.PI*2)
          c.strokeStyle=m.spirit.color;c.lineWidth=2;c.stroke()
        }
        c.restore()
      }
    }
  }else if(ready){
    dx=-4-pulse*2;dy=3+pulse*2;tilt=ready==='charge'?.24:.08
    glow(x,y-14,33+pulse*8,m.spirit?m.spirit.color+'88':ready==='charge'?'#ff8d2577':'#f53c2799')
  }
  const step=attacking?Math.floor(age*20)%4:m.moving?frame:0
  const image=m.spirit?m.spirit.images[Math.floor(now*(attacking?15:5))%4]:m.shade?shades[Math.floor(now*5)%4]:m.boar?boars[step]:wolves[+m.chief][step]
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
    label(x,y-55,now-blockedAt>=impactTime&&now-blockedAt<.75?'Blok!':'Odbrana','#b4edff',11)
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
function renderActor(o){
  let {x,y}=o
  const frame=Math.floor(now*8)%4
  if(o===player){
    oval(x,y,15,5,'#06070699')
    ring(x,y,16+Math.sin(now*3),gold)
    const lift=guardLift(),strike=now-lastHit<.26
    const pose=cast?cast.pose:lift?guardPoses[Math.round(lift*6)]:heroes[route.length?Math.floor(walk/5)%4:0]
    const recoil=Math.max(0,1-Math.abs(now-blockedAt-impactTime-.05)*7)
    blit(pose,x+face*((strike&&!lift?7:0)-5*recoil),y+Math.sin(now*3)*.65,face<0)
    if(cast)drawFishing()
    if(strike&&player.sword){
      c.beginPath();c.arc(x,y-20,27,face>0?-1:2,face>0?.6:3.7);c.strokeStyle='#fff4c2';c.lineWidth=2;c.stroke()
    }
  }else if(o===milka){
    drawMilka()
  }else if(o===elder){
    oval(x,y,15,5,'#06070699');blit(oldMan,x,y+Math.sin(now*2)*.7,true)
  }else if(o.type==='loot'){
    glow(x,y-6,27,'#ffd46299');ring(x,y,11,gold)
    blit(icons[o.bell?'bell':o.goods[0]],x,y+3+Math.sin(now*3)*3)
  }else if(o.type==='enemy'){
    oval(x,y,19,6,'#070706aa')
    if(o===target||o===hover)ring(x,y,24,'#ee6434')
    c.save();c.globalAlpha=Math.min(1,(now-o.born)*1.6)
    drawEnemy(o,frame);c.restore()
    if(now-o.born<1)glow(x,y-13,33,'#c1d5d879')
  }else{
    c.save()
    if(o.y>player.y&&o.y-player.y<o.img.height&&Math.abs(o.x-player.x)<o.img.width*.4)c.globalAlpha=.42
    blit(o.img,x,y);c.restore()
  }
}
function render(dt=0){
  const w=world.width,h=world.height
  camX=Math.round(player.x-w*.48);camY=Math.round(player.y-h*.52)
  const visible=(x,y)=>x>camX-80&&x<camX+w+80&&y>camY-40&&y<camY+h+190
  c=ctx;c.setTransform(1,0,0,1,-camX,-camY)
  box(camX,camY,w,h,'#0c191a');c.drawImage(ground,0,0)
  for(const [x,y] of ripples)if(visible(x,y))box(x+4*Math.sin(now+x),y,6+5*Math.sin(now+y),1,'#c0e6d977')
  if(player.farm===3&&!onPier(player))label(pier.x,622,'Mol · Pecanje',gold)
  if(route.length){
    for(const p of route)box(p.x,p.y,2,2,'#ffe498a6')
    const p=route.at(-1);ring(p.x,p.y,9,gold)
  }
  const actors=[elder,milka,player,...enemies,...loot].filter(o=>visible(o.x,o.y))
  for(const o of scenery)if(visible(o.x,o.y))renderActor(o)
  drawField(dt)
  drawLukavac(visible)
  if(milka.scrap&&(!milka.wait||milka.wait>1.35))drawScrap(milka.scrap.x,milka.scrap.y)
  box(camX,camY,w,h,'#08142422')
  const darkness=Math.max(0,Math.min(1,(player.x-1750)/230,(2740-player.x)/220,(player.y-330)/130,(1130-player.y)/190))
  if(darkness){
    c.save();c.globalAlpha=darkness
    box(camX,camY,w,h,'#03132d77')
    glow(player.x,player.y-18,110,'#ffb05246')
    for(let j=0;j<7;j++)glow(camX+(now*9+j*139)%(w+190)-95,camY+(j*99)%h,94,'#7291a72b')
    c.restore()
  }
  actors.sort((a,b)=>a.y-b.y).forEach(o=>{
    if(o!==player||!guardLift())renderActor(o)
  })
  if(guardLift())renderActor(player)
  if(visible(milka.x,milka.y))label(milka.x,milka.y-47,'Milka','#eddbba')
  for(const [x,y] of smoke)if(visible(x,y)){
    for(let i=0;i<18;i++){
      const t=(i+now*2.8)%18
      oval(x-t*.95+Math.sin(t*.6+now)*2,y-2*t,2+t*.37,2+t*.25,'#bec3b217')
    }
  }
  for(const [x,y] of fires)if(visible(x,y)){
    const big=x===867
    glow(x,y,big?65:39,'#ff812975')
    glow(x,y,13+Math.sin(now*8+x)*2,'#ffad3599')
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
      if(!active&&((o===farm&&player.farm===0)||Object.entries(contracts).some(([k,q])=>o.role===q.role&&!player[k])))label(x,y-48,'!',gold)
      if(!active)continue
    }
    if(o.type==='site')label(x,y-50,o.name,'#b9f3df')
    if(['field','straw','timber'].includes(o.type))label(x,y-37,o.name,gold)
    const offset=o.shade||o.spirit?58:o.strike?.special==='leap'?42+leapHeight(now-o.strike.t):42
    if(o===elder||o.type==='loot'||(o.type==='enemy'&&(active||o===hover||o===target)))label(x,y-(o===elder?52:offset+5),o.name,active?'#ffe29d':'#f3e8cf')
    if(o.type==='enemy'){
      box(x-17,y-offset,34,4,ink);box(x-16,y-offset+1,32*o.hp/o.max,2,'#d44733')
      if(o.warning==='leap')label(x,y-31,'Skok!','#ff9869')
      if(o.warning==='charge')label(x,y-32,'Juriš!','#ffb171')
      if(o.warning&&o.spirit)label(x,y-45,o.spirit.warning,o.spirit.color)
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
  return [elder,...loot,...enemies,...farmObjects(),...availableSites()].find(o=>Math.abs(o.x-x)<26&&y<=o.y+8&&y>=o.y-(o.type==='site'?58:84))||
    buildings.find(b=>Math.abs(b.x-x)<49&&y<=b.y+5&&y>=b.y-82)||{x,y}
}
function frame(time){
  const dt=Math.min(.15,(time-previous)/1000);previous=time
  if(!panel.open&&!document.hidden&&!document.body.classList.contains('creating')){
    now+=dt
    if(player.hp<=0){
      if(now-player.hit<.48)render(dt)
      else{
        $('play').inert=false
        player.x=X;player.y=Y;heal();player.sp=maxSP();route=[];target=null
        hud();save()
        dialog('DONJI LUG · STARAC MILUTIN','Ponovo kod vatre',`${speech('milutin-rescue')}<p>Predmeti i napredak su sačuvani.</p>`,[['Ustani',closePanel]])
      }
      requestAnimationFrame(frame);return
    }
    if(room){drawRoom(dt);requestAnimationFrame(frame);return}
    move(dt)
    if(!panel.open&&!room){
      updateMilka(dt)
      pursue(dt)
      wildlife()
      remaining-=dt
      if(remaining<=0){remaining+=3;tick()}
    }
    $('clock').style.setProperty('--elapsed',remaining*120+'deg')
    $('seconds').textContent=Math.ceil(remaining)
    updateFishing()
    if(now>toast)$('hint').textContent=consume==='fish'?'Sljedeći potez: pojedi smuđa':consume?'Sljedeći potez: napitak':guard?'Sljedeći potez: odbrana':route.length?'U pokretu · Klikni za promjenu puta':target?'Napad · '+target.name:''
    render(dt)
  }
  requestAnimationFrame(frame)
}
function start(){
  landscape();farmArt();prepareGrid();populate();bakeMap();resize();dress()
  for(const button of document.querySelectorAll('[data-icon]')){
    const a=surface(36,36);a.getContext('2d').drawImage(icons[button.dataset.icon],0,0);button.prepend(a)
  }
  for(const [id,fn] of Object.entries({map:openMap,radar:openMap,quest:journal,journal,bag:inventory,hero:inventory,clock:pause,
    cast:fishAction,attack:()=>queue('attack'),guard:()=>queue('guard'),potion:()=>queue('potion')}))$(id).onclick=()=>fn()
  world.onclick=e=>{if(room)roomClick(e);else select(underMouse(e));$('tip').textContent=''}
  world.onmousemove=e=>{
    if(room){world.style.cursor=roomPoint(e).talk?'pointer':'crosshair';return}
    const o=underMouse(e);hover=o.type?o:null
    world.style.cursor=hover?'pointer':'crosshair'
    $('tip').textContent=hover?({elder:'Razgovaraj',loot:'Pokupi',enemy:'Napadni',door:'Uđi',site:'Priđi',field:'Napravi strašilo',timber:'Sakupi',straw:'Sakupi'})[o.type]+' · '+o.name:''
    $('tip').style.left=Math.min(innerWidth-255,e.clientX+16)+'px'
    $('tip').style.top=Math.max(0,e.clientY-50)+'px'
  }
  world.onmouseleave=()=>{hover=null;$('tip').textContent=''}
  window.onresize=resize
  log('Klikni na tlo za kretanje.')
  log('Dobro došao na Popov Put.')
  $('seconds').textContent=3
  $('clock').style.setProperty('--elapsed','360deg')
  hud();render();requestAnimationFrame(frame)
}
paintVista()
start()
landing(hasSave)
