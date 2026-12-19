// Playable „Kartanje sudbine“ (Brza igra okultne sudbine) card minigame
const fateDeck=[
  {id:'andjeli',name:'Božiji anđeli',faction:'svetinja',power:6,sigil:'☀',desc:'Svetinja · Bije đavolsko (+2 protiv Đavolskih).'},
  {id:'jarac',name:'Presveti jarac',faction:'svetinja',power:5,sigil:'☥',desc:'Svetinja · Blagoslov: ako izgubi rundu, čuva tvoj kamen kad si na 1.'},
  {id:'bibidud',name:'Bibidud',faction:'svetinja',power:6,sigil:'🐏',desc:'Svetinja · Drevna ovca: +2 moći ako si u zaostatku.'},
  {id:'seljak',name:'Seljak',faction:'svetinja',power:3,sigil:'🌾',desc:'Svetinja · +3 moći protiv karata snage 6+.'},
  {id:'sava',name:'Sava Savanović',faction:'djavolski',power:5,sigil:'🦇',desc:'Đavolski · Pobjedom vraća 1 životni kamen (do 3).'},
  {id:'vojska',name:'Đavolska vojska',faction:'djavolski',power:6,sigil:'🔥',desc:'Đavolski · Gazi Čaroliju (+2 protiv Čarolije).'},
  {id:'karadza',name:'Karadža',faction:'djavolski',power:7,sigil:'⚡',desc:'Đavolski · Crni Dža: pobjeda s razlikom 3+ skida 2 kamena.'},
  {id:'dzin',name:'Džin',faction:'djavolski',power:4,sigil:'👁',desc:'Đavolski · Naograjše protivnika (−2 moći protivničkoj karti).'},
  {id:'arkanus',name:'Arkanus Špiritus',faction:'carolija',power:5,sigil:'⚗',desc:'Čarolija · Duh rakijskog kazana: poništava efekat protivnika i +1 moć.'},
  {id:'trava',name:'Trava iva',faction:'carolija',power:4,sigil:'🌿',desc:'Čarolija · Oživljava: odmah vraća 1 životni kamen (do 3).'},
  {id:'gavras',name:'Gavras',faction:'carolija',power:5,sigil:'🪶',desc:'Čarolija · Ptica zlosutnica: na neriješenom rezultatu ti pobjeđuješ.'},
  {id:'bukvar',name:'Bukvar',faction:'carolija',power:4,sigil:'📖',desc:'Čarolija · Prosvjetljuje: +3 moći ako si izgubio prošlu rundu.'}
]

const fateFactionName={svetinja:'Svetinja',djavolski:'Đavolski',carolija:'Čarolija'}
const fateBeats={svetinja:'djavolski',djavolski:'carolija',carolija:'svetinja'}

function drawFateCards(n){
  const pool=[...fateDeck]
  const out=[]
  for(let i=0;i<n&&pool.length;i++){
    const idx=Math.floor(Math.random()*pool.length)
    out.push(pool.splice(idx,1)[0])
  }
  return out
}

function openFateCardsPrompt(hostName,hostTitle){
  dialog(hostTitle,'Kartanje sudbine',`
    <p>„Sjedi za sto, putniče! Odigrajmo brzu partiju <b>Kartanja sudbine</b> — ko prvi protivniku izbije sva tri životna kamena, odnosi pobjedu!“</p>
    <p class="recipe">Pravila: <b>Svetinja</b> bije <b>Đavolski</b> (+2), <b>Đavolski</b> bije <b>Čaroliju</b> (+2), <b>Čarolija</b> bije <b>Svetinju</b> (+2). Svaka karta ima posebnu moć!</p>
    <p>Novčići: <b>${player.coins}</b></p>`,[
    ['Prijateljska partija (besplatno)',()=>startFateDuel(hostName,hostTitle,0)],
    ['Ulog: 5 novčića (nagrada 10 + blagoslov)',()=>{
      if(player.coins<5)return
      player.coins-=5;sfxCoin();save();hud()
      startFateDuel(hostName,hostTitle,5)
    }],
    ['Odustani',closePanel]
  ])
  const btns=article.querySelectorAll('button')
  if(btns[1])btns[1].disabled=player.coins<5
}

