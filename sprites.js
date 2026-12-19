function person(elder,step){
  return sprite(48,56,()=>{
    const red=elder?'#5a4931':'#902417',light=elder?'#98815e':'#d04722',deep=elder?'#362e20':'#4a1110'
    const sway=Math.sin(step*1.57)*3
    poly(ink,-9,-31,7,-30,13,-5,-16+sway,-2)
    poly(deep,-8,-30,4,-30,0,-6,-14+sway,-4)
    poly(red,-7,-29,-2,-27,-8+sway,-6,-13+sway,-5)
    for(const side of [-1,1]){
      const x=side*5,y=side*sway
      box(x-3,-16,7,15+y,ink);box(x-2,-15,4,8+y,'#48423a')
      box(x-2,-8+y,5,7,'#513622');box(x-2,-8+y,4,2,'#99613a');box(x-3,-3+y,8,3,ink)
    }
    c.translate(0,Math.abs(sway)*-.5)
    box(-8,-31,17,18,ink);box(-6,-28,13,12,'#53595a')
    for(let y=-27;y<-16;y+=3)for(let x=-6;x<6;x+=3)box(x,y,2,1,'#989485')
    box(-8,-17,17,4,wood);box(0,-17,4,4,'#c99040');box(1,-16,2,2,wood)
    if(elder){
      poly(wood,-6,-28,6,-28,11,-4,-10,-4)
      line(-4,-23,-6,-5,light,2);line(4,-26,7,-6,'#775134',2)
      box(-8,-15,16,2,ink)
      line(15,-36,13,0,wood,3);line(15,-36,13,0,'#cc9960')
      oval(16,-37,3,3,wood);box(15,-39,2,3,'#dda652')
    }else{
      line(12,-13,21,-30,ink,4);line(13,-13,22,-30,'#829799',2)
      line(13,-14,22,-31,'#fff6cf');line(9,-19,18,-14,'#d8ae58',2)
    }
    for(const j of [-1,1]){
      line(j*9,-27,j*12,-13,ink,5);line(j*9,-27,j*12,-15,elder?light:'#635d51',3)
      oval(j*12,-14,3,3,wood);box(j*12-1,-16,3,2,'#c58653')
      oval(j*8,-28,5,4,ink);oval(j*8,-29,5,3,elder?light:'#6e766f')
      line(j*8-3,-31,j*8+1,-32,'#efcf94',2)
    }
    poly(deep,-12,-32,0,-37,12,-30,4,-25,-5,-26)
    line(-10,-31,3,-26,red,3);line(-8,-31,1,-28,light)
    box(-6,-30,3,3,gold)
    oval(0,-37,8,8,ink);oval(0,-38,7,7,red)
    line(-7,-38,-2,-45,light,2);line(-2,-45,3,-44,light)
    poly('#211713',-6,-35,2,-42,7,-37,5,-31,0,-28,-5,-32)
    box(-2,-36,8,4,'#925535');box(-2,-36,8,2,ink)
    box(0,-35,1,1,gold);box(5,-35,1,1,gold);box(2,-34,2,2,'#dc9a5c')
    if(elder){poly('#b9ae93',-4,-34,1,-31,6,-33,3,-21,-2,-25);line(0,-30,2,-24,'#e7daba')}
  })
}
function wolf(step,chief){
  return sprite(62,49,()=>{
    const dark=chief?'#25232a':'#182126',fur=chief?'#675e58':'#485357',lit=chief?'#bcafa0':'#8e9386'
    const y=step%2
    line(11,-17,26,-8+y*3,ink,5);line(12,-18,24,-9+y*3,fur,3)
    for(let j=0;j<4;j++){
      const x=[-13,-7,8,13][j],u=x+Math.sin(step*1.57+j*3)*5
      line(x,-16,u,-2,ink,4);box(u-2,-2,6,2,ink);line(x,-13,u,-4,fur,2)
    }
    c.translate(0,y*2)
    oval(1,-17,17,8,dark);oval(-6,-20,12,10,dark)
    for(let j=0;j<14;j++){
      const x=j*2-14,t=-29+Math.abs(j-3)*.68
      line(x,t+7,x+6,t-2+(j%3),fur,3);box(x+5,t-1,3,1,lit)
    }
    for(let j=0;j<9;j++){
      const u=-11+j*3
      line(u,-25+Math.abs(j-2),u+4,-22+Math.abs(j-2),lit)
      line(u,-21,u+3,-17+(j%3),dark,2)
    }
    poly(dark,-13,-22,-22,-34,-21,-23,-28,-17,-24,-11,-12,-14,-6,-31)
    poly(fur,-22,-24,-20,-30,-17,-25,-10,-31,-13,-20,-21,-17)
    line(-22,-22,-15,-24,lit);line(-25,-17,-20,-19,fur,2);box(-28,-17,4,3,ink)
    line(-24,-13,-15,-16,lit);line(-16,-18,-13,-14,fur,2)
    box(-21,-21,4,2,'#ff3723');box(-21,-21,2,1,gold);box(-24,-14,2,3,'#fff7dd')
    if(chief){
      line(-7,-28,-13,-13,'#ac783d',2)
      oval(-12,-12,3,3,'#b78437');box(-15,-11,7,2,gold)
      glow(-20,-20,10,'#ff330088')
    }
  })
}
const oldMan=person(true,0)
function milkaSprite(step,bend){
  return sprite(56,50,()=>{
    const sway=Math.sin(step*Math.PI/2)
    for(const side of [-1,1]){
      const x=side*(4+sway*2)-2
      box(x-3,-8,6,7,wood);box(x-3,-3,8,3,ink)
      box(x-2,-3,5,1,'#98674e')
    }
    poly(ink,-11,-21,6,-23,11,-4,-14,-4)
    poly('#494333',-10,-21,5,-21,9,-6,-12,-5)
    line(-5,-16,-8,-7,'#74654c',2);line(1,-17,4,-7,'#302f29',3)
    c.translate(0,-Math.abs(sway)+bend*3)
    oval(-3,-21,12,12,ink);oval(-3,-21,11,11,'#5b5847')
    poly('#93876d',-14,-23,-9,-31,0,-32,-5,-26,-8,-25,-9,-19)
    line(-11,-17,6,-14,wood,3);box(-2,-17,4,3,'#d0a562')
    const arm=14+6*bend+sway
    line(6,-21,arm,-14+9*bend,ink,7)
    line(7,-21,arm,-14+9*bend,'#973635',5)
    oval(arm,-12+9*bend,2,2,'#e1a27b')
    line(-10,-24,-14,-15,ink,7);line(-10,-24,-14,-15,'#9a3933',5)
    oval(-14,-15,2,2,'#e1a27b')
    c.save();c.translate(-15,-10+sway-bend*2)
    line(-5,0,1,-6,wood,2);line(1,-6,6,0,wood,2)
    poly(ink,-8,-2,8,-2,6,7,-6,7)
    for(let i=0;i<3;i++)box(-7+i,i*2,14-i*2,2,['#c89a5c','#815733','#a57740'][i])
    for(let i=-4;i<=4;i+=4)box(i,0,1,6,'#654022')
    c.restore()
    c.translate(5+bend*5,-29+9*bend)
    oval(0,0,12,12,ink);oval(0,0,11,11,'#ae7256')
    oval(0,-2,10,9,'#ebc49a');line(-6,-8,2,-10,'#ffe1b7',2)
    oval(1,1,10,9,'#573739');oval(1,1,9,8,'#303448')
    oval(1,2,8,7,'#a03738');oval(2,1,7,6,'#221d22')
    line(-4,0,1,-3,'#635b62',2);line(1,-3,6,-2,'#635b62',2)
    for(let i=-2;i<=4;i+=3)box(i,-2,1,1,'#ddcfba')
    oval(3,4,5,5,'#ac6657');oval(3,4,5,4,'#e5ab8d')
    for(const i of [0,5]){
      box(i,2,3,1,'#905445');box(i,3,3,1,'#ffede1');box(i+1,3,1,1,ink)
      box(i,4,2,1,'#bd7867')
    }
    box(3,4,2,2,'#f7c6a6');box(2,7,4,1,'#8e5047')
    poly('#772738',-8,5,1,10,7,8,4,13,-7,15,-2,11)
    line(-6,7,1,10,'#ce4745',2);line(0,10,-3,15,'#b53d42',3)
  })
}
const milkaWalk=Array.from({length:4},(_,i)=>milkaSprite(i,0))
const milkaBend=Array.from({length:9},(_,i)=>milkaSprite(0,i/8))

// Dida — partisan boy with titovka cap & red star roaming Lukavac ("Ča-ča!")
function didaSprite(step){
  return sprite(46,50,()=>{
    const sway=Math.sin(step*Math.PI/2)*2.6
    for(const side of [-1,1]){
      const x=side*4,y=side*sway
      box(x-2,-13,5,12+y,ink);box(x-1,-12,3,7+y,'#3d4430')
      box(x-2,-4+y,6,3,wood)
    }
    c.translate(0,-Math.abs(sway)*.5)
    // Olive-green partisan tunic
    poly(ink,-8,-28,8,-28,9,-12,-9,-12)
    poly('#4b5737',-7,-27,7,-27,8,-13,-8,-13)
    box(-7,-17,14,3,wood);box(-1,-17,3,3,gold)
    // Cross-strap satchel
    line(-6,-26,6,-15,'#734c2b',2);box(4,-16,5,5,'#8d6039')
    // Arms swinging cheerfully
    for(const s of [-1,1]){
      line(s*7,-25,s*10,-15+s*sway,ink,4)
      line(s*7,-25,s*10,-15+s*sway,'#596741',2)
      oval(s*10,-14+s*sway,2,2,'#e3ac7f')
    }
    // Red pioneer/partisan scarf
    poly('#b92e25',-6,-27,6,-27,0,-22)
    // Boyish head
    oval(0,-34,6,6,ink);oval(0,-34,5,5,'#e3ac7f')
    box(-3,-35,2,1,ink);box(2,-35,2,1,ink)
    box(-1,-31,3,1,'#a34c3c')
    // Partisan cap (titovka) tilted with tiny red star!
    poly(ink,-9,-37,-4,-44,7,-43,9,-36)
    poly('#455132',-8,-37,-3,-43,6,-42,8,-37)
    line(-7,-38,7,-37,'#6e7d50',1)
    // Red five-point star emblem on cap
    box(1,-41,3,3,'#e33025');box(2,-40,1,1,gold)
  })
}
const didaWalk=Array.from({length:4},(_,i)=>didaSprite(i))

// Deathvetak half-monkey villagers (polu-majmuni ljudi)
function apeFolkSprite(step,variant=0){
  return sprite(50,54,()=>{
    const sway=Math.sin(step*Math.PI/2)*2.6
    const fur=['#6b482e','#583924','#7d5638'][variant%3]
    const vest=['#3f6841','#7e3a2b','#4a5a75'][variant%3]
    // Curly monkey tail wagging behind!
    line(-6,-14,-15,-18+sway,ink,4);line(-6,-14,-15,-18+sway,fur,2)
    line(-15,-18+sway,-18,-25+sway,fur,2);oval(-16,-26+sway,2,2,fur)
    for(const side of [-1,1]){
      const x=side*4,y=side*sway
      box(x-3,-14,6,13+y,ink);box(x-2,-13,4,9+y,fur)
      box(x-3,-3+y,7,3,'#3e281a')
    }
    c.translate(0,-Math.abs(sway)*.45)
    // Stocky furry torso + folk vest
    oval(0,-22,10,11,ink);oval(0,-22,9,10,fur)
    poly(vest,-8,-29,8,-29,9,-14,-9,-14)
    box(-2,-28,4,13,'#9e7652')
    box(-8,-16,16,3,wood);box(-1,-16,3,3,gold)
    // Long ape-like arms
    for(const s of [-1,1]){
      line(s*8,-26,s*12,-11+s*sway,ink,5)
      line(s*8,-26,s*12,-11+s*sway,fur,3)
      oval(s*12,-10+s*sway,3,2,'#c99163')
    }
    // Round ears sticking out + monkey-folk face
    oval(-8,-35,3,3,ink);oval(-8,-35,2,2,'#c99163')
    oval(8,-35,3,3,ink);oval(8,-35,2,2,'#c99163')
    oval(0,-35,7,7,ink);oval(0,-35,6,6,fur)
    oval(0,-33,5,4,'#c99163')
    box(-3,-36,2,2,ink);box(2,-36,2,2,ink)
    box(-2,-31,5,1,'#5e3422')
    if(variant===2){
      // Elder Banan's rustic cap & staff
      box(-7,-43,14,4,'#2d5932');box(-8,-40,16,2,gold)
      line(14,-35,13,0,wood,3);oval(14,-36,3,3,gold)
    }
  })
}
const apeFolk=[0,1,2].map(v=>[0,1,2,3].map(i=>apeFolkSprite(i,v)))

