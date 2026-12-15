// All coordinates are in world pixels, with sprites anchored at their feet.
const W=5200,H=3360, X=800,Y=600
let seed=7147
function rnd(n=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*n}
const pick=a=>a[Math.floor(rnd(a.length))]
function surface(w,h){
  const a=document.createElement('canvas')
  a.width=w;a.height=h
  return a
}
const ground=surface(W,H)
let c=ground.getContext('2d')
function box(x,y,w,h,color){
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
function line(x,y,u,v,color,w=1){
  const n=Math.max(Math.abs(u-x),Math.abs(v-y),1)
  for(let j=0;j<=n;j++)box(x+(u-x)*j/n,y+(v-y)*j/n,w,w,color)
}
function oval(x,y,w,h,color,mask){
  for(let i=-Math.floor(h);i<=h;i++){
    const r=Math.round(w*Math.sqrt(1-i*i/(h*h)))
    box(x-r,y+i,2*r+1,1,color)
    if(mask){
      const start=Math.round(y+i)*W+Math.round(x-r)
      mask.fill(1,start,start+2*r+1)
    }
  }
}
function poly(color,...p){
  c.fillStyle=color;c.beginPath()
  for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1])
  c.closePath();c.fill()
}
function sprite(w,h,draw){
  const old=c,a=surface(w,h)
  c=a.getContext('2d');c.translate(w>>1,h-4);draw();c=old
  return a
}
const ink='#101513',wood='#422a1c',gold='#ffd67c'
function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'transparent')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function rock(x,y,r){
  oval(x,y,r,r*.55,'#1e2624')
  oval(x-1,y-1,r*.89,r*.48,'#434745')
  oval(x-r*.22,y-r*.32,r*.65,r*.25,pick(['#66695d','#555c57','#767468']))
  line(x-r*.8,y-r*.3,x-r*.3,y-r*.56,'#93917c')
}
function pine(h){
  return sprite(94,135,()=>{
    box(-3,-h+7,6,h-7,ink);box(-2,-33,1,31,'#644a31')
    const shade=pick([['#0b1b1b','#112d27','#204338','#385740','#606837'],['#0a171b','#132823','#1c3631','#324d3c','#506044']])
    for(let i=h*.86;i>3;i-=4){
      let r=i*.31+2
      for(let j=0;j<18;j++){
        const a=rnd(6.28),dx=Math.cos(a)*r*(.45+rnd(.65)),dy=Math.sin(a)*r*.31+Math.abs(dx)*.49
        const y=-h+i
        line(0,y-6,dx,y+dy,shade[0],3)
        for(let k=0;k<17;k++){
          const f=k/17,px=dx*f,py=y-5+(dy+6)*f
          line(px,py,px+dx*.14,py+rnd(6),shade[1],2)
          box(px,py-rnd(3),2+rnd(3),2,pick([shade[1],shade[2],shade[dx<0?3:2]]))
          if(dx<0&&rnd()<.18)box(px,py-3,2,1,shade[4])
        }
      }
    }
    line(0,-h-4,0,-h+8,shade[2])
  })
}
function oak(h,autumn){
  const colors=autumn?['#332419','#62331b','#94491c','#ba6823','#df9135','#ffbd51']:['#18221a','#343c1d','#525321','#79702c','#9d8835','#c8ac48']
  return sprite(100,116,()=>{
    for(let j=0;j<8;j++){
      line(-3, -3, rnd(18)-10,-h*.6,pick([ink,wood,'#543621']),5)
      line(0,-7,rnd(24)-12,0,wood,2)
    }
    for(let j=0;j<60;j++){
      const a=rnd(6.28),r=rnd(h*.45),x=r*Math.cos(a),y=-h*.61+r*Math.sin(a)*.77-j*.27
      line(0,-h*.4,x,y,wood,2)
      oval(x,y,11,9,colors[0])
      for(let k=0;k<95;k++){
        const dx=rnd(19)-10,dy=rnd(15)-9
        box(x+dx,y+dy,rnd(4)+1,rnd(3)+1,colors[Math.max(0,Math.min(5,Math.floor(1.5-dy*.24-dx*.09+rnd(2))))])
      }
    }
  })
}
const trees=Array.from({length:18},(_,i)=>i<12?pine(55+rnd(65)):oak(52+rnd(31),i<16))
const scenery=[],blocks=[],fires=[],smoke=[],ripples=[]
function place(img,x,y,w=0,d=0){
  scenery.push({img,x,y})
  if(w)blocks.push([x-w,y-d,x+w,y+1])
  oval(x,y,w||img.width*.17,Math.max(3,d*.28),'#07101366')
}
function lake(x,y){
  let l
  // Skip the shoreline noise well outside the lakes' bounding boxes.
  if(y<1680){
    if(x<1000)l=basin(x-369,y-567,250,290)
    else if(x<1700)l=basin(x-1470,y-980,155,130)
    else if(x<2600)l=basin(x-2050,y-1300,280,155)
    else if(x<3900)l=basin(x-3220,y-690,320,230)
    else l=basin(x-bistaracko.x,y-bistaracko.y,270,380)
  }else if(x<1300)l=basin(x-640,y-2420,330,420)
  else if(x<2600)l=basin(x-1960,y-2850,290,207)
  else if(x<4100)l=basin(x-zagorsko.x,y-zagorsko.y,340,315)
  else l=basin(x-4750,y-3100,320,170)
  if(l>1.12)return 2
  return l+
    .03*Math.sin(y*.034)+.018*Math.cos(x*.056+y*.043)+.009*Math.sin(y*.112+x*.09)
}
function basin(dx,dy,rx,ry){
  if(Math.abs(dx)>rx*1.12||Math.abs(dy)>ry*1.12)return 2
  return Math.hypot(dx/rx,dy/ry)
}
const roads=[
  [[56,840],[214,934],[506,899],[699,746],[800,600],[875,561],[1064,588],[1260,515],[1420,389],[1749,350]],
  [[800,600],[764,527],[812,409],[934,309],[981,40]],
  [[800,600],[893,680],[1088,742],[1199,914],[1150,1200]],
  [[800,600],[702,616],[570,649]],
  [[1064,588],[1270,621],[1450,603],[1670,640],[1940,600],[2180,700]],
  [[1749,350],[1870,425],[1940,600],[1840,840],[1650,1100],[1380,1230],[1150,1200],[820,1410],[400,1360],[214,934]],
  [[1650,1100],[1810,1500],[2260,1540],[2420,1220],[2330,963],[2180,700]],
  [[1870,425],[2100,274],[2360,310]],
  [[987,765],[1030,850],[1050,920]],
  [[2360,310],[2850,365],[3530,310],[3900,490],[4600,490],[4930,710],[4900,1640],[4480,1940],[4500,2480]],
  [[2180,700],[2650,880],[2940,1160],[3650,1090],[3900,490]],
  [[2260,1540],[2820,1660],[3280,1850],[3870,1860],[4120,2220],[4250,2600],[4520,2600],[4790,2600]],
  [[2820,1660],[2940,1160]],[[3650,1090],[3870,1860],[4480,1940]],
  [[1150,1200],[1240,1840],[1550,2240],[2210,2160],[2820,1660]],
  [[400,1360],[245,1990],[180,2730],[590,3050],[1320,2950],[1550,2240]],
  [[1320,2950],[1880,3180],[2430,3000],[2910,3130],[3580,2910],[4060,2870],[4250,2600]],
  [[2210,2160],[2430,3000]],[[2820,1660],[2910,2340],[2910,3130]],
  [[3870,1860],[3940,2440],[3830,2510],[3940,2440],[4060,2870]],
  [[4250,2600],[4250,2440],[4500,2480],[4790,2440],[4790,2790],[4510,2790],[4250,2790],[4250,2600]],
  [[4500,2480],[4520,2600],[4510,2790]],[[4790,2440],[4920,2200]]
]
const roadSurface=new Uint8Array(W*H)
function onRoad(x,y){
  return roadSurface[Math.round(y)*W+Math.round(x)]===1
}
function terrainTile(left,top){
  const w=W/2,h=H/2,data=c.createImageData(w,h)
  const noise=Array.from({length:1024*562},()=>rnd()-.5)
  function field(x,y,s){
    x/=s;y/=s
    const i=(x|0)+1024*(y|0),a=x%1,b=y%1
    return (noise[i]*(1-a)+noise[i+1]*a)*(1-b)+(noise[i+1024]*(1-a)+noise[i+1025]*a)*b
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const l=lake(x+left,y+top),v=field(x,y,48)*45+field(x,y,10)*24+field(x,y,3)*22+rnd(19)-8
    const i=(y*w+x)*4,p=data.data
    if(l<1){
      const wave=field(x*.14,y,3)*18+rnd(7)+Math.pow(l,9)*39
      p[i]=13+wave*.46;p[i+1]=47+wave;p[i+2]=57+wave
    }else{
      const heath=Math.min(1,Math.max(0,(y+top-1680)/500)),east=Math.min(1,Math.max(0,(x+left-2600)/500))
      p[i]=62+v*1.14+heath*14-east*8;p[i+1]=72+v;p[i+2]=41+v*.42+east*13
    }
    p[i+3]=255
  }
  c.putImageData(data,left,top)
  for(let i=0;i<360000;i++){
    const x=left+rnd(w),y=top+rnd(h),l=lake(x,y)
    if(l<.99){
      box(x,y,rnd(13),1,pick(['#a1decc29','#051e2933','#c6ddd811']))
      if(rnd()<.025)ripples.push([x,y])
    }else if(l<1.035){
      if(l<1.005)box(x,y,6,1,'#bad1ad88')
      else rock(x,y,2+rnd(6))
    }else{
      const col=pick(['#151e1899','#222f1baa','#94903e99','#717c36','#cead4966'])
      for(let k=0;k<4;k++)box(x+rnd(5),y-rnd(3),1,1+rnd(3),col)
      if(rnd()<.018)box(x,y,2,2,pick(['#edc16f','#b07d44','#dbcfa6','#ab4c24']))
    }
  }
}
function terrain(){
  const trail=[]
  terrainTile(0,0)
  const oldSeed=seed
  terrainTile(W/2,0);terrainTile(0,H/2);terrainTile(W/2,H/2)
  seed=oldSeed
  for(const road of roads)for(let i=1;i<road.length;i++){
    const [x,y]=road[i-1],[u,v]=road[i],n=Math.hypot(u-x,v-y)
    for(let j=0;j<n;j+=2){
      const a=x+(u-x)*j/n,b=y+(v-y)*j/n+4*Math.sin(j/n*6.28)
      trail.push([a,b])
      oval(a,b,15+rnd(5),11+rnd(4),'#69553288',roadSurface)
    }
  }
  for(const [x,y] of [[X,Y],[4520,2600],[4250,2600],[4790,2600]])
    for(let i=0;i<150;i++)trail.push([x+rnd(84)-42,y+rnd(38)-19])
  for(const [x,y] of trail)for(let j=0;j<84;j++){
    const a=rnd(6.28),r=rnd(25),u=x+Math.cos(a)*r,v=y+Math.sin(a)*r*.72
    const col=pick(['#97734b','#b09161','#72573a','#655136','#ac8756','#967c54'])
    if(j<7){
      const s=2+rnd(5)
      oval(u,v,s,2,'#493e2d');oval(u,v-1,s-1,1,col);box(u-s+2,v-2,s,1,'#c2a67899')
    }else box(u,v,1+rnd(4),1+rnd(2),col+'99')
  }
}
function masonry(x,y,w,h){
  box(x,y,w,h,'#282624')
  for(let i=1;i<h-2;i+=4)for(let j=1;j<w-2;){
    const s=Math.min(w-j,4+Math.floor(rnd(8)))
    box(x+j,y+i,s-1,3,pick(['#716957','#948267','#59544b','#776e5c','#544f43']))
    box(x+j,y+i,s-2,1,'#d4c9a533');j+=s
  }
}
function windowAt(x,y){
  box(x-2,y-2,14,19,wood);box(x-1,y-1,12,17,ink)
  box(x,y,10,15,'#de691c');box(x,y+4,10,10,gold)
  box(x+4,y,2,15,wood);box(x,y+6,10,2,wood);box(x-3,y+16,16,2,'#966c43')
  glow(x+5,y+8,22,'#ff8a264d')
}
function roof(x,y,w,h,taper,slate){
  const colors=slate?['#263037','#363e43','#424b50','#555a59','#606462']:['#48251c','#603021','#823d24','#9b4b28','#b45e32']
  for(let i=0;i<h;i+=4){
    const r=w/2-taper*(1-i/h)
    box(x-r-2,y+i+1,r*2+4,6,ink)
    for(let j=-r;j<r;j+=6){
      const col=colors[Math.min(4,Math.floor(rnd(3)+(j<0?1:0)+rnd(1.2)))]
      box(x+j,y+i,5,4,col);box(x+j,y+i+3,5,1,'#25141099')
      box(x+j,y+i,4,1,'#f6bb7633')
    }
  }
  line(x-w/2,y+h,x-w/2+taper,y,'#bc8755',2)
  line(x+w/2,y+h,x+w/2-taper,y,'#301e1b',3)
  box(x-w/2+taper-2,y-2,w-2*taper+5,3,'#b07b4a')
}
function house(x,y,tower=false,slate=false){
  place(sprite(140,192,()=>{
    masonry(-49,-44,98,44)
    box(-48,-42,96,32,'#a18a64')
    for(let i=-47;i<=47;i+=23){
      line(i,-37,i+21,-12,wood,3);box(i,-44,4,41,wood);box(i,-40,1,38,'#825234')
    }
    box(-50,-13,100,4,wood);box(-50,-42,100,11,'#241912aa')
    windowAt(-36,-29);windowAt(25,-29)
    roof(0,-79,114,40,18,slate)
    if(tower){
      masonry(-20,-109,40,107)
      for(const j of [-18,14])box(j,-108,5,105,'#413b36')
      for(const j of [-10,2])windowAt(j,-93)
      box(-23,-70,46,4,wood);roof(0,-157,56,53,27,true)
      box(-1,-177,2,23,ink);box(-7,-171,14,2,ink)
      oval(0,-49,7,7,ink);oval(0,-49,5,5,'#c17b34');box(-1,-55,2,12,wood);box(-6,-50,12,2,wood)
    }else{
      masonry(26,-96,12,32);box(24,-98,16,4,ink)
      poly(wood,-28,-28,0,-64,28,-28)
      for(let i=-21;i<=21;i+=4)box(i,-58+Math.abs(i),3,28-Math.abs(i),'#89613e')
      for(let j of [-1,1]){
        line(0,-65,j*29,-29,ink,5);line(0,-66,j*29,-30,'#a06e47',2)
      }
      windowAt(-4,-49)
    }
    oval(0,-22,12,11,ink);box(-12,-22,25,22,ink)
    for(let j=-9;j<10;j+=4)box(j,-27+Math.abs(j)*.48,3,27-Math.abs(j)*.48,pick([wood,'#694126']))
    box(-9,-18,19,2,ink);box(-9,-6,19,2,ink);box(5,-13,2,2,gold)
    for(let j=0;j<3;j++)box(-14-j,-3+j*2,28+j*2,2,j%2?'#4d4940':'#91836b')
  }),x,y,50,55)
  if(!tower)smoke.push([x+31,y-98])
  torch(x-16,y)
}
function torch(x,y){
  place(sprite(12,29,()=>{
    box(-2,-18,4,19,wood);box(-1,-18,1,18,'#cc8840')
    box(-3,-21,6,7,ink);box(-2,-20,4,5,gold)
  }),x,y)
  fires.push([x,y-18])
}
function fence(x,y,n,dy=0){
  for(let i=0;i<n;i++){
    place(sprite(26,32,()=>{
      for(let j of [-12,-6]){line(-9,j,9,j+dy,wood,3);line(-9,j,9,j+dy,'#ab8350')}
      box(-11,-17,5,18,wood);box(-11,-17,2,18,'#937044');box(-11,-18,5,2,'#c6a775')
    }),x+i*18,y+i*dy)
  }
}
const trunks=new Map()
function forest(x,y,r,n,dark=false){
  for(let i=0;i<n;i++){
    const a=rnd(6.28),d=Math.sqrt(rnd())*r,u=Math.round(x+d*Math.cos(a)),v=Math.round(y+d*Math.sin(a)*.72)
    if(u<10||v<10||u>W-10||v>H-10||lake(u,v)<1.05)continue
    if(buildings.some(b=>Math.abs(u-b.x)<72&&Math.abs(v-b.y)<83))continue
    if(u>4120&&u<4900&&v>2280&&v<2860)continue
    let nearRoad=false
    for(let a=-24;a<=24;a+=12)for(let b=-30;b<=30;b+=10)if(onRoad(u+a,v+b))nearRoad=true
    if(nearRoad)continue
    if(u>830&&u<1190&&v>740&&v<1040)continue
    const key=Math.floor(u/48)+Math.floor(v/48)*128
    if([-129,-128,-127,-1,0,1,127,128,129].some(k=>trunks.get(key+k)?.some(([a,b])=>Math.hypot(a-u,b-v)<(dark?29:42))))continue
    if(!trunks.has(key))trunks.set(key,[])
    trunks.get(key).push([u,v])
    place(dark?trees[Math.floor(rnd(12))]:pick(trees),u,v,5,6)
  }
}
function landscape(){
  terrain()
  for(let i=0;i<420;i++){
    const x=rnd(W),y=rnd(H)
    if(Math.hypot(x-X,y-Y)>420&&Math.hypot(x-1420,y-389)>255)forest(x,y,124,18)
  }
  for(let x=1850;x<2440;x+=150)for(let y=475;y<=960;y+=140)forest(x,y,175,60,true)
  for(const [x,y] of [[3320,1470],[1300,2420],[4720,2080],[3720,2710],[4100,760]])forest(x,y,410,300,true)
  for(const [x,y] of [[480,243],[1080,371],[1440,186],[900,1050],[354,1090],[1640,230],[2190,190],[2210,1020],[700,1250],[1450,1450],[3120,1400],[3750,550],[4040,1530],[2700,2630],[840,1850],[1640,2560],[3220,3110],[4730,1800],[3870,2170]]){
    for(let j=0;j<90;j++){
      const u=x+rnd(190)-95,v=y+rnd(55)
      const h=(1-Math.abs(u-x)/110)*rnd(64)+16
      place(sprite(68,100,()=>{
        for(let k=0;k<h;k+=3)rock(0,-k,20-k/h*10)
        oval(0,-h,11,4,'#61612c')
      }),u,v,16,17)
    }
  }
  for(const a of [[672,470,98,58],[908,442,83,48],[1098,508,66,23],[632,759,91,50],[809,841,108,44],[1100,704,54,17],[1210,405,59,23],[1260,636,68,28],[1420,258,65,24]])forest(...a)
  for(const [x,y,i] of [[647,554,14],[743,522,2],[890,510,13],[1018,567,4],[936,729,15],[640,710,4],[668,724,12],[1029,782,7],[1004,774,1],[738,809,9]])place(trees[i],x,y,5,6)
  for(const b of buildings)house(b.x,b.y,b.kind==='church',b.kind==='smith'||b.kind==='healer'||b.kind==='trader')
  lukavacLandscape()
  for(const [x,y] of [[2310,270],[1790,995],[610,1350],[2340,1120],[2180,650],[4910,2140],[3880,440],[2840,1610],[1510,2200],[2240,2110],[1350,2900],[4060,2810],[3610,2870]]){
    for(let i=0;i<6;i++){
      const h=16+Math.floor(rnd(52))
      place(sprite(36,90,()=>{
        masonry(-10,-h,20,h);masonry(-13,-h-6,26,7)
        for(let j=0;j<7;j++)rock(rnd(20)-10,-2,rnd(5)+2)
      }),x+(i-3)*32,y+Math.abs(i-3)*6,10,8)
    }
    torch(x-21,y+12)
  }
  for(let j=0;j<10;j++){
    const y=835+j*12
    box(940,y,225,12,'#52391f')
    for(let i=0;i<310;i++){
      const u=940+rnd(225),v=y+rnd(9)
      line(u,v,u-1,v-9,pick(['#967130','#b58941','#826326']))
      box(u-1,v-12,2,5,pick(['#c69c4f','#d4ac53','#e7c175']))
    }
  }
  fence(948,964,12);fence(951,815,4);fence(1090,815,4)
  fence(662,580,3);fence(912,568,3);fence(929,697,6,3);fence(677,673,4,3);fence(1375,445,6)
  for(let x=552;x<638;x+=6){
    box(x,634,6,32,ink);box(x,634,5,30,pick(['#76583b','#876d4b','#60432b']))
    if(x%24===0)for(let y of [634,663]){box(x,y-9,5,15,wood);box(x,y-9,5,3,'#a7895e')}
  }
  for(const [x,y] of [[653,606],[722,569],[882,614],[919,553],[1016,565],[907,703],[1460,395]]){
    for(let j=0;j<2;j++)place(sprite(22,30,()=>{
      oval(0,-9,8,10,wood)
      for(let k=-6;k<7;k+=3)box(k,-17,2,17,'#895b34')
      box(-8,-14,17,2,ink);box(-8,-5,17,2,ink);oval(0,-18,7,3,'#af7c44');oval(0,-18,5,2,wood)
    }),x+j*15,y+j*4,7,6)
  }
  for(const p of [[760,649],[898,576],[1041,606],[1253,536],[614,631],[1401,423]])torch(...p)
  for(let j=0;j<12;j++)rock(867+12*Math.cos(j*.524),620+6*Math.sin(j*.524),4)
  fires.push([867,617]);smoke.push([867,610])
  for(const [x,y] of [[747,592],[1055,566],[1248,491],[1426,420]]){
    place(sprite(44,46,()=>{
      box(-2,-35,5,36,wood);box(-1,-35,1,34,'#be8d53')
      poly('#442816',-16,-32,12,-32,19,-27,12,-22,-16,-22)
      box(-15,-31,27,1,'#bb8b54');line(-9,-27,10,-27,'#d2b77c')
      line(6,-30,10,-27,'#d2b77c');line(6,-24,10,-27,'#d2b77c')
    }),x,y,3,3)
  }
  scenery.sort((a,b)=>a.y-b.y)
}
