const samples=new Map(),playingSounds=new Set()
let nextCrow=0,nextHowl=0,nextMineSound=0,nextStepSound=0

const soundNames=[
  'caw','croak','flock','howl','snarl','bite','snort','gore','wail','chill',
  'slash','impact','block','brace','leap','charge',
  'coin','coin2','door','bottle','equip-armor','equip-leather','sword-draw',
  'swing','swing-heavy','metal-ring','wood-hit','roar-bear','roar-werewolf',
  'roar-beast','magic','levelup','quest-done','ui-click'
]

const coreSounds=['slash','wood-hit','swing','impact','block','brace','coin','door','bottle','ui-click','snarl','bite']
const loadingSounds=new Set()

function loadSound(name){
  if(!audio||samples.has(name)||loadingSounds.has(name))return
  loadingSounds.add(name)
  fetch(`sounds/${name}.mp3`).then(response=>{
    if(!response.ok)throw Error(`${response.status} ${response.url}`)
    return response.arrayBuffer()
  }).then(data=>audio.decodeAudioData(data)).then(buffer=>samples.set(name,buffer))
    .catch(error=>console.error(`Zvuk nije dostupan: ${name}`,error))
}

function loadSounds(){
  for(const name of coreSounds)loadSound(name)
  setTimeout(()=>{
    for(const name of soundNames)loadSound(name)
  },1800)
}
function stopSounds(){
  for(const source of playingSounds)source.stop()
  playingSounds.clear()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSounds()})

// Spatial 3D-panned world SFX (muted when indoors or dialog open)
function sound(name,at,volume=.45,rate=1,delay=0){
  if(!audio||player.sfxMuted||room||panel.open||document.hidden)return
  const buffer=samples.get(name)
  if(!buffer){loadSound(name);return}
  const source=audio.createBufferSource(),gain=audio.createGain(),pan=audio.createStereoPanner()
  source.buffer=buffer
  source.playbackRate.value=rate*(.94+Math.random()*.12)
  gain.gain.value=volume/(1+(distance(player,at)/200)**2)
  pan.pan.value=Math.max(-.8,Math.min(.8,(at.x-player.x)/225))
  source.connect(gain).connect(pan).connect(audio.destination)
  playingSounds.add(source)
  source.onended=()=>playingSounds.delete(source)
  source.start(audio.currentTime+delay)
}

// Non-spatial UI / combat / interior SFX (plays even inside buildings & dialogs!)
function uiSound(name,volume=.42,rate=1,delay=0){
  if(!audio||player.sfxMuted||document.hidden)return
  const buffer=samples.get(name)
  if(!buffer){loadSound(name);return}
  const source=audio.createBufferSource(),gain=audio.createGain()
  source.buffer=buffer
  source.playbackRate.value=rate*(.96+Math.random()*.08)
  gain.gain.value=volume
  source.connect(gain).connect(audio.destination)
  source.start(audio.currentTime+delay)
}

function noiseBurst(duration,freq,q,volume,delay=0){
  if(!audio||player.sfxMuted||document.hidden)return
  const len=Math.max(1,Math.floor(audio.sampleRate*duration))
  const buf=audio.createBuffer(1,len,audio.sampleRate),ch=buf.getChannelData(0)
  for(let i=0;i<len;i++)ch[i]=(Math.random()*2-1)*Math.exp(-i/(len*.35))
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
  src.buffer=buf;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q
  gain.gain.value=volume
  src.connect(filter).connect(gain).connect(audio.destination)
  src.start(audio.currentTime+delay)
}

function sfxStep(kind='grass'){
  if(!audio||room||panel.open||document.hidden||now<nextStepSound)return
  nextStepSound=now+(kind==='road'?.26:kind==='water'?.34:.32)
  if(kind==='water'){
    // Wading slosh: low body + bright droplets
    noiseBurst(.16,380+Math.random()*120,1.1,.11)
    noiseBurst(.1,1100+Math.random()*300,1.4,.07,.03)
    noiseBurst(.05,2400+Math.random()*500,3,.04,.09)
    return
  }
  const freq=kind==='mine'?430:kind==='road'?620:260
  const vol=kind==='mine'?.055:kind==='road'?.038:.022
  noiseBurst(.05,freq+Math.random()*110,kind==='mine'?2.8:1.8,vol)
}