// Doložaj mountain shepherd ("Vlah") with sheepskin kožuh cloak, wool cap & curved crook
function vlahSprite(step,variant=0){
  return sprite(50,56,()=>{
    const sway=Math.sin(step*Math.PI/2)*2.6
    const cloak=['#dfd5be','#c4b596','#5d4a38'][variant%3]
    const cloakShade=['#aba087','#8f8065','#3d3024'][variant%3]
    const vest=['#6e3026','#2f5440','#3d4a66'][variant%3]
    for(const side of [-1,1]){
      const x=side*4,y=side*sway
      box(x-3,-15,6,14+y,ink);box(x-2,-14,4,8+y,'#473d33')
      box(x-3,-4+y,7,3,'#3e281a');box(x-2,-4+y,5,1,'#9a7048')
    }
    c.translate(0,-Math.abs(sway)*.45)
    // Thick sheepskin kožuh cloak draping over shoulders
    poly(ink,-12,-32,12,-32,13,-10,-13,-10)
    poly(cloak,-10,-31,10,-31,11,-11,-11,-11)
    poly(vest,-5,-30,5,-30,6,-14,-6,-14)
    for(let y=-28;y<-13;y+=4){box(-9,y,3,2,cloakShade);box(6,y,3,2,cloakShade)}
    box(-9,-17,18,3,wood);box(-2,-17,4,3,gold)
    // Arms & tall curved wooden shepherd's crook (čobanski štap)
    line(-9,-28,-13,-14+sway,ink,5);line(-9,-28,-13,-14+sway,cloak,3)
    line(9,-28,13,-16-sway,ink,5);line(9,-28,13,-16-sway,cloak,3)
    line(14,-39,13,0,ink,4);line(14,-39,13,0,'#8c5e35',2)
    // Curved crook hook at top of shepherd staff
    line(14,-39,19,-42,'#b8844c',2);line(19,-42,20,-36,'#8c5e35',2)
    // Weathered mountain face & beard
    oval(0,-37,7,7,ink);oval(0,-37,6,6,'#c98c5f')
    box(-4,-38,2,1,ink);box(2,-38,2,1,ink)
    poly(variant===2?'#cfc9bc':'#3c2b21',-5,-35,5,-35,3,-29,-3,-29)
    // Traditional dark wool mountain cap (šubara)
    oval(0,-44,8,5,ink);oval(0,-44,7,4,'#332a24');box(-6,-43,12,2,'#5e4f42')
  })
}
const vlahFolk=[0,1,2].map(v=>[0,1,2,3].map(i=>vlahSprite(i,v)))

// Doložaj mountain goats (koze) — white, cream-tan & spotted highland goats
function goatSprite(step,variant=0){
  return sprite(42,36,()=>{
    const coat=['#f2efe4','#d8c4a0','#ebe7dc'][variant%3]
    const shade=['#bcb8aa','#9c8460','#6e5138'][variant%3]
    const y=step%2
    // 4 nimble mountain hooves trotting
    for(let j=0;j<4;j++){
      const x=[-8,-4,5,9][j],u=x+Math.sin(step*1.57+j*2.6)*3
      line(x,-11,u,-2,ink,3);line(x,-10,u,-3,coat,1);box(u-1,-2,3,2,ink)
    }
    c.translate(0,y)
    // Perky stub tail
    line(10,-15,14,-20,ink,3);line(10,-15,13,-19,coat,1)
    // Goat body
    oval(1,-14,11,6,ink);oval(1,-14,10,5,coat)
    if(variant===2){oval(-2,-15,4,3,shade);oval(5,-13,3,2,shade)}
    else oval(1,-12,8,2,shade)
    // Neck & head facing left (sprite flips automatically on movement!)
    line(-7,-15,-12,-22,ink,6);line(-7,-15,-12,-22,coat,4)
    oval(-13,-22,5,4,ink);oval(-13,-22,4,3,coat)
    box(-17,-21,4,2,shade);box(-14,-23,1,1,ink)
    // Cute goatee beard!
    box(-16,-18,2,3,shade)
    // Curved mountain goat horns
    line(-11,-25,-7,-30,'#544333',2);line(-7,-30,-4,-29,'#8c745c',1)
    line(-13,-25,-10,-29,'#544333',2)
    // Floppy ear
    box(-10,-23,3,2,shade)
  })
}
// Lady standing by Sevap jezero throwing whole loaves of bread to the fish!
function sevapLadySprite(throwing=false){
  return sprite(48,56,()=>{
    // Long traditional folk skirt & sturdy shoes
    for(const s of [-1,1])box(s*4-2,-5,6,5,ink)
    poly(ink,-11,-24,10,-24,13,-3,-13,-3)
    poly('#3c4f5e',-10,-23,9,-23,12,-4,-12,-4)
    // Clean white folk apron
    poly('#e8dec4',-6,-22,6,-22,8,-5,-7,-5)
    // Warm burgundy cardigan torso
    poly(ink,-9,-34,9,-34,10,-21,-10,-21)
    poly('#7d2f2b',-8,-33,8,-33,9,-22,-9,-22)
    box(-8,-24,16,2,wood)
    // Arms: resting with bread vs tossing whole loaf forward-upward into the lake!
    if(throwing){
      line(7,-30,17,-39,ink,5);line(7,-30,17,-39,'#8e3832',3);oval(18,-40,2.5,2.5,'#dfaa82')
      line(-7,-30,-11,-19,ink,5);line(-7,-30,-11,-19,'#8e3832',3);oval(-11,-18,2,2,'#dfaa82')
    }else{
      line(7,-30,13,-20,ink,5);line(7,-30,13,-20,'#8e3832',3);oval(13,-19,2.5,2.5,'#dfaa82')
      line(-7,-30,-11,-19,ink,5);line(-7,-30,-11,-19,'#8e3832',3);oval(-11,-18,2,2,'#dfaa82')
    }
    // Head with traditional Bosnian patterned headscarf (marama)
    oval(0,-40,8,8,ink);oval(0,-40,7,7,'#d9c598')
    box(-5,-43,11,7,'#dfaa82');box(-3,-41,2,1,ink);box(2,-41,2,1,ink)
    box(-1,-37,4,1,'#9e5245')
    // Headscarf drape & floral knot
    poly('#c4a464',-8,-43,0,-48,8,-43,7,-35,4,-38,-5,-38)
    line(-7,-42,-10,-31,'#d9c598',3);box(2,-45,3,2,'#b83a2e');box(-4,-44,2,2,'#497d56')
  })
}
const sevapLadyIdle=sevapLadySprite(false)
const sevapLadyThrow=sevapLadySprite(true)

// Bego — wandering road NPC with a backpack overflowing with white loaves of bread!
function begoSprite(step){
  return sprite(52,58,()=>{
    const sway=Math.sin(step*Math.PI/2)*2.8
    // Oversized bulging backpack overflowing with bright white loaves of bread behind his back!
    box(-17,-36,15,21,ink);box(-16,-35,13,19,'#6e4726');box(-15,-34,11,16,'#8c5c32')
    box(-16,-25,13,2,'#452b16');box(-11,-26,3,4,gold)
    // Stack of golden-yellow wheat bread loaves sticking out of his backpack!
    for(const [lx,ly] of [[-12,-38],[-6,-41],[-15,-35],[-8,-36]]){
      oval(lx,ly,5.5,3.5,ink);oval(lx,ly,4.5,2.5,'#e3b242');oval(lx-.5,ly-.5,3,1.2,'#fae08a')
    }
    // Walking legs
    for(const side of [-1,1]){
      const x=side*4,y=side*sway
      box(x-3,-15,6,14+y,ink);box(x-2,-14,4,8+y,'#444952')
      box(x-3,-4+y,7,3,'#3e281a');box(x-2,-4+y,5,1,'#8f653e')
    }
    c.translate(0,-Math.abs(sway)*.45)
    // Rustic traveler tunic & backpack straps across chest
    poly(ink,-9,-32,9,-32,10,-14,-10,-14)
    poly('#4c6348',-8,-31,8,-31,9,-15,-9,-15)
    line(-6,-30,-4,-16,'#6e4726',2);line(5,-30,4,-16,'#6e4726',2)
    box(-8,-17,16,3,wood);box(-2,-17,4,3,gold)
    // Arms swinging eagerly (holding a white loaf in front hand!)
    line(-8,-28,-12,-16+sway,ink,5);line(-8,-28,-12,-16+sway,'#5c7857',3)
    line(8,-28,12,-17-sway,ink,5);line(8,-28,12,-17-sway,'#5c7857',3)
    oval(12,-16-sway,2.5,2.5,'#d99d6e')
    // Head, friendly face, mustache & tilted flat cap
    oval(0,-38,7,7,ink);oval(0,-38,6,6,'#d99d6e')
    box(-3,-39,2,1,ink);box(2,-39,2,1,ink)
    box(-3,-35,6,2,'#4a3224')
    poly(ink,-8,-42,-2,-47,8,-45,9,-41)
    poly('#594635',-7,-42,-2,-46,7,-44,8,-41);box(3,-42,6,2,'#36291e')
  })
}
const begoWalk=[0,1,2,3].map(i=>begoSprite(i))

// Swimming Bego — half-submerged in Sevap jezero with bread backpack bobbing above the water!
function begoSwimSprite(step){
  return sprite(54,42,()=>{
    const stroke=Math.sin(step*Math.PI/2)*5
    // Water splash ring underneath
    oval(0,-5,18,5,'#a8e6e255')
    // Bread backpack bobbing behind him above the waterline!
    oval(-11,-15,9,6,ink);oval(-11,-15,8,5,'#7c502b')
    for(const [lx,ly] of [[-13,-20],[-8,-22],[-15,-18]]){
      oval(lx,ly,4.8,3,ink);oval(lx,ly,3.8,2,'#e3b242');oval(lx-.5,ly-.5,2.5,1,'#fae08a')
    }
    // Shoulders & swimming breaststroke arms!
    oval(1,-10,11,5,'#4c6348')
    line(8,-10,16+stroke,-7,ink,5);line(8,-10,16+stroke,-7,'#d99d6e',3)
    line(4,-7,13-stroke,-4,ink,4);line(4,-7,13-stroke,-4,'#d99d6e',2)
    // Head sticking eagerly out of the water toward the bread!
    oval(6,-18,7,7,ink);oval(6,-18,6,6,'#d99d6e')
    box(4,-19,2,1,ink);box(9,-19,2,1,ink);box(4,-15,6,2,'#4a3224')
    poly('#594635',-1,-22,4,-26,13,-24,14,-21)
    // Water foam crest around chin & arms
    line(-16,-4,18,-4,'#d8f7f5aa',2)
  })
}
const begoSwim=[0,1,2,3].map(i=>begoSwimSprite(i))

