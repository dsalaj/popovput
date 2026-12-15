function person(elder,step){
  return sprite(48,56,()=>{
    const red=elder?'#5a4931':'#902417',light=elder?'#98815e':'#d04722',deep=elder?'#362e20':'#4a1110'
    const sway=Math.sin(step*1.57)*3
    poly(ink,-9,-31,7,-30,13,-5,-16+sway,-2)
    poly(deep,-8,-30,4,-30,0,-6,-14+sway,-4)
    poly(red,-7,-29,-2,-27,-8+sway,-6,-13+sway,-5)
    for(let side of [-1,1]){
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
    for(let j of [-1,1]){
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
    for(let i of [0,5]){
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
function traveller(gear,step,brace=0){
  return sprite(52,58,()=>{
    const skin='#be7548',shade='#743f2b',light='#eda86a',hair='#33221b'
    for(const side of [-1,1]){
      const x=side*(5+brace*3),y=side*Math.sin(step*Math.PI/2)*2
      box(x-3,-17,7,16+y,ink);box(x-2,-16,5,10+y,'#493d32')
      box(x-2,-13,2,6+y,'#716044')
      box(x-2,-6+y,5,6,gear.boots?wood:shade)
      box(x-2,-2+y,7,2,gear.boots?'#422820':skin)
      if(gear.boots){box(x-3,-9+y,7,3,'#8f522b');box(x-2,-8+y,3,1,gold)}
    }
    c.translate(-2*brace,brace*4-(step%2?1:0))
    poly(ink,-11,-32,-3,-36,4,-36,11,-31,8,-14,-8,-14)
    poly(shade,-10,-30,0,-35,10,-30,7,-15,-7,-15)
    for(const j of [-1,1]){
      const x=j*9
      line(x-2,-29,x+j*4-2,-15,ink,6)
      line(x-1,-29,x+j*4-1,-16,shade,4)
      line(x-1,-29,x+j*3-1,-19,skin,3)
      oval(x,-30,4,4,shade);oval(x-1,-31,3,3,skin)
      box(x-2,-33,3,1,light);oval(x+j*4,-14,2,3,skin)
      box(x+j*4-2,-18,5,2,wood)
      oval(j*4,-29,4,4,skin);box(j*4-2,-32,5,1,light)
      for(let k=0;k<3;k++)box(j*2-1,-25+3*k,3,2,skin)
    }
    if(gear.armor){
      poly('#47271a',-11,-34,0,-31,11,-34,7,-16,-7,-16)
      for(let j=0;j<4;j++)box(-7,-31+4*j,15,3,j%2?'#935331':'#784126')
      line(-8,-33,6,-18,'#b2884e',2)
      for(const j of [-1,1]){oval(j*9,-32,5,3,wood);box(j*9-3,-34,6,1,'#c0894b')}
    }
    box(-8,-17,17,3,wood);box(-2,-17,5,3,'#c89756');box(-1,-16,3,1,ink)
    box(-3,-37,7,5,shade)
    oval(0,-41,7,8,ink);oval(1,-41,6,7,hair)
    box(-3,-44,10,8,skin);box(-4,-42,2,4,shade)
    box(0,-40,5,3,light);box(-3,-42,10,2,ink)
    box(-1,-41,1,1,gold);box(5,-41,1,1,gold)
    box(2,-41,2,3,skin);box(-2,-36,8,3,hair);box(1,-37,4,1,shade)
    for(let i=-5;i<=5;i+=2)box(i,-48+Math.abs(i)*.4,2,4+i%3,hair)
    line(-6,-45,-2,-48,'#8e5632')
    if(gear.helm){
      oval(0,-45,8,6,'#44474a');oval(-2,-46,5,4,'#798184')
      box(-8,-44,17,2,'#bfa477');box(2,-50,2,11,'#a29c8b')
      box(-7,-44,3,9,'#565b59')
    }
    if(brace){
      const hand=12-5*brace,h=-15-10*brace
      for(const side of [-1,1]){
        const x=side*12
        line(x,-16,hand,h,ink,6);line(x,-16,hand,h,gear.armor?wood:skin,4)
      }
      const tip=21-31*brace,top=-32-11*brace
      line(hand,h,tip,top,ink,5);line(hand+1,h,tip+1,top,'#859aa1',3)
      line(hand+2,h,tip+2,top,'#fff6dc')
      line(hand-4,h-2,hand+6,h-6,gold,2)
      oval(hand,h+2,3,3,wood)
      if(gear.shield)c.drawImage(icons.shield,-26+23*brace,-34-8*brace,26+9*brace,28+8*brace)
    }else if(gear.sword){
      line(13,-15,22,-33,ink,3);line(14,-15,23,-33,'#92a5a6',2)
      line(14,-16,23,-34,'#fff1c8');line(10,-19,19,-15,'#c7924d',2)
    }
    if(gear.shield&&!brace)c.drawImage(icons.shield,-26,-34,26,28)
    if(gear.stone){line(-4,-34,1,-27,gold);line(1,-27,5,-34,gold);poly('#fff2c9',-1,-27,3,-27,0,-21)}
  })
}
let heroes=[],guardPoses=[]
function dress(){
  heroes=[0,1,2,3].map(i=>traveller(player,i))
  guardPoses=Array.from({length:7},(_,i)=>traveller(player,0,i/6))
  const g=$('portrait').getContext('2d')
  g.clearRect(0,0,32,32);g.drawImage(heroes[0],-10,-1)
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
const spirits={
  drekavac:{name:'Drekavac',drop:'claw',special:'wail',warning:'Krik!',color:'#ffb473',pitch:1.54,images:spiritFrames(false)},
  vodonoj:{name:'Vodonoj',drop:'scale',special:'chill',warning:'Val!',color:'#89ede8',pitch:.62,images:spiritFrames(true)}
}
function icon(name){
  return sprite(36,36,()=>{
    c.translate(0,-14)
    if(name==='sword'){
      line(-9,8,11,-12,ink,4);line(-6,4,11,-13,'#758996',3)
      line(-6,3,12,-14,'#f8f5df',2);line(-11,10,-5,4,wood,3)
      line(-10,0,-1,9,'#845025',3);line(-10,-1,-1,8,gold,2);oval(-11,12,2,2,gold)
      line(6,-10,12,-10,'white');line(9,-13,9,-7,'white')
    }else if(name==='shield'){
      poly('#ac8350',-12,-10,0,-14,12,-10,10,4,0,14,-10,4)
      poly('#47535b',-10,-9,0,-12,10,-9,8,3,0,11,-8,3)
      poly('#293339',0,-12,10,-9,8,3,0,11)
      line(-11,-10,0,-14,gold);line(-11,-9,-9,3,gold)
      box(-1,-10,2,18,'#d4a450');box(-7,-4,14,2,'#d4a450');oval(0,-3,3,3,'#995623');oval(-1,-4,2,2,gold)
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
    }else if(name==='potion'){
      box(-4,-12,8,10,'#bfb398');box(-3,-15,6,5,'#a06732')
      oval(0,3,10,10,'#dbc699');oval(0,3,9,9,'#4b2019');oval(0,5,8,6,'#a41f19');oval(0,2,8,3,'#ec4424')
      box(-5,-10,10,2,'#ffd781');box(-6,0,2,6,'#ffac72');box(-5,-2,3,3,'#fffadb')
    }else if(name==='bag'){
      oval(0,-8,8,7,'#bc824a');oval(0,-8,6,5,ink)
      box(-13,-5,26,16,wood);box(-10,-10,20,23,'#603919');box(-9,-8,18,19,'#925027')
      box(-10,-8,20,10,wood);box(-10,-9,20,9,'#ba7438');box(-9,-9,18,1,gold)
      for(let x of [-6,4]){box(x,-10,3,22,'#54331d');box(x-1,-1,5,4,'#d09948');box(x,0,3,2,wood)}
    }else if(name==='book'){
      poly('#481f13',-11,-9,7,-14,12,-9,12,10,-6,14,-11,10)
      line(-8,10,9,6,'#f0d298',3)
      poly('#873c23',-11,-10,7,-14,10,5,-8,9)
      line(-10,-9,-7,8,'#e39b4e',2);line(-6,-10,6,-13,gold);line(-4,6,8,3,gold)
      line(0,-8,2,2,gold,2);line(-3,-4,5,-6,gold)
    }else if(name==='map'){
      for(let i=-13;i<=13;i++){
        const y=Math.abs((i+13)%16-8)*.6-12
        box(i,y,1,21,i< -5||i>4?'#dbb880':'#a37c49')
        box(i,y,1,1,gold);box(i,3*Math.sin(i/3),1,2,'#51635b')
      }
      line(4,-6,8,-2,'#892216',2);line(4,-2,8,-6,'#892216',2)
    }else if(name==='helm'){
      oval(0,-1,12,12,'#454848');oval(-3,-3,8,9,'#858b85')
      box(-11,0,22,13,'#292827');box(-9,1,18,5,ink)
      box(-12,-2,24,3,'#c49b62');box(-1,-13,3,23,'#bfc2af')
      for(const x of [-11,7])box(x,1,5,12,'#757973')
    }else if(name==='boots'){
      for(const i of [-1,1]){
        const x=i*6-2,y=i*2
        box(x-4,y-10,9,20,'#774022');box(x-5,y-12,11,4,'#b27a3e')
        box(x-4,y+5,12,5,wood);box(x-4,y+10,13,2,'#aa8047')
        box(x-3,y-6,2,10,'#af6e36');box(x,y,4,2,gold)
      }
    }else if(name==='armor'){
      poly('#8c4a24',-14,-5,-9,-13,-4,-13,0,-8,5,-13,10,-13,14,-4,9,0,8,13,-8,13,-9,0)
      for(let i=-4;i<10;i+=4)box(-8,i,17,2,wood)
      line(-8,-11,6,9,'#c18b4e',2);box(-9,7,19,3,wood);box(-2,6,5,5,gold)
    }else if(name==='pelt'||name==='silverPelt'){
      const silver=name==='silverPelt'
      const edge=silver?'#d8e2df':'#b59472',fur=silver?'#95abb0':'#836653'
      for(const s of [-1,1]){
        poly(edge,0,-12,s*6,-9,s*14,-12,s*11,-5,s*8,-3,s*9,6,s*14,13,s*7,12,0,9)
        poly(fur,0,-12,s*5,-7,s*12,-10,s*7,-4,s*6,6,s*11,11,0,9)
        for(let j=0;j<4;j++)line(s*3,j*4-7,s*6,j*4-3,edge)
      }
      poly(silver?'#52626e':'#48372f',-3,-11,3,-11,5,1,2,7,1,15,-2,12,-3,6,-5,1)
      for(let y=-9;y<8;y+=3)line(-2,y,1,y+3,fur)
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
    }else if(name==='stone'||name==='fang'){
      if(name==='stone'){
        line(-12,-13,-1,0,'#ad713e',2);line(10,-13,-1,0,'#d59845',2)
        c.translate(0,5);c.scale(.7,.7)
      }
      poly('#bd905a',-7,-12,6,-10,5,2,0,10,-8,14,-4,4)
      poly('#f3e0b3',-5,-10,4,-9,3,1,0,7,-7,13,-2,3)
      line(-3,-8,-1,1,'#fffde8',2)
      if(name==='stone')box(-8,-10,15,4,gold)
    }else if(name==='bell'){
      oval(0,-10,3,4,gold);oval(0,-1,8,10,'#b6772f')
      poly('#cf9236',-7,-3,7,-3,11,8,-11,8)
      box(-11,7,22,2,gold);box(-5,-6,3,10,gold);oval(0,10,3,2,'#ce8430')
    }
  })
}
const icons=Object.fromEntries(['sword','shield','bag','potion','map','book','bell','pelt','silverPelt','tusk','brooch','fang','helm','armor','boots','stone','rod','fish','scale','claw'].map(n=>[n,icon(n)]))