let nextFrog=0
function sfxFrog(){
  if(!audio||player.sfxMuted||room||panel.open||document.hidden)return
  const t=audio.currentTime,base=145+Math.random()*45
  for(const d of [0,.24]){
    const o=audio.createOscillator(),g=audio.createGain()
    o.type='sawtooth'
    o.frequency.setValueAtTime(base,t+d)
    o.frequency.exponentialRampToValueAtTime(base*1.55,t+d+.09)
    o.frequency.exponentialRampToValueAtTime(base*.88,t+d+.16)
    const f=audio.createBiquadFilter();f.type='bandpass';f.frequency.value=520;f.Q.value=2.5
    g.gain.setValueAtTime(.0001,t+d);g.gain.linearRampToValueAtTime(.055,t+d+.02)
    g.gain.exponentialRampToValueAtTime(.0001,t+d+.18)
    o.connect(f).connect(g).connect(audio.destination)
    o.start(t+d);o.stop(t+d+.19)
  }
}

function sfxCoin(){
  uiSound(Math.random()<.5?'coin':'coin2',.44)
}

function sfxDoor(){
  uiSound('door',.38)
}

function sfxDrink(){
  uiSound('bottle',.48)
}

function sfxClick(){
  uiSound('ui-click',.25)
}

function sfxMagic(){
  uiSound('magic',.42)
}

function sfxEquip(key){
  if(key==='steelSword'||key==='kroca'||key==='hunterAxe')uiSound('sword-draw',.44,key==='kroca'?.82:key==='hunterAxe'?.92:1)
  else if(key==='sword'||key==='shepherdStaff'){uiSound('wood-hit',.36,key==='shepherdStaff'?.95:1.1);if(key==='shepherdStaff')chime(660,.35,.05)}
  else if(['plateArmor','steelHelm','hornHelm','ironShield','mineBoots','sevenLeagueBoots'].includes(key))uiSound('equip-armor',.44)
  else uiSound('equip-leather',.44)
}

function sfxStamp(){
  uiSound('wood-hit',.58,.58)
  noiseBurst(.07,260,1.2,.07,.01)
}

function sfxWeaponHit(wepKey,foe,crit=false){
  if(wepKey==='kroca'){
    sound('swing-heavy',foe,.48,.85)
    sound('metal-ring',foe,crit?.52:.34,.82,.07)
    if(crit)uiSound('metal-ring',.42,1.18,.04)
  }else if(wepKey==='steelSword'||wepKey==='hunterAxe'){
    sound('swing',foe,.42,wepKey==='hunterAxe'?.92:1.05)
    sound('slash',foe,.44,wepKey==='hunterAxe'?.94:1.08,.04)
    if(crit)uiSound('metal-ring',.38,1.28,.05)
  }else{
    // Starter wooden stick (Drveni štap)
    sound('swing',foe,.32,1.15)
    sound('wood-hit',foe,.46,.95,.05)
    if(crit)sound('impact',foe,.42,1.15,.06)
  }
}

function sfxCrit(kroca=false){
  uiSound('metal-ring',.46,kroca?.86:1.22)
}

function sfxLevelUp(){
  uiSound('levelup',.48)
}

function sfxQuestDone(){
  uiSound('quest-done',.46)
}

function sfxDida(){
  if(!audio||player.sfxMuted||room||panel.open||document.hidden)return
  const t=audio.currentTime
  for(const [d,f1,f2] of [[0,620,840],[.14,680,930]]){
    const o=audio.createOscillator(),g=audio.createGain()
    o.type='triangle'
    o.frequency.setValueAtTime(f1,t+d);o.frequency.exponentialRampToValueAtTime(f2,t+d+.09)
    g.gain.setValueAtTime(.0001,t+d);g.gain.linearRampToValueAtTime(.045,t+d+.015)
    g.gain.exponentialRampToValueAtTime(.0001,t+d+.11)
    o.connect(g).connect(audio.destination);o.start(t+d);o.stop(t+d+.12)
  }
}