// Loyal Šarplaninac mountain shepherd dog companion ("Brundo")!
const dogSprites=[0,1,2,3].map(step=>sprite(44,34,()=>{
  const y=step%2
  // Fluffy curled tail wagging!
  line(9,-14,16,-21+y*2,ink,5);line(9,-14,15,-20+y*2,'#ded8c6',3)
  for(let j=0;j<4;j++){
    const x=[-8,-4,5,9][j],u=x+Math.sin(step*1.57+j*2.5)*3.5
    line(x,-11,u,-2,ink,4);line(x,-10,u,-3,'#bfb8a4',2);box(u-1,-2,4,2,ink)
  }
  c.translate(0,y)
  // Thick fluffy Šarplaninac body & lion-like neck ruff
  oval(0,-13,12,7,ink);oval(0,-13,11,6,'#cfc9b6')
  oval(-6,-15,8,7,'#e6e0ce')
  // Bear-like Šarplaninac head with dark muzzle & floppy ears
  oval(-13,-18,6,5.5,ink);oval(-13,-18,5,4.5,'#c7bfa8')
  box(-18,-17,5,4,'#473f38');box(-19,-17,2,2,ink)
  box(-15,-20,2,1,ink);box(-11,-22,3,5,'#6b6154')
  // Red mountain collar with tiny gold tag!
  line(-9,-19,-9,-11,'#a32922',2);box(-11,-12,2,2,gold)
}))

// Putujući trgovac Ćamil — colorful wandering road peddler with tall merchant pack & lantern!
const peddlerWalk=[0,1,2,3].map(step=>sprite(52,58,()=>{
  const sway=Math.sin(step*Math.PI/2)*2.5
  // Tall merchant pack with rolled rugs, brass pot & dangling lantern!
  box(-17,-39,14,24,ink);box(-16,-38,12,22,'#7d4b26')
  box(-17,-41,14,4,'#a8322c');box(-15,-41,10,2,gold)
  oval(-10,-43,4,3,'#c99a4a');box(-16,-25,12,2,gold)
  for(const s of [-1,1]){
    const x=s*4,y=s*sway
    box(x-3,-15,6,14+y,ink);box(x-2,-14,4,8+y,'#3b3648')
    box(x-3,-4+y,7,3,'#3e281a')
  }
  c.translate(0,-Math.abs(sway)*.45)
  poly(ink,-9,-32,9,-32,10,-13,-10,-13)
  poly('#3a5c6b',-8,-31,8,-31,9,-14,-9,-14)
  box(-8,-17,16,3,'#8f2d24');box(-2,-17,4,3,gold)
  line(8,-28,14,-18-sway,ink,5);line(8,-28,14,-18-sway,'#4c7485',3)
  // Glowing merchant lantern in hand!
  box(13,-18-sway,4,6,'#3d2e1e');box(14,-17-sway,2,4,gold);glow(15,-15-sway,12,'#ffae3d44')
  oval(0,-38,7,7,ink);oval(0,-38,6,6,'#cf9163')
  box(-3,-39,2,1,ink);box(2,-39,2,1,ink)
  poly('#3a291f',-5,-35,5,-35,3,-30,-3,-30)
  // Fez / merchant turban cap
  oval(0,-44,8,4,'#9e2e26');box(-6,-43,12,2,gold)
}))

// Stranded roadside traveler sitting with sprained ankle
const strandedSprite=sprite(46,44,()=>{
  oval(0,-3,13,5,'#07070677')
  poly(ink,-11,-22,9,-22,12,-4,-12,-4);poly('#594c3a',-10,-21,8,-21,11,-5,-11,-5)
  box(4,-8,11,5,'#3d352d');box(12,-8,4,5,'#e6dec6')
  oval(-1,-28,7,7,ink);oval(-1,-28,6,6,'#cf9163')
  box(-4,-29,2,1,ink);box(1,-29,2,1,ink);box(-3,-25,5,1,'#543322')
  oval(-1,-34,7,3,'#5c3d24')
})

const goatSprites=[0,1,2].map(v=>[0,1,2,3].map(i=>goatSprite(i,v)))
// Bijeli jarac Bjelan — gleaming snow-white lead billy goat with golden horns & brass Medenica bell!
const bjelanSprites=[0,1,2,3].map(step=>sprite(46,40,()=>{
  const y=step%2
  for(let j=0;j<4;j++){
    const x=[-9,-4,5,10][j],u=x+Math.sin(step*1.57+j*2.6)*3
    line(x,-12,u,-2,ink,3);line(x,-11,u,-3,'#ffffff',1);box(u-1,-2,3,2,ink)
  }
  c.translate(0,y)
  glow(0,-16,18,'#ffe58a44')
  line(11,-16,15,-22,ink,3);line(11,-16,14,-21,'#ffffff',1)
  oval(1,-15,12,7,ink);oval(1,-15,11,6,'#f7f8f4');oval(0,-17,9,3,'#ffffff')
  line(-8,-16,-13,-24,ink,6);line(-8,-16,-13,-24,'#ffffff',4)
  oval(-14,-24,5,4,ink);oval(-14,-24,4,3,'#ffffff')
  box(-18,-23,4,2,'#d4cec0');box(-15,-25,1,1,ink)
  // Proud billy-goat beard!
  box(-17,-20,3,5,'#e6e1d3')
  // Sweeping golden horns!
  line(-12,-27,-6,-34,'#9e6e1e',3);line(-12,-27,-6,-34,gold,1)
  line(-6,-34,-1,-32,gold,2)
  // Sacred brass Medenica bell hanging from crimson collar!
  line(-11,-20,-7,-15,'#a82820',2)
  oval(-9,-14,3,3,ink);oval(-9,-14,2,2,gold);box(-10,-12,2,2,'#fff2a6')
}))

const appearanceOptions={
  skin:[
    {name:'Topao',skin:'#be7548',shade:'#743f2b',light:'#eda86a'},
    {name:'Svijetao',skin:'#dfa57c',shade:'#965d41',light:'#f8cfb0'},
    {name:'Maslinast',skin:'#b48454',shade:'#6e492c',light:'#dbb07c'},
    {name:'Preplanuo',skin:'#9b5c37',shade:'#5c311d',light:'#c98657'},
    {name:'Taman',skin:'#6d4029',shade:'#3e2114',light:'#996242'}
  ],
  hairStyle:[
    {name:'Kratka'},
    {name:'Razbarušena'},
    {name:'Duga'},
    {name:'Perčin'},
    {name:'Ćelav'}
  ],
  hairColor:[
    {name:'Tamnosmeđa',base:'#33221b',hi:'#7a4b2c'},
    {name:'Crna',base:'#19191d',hi:'#4a4e57'},
    {name:'Kestenjasta',base:'#5b2d1b',hi:'#9e5633'},
    {name:'Plava',base:'#b38a42',hi:'#efd07d'},
    {name:'Riđa',base:'#8c361a',hi:'#d96c38'},
    {name:'Sijeda',base:'#8b8c8e',hi:'#d7dce0'}
  ],
  beard:[
    {name:'Kratka brada'},
    {name:'Brijan'},
    {name:'Gusta brada'},
    {name:'Brkovi'}
  ],
  eyes:[
    {name:'Zlatne',col:'#ffd67c'},
    {name:'Plave',col:'#80d4ff'},
    {name:'Zelene',col:'#8ef096'},
    {name:'Smeđe',col:'#c98650'},
    {name:'Vatrene',col:'#ff7a45'}
  ],
  pants:[
    {name:'Smeđe',base:'#493d32',hi:'#716044'},
    {name:'Šumske',base:'#2f4734',hi:'#4f7254'},
    {name:'Tamnoplave',base:'#2c3d52',hi:'#4b6685'},
    {name:'Bordo',base:'#592727',hi:'#8a3f3a'},
    {name:'Ugljene',base:'#282a2e',hi:'#4d5259'}
  ]
}
const defaultLook={skin:0,hairStyle:0,hairColor:0,beard:0,eyes:0,pants:0}