function startFateDuel(hostName,hostTitle,stake){
  const state={
    hostName,hostTitle,stake,
    myStones:3,foeStones:3,
    myHand:drawFateCards(3),foeHand:drawFateCards(3),
    round:1,myLostPrev:false,foeLostPrev:false,
    lastClash:null
  }
  renderFateDuel(state)
}

function resolveFateRound(state,cardIndex){
  const myCard=state.myHand.splice(cardIndex,1)[0]
  const foeIdx=Math.floor(Math.random()*state.foeHand.length)
  const foeCard=state.foeHand.splice(foeIdx,1)[0]
  const myNull=foeCard.id==='arkanus'
  const foeNull=myCard.id==='arkanus'
  const notes=[]

  let myPow=myCard.power,foePow=foeCard.power
  if(fateBeats[myCard.faction]===foeCard.faction){myPow+=2;notes.push(`${fateFactionName[myCard.faction]} nadjačava ${fateFactionName[foeCard.faction]} (+2 tebi)`)}
  else if(fateBeats[foeCard.faction]===myCard.faction){foePow+=2;notes.push(`${fateFactionName[foeCard.faction]} nadjačava ${fateFactionName[myCard.faction]} (+2 protivniku)`)}

  // Card abilities
  if(!myNull){
    if(myCard.id==='arkanus'){myPow+=1;notes.push('Arkanus Špiritus omamljuje protivničku kartu!')}
    if(myCard.id==='dzin'){foePow=Math.max(1,foePow-2);notes.push('Tvoj Džin slabi protivnika (−2)')}
    if(myCard.id==='bibidud'&&state.myStones<state.foeStones){myPow+=2;notes.push('Bibidud se razljutio (+2)')}
    if(myCard.id==='seljak'&&foeCard.power>=6){myPow+=3;notes.push('Seljak prkosi sili (+3)')}
    if(myCard.id==='bukvar'&&state.myLostPrev){myPow+=3;notes.push('Bukvar prosvjetljuje (+3)')}
    if(myCard.id==='trava'&&state.myStones<3){state.myStones++;notes.push('Trava iva ti vraća 1 životni kamen!')}
  }
  if(!foeNull){
    if(foeCard.id==='arkanus'){foePow+=1;notes.push('Protivnički Arkanus poništava tvoj efekat!')}
    if(foeCard.id==='dzin'){myPow=Math.max(1,myPow-2);notes.push('Protivnički Džin te slabi (−2)')}
    if(foeCard.id==='bibidud'&&state.foeStones<state.myStones){foePow+=2;notes.push('Protivnički Bibidud dobija +2')}
    if(foeCard.id==='seljak'&&myCard.power>=6){foePow+=3;notes.push('Protivnički Seljak prkosi sili (+3)')}
    if(foeCard.id==='bukvar'&&state.foeLostPrev){foePow+=3;notes.push('Protivnički Bukvar dobija +3')}
    if(foeCard.id==='trava'&&state.foeStones<3){state.foeStones++;notes.push('Protivnička Trava iva vraća 1 kamen!')}
  }

  let winner='draw'
  if(myPow>foePow)winner='me'
  else if(foePow>myPow)winner='foe'
  else if(!myNull&&myCard.id==='gavras'&&foeCard.id!=='gavras'){winner='me';notes.push('Gavras donosi pobjedu na neriješenom!')}
  else if(!foeNull&&foeCard.id==='gavras'&&myCard.id!=='gavras'){winner='foe';notes.push('Protivnički Gavras odnosi neriješenu rundu!')}

  if(winner==='me'){
    let loss=(!myNull&&myCard.id==='karadza'&&myPow-foePow>=3)?2:1
    if(!foeNull&&foeCard.id==='jarac'&&state.foeStones===1){loss=0;notes.push('Presveti jarac čuva zadnji kamen protivnika!')}
    state.foeStones=Math.max(0,state.foeStones-loss)
    if(!myNull&&myCard.id==='sava'&&state.myStones<3){state.myStones++;notes.push('Sava Savanović ti vraća 1 kamen!')}
    state.myLostPrev=false;state.foeLostPrev=true
    sfxClick()
  }else if(winner==='foe'){
    let loss=(!foeNull&&foeCard.id==='karadza'&&foePow-myPow>=3)?2:1
    if(!myNull&&myCard.id==='jarac'&&state.myStones===1){loss=0;notes.push('Presveti jarac čuva tvoj zadnji kamen!')}
    state.myStones=Math.max(0,state.myStones-loss)
    if(!foeNull&&foeCard.id==='sava'&&state.foeStones<3){state.foeStones++;notes.push('Protivnički Sava vraća 1 kamen!')}
    state.myLostPrev=true;state.foeLostPrev=false
    sfxClick()
  }else{
    state.myLostPrev=state.foeLostPrev=false
    sfxClick()
  }

  state.lastClash={myCard,foeCard,myPow,foePow,winner,notes}
  state.round++
  state.myHand.push(...drawFateCards(1))
  state.foeHand.push(...drawFateCards(1))
  renderFateDuel(state)
}