function sfxGoatBleat(at,loud=false){
  if(!audio||player.sfxMuted||room||panel.open||document.hidden)return
  const vol=(loud?.34:.24)/(1+(distance(player,at)/320)**2)
  if(vol<.01)return
  const t=audio.currentTime
  const base=310+Math.random()*95
  const dur=.36+Math.random()*.16
  // Dual-oscillator nasal bleat with classic 21Hz goat tremolo vibrato ("Meeee!")
  const o1=audio.createOscillator(),o2=audio.createOscillator()
  const lfo=audio.createOscillator(),lfoG=audio.createGain()
  const f1=audio.createBiquadFilter(),f2=audio.createBiquadFilter(),g=audio.createGain()
  o1.type='sawtooth';o2.type='triangle'
  o1.frequency.setValueAtTime(base*1.08,t)
  o1.frequency.linearRampToValueAtTime(base*.96,t+dur*.55)
  o1.frequency.linearRampToValueAtTime(base*.84,t+dur)
  o2.frequency.setValueAtTime(base*2.02,t)
  o2.frequency.linearRampToValueAtTime(base*1.72,t+dur)
  lfo.frequency.value=19+Math.random()*6;lfoG.gain.value=22
  lfo.connect(lfoG);lfoG.connect(o1.frequency);lfoG.connect(o2.frequency)
  f1.type='bandpass';f1.frequency.value=840;f1.Q.value=2.0
  f2.type='peaking';f2.frequency.value=1480;f2.gain.value=6
  g.gain.setValueAtTime(.0001,t)
  g.gain.linearRampToValueAtTime(vol,t+.035)
  g.gain.setValueAtTime(vol*.9,t+dur*.68)
  g.gain.exponentialRampToValueAtTime(.0001,t+dur)
  o1.connect(f1);o2.connect(f1);f1.connect(f2).connect(g).connect(audio.destination)
  o1.start(t);o2.start(t);lfo.start(t)
  o1.stop(t+dur+.02);o2.stop(t+dur+.02);lfo.stop(t+dur+.02)
}

function sfxSplash(at,heavy=false){
  if(!audio||player.sfxMuted||room||panel.open||document.hidden)return
  const vol=(heavy?.095:.055)/(1+(distance(player,at)/260)**2)
  if(vol<.005)return
  noiseBurst(heavy?.26:.14,heavy?720:980,1.0,vol)
  noiseBurst(heavy?.18:.09,1540,1.8,vol*.65,.04)
}

function sfxDogBark(at){
  if(!audio||player.sfxMuted||room||panel.open||document.hidden)return
  const vol=.065/(1+(distance(player,at)/240)**2)
  if(vol<.005)return
  const t=audio.currentTime
  for(const d of [0,.17]){
    const o=audio.createOscillator(),g=audio.createGain()
    o.type='sawtooth';o.frequency.setValueAtTime(220+Math.random()*30,t+d)
    o.frequency.exponentialRampToValueAtTime(115,t+d+.11)
    const f=audio.createBiquadFilter();f.type='bandpass';f.frequency.value=480;f.Q.value=1.8
    g.gain.setValueAtTime(.0001,t+d);g.gain.linearRampToValueAtTime(vol,t+d+.015)
    g.gain.exponentialRampToValueAtTime(.0001,t+d+.12)
    o.connect(f).connect(g).connect(audio.destination)
    o.start(t+d);o.stop(t+d+.13)
  }
}

let nextAmbientEnv=0,nextBubble=0,nextTavern=0
function sfxAlpineBell(){
  if(!audio||player.sfxMuted||room||panel.open||document.hidden)return
  noiseBurst(.55,340,.9,.016)
  chime(587+Math.random()*90,.9,.028)
}
function sfxLakeWaves(){
  if(!audio||player.sfxMuted||room||panel.open||document.hidden)return
  noiseBurst(.65,420,.7,.022)
  noiseBurst(.45,760,1.1,.012,.22)
}