function traveller(gear,step,brace=0){
  return sprite(58,62,()=>{
    const look={...defaultLook,...(gear.look||{})}
    const sk=appearanceOptions.skin[look.skin]||appearanceOptions.skin[0]
    const hc=appearanceOptions.hairColor[look.hairColor]||appearanceOptions.hairColor[0]
    const ec=appearanceOptions.eyes[look.eyes]||appearanceOptions.eyes[0]
    const pc=appearanceOptions.pants[look.pants]||appearanceOptions.pants[0]
    const skin=sk.skin,shade=sk.shade,light=sk.light,hair=hc.base,hairHi=hc.hi
    const hasSteelHelm=gear.helm==='steelHelm'
    const hasHornHelm=gear.helm==='hornHelm'
    const hasPlate=gear.armor==='plateArmor'
    const hasBearArmor=gear.armor==='bearArmor'
    const hasMineBoots=gear.boots==='mineBoots'
    const hasSpeedBoots=gear.boots==='sevenLeagueBoots'
    const hasIronShield=gear.shield==='ironShield'
    const wep=gear.sword
    for(const side of [-1,1]){
      const x=side*(5+brace*3),y=side*Math.sin(step*Math.PI/2)*2
      box(x-3,-17,7,16+y,ink);box(x-2,-16,5,10+y,hasPlate?'#5a646b':pc.base)
      box(x-2,-13,2,6+y,hasPlate?'#8c989f':pc.hi)
      box(x-2,-6+y,5,6,hasSpeedBoots?'#9e6820':hasMineBoots?'#3d4349':gear.boots?wood:shade)
      box(x-2,-2+y,7,2,hasSpeedBoots?'#ffd966':hasMineBoots?'#7c868e':gear.boots?'#422820':skin)
      if(gear.boots){box(x-3,-9+y,7,3,hasSpeedBoots?'#e6b447':hasMineBoots?'#646e77':'#8f522b');box(x-2,-8+y,3,1,hasSpeedBoots?'#ffffff':gold)}
      if(hasSpeedBoots)line(x-4,-8+y,x-7,-11+y,'#fff4c2',2)
    }
    c.translate(-2*brace,brace*4-(step%2?1:0))
    // Long hair flowing behind shoulders (hairStyle === 2)
    if(look.hairStyle===2){
      poly(ink,-9,-42,9,-42,10,-25,-10,-25)
      poly(hair,-8,-41,8,-41,9,-26,-9,-26)
      line(-6,-39,-7,-28,hairHi,1);line(6,-39,7,-28,hairHi,1)
    }
    poly(ink,-11,-32,-3,-36,4,-36,11,-31,8,-14,-8,-14)
    poly(shade,-10,-30,0,-35,10,-30,7,-15,-7,-15)
    for(const j of [-1,1]){
      const x=j*9
      line(x-2,-29,x+j*4-2,-15,ink,6)
      line(x-1,-29,x+j*4-1,-16,hasPlate?'#5a646a':shade,4)
      line(x-1,-29,x+j*3-1,-19,hasPlate?'#8d9aa0':skin,3)
      oval(x,-30,4,4,hasPlate?'#50585e':shade);oval(x-1,-31,3,3,hasPlate?'#a3b1b8':skin)
      box(x-2,-33,3,1,hasPlate?'#eef5f7':light);oval(x+j*4,-14,2,3,skin)
      box(x+j*4-2,-18,5,2,wood)
      oval(j*4,-29,4,4,skin);box(j*4-2,-32,5,1,light)
      for(let k=0;k<3;k++)box(j*2-1,-25+3*k,3,2,skin)
    }
    if(hasPlate){
      poly('#3c444b',-12,-35,0,-31,12,-35,8,-15,-8,-15)
      for(let j=0;j<4;j++)box(-8,-32+4*j,17,3,j%2?'#8c989e':'#626d74')
      line(-7,-32,6,-17,gold,2)
      for(const j of [-1,1]){oval(j*10,-32,6,4,'#4e575f');box(j*10-3,-34,6,2,'#c7d4da')}
    }else if(hasBearArmor){
      poly('#2b170e',-13,-35,0,-32,13,-35,9,-14,-9,-14)
      poly('#5c3620',-11,-34,0,-31,11,-34,8,-15,-8,-15)
      for(let j=0;j<4;j++)box(-7,-31+4*j,15,3,j%2?'#78492c':'#4a2a18')
      for(const j of [-1,1]){oval(j*10,-32,6,4,'#3c2214');oval(j*10,-33,4,2,'#855638')}
      oval(0,-27,3,3,'#3c6b32');box(-1,-28,2,2,'#9dff80')
    }else if(gear.armor){
      poly('#47271a',-11,-34,0,-31,11,-34,7,-16,-7,-16)
      for(let j=0;j<4;j++)box(-7,-31+4*j,15,3,j%2?'#935331':'#784126')
      line(-8,-33,6,-18,'#b2884e',2)
      for(const j of [-1,1]){oval(j*9,-32,5,3,wood);box(j*9-3,-34,6,1,'#c0894b')}
    }
    box(-8,-17,17,3,wood);box(-2,-17,5,3,'#c89756');box(-1,-16,3,1,ink)
    box(-3,-37,7,5,shade)
    oval(0,-41,7,8,ink);oval(1,-41,6,7,look.hairStyle===4?skin:hair)
    if(look.hairStyle===4){oval(-1,-45,4,3,light)}
    box(-3,-44,10,8,skin);box(-4,-42,2,4,shade)
    box(0,-40,5,3,light);box(-3,-42,10,2,ink)
    box(-1,-41,1,1,ec.col);box(5,-41,1,1,ec.col)
    box(2,-41,2,3,skin)
    // Beard / Facial hair (0: short, 1: clean, 2: full, 3: mustache)
    if(look.beard===0){
      box(-2,-36,8,3,hair);box(1,-37,4,1,shade)
    }else if(look.beard===2){
      poly(hair,-4,-37,7,-37,6,-31,2,-29,-3,-31)
      line(-1,-35,2,-31,hairHi,1);box(1,-37,4,1,shade)
    }else if(look.beard===3){
      box(-2,-37,9,2,hair);box(-3,-36,2,2,hair);box(6,-36,2,2,hair)
    }else{
      box(1,-36,4,1,shade)
    }
    // Hair styles on top (unless bald === 4)
    if(look.hairStyle===0){
      for(let i=-5;i<=5;i+=2)box(i,-48+Math.abs(i)*.4,2,4+i%3,hair)
      line(-6,-45,-2,-48,hairHi)
    }else if(look.hairStyle===1){
      for(let i=-6;i<=6;i+=2)box(i,-50+Math.abs(i)*.35+(i%4?0:1),2,5+(i%3),hair)
      line(-6,-47,-1,-50,hairHi);line(2,-49,5,-46,hairHi)
    }else if(look.hairStyle===2){
      for(let i=-6;i<=6;i+=2)box(i,-48+Math.abs(i)*.35,2,5,hair)
      box(-7,-45,3,10,hair);box(5,-45,3,9,hair)
      line(-6,-46,-2,-48,hairHi)
    }else if(look.hairStyle===3){
      // Perčin / Topknot
      for(let i=-4;i<=4;i+=2)box(i,-48+Math.abs(i)*.4,2,3,hair)
      oval(0,-51,3,3,hair);box(-1,-53,2,2,hairHi);box(-2,-49,5,1,gold)
    }
    if(hasSteelHelm){
      oval(0,-45,9,7,'#3d454c');oval(-2,-46,6,5,'#98a6ad')
      box(-9,-44,19,2,gold);box(1,-53,3,13,'#d7dfe2')
      box(-8,-44,4,10,'#5d6870');poly('#a43528',-2,-52,4,-56,7,-51,1,-50)
    }else if(hasHornHelm){
      // Horned helm crafted from bauk horn & bear fur (Rogati šljem)
      oval(0,-45,8,6,'#362129');oval(-2,-46,6,4,'#61434d')
      box(-8,-44,17,2,'#c49558')
      for(const s of [-1,1]){
        line(s*7,-46,s*12,-53,'#3d2430',3);line(s*11,-52,s*9,-56,'#e8d5b7',2)
      }
    }else if(gear.helm){
      // Brown leather peasant cap (Kožna kapa)
      oval(0,-46,8,5,'#3d2112');oval(-1,-46,7,4,'#7c4423')
      oval(-2,-47,4,2,'#b36e3a');box(2,-50,2,5,'#4a2815')
      box(-8,-44,17,3,'#4d2916');box(-7,-44,14,1,'#ba8048')
    }
    const shieldIcon=hasIronShield?icons.ironShield:icons.shield
    if(brace){
      const hand=12-5*brace,h=-15-10*brace
      for(const side of [-1,1]){
        const x=side*12
        line(x,-16,hand,h,ink,6);line(x,-16,hand,h,hasPlate?'#5a646a':gear.armor?wood:skin,4)
      }
      if(wep){
        const isStick=wep==='sword'||wep===true
        const tip=21-31*brace,top=-32-11*brace
        line(hand,h,tip,top,ink,isStick?4:5)
        line(hand+1,h,tip+1,top,isStick?'#7d532d':wep==='kroca'?'#7c512c':'#b9cad2',isStick?2:3)
        if(wep==='kroca'){
          line(tip-7,top+3,tip+9,top+8,ink,5);line(tip-6,top+3,tip+8,top+8,'#aebbc2',3)
          oval(tip+1,top+5,3,3,'#ff7722');glow(tip+1,top+5,8,'#ff772266')
        }else if(wep==='hunterAxe'){
          line(hand+1,h,tip+1,top,'#7c512c',2)
          poly('#b0bec4',tip-2,top+1,tip+8,top-2,tip+6,top+8,tip-2,top+6)
          line(tip+7,top-1,tip+6,top+7,'#eef5f7',1)
        }else if(wep==='shepherdStaff'){
          line(hand+1,h,tip+1,top,'#9e6b3b',2)
          line(tip,top,tip+6,top-2,gold,2);line(tip+6,top-2,tip+7,top+4,'#c9964e',2)
        }else if(!isStick){
          line(hand+2,h,tip+2,top,'#fff6dc')
          line(hand-4,h-2,hand+6,h-6,gold,2)
        }
        oval(hand,h+2,3,3,wood)
      }
      if(gear.shield)c.drawImage(shieldIcon,-26+23*brace,-34-8*brace,26+9*brace,28+8*brace)
    }else if(wep==='kroca'){
      // Legendary Korlaćan KROCA (heavy coal-pickaxe halberd with glowing coal core)
      line(10,-6,23,-38,ink,5);line(11,-6,24,-38,'#7c512c',3)
      line(15,-34,29,-30,ink,5);line(16,-34,29,-30,'#9aa7ae',3)
      line(22,-36,27,-43,'#d7e4e8',2);line(16,-35,10,-28,'#cfd8dc',2)
      oval(21,-33,3,3,'#ff7722');glow(21,-33,9,'#ff772266')
    }else if(wep==='steelSword'){
      line(13,-15,24,-37,ink,4);line(14,-15,25,-37,'#b9cad2',2)
      line(15,-16,26,-38,'#ffffff');line(9,-19,20,-15,gold,2)
    }else if(wep==='hunterAxe'){
      // Mid-tier hunter axe (Šumska sjekira)
      line(12,-12,22,-34,ink,4);line(12,-12,22,-34,'#7a4f2b',2)
      poly(ink,18,-34,29,-35,28,-24,18,-27)
      poly('#9aaab2',19,-33,28,-34,27,-25,19,-28)
      line(27,-34,26,-25,'#edf5f7',2)
    }else if(wep==='shepherdStaff'){
      // Vlah's mountain shepherd crook with brass bell (Čobanski štap)
      line(11,-5,21,-38,ink,4);line(11,-5,21,-38,'#915f32',2);line(12,-6,21,-37,'#c48e54',1)
      line(21,-38,27,-41,gold,2);line(27,-41,28,-34,'#c48e54',2)
      oval(23,-34,2,2,gold)
    }else if(wep){
      // Humble starter wooden stick (Drveni štap)
      line(13,-14,19,-28,ink,4);line(13,-14,19,-28,'#855830',2)
      line(14,-15,18,-26,'#b38352',1);box(17,-27,3,2,'#5e3d20')
    }
    if(gear.shield&&!brace)c.drawImage(shieldIcon,-26,-34,26,28)
    if(gear.stone){line(-4,-34,1,-27,gold);line(1,-27,5,-34,gold);poly('#fff2c9',-1,-27,3,-27,0,-21)}
  })
}
let heroes=[],guardPoses=[]
function updateActionIcons(){
  const setIcon=(id,key)=>{
    const cv=document.getElementById(id)?.querySelector('canvas')
    if(!cv||!icons[key])return
    const g=cv.getContext('2d')
    g.clearRect(0,0,cv.width,cv.height)
    g.drawImage(icons[key],0,0)
  }
  setIcon('attack',equippedKey('sword')||'sword')
  setIcon('guard',equippedKey('shield')||'shield')
}
function dress(){
  heroes=[0,1,2,3].map(i=>traveller(player,i))
  guardPoses=Array.from({length:7},(_,i)=>traveller(player,0,i/6))
  const g=$('portrait').getContext('2d')
  g.clearRect(0,0,32,32);g.drawImage(heroes[0],-13,-3)
  updateActionIcons()
}
const wolves=[false,true].map(b=>[0,1,2,3].map(i=>wolf(i,b)))
const boars=[0,1,2,3].map(step=>sprite(68,52,()=>{
  for(const x of [-12,-7,10,17]){
    const u=x+Math.sin(step*1.57+x)*4
    line(x,-15,u,-3,'#2a1c17',5);box(u-1,-3,6,3,ink)
  }
  c.translate(0,step%2)
  line(20,-21,27,-28,ink,2);line(27,-28,30,-23,ink,2)
  oval(4,-20,21,13,'#251a17');oval(3,-23,20,10,'#553728')
  oval(-7,-24,15,13,'#483026')
  for(let i=-16;i<17;i+=2){
    const y=-36+Math.abs(i+6)*.36
    line(i,y+10,i+5,y-(i%3),i%4?'#7b5940':'#38241d',2)
    box(i+4,y,2,1,'#ba9161')
  }
  poly('#35211c',-6,-12,-27,-8,-33,-15,-22,-25,-19,-36,-12,-28)
  line(-28,-17,-19,-24,'#906042',2)
  box(-32,-15,5,5,'#8f5e4d');box(-22,-22,3,2,'#ed8b32')
  poly('#f7e4bc',-22,-10,-28,-11,-30,-19,-26,-14,-21,-14)
  line(-16,-32,-15,-27,'#a36e4d',2)
}))
const shades=[0,1,2,3].map(i=>sprite(52,62,()=>{
  const f=Math.sin(i*Math.PI/2)*3
  for(let x=-10;x<12;x+=3){
    line(x*.6,-35,x+f,-6+Math.sin(x+i)*4,ink,4)
    line(x*.6,-31,x+f,-10+Math.cos(x+i)*4,x%2?'#253537':'#384749',2)
  }
  for(const s of [-1,1]){
    line(s*8,-33,s*17,-18+f,ink,5)
    line(s*8,-34,s*17,-18+f,'#3f5251',3)
    oval(s*9,-32,6,4,'#192023');line(s*9-5,-34,s*9+4,-36,'#647978',2)
    for(let j=0;j<3;j++)line(s*17+j,-17+f,s*18+j,-12+f+j,'#c5c1a4')
  }
  oval(0,-40,10,11,'#192527');oval(-1,-40,7,9,'#070e10')
  line(-9,-42,-3,-51,'#608085',2);line(-3,-51,6,-49,'#355253',2)
  box(-6,-41,3,2,'#9ffde9');box(1,-41,3,2,'#9ffde9')
  glow(-1,-40,14,'#4bffd680')
  for(let j=0;j<5;j++)box(-6+j*3,-35,1,4-j%2,'#788885')
  for(let j=0;j<4;j++)line(-6,-30+j*4,4,-26+j*4,'#707465')
}))

