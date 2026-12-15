const lines={
  "milutin-intro":"Čuješ li kako je tiho? Otkad nema zvona, ni psi ne laju. Jutros smo kraj crkve našli tragove šapa i komad užeta.\nDrži se istočnog puta kroz Vučji gaj. Dva vuka čuvaju prolaz. Daleko iza njih, u Mrkoj šumi, sivi predvodnik nosi naše zvono oko vrata. Brani se kad se spremi na skok.",
  "milutin-trail":"Prati tragove na istoku. Na karti sam ti označio mjesto.",
  "milutin-bell":"Daj da ga čujem još jednom…\nJači je od čelika, sinko. Neka te čuva na Popovom putu.",
  "milutin-road":"Put je opet otvoren. U Gornjem Polju na istoku još ima zvijeri.",
  "milutin-rescue":"Polako, sinko. Našao sam te na putu. Sad si na sigurnom.",
  "mara-intro":"Svako jutro sve ih je više. Dok dotrčim do polja, već su mi obrstile čitav red pšenice.\nZapadno od polja ima drva, a na istoku je snop slame. Složi mi strašilo kraj kolca usred žita.",
  "mara-gather":"Treba ti i drvo i slama. Potraži ih uz rubove polja.",
  "mara-build":"Sad sve priveži za kolac usred žita. Da vidimo hoće li se usuditi prići!",
  "mara-reward":"Ni jedne vrane! Sad će biti hljeba za cijelo selo. Uzmi i ovaj štap za pecanje. Na molu zapadno od krčme najbolje grize smuđ.",
  "mara-done":"Neka ti je sretan put. Žito nam opet lijepo raste.",
  "petar-warning":"Predvodnik iz Mrke šume spusti glavu prije nego što skoči. Tada se brani. Prije puta primi blagoslov.",
  "petar-peace":"Zvono opet okuplja narod. Neka te mir prati na putu.",
  "andja-potions":"Čuvaj napitke za duboku šumu.",
  "jovan-hunt":"Hasan otkupljuje krzno i kljove. U Južnim brdima ima veprova. Kad spuste glavu, brani se od juriša. Mogu te odvesti do Donjeg Luga sporednom stazom.",
  "hasan-order":"Za dva vučja krzna dajem šest novčića preko cijene.",
  "hasan-shop":"Dobro došao nazad. Šta mi danas donosiš?",
  "hasan-sold":"Poštena trgovina. Evo tvojih novčića.",
  "hasan-bonus":"Oba krzna su tu! Evo i nagrade, kako smo se dogovorili."
}

function speech(key,between=''){
  return lines[key].split('\n').map(line=>`<p data-voice="${key}">„${line}“</p>`).join(between)
}

const soundtrackVolume=.34
let narration=null
function stopVoice(){
  if(!narration)return
  narration.pause()
  narration=null
  $('score').volume=soundtrackVolume
  $('voices').hidden=true
}
function startVoice(key){
  const clip=narration=new Audio(`voices/${key}.mp3?sr=1`)
  const status=$('voiceStatus'),toggle=$('toggleVoice')
  $('voices').hidden=false
  function play(){
    toggle.textContent=player.voiceMuted?'Uključi glasove':'Isključi glasove'
    $('repeatVoice').disabled=!!player.voiceMuted
    status.textContent=''
    clip.pause()
    $('score').volume=soundtrackVolume
    if(player.voiceMuted)return
    clip.currentTime=0
    clip.play().catch(e=>{
      if(clip!==narration||e.name==='AbortError')return
      $('score').volume=soundtrackVolume
      status.textContent='Glas nije dostupan. Pokušaj ponovo.'
    })
  }
  clip.onplaying=()=>{
    if(clip===narration&&!clip.paused)$('score').volume=.09
  }
  clip.onended=()=>{
    if(clip===narration)$('score').volume=soundtrackVolume
  }
  toggle.onclick=()=>{player.voiceMuted=!player.voiceMuted;play();save()}
  $('repeatVoice').onclick=play
  play()
}