// Synth greeting chimes for NPCs without recorded voices (keyed by building role/kind or NPC id)
// notes: [freq, delay, duration, wave?]
const greetVoices={
  vlahHut:{type:'sine',vol:.075,vib:5,lp:900,notes:[[147,0,.45],[196,.18,.55],[165,.5,.5]]},
  hall:{type:'square',vol:.03,lp:1800,notes:[[392,0,.09],[523,.1,.09],[440,.2,.08],[659,.3,.14],[587,.46,.12]]},
  camdze:{type:'sine',vol:.05,breeze:520,notes:[[880,0,1.1],[2428,0,.5],[1320,.32,1],[3643,.32,.4]]},
  forge:{type:'triangle',vol:.06,notes:[[2093,0,.16],[3150,0,.1],[4410,0,.07],[2093,.17,.14],[3150,.17,.09]]},
  smith:{type:'triangle',vol:.055,notes:[[1568,0,.18],[2350,0,.1],[1568,.2,.16]]},
  rest:{type:'sawtooth',vol:.028,lp:900,glide:.8,notes:[[196,0,.2],[247,.15,.2],[294,.3,.35]]},
  inn:{type:'sawtooth',vol:.025,lp:800,glide:.85,notes:[[175,0,.22],[220,.2,.3]]},
  herbs:{type:'sine',vol:.05,notes:[[784,0,.35],[988,.14,.35],[1175,.28,.5]]},
  chapel:{type:'sine',vol:.06,vib:4,notes:[[262,0,.9],[392,0,.9],[330,.4,.8]]},
  mill:{type:'triangle',vol:.05,glide:1.25,notes:[[330,0,.25],[294,.25,.25],[330,.5,.3]]},
  archive:{type:'square',vol:.025,lp:1400,notes:[[523,0,.06],[523,.12,.06],[392,.26,.16]]},
  market:{type:'triangle',vol:.05,notes:[[440,0,.12],[554,.12,.12],[659,.24,.12],[880,.36,.2]]},
  fish:{type:'sine',vol:.05,glide:.7,notes:[[660,0,.3],[520,.22,.35]]},
  deathvetak:{type:'square',vol:.028,lp:1500,glide:1.4,notes:[[330,0,.1],[392,.11,.1],[330,.22,.1],[494,.33,.18]]},
  devRest:{type:'sine',vol:.05,vib:6,notes:[[523,0,.5],[659,.2,.6]]},
  peddler:{type:'triangle',vol:.05,notes:[[587,0,.1],[698,.1,.1],[880,.2,.1],[698,.3,.1],[587,.4,.18]]},
  sevapLady:{type:'sine',vol:.05,vib:5,notes:[[440,0,.4],[392,.3,.5]]},
  bego:{type:'triangle',vol:.05,glide:1.3,notes:[[220,0,.14],[294,.16,.14],[247,.32,.22]]},
  stranded:{type:'sine',vol:.045,glide:.75,notes:[[392,0,.45]]}
}
const lastGreet={}
function sfxGreet(who){
  const v=greetVoices[who]
  if(!v||!audio||player.sfxMuted||document.hidden)return
  const t=audio.currentTime
  if(t-(lastGreet[who]??-9)<6)return
  lastGreet[who]=t
  for(const [f,d,dur,type=v.type] of v.notes){
    const o=audio.createOscillator(),g=audio.createGain(),flt=audio.createBiquadFilter()
    o.type=type;o.frequency.setValueAtTime(f,t+d)
    if(v.glide)o.frequency.exponentialRampToValueAtTime(f*v.glide,t+d+dur)
    if(v.vib){
      const l=audio.createOscillator(),lg=audio.createGain()
      l.frequency.value=v.vib;lg.gain.value=f*.015
      l.connect(lg).connect(o.frequency);l.start(t+d);l.stop(t+d+dur+.02)
    }
    flt.type='lowpass';flt.frequency.value=v.lp||3200
    g.gain.setValueAtTime(.0001,t+d);g.gain.linearRampToValueAtTime(v.vol,t+d+Math.min(.04,dur/3))
    g.gain.exponentialRampToValueAtTime(.0001,t+d+dur)
    o.connect(flt).connect(g).connect(audio.destination);o.start(t+d);o.stop(t+d+dur+.02)
  }
  if(v.breeze)noiseBurst(.9,v.breeze,.5,.025)
}

