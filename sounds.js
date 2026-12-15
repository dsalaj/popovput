const samples=new Map(),playingSounds=new Set()
let nextCrow=0,nextHowl=0

function loadSounds(){
  for(const name of ['caw','croak','flock','howl','snarl','bite','snort','gore','wail','chill','slash','impact','block','brace','leap','charge']){
    fetch(`sounds/${name}.mp3`).then(response=>{
      if(!response.ok)throw Error(`${response.status} ${response.url}`)
      return response.arrayBuffer()
    }).then(data=>audio.decodeAudioData(data)).then(buffer=>samples.set(name,buffer))
      .catch(error=>console.error(`Zvuk nije dostupan: ${name}`,error))
  }
}
function stopSounds(){
  for(const source of playingSounds)source.stop()
  playingSounds.clear()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSounds()})

function sound(name,at,volume,rate=1,delay=0){
  const buffer=samples.get(name)
  if(!buffer||room||panel.open||document.hidden)return
  const source=audio.createBufferSource(),gain=audio.createGain(),pan=audio.createStereoPanner()
  source.buffer=buffer
  source.playbackRate.value=rate*(.94+Math.random()*.12)
  gain.gain.value=volume/(1+(distance(player,at)/185)**2)
  pan.pan.value=Math.max(-.8,Math.min(.8,(at.x-player.x)/225))
  source.connect(gain).connect(pan).connect(audio.destination)
  playingSounds.add(source)
  source.onended=()=>playingSounds.delete(source)
  source.start(audio.currentTime+delay)
}

function wildlife(){
  if(player.farm<2&&now>=nextCrow&&distance(player,fieldPost)<260){
    const bird={x:fieldPost.x+Math.random()*180-90,y:fieldPost.y-22}
    sound(Math.random()<.5?'caw':'croak',bird,.24)
    if(Math.random()<.55)sound('caw',bird,.19,1.04,.6)
    nextCrow=now+5+Math.random()*7
  }
  if(now<nextHowl||enemies.some(m=>m.angry))return
  const wolf=enemies.find(m=>!m.boar&&!m.shade&&!m.spirit&&distance(m,player)<380)
  if(wolf){
    sound('howl',wolf,.42,wolf.chief?.82:1)
    nextHowl=now+22+Math.random()*18
  }
}

function monsterAttack(m){
  const {special,blocked}=m.strike
  if(special)sound(special,m,.64,m.spirit?.pitch||1)
  sound(m.boar?'gore':m.shade||m.spirit?'chill':'bite',m,special?.53:.36,m.chief?.78:1,.1)
  sound(blocked?'block':'impact',m,special?.56:.39,special?.8:1,impactTime)
  if(m.warning==='leap')sound('snarl',m,.42,.72,.84)
  if(m.warning==='charge')sound('snort',m,.36,.87,.84)
  if(m.warning&&m.spirit)sound('wail',m,.29,m.spirit.pitch,.78)
}
