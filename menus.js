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
  for(let i=0;i<180;i++){
    const x=rnd(720),y=365+Math.sin(x*.022+3)*38+rnd(65)
    if(x<210||x>319)blit(trees[i%12],x,y)
  }
  for(let i=0;i<18;i++)blit(trees[i%12],rnd(60),260+rnd(160))
  for(let i=0;i<42000;i++)box(rnd(720),rnd(420),1,1,'#0309020d')
  c=old;seed=oldSeed
}

const attributes=[
  ['strength','Snaga','Zdravlje i jačina napada'],
  ['agility','Spretnost','Brzina kretanja i izdržljivost'],
  ['wisdom','Mudrost','Liječenje napicima']
]
function landing(canResume){
  document.body.classList.add('creating')
  const draft={...initial,strength:1,agility:1,wisdom:1}
  let left=6,confirmed=false
  $('name').value=''
  $('resume').hidden=!canResume
  $('resume').textContent=`Nastavi · ${player.name} · Nivo ${player.level}`
  $('depart').textContent='Započni igru'
  $('notice').textContent=error
  $('randomName').onclick=()=>{
    $('name').value=pick(['Vuk','Ognjen','Adem','Boran','Mirza','Kulin'])+' '+pick(['Radović','Kovač','Vuković','Hadžić','Milić'])
  }
  $('attributes').innerHTML=attributes.map(([key,name,desc])=>`
    <div class="attribute"><div><strong>${name}</strong><div>${desc}</div></div>
    <button type="button" data-key="${key}" data-step="-1" aria-label="Smanji: ${name}">−</button>
    <b id="${key}"></b><button type="button" data-key="${key}" data-step="1" aria-label="Povećaj: ${name}">+</button></div>`).join('')
  function update(){
    $('points').textContent=left
    for(const [key] of attributes)$(key).textContent=draft[key]
    for(const b of $('attributes').querySelectorAll('button')){
      const value=draft[b.dataset.key]
      b.disabled=b.dataset.step==='1'?left===0||value===5:value===1
    }
    $('derived').innerHTML=`<span>Zdravlje<b>${maxHP(draft)}</b></span><span>Napad<b>${damage(draft)}–${damage(draft)+5}</b></span><span>Izdržljivost<b>${maxSP(draft)}</b></span><span>Napitak<b>+${healing(draft)}</b></span>`
  }
  $('attributes').onclick=e=>{
    const b=e.target.closest('button')
    if(!b||b.disabled)return
    const n=Number(b.dataset.step)
    draft[b.dataset.key]+=n;left-=n
    $('notice').textContent='';update()
  }
  update()
  function enter(){
    document.body.classList.remove('creating')
    dress();hud();resize();render();save()
    playMusic()
  }
  $('resume').onclick=enter
  $('creation').onsubmit=e=>{
    e.preventDefault()
    const name=$('name').value.trim()
    if(!name){$('notice').textContent='Upiši ime svog lika.';$('name').focus();return}
    if(left){$('notice').textContent='Rasporedi sve bodove prije polaska.';return}
    if(canResume&&!confirmed){
      confirmed=true
      $('notice').textContent='Nova igra zamijenit će sačuvani napredak.'
      $('depart').textContent='Potvrdi novu igru'
      return
    }
    player={...draft,name,owned:['sword'],hp:maxHP(draft),sp:maxSP(draft)}
    enemies.length=loot.length=effects.length=events.length=0
    route=[];target=hover=consume=null;guard=false;stopFishing()
    now=walk=toast=0;remaining=3;face=1;lastHit=-1
    $('hint').textContent=''
    populate();log('Klikni na tlo za kretanje.');log('Dobro došao na Popov Put.')
    enter()
  }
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
document.getElementById('creation').addEventListener('click',playMusic,{once:true})
musicButton.onclick=()=>{
  const enabled=!document.getElementById('score').paused
  musicButton.setAttribute('aria-pressed',String(!enabled))
  musicButton.title=enabled?'Uključi muziku':'Isključi muziku'
  musicButton.querySelector('span').textContent='Muzika'
  if(enabled)document.getElementById('score').pause()
  else playMusic()
}

const gear={
  helm:['Šljem','Glava','+1 odbrane',8],
  sword:['Putnički mač','Desna ruka','+3 napada'],
  armor:['Kožni oklop','Tijelo','+2 odbrane',12],
  shield:['Glogov štit','Lijeva ruka','+3 odbrane'],
  boots:['Lisičarske čizme','Noge','+6 brzine',7]
}
const wares={
  scale:{name:'Riječna krljušt',price:11,description:'Zelena krljušt s Vodonojevih leđa.'},
  claw:{name:'Kandža drekavca',price:12,description:'Urezana sitnim slovima, kao da je neko na njoj vodio knjige.'},
  pelt:{name:'Vučje krzno',price:6,description:'Gusto zimsko krzno iz Vučjeg gaja.'},
  fang:{name:'Vučji očnjak',price:5,description:'Sačuvaj jedan za vučju hamajliju.'},
  silverPelt:{name:'Srebrno krzno',price:18,description:'Jedinstveno krzno sivog predvodnika iz Mrke šume.'},
  tusk:{name:'Veprova kljova',price:9,description:'Trgovci traže kljove veprova iz Južnih brda.'},
  brooch:{name:'Stara kopča',price:7,description:'Sve što je ostalo od ogrtača utvare.'},
  fish:{name:'Smuđ',price:3,description:'Svježa riba iz Crnog jezera.'}
}
function visitTrader(){
  closePanel();select(buildings.find(b=>b.kind==='trader'))
}
function orderText(){
  return `<small>HASANOVA NARUDŽBA · ${player.peltsSold}/2</small><br>`+
    (player.peltsSold===2?'Isporučio si oba krzna. Hasan je isplatio nagradu.':
      'Prodaj Hasanu u Gornjem Polju dva vučja krzna za dodatnih 6 novčića i 10 iskustva.')
}
function market(receipt='',line=player.peltsSold===2?'hasan-shop':'hasan-order'){
  dialog('GORNJE POLJE · TRGOVAC HASAN','Otkup robe',`
    ${speech(line)}
    <div class="points"><small>TVOJA KESA</small><span>Novčići: ${player.coins}</span></div>
    <div class="order">${orderText()}</div>
    <div id="wares"></div>
    <div id="receipt" role="status">${receipt||'Odaberi količinu za prodaju. Cijene su po komadu.'}</div>
    <button class="primary" id="sell" disabled>Prodaj odabrano</button>`)
  panel.classList.add('market')
  const basket={}
  function total(){
    const bonus=player.peltsSold<2&&player.peltsSold+basket.pelt>=2
    const price=Object.keys(basket).reduce((sum,key)=>sum+basket[key]*wares[key].price,0)
    return {price:price+(bonus?6:0),bonus}
  }
  for(const [key,{name,price}] of Object.entries(wares)){
    const row=document.createElement('div')
    row.className='merchandise'
    row.innerHTML=`<div>${name}<span>Cijena: ${price} · U torbi: ${player[key]}</span></div>
      <button aria-label="Smanji: ${name}">−</button><b>0</b><button aria-label="Povećaj: ${name}">+</button>`
    row.prepend(icons[key])
    $('wares').append(row)
    const [minus,plus]=row.querySelectorAll('button')
    basket[key]=0
    function adjust(delta){
      basket[key]+=delta
      row.querySelector('b').textContent=basket[key]
      minus.disabled=!basket[key];plus.disabled=basket[key]===player[key]
      row.classList.toggle('empty',!player[key])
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
    player.peltsSold=Math.min(2,player.peltsSold+basket.pelt)
    player.coins+=sale.price
    if(sale.bonus)gain(10)
    if(!player.fish&&consume==='fish')consume=null
    const text=`Prodano za ${sale.price} novčića.`+(sale.bonus?' Narudžba ispunjena! +10 iskustva.':'')
    log(text);save();hud();chime(740,.46);market(text,sale.bonus?'hasan-bonus':'hasan-sold')
  }
}
function shop(bought=false){
  const line=bought?'Nosi u zdravlju. Nek ti dugo služi.':'Priđi vatri, putniče. Bolje da čelik primi udarac nego ti.'
  dialog(`${room.name} · ${room.npc}`.toUpperCase(),'Oprema',`<p>„${line}“</p><p>Novčići: ${player.coins} · Kupljenu opremu odmah oblačiš.</p>`)
  for(const [key,[name,,bonus,cost]] of Object.entries(gear)){
    if(!cost)continue
    const div=document.createElement('div')
    div.className='sale'
    div.innerHTML=`<span>${name}<br>${bonus}</span><button>${player.owned.includes(key)?'Kupljeno':cost+' novčića'}</button>`
    div.prepend(icons[key])
    const button=div.querySelector('button')
    button.disabled=player.owned.includes(key)||player.coins<cost
    button.onclick=()=>{
      player.owned.push(key);player.coins-=cost;player[key]=true
      dress();save();shop(true)
    }
    article.append(div)
  }
}
function inventory(selected='sword'){
  const items={...gear,
    potion:['Napitak zdravlja','Potrošni predmet',`Vraća ${healing()} zdravlja u sljedećem potezu.`],
    rod:['Štap za pecanje','Marin poklon','Na molu na Crnom jezeru odaberi „Pecaj“.'],
    fish:['Smuđ','Hrana',`Vraća ${fishHealing} zdravlja u sljedećem potezu.`],
    bell:['Crkveno zvono','Zadatak','Vrati zvono starcu Milutinu.'],
    timber:['Drvo','Zadatak','Za strašilo na Marinom polju.'],
    straw:['Slama','Zadatak','Za strašilo na Marinom polju.'],
    stone:['Vučja hamajlija','Amulet','Jednom te vraća u život sa 12 zdravlja.']
  }
  const counts={potion:player.potions,bell:+(player.quest===3),timber:+player.timber,straw:+player.straw,rod:+(player.farm===3)}
  for(const [key,{name,price,description}] of Object.entries(wares)){
    counts[key]=player[key]
    if(key==='fish')items.fish[2]+=` Otkup: ${price} novčića.`
    else items[key]=[name,'Trgovačka roba',`${description} Otkup: ${price} novčića.`]
  }
  const owned=[...player.owned]
  if(player.quest===4)owned.push('shield')
  const bag=owned.filter(k=>!player[k]).concat(Object.keys(counts).filter(k=>counts[k]))
  dialog('NIVO '+player.level+' · '+player.xp+' / '+40*player.level+' ISKUSTVA','Oprema i torba',`
    <div class="pack">
      <div>
        <div id="wear"><canvas id="figure" width="52" height="58"></canvas></div>
        <div class="readout">Napad <b>${damage()}–${damage()+5}</b> Odbrana <b>${defense()}</b> Brzina <b>${Math.round(speed())}</b></div>
        <div class="readout">${attributes.map(([k,n])=>`${n} <b>${player[k]}</b>`).join('')}</div>
      </div>
      <div>
        <div class="points"><small>TORBA</small><span>Novčići: ${player.coins}</span></div>
        <div id="slots"></div>
        <div id="detail"></div>
        <button id="craft">Napravi hamajliju</button>
        <div class="recipe">Vučja hamajlija · 1 vučji očnjak i 2 napitka</div>
      </div>
    </div>`)
  panel.classList.add('inventory')
  article.querySelector('h2').textContent=player.name
  $('figure').getContext('2d').drawImage(heroes[0],0,0)
  function slot(parent,key,equipped=false){
    const el=document.createElement('button')
    el.className='slot'
    if(equipped)el.classList.add(key)
    if(key&&(!equipped||player[key])){
      el.append(icons[key])
      el.title=items[key][0]
      if(counts[key])el.insertAdjacentHTML('beforeend',`<b>${counts[key]}</b>`)
      el.onclick=()=>{
        article.querySelector('.chosen')?.classList.remove('chosen')
        el.classList.add('chosen')
        const [name,kind,bonus]=items[key]
        $('detail').innerHTML=`<small>${kind}</small><strong>${name}</strong>${bonus}`
        const action=document.createElement('button')
        if(gear[key]){
          action.textContent=equipped?'Skini':'Opremi'
          action.onclick=()=>{player[key]=!equipped;dress();save();inventory(key)}
        }else if(key==='potion'||key==='fish'){
          action.textContent=consume===key?'Otkaži':key==='fish'?'Pojedi':'Popij'
          action.onclick=()=>{closePanel();queue(key)}
        }else if(key==='rod'){
          action.textContent='Do mola'
          action.onclick=()=>{closePanel();select(pier)}
        }else if(wares[key]){
          action.textContent='Do Hasana'
          action.onclick=visitTrader
        }else return
        $('detail').append(action)
      }
      if(key===selected)el.classList.add('chosen')
    }else{
      el.disabled=true
      if(key)el.textContent=items[key][1]
    }
    $(parent).append(el)
  }
  for(const key of [...Object.keys(gear),'stone'])slot('wear',key,true)
  for(let i=0;i<18;i++)slot('slots',bag[i])
  article.querySelector('.chosen').click()
  $('craft').disabled=!!player.stone||!player.fang||player.potions<2
  if(player.stone)$('craft').textContent='Nosiš hamajliju'
  $('craft').onclick=()=>{
    player.potions-=2;player.fang--;player.stone=true
    if(!player.potions&&consume==='potion')consume=null
    dress();save();inventory('stone')
  }
}