// Bijelo More: caustic fizz and rising bubble blips
function sfxCausticBubbles(){
  if(!audio||player.sfxMuted||room||panel.open||document.hidden)return
  const t=audio.currentTime
  noiseBurst(.5,3200,.6,.01)
  for(let i=0;i<3+Math.floor(Math.random()*3);i++){
    const d=Math.random()*.5,f=260+Math.random()*420
    const o=audio.createOscillator(),g=audio.createGain()
    o.type='sine';o.frequency.setValueAtTime(f,t+d);o.frequency.exponentialRampToValueAtTime(f*2.4,t+d+.07)
    g.gain.setValueAtTime(.0001,t+d);g.gain.linearRampToValueAtTime(.035,t+d+.01)
    g.gain.exponentialRampToValueAtTime(.0001,t+d+.09)
    o.connect(g).connect(audio.destination);o.start(t+d);o.stop(t+d+.1)
  }
}
// Distant tavern murmur + a few plucked lute notes (Kafana „Lovac“, Restoran Čamdže)
function sfxTavernChatter(at){
  if(!audio||player.sfxMuted||room||panel.open||document.hidden)return
  const vol=.07/(1+(distance(player,at)/170)**2)
  if(vol<.004)return
  for(let i=0;i<5;i++)noiseBurst(.12+Math.random()*.12,320+Math.random()*620,5,vol*.9,Math.random()*1.3)
  if(Math.random()<.6){
    const t=audio.currentTime,scale=[294,330,349,392,440,494,523,587]
    let k=Math.floor(Math.random()*4)
    for(let n=0;n<3;n++){
      const d=.1+n*.28,f=scale[k=Math.max(0,Math.min(7,k+Math.floor(Math.random()*3)-1))]
      for(const [ratio,amp] of [[1,1],[2,.35]]){
        const o=audio.createOscillator(),g=audio.createGain()
        o.type='triangle';o.frequency.value=f*ratio
        g.gain.setValueAtTime(.0001,t+d);g.gain.linearRampToValueAtTime(vol*1.4*amp,t+d+.006)
        g.gain.exponentialRampToValueAtTime(.0001,t+d+.55)
        o.connect(g).connect(audio.destination);o.start(t+d);o.stop(t+d+.56)
      }
    }
  }
}

function sfxBirdFlush(at){
  if(!audio||player.sfxMuted||room||panel.open||document.hidden)return
  const vol=.055/(1+(distance(player,at)/220)**2)
  if(vol<.005)return
  // Soft wing flutter bursts + startled tiny songbird chirps
  for(let i=0;i<3;i++)noiseBurst(.065,1150+i*180,1.4,vol*1.1,i*.07)
  const t=audio.currentTime
  for(const [d,f1,f2] of [[0,2400,3200],[.09,2700,3600],[.19,2500,3100]]){
    const o=audio.createOscillator(),g=audio.createGain()
    o.type='sine'
    o.frequency.setValueAtTime(f1,t+d);o.frequency.exponentialRampToValueAtTime(f2,t+d+.055)
    g.gain.setValueAtTime(.0001,t+d);g.gain.linearRampToValueAtTime(vol*.55,t+d+.01)
    g.gain.exponentialRampToValueAtTime(.0001,t+d+.07)
    o.connect(g).connect(audio.destination);o.start(t+d);o.stop(t+d+.08)
  }
}

function sfxBirdChirp(at){
  if(!audio||player.sfxMuted||room||panel.open||document.hidden)return
  const vol=.025/(1+(distance(player,at)/210)**2)
  if(vol<.004)return
  const t=audio.currentTime,base=2200+Math.random()*900
  for(const d of [0,.11]){
    const o=audio.createOscillator(),g=audio.createGain()
    o.type='sine'
    o.frequency.setValueAtTime(base,t+d);o.frequency.exponentialRampToValueAtTime(base*1.28,t+d+.06)
    g.gain.setValueAtTime(.0001,t+d);g.gain.linearRampToValueAtTime(vol,t+d+.012)
    g.gain.exponentialRampToValueAtTime(.0001,t+d+.08)
    o.connect(g).connect(audio.destination);o.start(t+d);o.stop(t+d+.09)
  }
}

function sfxWagonHoof(step){
  if(!audio||document.hidden)return
  const freq=step%2?340:280
  noiseBurst(.045,freq,2.4,.07)
  if(step%4===0)noiseBurst(.11,160,1.4,.035,.04)
}