function renderFateDuel(state){
  const stones=n=>'◆ '.repeat(n).trim()||'—'
  const over=state.myStones<=0||state.foeStones<=0
  const won=state.foeStones<=0&&state.myStones>0
  let clashHtml=''
  if(state.lastClash){
    const {myCard,foeCard,myPow,foePow,winner,notes}=state.lastClash
    const verdict=winner==='me'?'Tvoja runda!':winner==='foe'?`${state.hostName} uzima rundu!`:'Neriješeno!'
    clashHtml=`
      <div class="fate-clash">
        <div class="fate-mini ${myCard.faction}"><span>${myCard.sigil} ${myCard.name}</span><b>Moć ${myPow}</b></div>
        <div class="fate-vs"><strong>${verdict}</strong></div>
        <div class="fate-mini ${foeCard.faction}"><span>${foeCard.sigil} ${foeCard.name}</span><b>Moć ${foePow}</b></div>
      </div>
      ${notes.length?`<div class="recipe" style="text-align:center">${notes.join(' · ')}</div>`:''}`
  }

  if(over){
    let rewardHtml=''
    if(won){
      const payout=state.stake*2
      if(payout)player.coins+=payout
      gain(state.stake?12:8)
      player.buffTurns=Math.max(player.buffTurns||0,10)
      player.buffAtk=Math.max(player.buffAtk||0,2)
      player.buffDef=Math.max(player.buffDef||0,1)
      sfxQuestDone();if(payout)sfxCoin();sfxMagic();hud();save()
      rewardHtml=`<div class="order"><small>POBJEDA U KARTANJU SUDBINE</small><p style="margin:4px 0 0">${payout?`+${payout} novčića · `:''}+${state.stake?12:8} iskustva · Blagoslov sudbine (+2 napada, +1 odbrane na 10 poteza)!</p></div>`
      log(`Pobijedio si u Kartanju sudbine protiv ${state.hostName}!`)
    }else{
      rewardHtml=`<div class="order"><small>PORAZ</small><p style="margin:4px 0 0">„Karte su ovog puta bile na mojoj strani, putniče. Pokušaj opet kad poželiš!“</p></div>`
    }
    dialog(state.hostTitle,'Kartanje sudbine · Kraj',`
      <div class="fate-score">
        <span><b>${player.name}</b><br><i class="stones">${stones(state.myStones)}</i></span>
        <span><b>${state.hostName}</b><br><i class="stones">${stones(state.foeStones)}</i></span>
      </div>
      ${clashHtml}${rewardHtml}`,[
      ['Nova partija',()=>openFateCardsPrompt(state.hostName,state.hostTitle)],
      ['Zatvori',closePanel]
    ])
    return
  }

  dialog(state.hostTitle,`Kartanje sudbine · Runda ${state.round}`,`
    <div class="fate-score">
      <span><b>${player.name}</b><br><i class="stones">${stones(state.myStones)}</i></span>
      <span><b>${state.hostName}</b><br><i class="stones">${stones(state.foeStones)}</i></span>
    </div>
    ${clashHtml}
    <p class="recipe" style="text-align:center;margin:8px 0">Odaberi kartu iz ruke:</p>
    <div class="fate-hand">
      ${state.myHand.map((card,i)=>`
        <button type="button" class="fate-card ${card.faction}" data-idx="${i}">
          <div class="fc-head"><span>${card.sigil} ${fateFactionName[card.faction]}</span><b>${card.power}</b></div>
          <strong>${card.name}</strong>
          <small>${card.desc}</small>
        </button>`).join('')}
    </div>`,[
    ['Predaj partiju',closePanel]
  ])
  for(const btn of article.querySelectorAll('.fate-card')){
    btn.onclick=()=>resolveFateRound(state,Number(btn.dataset.idx))
  }
}