// NEW MONSTERS (lazily generated on first render for instant page load!)
function makeBears(){return [0,1,2,3].map(step=>sprite(74,64,()=>{
  const sway=Math.sin(step*Math.PI/2)*3
  for(const x of [-16,-8,10,18]){
    const u=x+Math.sin(step*1.57+x)*4
    line(x,-20,u,-3,ink,8);line(x,-20,u,-4,'#4d3121',6)
    box(u-3,-3,8,3,ink)
  }
  c.translate(0,Math.abs(sway)*.5)
  oval(2,-25,24,16,ink);oval(2,-26,22,14,'#593824')
  oval(-8,-28,17,15,'#472c1c')
  for(let i=-16;i<=16;i+=4)line(i,-38+Math.abs(i)*.3,i+3,-26,'#7a5136',2)
  oval(-21,-28,12,11,ink);oval(-21,-28,10,9,'#5f3d28')
  oval(-29,-24,6,5,'#875b3d');box(-34,-26,4,3,ink)
  oval(-15,-37,4,4,'#472c1c');oval(-24,-36,4,4,'#472c1c')
  box(-26,-30,3,2,'#ffaa2c');box(-25,-30,1,1,gold)
  line(-31,-21,-26,-20,'#fff5d6',2)
}))}

function makeLesniks(){return [0,1,2,3].map(step=>sprite(64,74,()=>{
  const sway=Math.sin(step*Math.PI/2)*3
  for(const s of [-1,1]){
    line(s*6,-20,s*10+sway,-2,ink,7);line(s*6,-20,s*10+sway,-3,'#413222',5)
  }
  c.translate(0,-Math.abs(sway)*.5)
  poly(ink,-14,-44,14,-44,11,-16,-11,-16)
  poly('#473523',-12,-42,12,-42,9,-18,-9,-18)
  for(let y=-40;y<-18;y+=5)line(-10,y,9,y+2,'#3c6533',2)
  for(const s of [-1,1]){
    line(s*11,-38,s*22,-20+sway,ink,6);line(s*11,-38,s*22,-20+sway,'#56402b',4)
    for(let k=0;k<3;k++)line(s*22,-20+sway,s*26,-13+k*3+sway,'#7ba850',2)
  }
  oval(0,-48,10,11,ink);oval(0,-48,8,9,'#3d2f20')
  for(const s of [-1,1]){
    line(s*6,-55,s*17,-68,wood,3);line(s*12,-62,s*19,-61,'#5e8b40',2)
    line(s*10,-59,s*7,-67,'#5e8b40',2)
  }
  box(-5,-50,3,2,'#7eff8b');box(2,-50,3,2,'#7eff8b')
  glow(0,-49,15,'#45ff6b66')
}))}

function makeBauks(){return [0,1,2,3].map(step=>sprite(68,66,()=>{
  const f=Math.sin(step*Math.PI/2)*4
  for(const s of [-1,1]){
    line(s*7,-20,s*13+f,-3,ink,6);line(s*7,-20,s*13+f,-4,'#251b26',4)
  }
  c.translate(0,f*.4)
  poly(ink,-15,-38,15,-38,12,-14,-12,-14)
  poly('#1e1522',-13,-36,13,-36,10,-16,-10,-16)
  for(let j=-9;j<=9;j+=3)line(j,-33,j+f*.5,-16,'#38213d',2)
  for(const s of [-1,1]){
    line(s*12,-35,s*23,-19-f,ink,6);line(s*12,-35,s*23,-19-f,'#342238',3)
    for(let k=0;k<3;k++)line(s*23,-19-f,s*25,-12-f+k*2,'#d99cb8',1)
  }
  oval(0,-44,11,10,ink);oval(0,-44,9,8,'#261829')
  for(const s of [-1,1]){
    line(s*7,-49,s*16,-59,'#634e59',3);line(s*16,-59,s*12,-63,'#d7c5c9',2)
  }
  box(-5,-45,4,2,'#ff2b3d');box(2,-45,4,2,'#ff2b3d')
  glow(0,-44,16,'#ff1e3b66')
}))}

function makeWerewolves(){return [0,1,2,3].map(step=>sprite(66,70,()=>{
  const sway=Math.sin(step*Math.PI/2)*4
  line(8,-18,24,-10+sway,ink,5);line(9,-18,22,-11+sway,'#595e66',3)
  for(const s of [-1,1]){
    line(s*7,-20,s*11+sway,-3,ink,7);line(s*7,-20,s*11+sway,-4,'#474c54',5)
  }
  c.translate(0,-Math.abs(sway)*.5)
  oval(0,-31,14,15,ink);oval(0,-31,12,13,'#4d525c')
  oval(0,-32,7,9,'#7e858f')
  for(const s of [-1,1]){
    line(s*11,-38,s*21,-19-sway,ink,7);line(s*11,-38,s*21,-19-sway,'#565c66',4)
    for(let k=0;k<3;k++)line(s*21,-18-sway,s*24,-11-sway+k*2,'#fff5dd',2)
  }
  poly(ink,-12,-45,-14,-59,-5,-51,6,-51,14,-59,11,-44,0,-38)
  poly('#5d6470',-10,-45,-11,-56,-4,-49,5,-49,11,-56,9,-44,0,-40)
  box(-12,-44,9,5,'#3d424b');box(-11,-40,2,3,'#fff6dd');box(-7,-40,2,3,'#fff6dd')
  box(-6,-48,3,2,'#ff3324');box(3,-48,3,2,'#ff3324')
  glow(-1,-47,14,'#ff332255')
}))}

function makeKrecnjaks(){return [0,1,2,3].map(step=>sprite(74,56,()=>{
  const sway=Math.sin(step*Math.PI/2)*3
  const snap=Math.sin(step*Math.PI/2)*4
  // 8 articulated spiky chalk-white crab legs scuttling on both sides
  for(const s of [-1,1]){
    for(let k=0;k<4;k++){
      const phase=Math.sin(step*1.57+k*1.7+(s<0?0:Math.PI))*4
      const lx=s*(11+k*2),ly=-16+k*3
      const kx=s*(21+k*3),ky=-22+k*4+phase*.5
      const fx=s*(25+k*3)+phase,fy=-3+k*1.2
      line(lx,ly,kx,ky,ink,5);line(kx,ky,fx,fy,ink,4)
      line(lx,ly,kx,ky,'#c9d6d1',3);line(kx,ky,fx,fy,'#eef5f2',2)
      box(fx-1,fy-1,3,2,'#6b7f7b')
    }
  }
  c.translate(0,Math.abs(sway)*.45)
  // Heavy jagged calcified limestone crab carapace
  oval(0,-20,21,13,ink)
  oval(0,-21,19,11,'#b5c4bf')
  oval(-2,-23,16,9,'#e5efeb')
  oval(-4,-25,11,5,'#f7fcf9')
  // Jagged limestone spikes & toxic caustic cracks along the white shell
  for(const sx of [-12,-5,2,9]){
    poly('#879c97',sx-3,-28,sx,-35+Math.abs(sx)*.15,sx+3,-28)
    line(sx,-34+Math.abs(sx)*.15,sx-1,-28,'#ffffff',1)
  }
  line(-11,-20,-3,-16,'#68d9aa',2);line(4,-23,12,-18,'#68d9aa',1)
  // Two massive serrated bone-white pincers snapping forward!
  for(const s of [-1,1]){
    const px=s*19,py=-11+s*snap*.3
    line(s*13,-15,px,py,ink,6);line(s*13,-15,px,py,'#dce8e3',4)
    // Upper & lower claw halves snapping open/closed
    const gap=Math.abs(snap)*.55
    poly(ink,px-s*2,py-2,px+s*14,py-9-gap,px+s*11,py+1-gap,px-s*2,py+2)
    poly('#eef6f3',px-s*1,py-1,px+s*12,py-8-gap,px+s*10,py-gap,px-s*1,py+1)
    poly(ink,px-s*2,py+1,px+s*12,py+4+gap,px+s*7,py+9+gap,px-s*2,py+4)
    poly('#cad8d3',px-s*1,py+2,px+s*10,py+4+gap,px+s*6,py+8+gap,px-s*1,py+3)
    // Caustic lime-green venom glint on claw tips
    box(px+s*11,py-8-gap,2,2,'#9effb5')
  }
  // Eyestalks & glowing toxic lime eyes + foaming mandibles
  for(const s of [-1,1]){
    box(s*6-2,-29,4,6,ink);box(s*6-1,-28,2,4,'#d9e6e1')
    box(s*6-2,-29,4,3,'#9bff70');box(s*6-1,-29,2,1,'#f2ffcf')
  }
  glow(0,-27,16,'#7bffa844')
  for(let mx=-6;mx<=6;mx+=3)box(mx,-12,2,3,'#78e8b4')
}))}

function makeBandits(){return [0,1,2,3].map(step=>sprite(58,64,()=>{
  const sway=Math.sin(step*Math.PI/2)*3
  // Dark ragged highwayman cloak behind shoulders
  poly(ink,-11,-36,9,-36,13,-9,-15+sway,-7)
  poly('#3a1b19',-9,-34,7,-34,10,-11,-13+sway,-9)
  // Heavy boots & dark trousers
  for(const s of [-1,1]){
    const x=s*5,y=s*sway
    box(x-3,-16,6,15+y,ink);box(x-2,-15,4,9+y,'#2d2a2b')
    box(x-3,-5+y,7,4,'#3c2416');box(x-2,-5+y,5,1,'#7d512e')
  }
  c.translate(0,-Math.abs(sway)*.45)
  // Studded leather brigandine torso + crimson bandit sash
  poly(ink,-11,-34,11,-34,9,-14,-9,-14)
  poly('#472e21',-9,-32,9,-32,7,-15,-7,-15)
  line(-8,-31,7,-16,'#8c2c24',3);box(-9,-17,18,3,wood);box(-2,-17,4,3,'#c99c4e')
  // Off-hand arm & iron-studded shoulder guard
  line(-9,-30,-14,-16+sway,ink,6);line(-9,-30,-14,-16+sway,'#593827',4)
  oval(-10,-31,5,4,'#3b4248');box(-13,-33,5,2,'#8d98a0')
  // Axe arm wielding a heavy bearded battle axe!
  const ax=12,ay=-18-sway
  line(9,-30,ax,ay,ink,6);line(9,-30,ax,ay,'#593827',4)
  oval(10,-31,5,4,'#3b4248');box(8,-33,5,2,'#8d98a0')
  // Heavy two-handed/bearded bandit battle axe
  line(ax-2,ay+12,ax+11,ay-22,ink,5);line(ax-1,ay+12,ax+12,ay-22,'#754b28',3)
  poly(ink,ax+5,ay-23,ax+21,ay-25,ax+19,ay-8,ax+6,ay-12)
  poly('#8d9ca6',ax+6,ay-22,ax+20,ay-24,ax+18,ay-9,ax+7,ay-13)
  line(ax+19,ay-23,ax+17,ay-10,'#edf5f8',2)
  line(ax+5,ay-21,ax+1,ay-16,'#7a8790',2)
  // Hooded head with crimson bandana mask & fierce eyes
  oval(0,-42,8,8,ink);oval(0,-42,7,7,'#3f1e1c')
  poly('#261716',-7,-41,7,-41,6,-35,-6,-35)
  box(-5,-43,10,4,'#b57449');box(-5,-43,10,2,ink)
  box(-3,-42,2,1,'#ffb84d');box(2,-42,2,1,'#ffb84d')
  // Crimson outlaw bandana over mouth/chin
  poly('#8c2620',-6,-39,6,-39,5,-34,-5,-34);line(-5,-38,5,-38,'#c9493b',1)
  line(-7,-45,0,-50,'#6e322a',2)
}))}

function makeShellThieves(){return [0,1,2,3].map(step=>sprite(54,56,()=>{
  const sway=Math.sin(step*Math.PI/2)*3
  for(const s of [-1,1]){
    box(s*4-2,-13,5,12+s*sway,ink);box(s*4-1,-12,3,9+s*sway,'#3c3442')
  }
  c.translate(0,-Math.abs(sway)*.5)
  oval(10,-22,9,10,ink);oval(10,-22,7,8,'#9d835b')
  box(8,-25,4,4,'#9cf5ea');glow(10,-23,12,'#7cf3e555')
  poly(ink,-10,-32,8,-32,11,-11,-12,-11)
  poly('#3a2a47',-8,-30,7,-30,9,-12,-10,-12)
  box(-8,-18,16,3,wood);box(-1,-18,3,3,gold)
  oval(-1,-37,8,8,ink);poly('#4c355c',-10,-36,0,-47,9,-36,5,-31,-6,-31)
  box(-5,-37,3,2,'#ffe45e');box(1,-37,3,2,'#ffe45e')
}))}