function sfxSteam(volume=.11){
  noiseBurst(.32,1200,.7,volume)
  noiseBurst(.24,520,1.2,volume*.7,.05)
}

function sfxKnife(){
  uiSound('sword-draw',.5,1.35)
}

function wildlife(){
  if(typeof activeDungeon!=='undefined'&&activeDungeon){
    if(now>=nextMineSound){
      if(Math.random()<.55){
        uiSound('metal-ring',.14,.72+Math.random()*.22)
        uiSound('metal-ring',.07,.68+Math.random()*.18,.22)
      }else sfxSteam(.045)
      nextMineSound=now+5+Math.random()*7
    }
    return
  }
  if(typeof inSwamp==='function'&&inSwamp(player.x,player.y)>.2&&now>=nextFrog){
    sfxFrog()
    nextFrog=now+4.5+Math.random()*6
  }
  if(typeof inBijeloMore==='function'&&inBijeloMore(player.x,player.y)>.15&&now>=nextBubble){
    sfxCausticBubbles();nextBubble=now+1.4+Math.random()*2.2
  }
  if(now>=nextTavern){
    const spot=[homeOf('rest'),homeOf('camdze')].find(b=>distance(player,b)<320)
    if(spot){sfxTavernChatter(spot);nextTavern=now+1.8+Math.random()*1.6}
  }
  if(now>=nextAmbientEnv){
    if(typeof inDolozaj==='function'&&inDolozaj(player.x,player.y)>.25){
      sfxAlpineBell();nextAmbientEnv=now+5.5+Math.random()*6
    }else if(typeof modrac!=='undefined'&&typeof basin==='function'&&basin(player.x-modrac.x,player.y-modrac.y,modrac.rx,modrac.ry)<1.14){
      sfxLakeWaves();nextAmbientEnv=now+4.5+Math.random()*5
    }
  }
  if(player.farm<2&&now>=nextCrow&&distance(player,fieldPost)<260){
    const bird={x:fieldPost.x+Math.random()*180-90,y:fieldPost.y-22}
    sound(Math.random()<.5?'caw':'croak',bird,.24)
    if(Math.random()<.55)sound('caw',bird,.19,1.04,.6)
    nextCrow=now+5+Math.random()*7
  }
  if(now<nextHowl||enemies.some(m=>m.angry))return
  const wolf=enemies.find(m=>!m.boar&&!m.shade&&!m.spirit&&!m.tpl&&distance(m,player)<380)
  if(wolf){
    sound('howl',wolf,.42,wolf.chief?.82:1)
    nextHowl=now+22+Math.random()*18
  }
}

function monsterAggroSound(m){
  if(m.tpl?.isBandit){sound('sword-draw',m,.46,.92);return sound('swing-heavy',m,.44,.88,.08)}
  if(m.tpl?.isCrab){sound('chill',m,.38,.78);return sound('wood-hit',m,.44,1.35,.06)}
  if(m.kind==='bear'||m.kind==='bauk')return sound('roar-bear',m,.48,m.kind==='bauk'?.82:1)
  if(m.kind==='werewolf')return sound('roar-werewolf',m,.52,1)
  if(m.tpl?.isMine){sfxSteam(.08);return sound('metal-ring',m,.38,.78)}
  if(m.kind==='lesnik')return sound('roar-beast',m,.46,.82)
  sound(m.boar?'snort':m.shade||m.spirit||m.tpl?.isSpirit?'wail':'snarl',m,.43,m.tpl?.pitch||m.chief?.74:1)
}

function monsterAttack(m){
  const {special,blocked}=m.strike
  const pitch=m.tpl?.pitch||m.spirit?.pitch||1
  if(m.tpl?.isBandit){
    sound(special?'swing-heavy':'swing',m,special?.54:.42,special?.82:.95)
    sound('slash',m,special?.52:.38,special?.88:1,.08)
    sound(blocked?'block':'impact',m,special?.56:.4,special?.8:1,impactTime)
    if(m.warning==='charge')sound('sword-draw',m,.42,.88,.82)
    return
  }
  if(m.tpl?.isCrab){
    sound('wood-hit',m,.44,1.42)
    sound(special?'chill':'bite',m,special?.52:.4,special?.72:1.1,.07)
    sound(blocked?'block':'impact',m,special?.56:.4,special?.82:1,impactTime)
    if(m.warning==='chill')sound('chill',m,.36,.74,.8)
    return
  }
  if(m.tpl?.isMine){sfxSteam(special?.11:.06);sound('metal-ring',m,.34,.75,.08)}
  if(special){
    if(m.kind==='bear'||m.kind==='bauk')sound('roar-bear',m,.56,pitch)
    else if(m.kind==='werewolf')sound('roar-werewolf',m,.56,1)
    else sound(special,m,.6,pitch)
  }
  sound(m.boar||m.tpl?.isHeavy?'gore':m.shade||m.spirit||m.tpl?.isSpirit?'chill':'bite',m,special?.5:.35,m.chief?.78:pitch,.1)
  sound(blocked?'block':'impact',m,special?.56:.39,special?.8:1,impactTime)
  if(m.warning==='leap')sound(m.kind==='werewolf'?'roar-werewolf':'snarl',m,.42,.78,.82)
  if(m.warning==='charge')sound(m.kind==='bear'?'roar-bear':'snort',m,.4,.86,.82)
  if(m.warning&&(m.spirit||m.tpl?.isSpirit))sound('wail',m,.29,pitch,.78)
}

// Real CC0 multi-area soundtrack manager with smooth crossfading!
const trackSources={
  lukavac:'music/lukavac.mp3',
  tavern:'music/tavern.mp3',
  macan:'music/macan.mp3',
  deathvetak:'music/deathvetak.mp3',
  mine:'music/mine.mp3',
  spooky:'music/spooky.mp3'
}
const musicPlayers={}
function getTrackAudio(zone){
  if(zone==='overworld')return document.getElementById('score')
  if(!musicPlayers[zone]){
    const a=new Audio(trackSources[zone])
    a.loop=true;a.preload='auto';a.volume=0
    musicPlayers[zone]=a
  }
  return musicPlayers[zone]
}

function desiredMusicZone(){
  if(room&&room.kind==='inn')return 'tavern'
  if(typeof activeDungeon!=='undefined'&&activeDungeon)return 'mine'
  if(typeof macanMarija!=='undefined'&&distance(player,macanMarija)<275)return 'macan'
  if(typeof lukavac!=='undefined'&&distance(player,lukavac)<540)return 'lukavac'
  if(typeof deathvetak!=='undefined'&&distance(player,deathvetak)<480)return 'deathvetak'
  if(typeof graveyard!=='undefined'&&distance(player,graveyard)<360)return 'spooky'
  if(typeof huskici!=='undefined'&&distance(player,huskici)<460)return 'spooky'
  if(typeof bijeloMore!=='undefined'&&distance(player,bijeloMore)<680)return 'spooky'
  if(player.x>1780&&player.x<2680&&player.y>350&&player.y<1120)return 'spooky'
  return 'overworld'
}

function stopAreaMusic(){
  for(const a of Object.values(musicPlayers)){
    if(!a.paused)a.pause()
    a.volume=0
  }
}

function updateAreaMusic(){
  const musicBtn=document.getElementById('music'),score=document.getElementById('score')
  const enabled=musicBtn&&musicBtn.getAttribute('aria-pressed')!=='false'&&!document.hidden&&!document.body.classList.contains('creating')
  const zone=desiredMusicZone()
  if(!enabled){
    stopAreaMusic()
    if(score&&!score.paused)score.pause()
    return
  }
  const ducked=typeof narration!=='undefined'&&narration&&!narration.paused
  const targetVol=ducked?.08:soundtrackVolume
  const allZones=['overworld',...Object.keys(trackSources)]
  for(const z of allZones){
    const a=z==='overworld'?score:musicPlayers[z]
    if(z===zone){
      const active=getTrackAudio(z)
      if(active.paused)active.play().catch(()=>{})
      active.volume=Math.min(targetVol,active.volume+.018)
      if(active.volume>targetVol)active.volume=Math.max(targetVol,active.volume-.025)
    }else if(a&&!a.paused){
      a.volume=Math.max(0,a.volume-.022)
      if(a.volume<=.005){a.volume=0;a.pause()}
    }
  }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAreaMusic();else updateAreaMusic()})