// KORLAČANI — half-human half-machine coal-dust hill tribe worshipping the Jute God & wielding KROCA!
function korlacanSprite(step,tier=0){
  // tier 0: Kopač (digger), tier 1: Ložač (stoker), tier 2: Žrec Jutanog Boga (high priest boss)
  const boss=tier===2,stoker=tier===1
  return sprite(boss?78:66,boss?78:66,()=>{
    const sway=Math.sin(step*Math.PI/2)*3
    const metal=boss?'#4f4942':stoker?'#3c4147':'#4a4f55'
    const trim=boss?'#d9a54c':stoker?'#c26d35':'#889199'
    const jute='#b8955e'
    // Mechanical piston legs
    for(const s of [-1,1]){
      const y=s*sway
      box(s*6-4,-18,8,17+y,ink);box(s*6-3,-17,6,14+y,metal)
      box(s*6-2,-12+y,4,3,trim);box(s*6-4,-3+y,9,3,ink)
    }
    c.translate(0,-Math.abs(sway)*.5)
    // Coal-boiler backpack & smokestack puffing black coal dust
    box(-15,-42,8,20,ink);box(-14,-41,6,18,'#2c3035')
    box(-13,-50-(boss?6:0),4,10,ink);oval(-11,-52-(boss?6:0)-step*1.5,4,3,'#1a1c1f99')
    // Torso: half armored furnace, half burlap/jute tunic
    const tw=boss?16:stoker?14:12
    poly(ink,-tw,-38,tw,-38,tw-2,-14,-tw+2,-14)
    poly(boss?jute:metal,-tw+2,-36,tw-2,-36,tw-4,-16,-tw+4,-16)
    if(boss){
      // Sacred jute-sack robe stitching & gold trim
      for(let y=-34;y<-16;y+=5)line(-tw+4,y,tw-4,y,'#7c5b32',1)
      line(0,-36,0,-16,gold,2)
    }
    // Glowing coal furnace core in chest!
    oval(0,-27,boss?7:5,boss?6:5,ink)
    oval(0,-27,boss?5:4,boss?4:3,'#ff5914');oval(0,-27,2,2,'#ffdf6b')
    glow(0,-27,boss?20:14,'#ff641466')
    // Mechanical arms + KROCA weapon!
    line(-tw+1,-33,-tw-7,-17+sway,ink,6);line(-tw+1,-33,-tw-7,-17+sway,metal,4)
    line(tw-1,-33,tw+7,-20-sway,ink,6);line(tw-1,-33,tw+7,-20-sway,metal,4)
    // Heavy KROCA pickaxe-halberd in right hand
    const hx=tw+7,hy=-20-sway
    line(hx-3,hy+14,hx+7,hy-28-(boss?6:0),ink,5)
    line(hx-2,hy+14,hx+8,hy-28-(boss?6:0),'#7c522d',3)
    line(hx-4,hy-22-(boss?6:0),hx+17,hy-17-(boss?6:0),ink,6)
    line(hx-3,hy-22-(boss?6:0),hx+16,hy-17-(boss?6:0),'#aeb9bf',3)
    if(boss)glow(hx+6,hy-20-6,14,'#ff8c2877')
    // Head: iron coal-mask / sacred jute hood with glowing furnace visor
    oval(0,-45-(boss?3:0),boss?11:9,boss?11:9,ink)
    oval(0,-45-(boss?3:0),boss?9:7,boss?9:7,boss?jute:metal)
    if(boss){
      // Crown of coal embers & iron gears
      for(let k=-8;k<=8;k+=4)box(k-1,-59,3,6,gold)
      oval(0,-58,5,3,'#ff6c1e');glow(0,-58,14,'#ff772277')
    }else{
      box(-9,-51,18,3,trim)
    }
    // Glowing furnace eyes
    box(-5,-46-(boss?3:0),4,2,'#ff7a22');box(2,-46-(boss?3:0),4,2,'#ff7a22')
    box(-4,-46-(boss?3:0),2,1,'#fff4a6');box(3,-46-(boss?3:0),2,1,'#fff4a6')
  })
}
function spiritFrames(water){
  return [0,1,2,3].map(i=>sprite(64,60,()=>{
    const sway=Math.sin(i*Math.PI/2)*4,skin=water?'#366561':'#6d4844',light=water?'#94f1d8':'#ffbb69'
    for(const side of [-1,1]){
      const foot=side*12+sway
      line(side*4,-17,foot,-4,ink,6);line(side*4,-17,foot,-4,skin,3)
      box(foot-3,-3,9,3,ink)
    }
    c.translate(0,sway*.45)
    oval(0,-25,water?15:10,15,ink);oval(0,-26,water?13:8,13,skin)
    for(const side of [-1,1]){
      line(side*9,-31,side*21,-25+sway,ink,6)
      line(side*20,-25+sway,side*24,-11+sway,skin,5)
      for(let j=0;j<3;j++)line(side*24+j,-9+sway,side*22+j*3,-5+sway,light)
      for(let j=0;j<4;j++)line(side*2,-27+j*3,side*8,-30+j*3,water?'#639589':'#c59170')
      if(!water){
        line(side*7,-38,side*17,-48,wood,3);line(side*14,-44,side*13,-52,'#bc9a76',2)
        line(side*17,-48,side*22,-50,'#bc9a76',2)
      }
    }
    oval(-2,-37,12,10,ink);oval(-3,-39,10,7,water?'#477b69':'#cfb897')
    if(water)for(let j=-12;j<=12;j+=3)line(j,-41,j+sway,-24+Math.abs(j),'#244632',2)
    else oval(-3,-32,6,7,'#371719')
    for(const side of [-1,1]){
      box(-6+side*5,-41,7,5,ink);box(-4+side*5,-40,3,2,light)
      line(-3+side*4,-35,-3+side*3,-30,'#ffe3ba')
    }
    glow(-3,-39,15,water?'#38e6bf66':'#ff781455')
  }))
}
function lazyTpl(obj,make){
  let cache=null
  Object.defineProperty(obj,'images',{get(){return cache||(cache=make())},enumerable:true})
  return obj
}
const monsterTemplates={
  drekavac:lazyTpl({name:'Drekavac',drop:'claw',special:'wail',warning:'Krik!',color:'#ffb473',pitch:1.54,baseHP:68,hpPerLv:17,baseAtk:10,atkPerLv:2.0,specBonus:10,tough:2,xp:32,coins:0,isSpirit:true},()=>spiritFrames(false)),
  vodonoj:lazyTpl({name:'Vodanoj',drop:'scale',special:'chill',warning:'Val!',color:'#89ede8',pitch:.62,baseHP:72,hpPerLv:17,baseAtk:10,atkPerLv:1.9,specBonus:10,tough:2,xp:32,coins:0,isSpirit:true},()=>spiritFrames(true)),
  bear:lazyTpl({name:'Gorski medvjed',drop:'bearPelt',special:'charge',warning:'Zamah!',color:'#ffb86b',pitch:.65,baseHP:74,hpPerLv:16,baseAtk:10,atkPerLv:1.8,specBonus:9,tough:2,xp:28,coins:0,isHeavy:true},makeBears),
  lesnik:lazyTpl({name:'Šumski lesnik',drop:'woodHeart',special:'chill',warning:'Korijen!',color:'#82ff8e',pitch:.74,baseHP:88,hpPerLv:19,baseAtk:12,atkPerLv:2.0,specBonus:10,tough:3,xp:36,coins:0,isSpirit:true},makeLesniks),
  bauk:lazyTpl({name:'Bauk',drop:'baukHorn',special:'leap',warning:'Urlike!',color:'#ff6e9c',pitch:.58,baseHP:104,hpPerLv:21,baseAtk:14,atkPerLv:2.2,specBonus:12,tough:3,xp:42,coins:0,isHeavy:true},makeBauks),
  werewolf:lazyTpl({name:'Vukodlak',drop:'wereFang',special:'leap',warning:'Rastrganje!',color:'#ff7a6b',pitch:.8,baseHP:118,hpPerLv:22,baseAtk:15,atkPerLv:2.3,specBonus:13,tough:3,xp:48,coins:0,isHeavy:true},makeWerewolves),
  bandit:lazyTpl({name:'Razbojnik iz Huskića',drop:'banditLoot',special:'charge',warning:'Sjekira!',color:'#ff8357',pitch:.9,baseHP:76,hpPerLv:15,baseAtk:11,atkPerLv:1.8,specBonus:10,tough:3,xp:44,coins:6,isBandit:true},makeBandits),
  krecnjak:lazyTpl({name:'Krečnjak',drop:'krecnjakClaw',special:'chill',warning:'Lužina!',color:'#a6ffcf',pitch:.7,baseHP:112,hpPerLv:21,baseAtk:14,atkPerLv:2.2,specBonus:13,tough:5,xp:52,coins:4,isCrab:true,isHeavy:true},makeKrecnjaks),
  shellThief:lazyTpl({name:'Školjkokradica',drop:'shell',special:'leap',warning:'Skok!',color:'#9cf5ea',pitch:1.3,baseHP:58,hpPerLv:14,baseAtk:9,atkPerLv:1.6,specBonus:7,tough:1,xp:24,coins:2},makeShellThieves),
  korlacan:lazyTpl({name:'Korlaćan kopač',drop:'coalOre',special:'charge',warning:'Zamah krocom!',color:'#ff9c47',pitch:.82,baseHP:96,hpPerLv:20,baseAtk:13,atkPerLv:2.1,specBonus:11,tough:3,xp:42,coins:3,isMine:true},()=>[0,1,2,3].map(i=>korlacanSprite(i,0))),
  stoker:lazyTpl({name:'Korlaćan ložač',drop:'coalCore',special:'wail',warning:'Parni udar!',color:'#ff6e2e',pitch:.64,baseHP:126,hpPerLv:23,baseAtk:16,atkPerLv:2.3,specBonus:13,tough:4,xp:56,coins:5,isMine:true},()=>[0,1,2,3].map(i=>korlacanSprite(i,1))),
  jutePriest:lazyTpl({name:'Žrec Jutanog Boga',drop:'juteRelic',special:'wail',warning:'Gnjev Jutanog!',color:'#ffd36e',pitch:.54,baseHP:195,hpPerLv:28,baseAtk:18,atkPerLv:2.5,specBonus:15,tough:5,xp:100,coins:12,isMine:true,isSpirit:true},()=>[0,1,2,3].map(i=>korlacanSprite(i,2)))
}
const spirits={drekavac:monsterTemplates.drekavac,vodonoj:monsterTemplates.vodonoj}

function icon(name){
  return sprite(36,36,()=>{
    c.translate(0,-14)
    if(name==='sword'){
      // Humble wooden walking stick / branch (Drveni štap)
      line(-9,9,8,-9,ink,5);line(-8,8,8,-8,'#7c512b',3)
      line(-7,7,7,-7,'#b07d4b',1);line(1,-2,7,-1,'#6b4322',2)
      oval(-9,9,2,2,'#543318');oval(8,-9,2,2,'#9b6b3e')
    }else if(name==='steelSword'){
      // Gleaming curved Lukavac sabre
      line(-11,10,13,-14,ink,5);line(-8,7,13,-14,'#a9bec8',3)
      line(-7,5,13,-14,'#ffffff',2);line(-12,11,-6,5,wood,3)
      line(-11,1,-1,10,gold,3);oval(-12,12,3,2,gold)
      line(8,-11,14,-11,'#fff');line(11,-14,11,-8,'#fff')
    }else if(name==='kroca'){
      // Legendary Korlaćan KROCA (coal-pickaxe halberd with glowing coal ember)
      line(-12,12,10,-11,ink,5);line(-11,12,11,-11,'#7d522c',3)
      line(-2,-12,13,-2,ink,6);line(-1,-12,12,-2,'#b8c7ce',3)
      line(3,-10,14,-13,'#e8f2f5',2);line(-2,-12,-10,-5,'#d7e3e8',2)
      oval(4,-6,4,4,'#ff661a');oval(4,-6,2,2,'#fff2a6');glow(4,-6,9,'#ff6e1e88')
    }else if(name==='shield'){
      // Hawthorn wood shield (Glogov štit)
      poly('#3b2213',-13,-10,0,-15,13,-10,11,4,0,15,-11,4)
      poly('#a87a44',-12,-10,0,-14,12,-10,10,4,0,14,-10,4)
      poly('#844e29',-10,-9,0,-12,10,-9,8,3,0,11,-8,3)
      poly('#63381c',0,-12,10,-9,8,3,0,11)
      // Vertical hawthorn wood plank grain
      for(const px of [-6,-2,3,7])line(px,-9+Math.abs(px)*.25,px,8-Math.abs(px)*.65,'#472713',1)
      line(-9,-8,-7,2,'#a46b3c',1);line(-11,-10,0,-14,'#d9ad68');line(-11,-9,-9,3,'#c89652')
      box(-1,-10,2,18,'#b58646');box(-7,-4,14,2,'#b58646')
      oval(0,-3,3,3,'#5c351a');oval(-1,-4,2,2,'#e3b568')
    }else if(name==='ironShield'){
      poly('#d6e0e4',-13,-11,0,-15,13,-11,11,5,0,15,-11,5)
      poly('#54636d',-11,-9,0,-13,11,-9,9,4,0,12,-9,4)
      poly('#313c44',0,-13,11,-9,9,4,0,12)
      box(-2,-11,4,20,gold);box(-8,-5,16,3,gold)
      oval(0,-4,4,4,'#ffbe55');oval(0,-4,2,2,'#fff4d0')
    }else if(name==='rod'){
      line(-12,12,9,-14,'#84552b',3);line(-12,12,9,-14,'#ebbc6e')
      line(-6,5,10,-12,'#fff4ba')
      line(11,-12,13,6,'#b4cac3');line(13,6,10,9,'#d7c995')
      box(9,6,2,4,gold);oval(-4,8,4,4,'#9a7337');oval(-4,8,2,2,'#30291d')
      box(11,-4,4,4,'#e74823');box(11,0,4,3,'#fff2d2')
    }else if(name==='scale'){
      for(let i=0;i<3;i++){
        const x=(i-1)*6,y=i%2*9
        poly('#26555b',x-8,y-9,x+8,y-10,x+7,y,x,y+7,x-7,y)
        line(x-7,y-8,x,y+4,'#9de5c3',2);line(x,y+4,x+7,y-8,'#599f9c')
      }
    }else if(name==='claw'){
      for(let i=-1;i<=1;i++){
        const x=i*8
        poly('#9c6140',x-2,-11,x+5,-10,x+3,2,x-5,12,x-2,1)
        line(x+4,-9,x+2,1,'#ffdb9b',2);line(x+2,1,x-5,12,'#e8bd8f')
      }
    }else if(name==='fish'){
      poly('#bd6b34',-6,1,-15,-5,-14,8,-6,4)
      poly('#759694',-7,-3,-5,-11,4,-7,7,-3)
      oval(2,0,12,7,'#263f43');oval(3,0,11,6,'#60938d')
      oval(3,2,10,4,'#aed0bb');box(0,4,9,2,'#f9dea2')
      for(let i=-5;i<7;i+=4)line(i,-5,i+2,0,'#375552',2)
      oval(10,-1,2,2,gold);box(10,-2,2,2,ink)
      poly('#c77939',-2,3,4,2,-1,9)
    }else if(name==='carp'){
      // Plump bronze-gold Modrac carp (Šaran)
      poly('#8f4d20',-7,0,-15,-7,-15,7,-7,3)
      poly('#a8692c',-6,-5,-1,-11,6,-7,8,-3)
      oval(2,0,12,8,'#4f3116');oval(3,0,11,7,'#9c642d')
      oval(3,2,10,5,'#d49b4e');box(-1,4,10,2,'#f7d994')
      for(let i=-5;i<7;i+=3)box(i,-2+(i%2),2,2,'#6e431c')
      oval(10,-1,2,2,'#fff2b3');box(10,-2,2,2,ink)
      poly('#b55f28',-2,4,4,3,-1,10)
    }else if(name==='pike'){
      // Long sleek spotted green pike (Štuka)
      poly('#4d6e36',-9,0,-16,-5,-15,6,-9,2)
      poly('#638742',-9,-3,-5,-8,-1,-3)
      oval(1,0,14,5,'#1d331d');oval(2,0,13,4,'#48733c')
      oval(2,2,11,2,'#b7d996');line(10,-2,15,-1,'#3b5e31',2)
      for(let i=-7;i<9;i+=3)box(i,-2+(i%2),2,2,'#e3e088')
      oval(10,-2,2,2,'#ffe45e');box(10,-2,1,1,ink)
      poly('#8f5a30',-3,3,2,2,-2,7)
    }else if(name==='catfish'){
      // Heavy whiskered lake catfish (Som)
      poly('#2a3136',-7,1,-15,-4,-14,7,-7,3)
      oval(1,1,13,7,'#1d2326');oval(2,0,12,6,'#444f57')
      oval(2,3,10,3,'#8e989e');box(5,-2,8,5,'#353f45')
      // Long signature catfish whiskers!
      line(11,0,15,6,'#d8cbb0',1);line(11,2,14,9,'#d8cbb0',1);line(12,-1,16,2,'#d8cbb0',1)
      oval(9,-2,2,2,'#ffd86b');box(9,-2,1,1,ink)
      poly('#3a434a',-3,4,3,3,-1,9)
    }else if(name==='goldenCarp'){
      // Legendary shimmering Golden Carp of Modrac (Zlatni šaran)
      glow(1,0,14,'#ffd84d66')
      poly('#d47b1e',-7,0,-15,-7,-15,7,-7,3)
      poly('#f2b632',-6,-5,-1,-12,6,-7,8,-3)
      oval(2,0,12,8,'#8f5512');oval(3,0,11,7,'#e6a627')
      oval(3,1,10,5,'#ffd95e');box(0,3,9,2,'#fff8c4')
      for(let i=-5;i<7;i+=3)box(i,-2+(i%2),2,2,'#fff2a8')
      oval(10,-1,2,2,'#ffffff');box(10,-2,2,2,'#5e2b0d')
      poly('#f09524',-2,4,4,3,-1,10)
    }else if(name==='friedFish'){
      // Crispy golden fried fish on a wooden platter with lemon (Pržena riba)
      oval(0,3,14,8,'#3d2413');oval(0,2,13,7,'#85532c');oval(0,2,11,5,'#a86f3e')
      poly('#9c4e18',-6,1,-12,-3,-12,5,-6,3)
      oval(1,1,9,5,'#753912');oval(1,0,8,4,'#d9842b');oval(1,-1,6,2,'#f7bd52')
      for(let i=-4;i<=5;i+=3)line(i,-3,i+1,3,'#8a4515',1)
      oval(8,4,3,2,'#ffe44d');box(7,3,2,1,'#fff9b8')
      box(-6,-2,3,2,'#58a846');box(-4,-3,2,2,'#7cd462')
    }else if(name==='potion'){
      box(-4,-12,8,10,'#bfb398');box(-3,-15,6,5,'#a06732')
      oval(0,3,10,10,'#dbc699');oval(0,3,9,9,'#4b2019');oval(0,5,8,6,'#a41f19');oval(0,2,8,3,'#ec4424')
      box(-5,-10,10,2,'#ffd781');box(-6,0,2,6,'#ffac72');box(-5,-2,3,3,'#fffadb')
    }else if(name==='rakija'){
      box(-3,-14,6,8,'#7c4c28');oval(0,2,9,10,'#3b5431');oval(0,3,7,8,'#c9963b')
      box(-4,-1,8,5,'#f3dfb6');box(-2,0,4,3,'#8e2c21')
    }else if(name==='bag'){
      oval(0,-8,8,7,'#bc824a');oval(0,-8,6,5,ink)
      box(-13,-5,26,16,wood);box(-10,-10,20,23,'#603919');box(-9,-8,18,19,'#925027')
      box(-10,-8,20,10,wood);box(-10,-9,20,9,'#ba7438');box(-9,-9,18,1,gold)
      for(const x of [-6,4]){box(x,-10,3,22,'#54331d');box(x-1,-1,5,4,'#d09948');box(x,0,3,2,wood)}
    }else if(name==='book'){
      poly('#481f13',-11,-9,7,-14,12,-9,12,10,-6,14,-11,10)
      line(-8,10,9,6,'#f0d298',3)
      poly('#873c23',-11,-10,7,-14,10,5,-8,9)
      line(-10,-9,-7,8,'#e39b4e',2);line(-6,-10,6,-13,gold);line(-4,6,8,3,gold)
      line(0,-8,2,2,gold,2);line(-3,-4,5,-6,gold)
    }else if(name==='map'){
      for(let i=-13;i<=13;i++){
        const y=Math.abs((i+13)%16-8)*.6-12
        box(i,y,1,21,i<-5||i>4?'#dbb880':'#a37c49')
        box(i,y,1,1,gold);box(i,3*Math.sin(i/3),1,2,'#51635b')
      }
      line(4,-6,8,-2,'#892216',2);line(4,-2,8,-6,'#892216',2)
    }else if(name==='helm'){
      // Brown leather peasant cap (Kožna kapa)
      oval(0,3,13,6,'#24130b')
      oval(0,-2,12,10,'#3b2011');oval(0,-2,11,9,'#753f20')
      oval(-3,-4,7,6,'#a35e31');oval(-4,-6,4,3,'#c6854d')
      // Soft crown panel seam & peasant cap stitches
      line(1,-11,2,2,'#4a2815',2)
      for(const sy of [-8,-4,0])box(2,sy,2,1,'#cfa062')
      // Rolled/folded brown leather brim cuff
      oval(0,5,13,5,'#321b0e');oval(0,4,12,4,'#593018')
      line(-10,2,10,2,'#9c5d32',2);line(-9,5,9,5,'#3d2111',2)
      // Shadow inside cap opening
      oval(0,8,9,3,'#1a0f09')
    }else if(name==='steelHelm'){
      oval(0,-1,13,12,'#5d6973');oval(-3,-3,9,9,'#b7c7d1')
      box(-12,0,24,13,'#353e45');box(-9,2,18,4,ink)
      box(-13,-2,26,3,gold);box(-1,-14,3,25,'#e7eff2')
      poly('#b83428',-3,-13,3,-16,6,-11,-1,-10)
    }else if(name==='boots'){
      for(const i of [-1,1]){
        const x=i*6-2,y=i*2
        box(x-4,y-10,9,20,'#774022');box(x-5,y-12,11,4,'#b27a3e')
        box(x-4,y+5,12,5,wood);box(x-4,y+10,13,2,'#aa8047')
        box(x-3,y-6,2,10,'#af6e36');box(x,y,4,2,gold)
      }
    }else if(name==='mineBoots'){
      for(const i of [-1,1]){
        const x=i*6-2,y=i*2
        box(x-4,y-10,9,20,'#3e464e');box(x-5,y-12,11,4,'#8f9ba3')
        box(x-4,y+5,12,5,'#20252a');box(x-4,y+10,13,2,gold)
        box(x-3,y-6,2,10,'#727e88');box(x,y,4,2,gold)
      }
    }else if(name==='sevenLeagueBoots'){
      // Winged golden seven-league speed boots (Čizme od sedam milja)
      glow(0,0,14,'#ffd86655')
      for(const i of [-1,1]){
        const x=i*6-2,y=i*2
        box(x-4,y-10,9,20,'#9e641c');box(x-5,y-12,11,4,'#ffd666')
        box(x-4,y+5,12,5,'#5e3810');box(x-4,y+10,13,2,'#fff0a8')
        box(x-3,y-6,2,10,'#e8ae42');box(x,y,4,2,'#fff6c2')
        line(x-4,y-7,x-10,y-13,'#fff8d6',2);line(x-4,y-4,x-9,y-8,'#ffd966',2)
      }
    }else if(name==='armor'){
      poly('#8c4a24',-14,-5,-9,-13,-4,-13,0,-8,5,-13,10,-13,14,-4,9,0,8,13,-8,13,-9,0)
      for(let i=-4;i<10;i+=4)box(-8,i,17,2,wood)
      line(-8,-11,6,9,'#c18b4e',2);box(-9,7,19,3,wood);box(-2,6,5,5,gold)
    }else if(name==='plateArmor'){
      poly('#687782',-15,-5,-9,-14,-4,-14,0,-8,5,-14,10,-14,15,-4,10,1,9,14,-9,14,-10,1)
      poly('#a5b6c2',-10,-12,-4,-12,0,-6,4,-12,9,-12,6,8,-6,8)
      for(let i=-4;i<10;i+=4)box(-8,i,17,2,'#343d44')
      line(-8,-11,7,9,gold,2);box(-9,7,19,3,'#384148');box(-2,6,5,5,gold)
    }else if(name==='pelt'||name==='silverPelt'||name==='bearPelt'){
      const silver=name==='silverPelt',bear=name==='bearPelt'
      const edge=silver?'#d8e2df':bear?'#7f5132':'#b59472',fur=silver?'#95abb0':bear?'#583420':'#836653'
      for(const s of [-1,1]){
        poly(edge,0,-12,s*6,-9,s*14,-12,s*11,-5,s*8,-3,s*9,6,s*14,13,s*7,12,0,9)
        poly(fur,0,-12,s*5,-7,s*12,-10,s*7,-4,s*6,6,s*11,11,0,9)
        for(let j=0;j<4;j++)line(s*3,j*4-7,s*6,j*4-3,edge)
      }
      poly(silver?'#52626e':bear?'#341d11':'#48372f',-3,-11,3,-11,5,1,2,7,1,15,-2,12,-3,6,-5,1)
    }else if(name==='tusk'){
      poly('#a87c4a',-14,-9,-4,-13,0,1,7,6,15,3,8,11,-2,12,-10,5)
      poly('#ead298',-12,-9,-5,-11,-2,2,7,6,15,3,9,9,0,10,-7,5)
      line(-10,-7,-6,3,'#fffad7',2);line(-5,5,1,8,'#fffad7',2)
      oval(-9,-11,5,2,'#80502c')
    }else if(name==='brooch'){
      oval(0,0,12,12,'#6d4828');oval(0,-1,11,11,'#ce984f')
      oval(0,0,8,8,'#3f574d');oval(0,0,6,6,'#17231f')
      for(let j=0;j<8;j++)oval(10*Math.cos(j*.785),10*Math.sin(j*.785),1,1,gold)
      line(-10,-9,12,10,'#f9d387',2);box(-6,-8,5,5,'#6e9082')
    }else if(name==='stone'||name==='fang'||name==='wereFang'){
      if(name==='stone'){
        line(-12,-13,-1,0,'#ad713e',2);line(10,-13,-1,0,'#d59845',2)
        c.translate(0,5);c.scale(.7,.7)
      }
      const silver=name==='wereFang'
      poly(silver?'#7d8b96':'#bd905a',-7,-12,6,-10,5,2,0,10,-8,14,-4,4)
      poly(silver?'#e4f0f5':'#f3e0b3',-5,-10,4,-9,3,1,0,7,-7,13,-2,3)
      line(-3,-8,-1,1,'#fffde8',2)
      if(name==='stone')box(-8,-10,15,4,gold)
    }else if(name==='bell'){
      oval(0,-10,3,4,gold);oval(0,-1,8,10,'#b6772f')
      poly('#cf9236',-7,-3,7,-3,11,8,-11,8)
      box(-11,7,22,2,gold);box(-5,-6,3,10,gold);oval(0,10,3,2,'#ce8430')
    }else if(name==='shell'){
      // Shimmering spiral sounding seashell for Dida!
      oval(0,1,11,10,'#3b7375');oval(0,0,9,8,'#8be2db')
      oval(-2,-1,6,5,'#d4fff8');oval(-4,-1,3,2,'#f9d8a5')
      line(0,-8,0,9,'#4b8c8e');line(-7,-4,7,5,'#4b8c8e')
      glow(0,0,12,'#84f5ea66')
    }else if(name==='woodHeart'){
      oval(0,0,10,11,'#3a2717');oval(0,0,8,9,'#3c6b32')
      oval(0,0,4,5,'#9dff80');glow(0,0,12,'#62ff6c66')
    }else if(name==='baukHorn'){
      poly('#3a1c2d',-11,9,-5,-4,3,-12,12,-13,8,-2,0,8,-8,12)
      line(-6,7,6,-8,'#d684a3',2)
    }else if(name==='coalOre'){
      poly('#1a1d21',-11,4,-7,-9,5,-11,12,-1,8,10,-6,11)
      poly('#353a42',-7,2,-4,-7,4,-8,8,-1,4,7,-4,7)
      box(-2,-3,3,3,'#ff7722');box(3,1,2,2,gold)
    }else if(name==='coalCore'){
      oval(0,0,11,11,'#24282e');oval(0,0,8,8,'#b33610')
      oval(0,0,5,5,'#ff8c24');oval(-1,-1,2,2,'#fff6b3');glow(0,0,14,'#ff6e1988')
    }else if(name==='krecnjakClaw'){
      // Bleached white serrated limestone crab pincer (Krečnjačka kliješta)
      poly(ink,-12,11,-4,-3,10,-13,13,-4,2,5,-7,13)
      poly('#c5d4cf',-10,10,-3,-2,9,-11,11,-4,1,4,-6,11)
      poly('#f2faf7',-8,8,-2,-2,8,-10,7,-4,-1,2)
      poly(ink,-3,3,12,2,10,11,-5,10)
      poly('#dbe8e3',-2,4,10,3,9,9,-4,9)
      line(3,-7,9,-11,'#9effbd',2);glow(4,-4,11,'#8affb844')
    }else if(name==='banditLoot'){
      // Studded leather outlaw coin-belt pouch (Razbojnički ćemer)
      oval(0,3,11,10,'#3b1c17');oval(0,3,9,8,'#783924')
      box(-9,-6,18,5,'#4a2319');box(-10,-5,20,2,'#b88b48')
      box(-4,-11,8,5,'#5e2b1d');oval(-3,-10,2,2,gold);oval(3,-10,2,2,'#e2ebf0')
      for(const sx of [-6,0,6])box(sx-1,3,2,2,'#d4a652')
      box(-3,-2,6,4,gold);box(-2,-1,4,2,'#5e2b1d')
    }else if(name==='juteRelic'){
      // Sacred Jute Sack of the Jute God!
      oval(0,3,11,11,'#6d522f');oval(0,3,9,9,'#b89358')
      box(-6,-10,12,6,'#9b7740');box(-7,-5,14,2,gold)
      line(-5,0,5,6,'#7c5b2d');line(5,0,-5,6,'#7c5b2d')
      oval(0,3,3,3,gold);glow(0,0,12,'#ffd46b77')
    }else if(name==='shepherdStaff'){
      // Mountain shepherd's curved crook with brass Medenica bell (Čobanski štap)
      line(-11,12,6,-10,ink,5);line(-10,12,6,-10,'#8c5c30',3);line(-9,11,6,-10,'#c99357',1)
      line(6,-10,12,-13,ink,5);line(12,-13,13,-4,ink,5)
      line(6,-10,12,-13,gold,2);line(12,-13,13,-4,'#c99357',2)
      oval(9,-5,3,3,ink);oval(9,-5,2,2,gold);glow(9,-5,8,'#ffd86b55')
    }else if(name==='goatCheese'){
      // Wheel of Doložaj mountain goat cheese (Planinski kozji sir)
      oval(0,4,12,7,'#5c4a2e');oval(0,2,12,7,'#ded3a8');oval(0,0,12,6,'#f7f0cf')
      poly('#b8a472',0,0,12,0,10,6,0,6);poly('#fffbe6',-9,-2,0,-4,8,-1,0,2)
      oval(-4,-1,1.5,1,'#cfc192');oval(3,2,1.5,1,'#b5a370')
    }else if(name==='whiteBread'){
      // Fresh golden-yellow wheat loaf of bread (Hljeb)
      oval(0,2,14,8,ink);oval(0,1,13,7,'#bf8426');oval(-1,-1,11,5,'#f2c95c')
      oval(-2,-2,7,2.5,'#fce494')
      for(const sx of [-5,0,5])line(sx,-4,sx+2,2,'#9c6419',2)
    }else if(name==='hunterAxe'){
      // Hunter's bearded axe (Šumska sjekira)
      line(-11,11,9,-10,ink,5);line(-10,10,9,-10,'#7b4f2a',3);line(-9,9,8,-9,'#b27f4d',1)
      poly(ink,1,-12,14,-10,13,3,1,-1)
      poly('#8f9fa8',2,-11,13,-9,12,2,2,-2)
      line(12,-9,11,2,'#eef6f8',2)
      oval(-11,11,3,2,'#ead298');box(0,-7,4,3,'#d9ad68')
    }else if(name==='bearArmor'){
      // Heavy bear-fur mantle with forest-heart clasp (Medvjeđi ogrtač)
      poly('#26150d',-15,-5,-10,-14,-4,-14,0,-8,5,-14,10,-14,15,-4,10,1,9,14,-9,14,-10,1)
      poly('#5b351e',-13,-5,-9,-12,-4,-12,0,-7,4,-12,9,-12,13,-4,8,0,7,12,-7,12,-8,0)
      for(let i=-5;i<10;i+=4)line(-8,i,8,i,'#3a2011',2)
      for(const s of [-1,1]){oval(s*9,-9,4,3,'#7e4f30');box(s*9-2,-11,4,1,'#a87148')}
      oval(0,-4,3,3,'#3c6b32');box(-1,-5,2,2,'#9dff80');box(-8,7,17,3,wood);box(-2,6,4,4,gold)
    }else if(name==='hornHelm'){
      // Horned helm from bauk horn & bear fur (Rogati šljem)
      for(const s of [-1,1]){
        poly('#321926',s*9,-2,s*15,-12,s*12,-14,s*7,-5)
        line(s*10,-5,s*13,-12,'#e8d5b7',2)
      }
      oval(0,1,11,10,'#301c24');oval(-2,-1,8,7,'#5c3e49')
      box(-10,1,20,10,'#24161b');box(-8,3,16,4,ink)
      box(-11,-1,22,3,'#c49558');box(-1,-9,2,14,'#d9b478')
    }else if(name==='power'){
      // Blazing power-strike cleave icon
      glow(0,0,14,'#ff772277')
      line(-11,10,11,-11,ink,6);line(-10,9,11,-11,'#ff6e1a',4)
      line(-9,8,11,-11,'#ffd966',2);line(-6,5,11,-11,'#fff9d6',1)
      line(-11,-4,4,11,'#ff9b38',2);line(-4,-11,11,4,'#ff9b38',2)
      oval(1,-1,4,4,'#ff661a');oval(1,-1,2,2,'#fff6c2')
    }
  })
}
const icons=Object.fromEntries([
  'sword','steelSword','hunterAxe','shepherdStaff','kroca','shield','ironShield','bag','potion','rakija','goatCheese','whiteBread','map','book','bell',
  'pelt','silverPelt','bearPelt','tusk','brooch','fang','wereFang','woodHeart','baukHorn',
  'helm','hornHelm','steelHelm','armor','bearArmor','plateArmor','boots','mineBoots','sevenLeagueBoots','stone','rod','fish','carp','pike','catfish','goldenCarp','friedFish','scale','claw',
  'shell','coalOre','coalCore','banditLoot','krecnjakClaw','juteRelic','power'
].map(n=>[n,icon(n)]))
