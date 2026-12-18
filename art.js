// All coordinates are in world pixels, with sprites anchored at their feet.
const W=10400,H=6720, X=800,Y=600
const CHUNK_W=520,CHUNK_H=480,GRID=10
const COLS=W/GRID,ROWS=H/GRID
let seed=7147
function rnd(n=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*n}
const pick=a=>a[Math.floor(rnd(a.length))]
function surface(w,h){
  const a=document.createElement('canvas')
  a.width=w;a.height=h
  return a
}
let c=surface(16,16).getContext('2d')
function box(x,y,w,h,color){
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
function line(x,y,u,v,color,w=1){
  const n=Math.max(Math.abs(u-x),Math.abs(v-y),1)
  for(let j=0;j<=n;j++)box(x+(u-x)*j/n,y+(v-y)*j/n,w,w,color)
}
function oval(x,y,w,h,color){
  for(let i=-Math.floor(h);i<=h;i++){
    const r=Math.round(w*Math.sqrt(1-i*i/(h*h)))
    box(x-r,y+i,2*r+1,1,color)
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
    for(let i=h*.86;i>3;i-=5){
      let r=i*.31+2
      for(let j=0;j<12;j++){
        const a=rnd(6.28),dx=Math.cos(a)*r*(.45+rnd(.65)),dy=Math.sin(a)*r*.31+Math.abs(dx)*.49
        const y=-h+i
        line(0,y-6,dx,y+dy,shade[0],3)
        for(let k=0;k<12;k++){
          const f=k/12,px=dx*f,py=y-5+(dy+6)*f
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
      line(-3,-3,rnd(18)-10,-h*.6,pick([ink,wood,'#543621']),5)
      line(0,-7,rnd(24)-12,0,wood,2)
    }
    for(let j=0;j<42;j++){
      const a=rnd(6.28),r=rnd(h*.45),x=r*Math.cos(a),y=-h*.61+r*Math.sin(a)*.77-j*.35
      line(0,-h*.4,x,y,wood,2)
      oval(x,y,11,9,colors[0])
      for(let k=0;k<62;k++){
        const dx=rnd(19)-10,dy=rnd(15)-9
        box(x+dx,y+dy,rnd(4)+1,rnd(3)+1,colors[Math.max(0,Math.min(5,Math.floor(1.5-dy*.24-dx*.09+rnd(2))))])
      }
    }
  })
}
let trees=null
function ensureTrees(){
  if(!trees)trees=Array.from({length:18},(_,i)=>i<12?pine(55+rnd(65)):oak(52+rnd(31),i<16))
  return trees
}
const scenery=[],sceneryBuckets=new Map(),blocks=[],fires=[],smoke=[]
function bucketKey(x,y){
  return Math.floor(x/CHUNK_W)+Math.floor(y/CHUNK_H)*32
}
function place(img,x,y,w=0,d=0){
  const item={img,x,y,sw:w||img.width*.17,sd:Math.max(3,d*.28)}
  scenery.push(item)
  const k=bucketKey(x,y)
  if(!sceneryBuckets.has(k))sceneryBuckets.set(k,[])
  sceneryBuckets.get(k).push(item)
  if(w)blocks.push([x-w,y-d,x+w,y+1])
}
function visibleScenery(camX,camY,w,h){
  const minCX=Math.max(0,Math.floor((camX-120)/CHUNK_W))
  const maxCX=Math.min(Math.floor(W/CHUNK_W),Math.floor((camX+w+120)/CHUNK_W))
  const minCY=Math.max(0,Math.floor((camY-80)/CHUNK_H))
  const maxCY=Math.min(Math.floor(H/CHUNK_H),Math.floor((camY+h+220)/CHUNK_H))
  const out=[]
  for(let cy=minCY;cy<=maxCY;cy++){
    for(let cx=minCX;cx<=maxCX;cx++){
      const b=sceneryBuckets.get(cx+cy*32)
      if(!b)continue
      for(const o of b){
        if(o.x>camX-110&&o.x<camX+w+110&&o.y>camY-60&&o.y<camY+h+210)out.push(o)
      }
    }
  }
  out.sort((a,b)=>a.y-b.y)
  return out
}

const lakeDefs=[
  [369,567,250,290,'Crno jezero'],
  [1470,980,155,130,''],
  [2050,1300,280,155,'Jezero tišine'],
  [3450,820,340,240,'Srebreno jezero'],
  [820,3250,420,460,'Zlatno jezero'],
  [3420,3580,350,250,''],
  [5900,3650,420,360,'Zagorsko jezero'],
  [8150,1450,390,460,'Bistaračko jezero'],
  [4950,5650,450,310,''],
  [9580,5450,380,280,''],
  [2750,5850,290,210,'']
]
function basin(dx,dy,rx,ry){
  if(Math.abs(dx)>rx*1.12||Math.abs(dy)>ry*1.12)return 2
  return Math.hypot(dx/rx,dy/ry)
}
function lake(x,y){
  let l=2
  for(let i=0;i<lakeDefs.length;i++){
    const [cx,cy,rx,ry]=lakeDefs[i]
    const b=basin(x-cx,y-cy,rx,ry)
    if(b<l)l=b
  }
  if(l>1.12)return 2
  return l+.03*Math.sin(y*.034)+.018*Math.cos(x*.056+y*.043)+.009*Math.sin(y*.112+x*.09)
}

const roads=[
  // Original Donji Lug, Gornje Polje, Vučji gaj, Mrka šuma
  [[56,840],[214,934],[506,899],[699,746],[800,600],[875,561],[1064,588],[1260,515],[1420,389],[1749,350]],
  [[800,600],[764,527],[812,409],[934,309],[981,40]],
  [[800,600],[893,680],[1088,742],[1199,914],[1150,1200]],
  [[800,600],[702,616],[570,649]],
  [[1064,588],[1270,621],[1450,603],[1670,640],[1940,600],[2180,700]],
  [[1749,350],[1870,425],[1940,600],[1840,840],[1650,1100],[1380,1230],[1150,1200],[820,1410],[400,1360],[214,934]],
  [[1650,1100],[1810,1500],[2260,1540],[2420,1220],[2330,963],[2180,700]],
  [[1870,425],[2100,274],[2360,310]],
  [[987,765],[1030,850],[1050,920]],
  // Northern highway -> Perunovi klanci -> PK Šikulje -> Bistaračko -> Lukavac
  [[2360,310],[3100,380],[4100,450],[4950,820],[5600,1040],[6250,1180]],
  [[6250,1180],[6950,1520],[7450,2180],[7760,2950],[8200,3780]],
  // Central Caravan / Wagon Road: Donji Lug -> Kneževa visoravan -> Lukavac
  [[2260,1540],[2950,1920],[3750,2350],[4600,2680],[5550,2820],[6650,3150],[7420,3640],[7920,3950],[8200,3950],[8480,3950]],
  // Cross connectors in central highlands
  [[4100,450],[4350,1380],[4600,2680]],
  [[5600,1040],[5550,2820]],
  // Western highway: Donji Lug -> Zlatni rit -> Deathvetak (SW corner)
  [[400,1360],[360,2150],[1460,2750],[1520,3850],[1550,4850],[1550,5650]],
  [[1150,1200],[1460,2050],[1460,2750]],
  // Diagonal from Kneževa visoravan to Deathvetak
  [[2950,1920],[2560,3200],[2280,4450],[1950,5350],[1550,5650]],
  // Deathvetak internal loop
  [[1350,5520],[1750,5520],[1750,5780],[1350,5780],[1350,5520]],
  // Southern highway: Deathvetak -> Tamna dolina -> Staro groblje -> Lukavac
  [[1750,5650],[2450,5350],[3420,4920],[4550,4780],[5850,4740],[7160,4760]],
  [[7160,4760],[7580,4420],[7920,4130]],
  // Lukavac city grid
  [[7920,3950],[7920,3770],[8200,3780],[8480,3770],[8480,4130],[8200,4140],[7920,4130],[7920,3950]],
  [[8200,3780],[8200,3950],[8200,4140]],
  // Lukavac -> Vodonojev izvor (East of Zagorsko jezero)
  [[7920,3950],[7160,3840],[6480,3720]],
  // Lukavac -> Vilino kolo (South of Lukavac)
  [[8200,4140],[8140,4780],[8080,5340]],
  [[7160,4760],[7620,5120],[8080,5340]],
  // Lukavac -> Macan Marija (SE edge of Lukavac)
  [[8480,4130],[8690,4250],[8860,4350]],
  // Lukavac -> PK Lukavačka Rijeka (NE deep coal mine)
  [[8480,3770],[8920,3250],[9350,2680]],
  // Eastern perimeter road from Bistaračko to PK Lukavačka Rijeka
  [[8720,1750],[9120,2180],[9350,2680]]
]

const roadSurface=new Uint8Array(COLS*ROWS)
function onRoad(x,y){
  const gx=Math.max(0,Math.min(COLS-1,Math.round(x/GRID)))
  const gy=Math.max(0,Math.min(ROWS-1,Math.round(y/GRID)))
  return roadSurface[gy*COLS+gx]===1
}
function markRoadGrid(){
  for(const road of roads)for(let i=1;i<road.length;i++){
    const [x,y]=road[i-1],[u,v]=road[i],n=Math.hypot(u-x,v-y)
    for(let j=0;j<=n;j+=4){
      const a=x+(u-x)*j/n,b=y+(v-y)*j/n+4*Math.sin(j/n*6.28)
      const cx=Math.round(a/GRID),cy=Math.round(b/GRID)
      for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
        if(dx*dx+dy*dy>5)continue
        const gx=cx+dx,gy=cy+dy
        if(gx>=0&&gx<COLS&&gy>=0&&gy<ROWS)roadSurface[gy*COLS+gx]=1
      }
    }
  }
  for(const [px,py,r] of [[X,Y,4],[8200,3950,5],[7920,3950,4],[8480,3950,4],[1550,5650,4],[8860,4350,3]]){
    const cx=Math.round(px/GRID),cy=Math.round(py/GRID)
    for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
      const gx=cx+dx,gy=cy+dy
      if(gx>=0&&gx<COLS&&gy>=0&&gy<ROWS)roadSurface[gy*COLS+gx]=1
    }
  }
}

// Fast deterministic value noise for seamless chunked terrain
function hash2(ix,iy){
  let n=Math.imul(ix,374761393)+Math.imul(iy,668265263)
  n=Math.imul(n^(n>>>13),1274126177)
  return ((n^(n>>>16))>>>0)/4294967296-.5
}
function vnoise(x,y,s){
  const fx=x/s,fy=y/s
  const ix=Math.floor(fx),iy=Math.floor(fy)
  const ax=fx-ix,ay=fy-iy
  const n00=hash2(ix,iy),n10=hash2(ix+1,iy),n01=hash2(ix,iy+1),n11=hash2(ix+1,iy+1)
  return (n00*(1-ax)+n10*ax)*(1-ay)+(n01*(1-ax)+n11*ax)*ay
}

function biomeTint(wx,wy){
  // Returns [dr, dg, db] adjustments for distinct regions
  let r=0,g=0,b=0
  // Coal-dusted hills around PK Šikulje & PK Lukavačka Rijeka
  const dSik=Math.hypot(wx-6250,wy-1180),dLukR=Math.hypot(wx-9350,wy-2680)
  const coal=Math.max(0,1-Math.min(dSik,dLukR)/760)
  if(coal>0){r-=coal*26;g-=coal*28;b-=coal*18}
  // Deathvetak lush forest-mossy SW corner
  const dDev=Math.hypot(wx-1550,wy-5650)
  const dev=Math.max(0,1-dDev/920)
  if(dev>0){r-=dev*10;g+=dev*16;b-=dev*6}
  // Staro groblje gloomy desaturated soil SW of Lukavac
  const dGr=Math.hypot(wx-7160,wy-4760)
  const grave=Math.max(0,1-dGr/480)
  if(grave>0){r-=grave*18;g-=grave*20;b-=grave*8}
  // Southern heath & eastern Lukavac tint
  const heath=Math.min(1,Math.max(0,(wy-2200)/1600))
  const east=Math.min(1,Math.max(0,(wx-4800)/1800))
  r+=heath*12-east*8;g+=0;b+=east*12
  return [r,g,b]
}

// Precompute road segments intersecting each chunk for ultra-fast chunk baking
const chunkRoads=new Map()
function indexRoadsToChunks(){
  for(const road of roads)for(let i=1;i<road.length;i++){
    const [x,y]=road[i-1],[u,v]=road[i]
    const minCX=Math.max(0,Math.floor((Math.min(x,u)-50)/CHUNK_W))
    const maxCX=Math.min(Math.floor(W/CHUNK_W)-1,Math.floor((Math.max(x,u)+50)/CHUNK_W))
    const minCY=Math.max(0,Math.floor((Math.min(y,v)-50)/CHUNK_H))
    const maxCY=Math.min(Math.floor(H/CHUNK_H)-1,Math.floor((Math.max(y,v)+50)/CHUNK_H))
    for(let cy=minCY;cy<=maxCY;cy++)for(let cx=minCX;cx<=maxCX;cx++){
      const k=cx+cy*32
      if(!chunkRoads.has(k))chunkRoads.set(k,[])
      chunkRoads.get(k).push([x,y,u,v])
    }
  }
}

const groundChunks=new Map()
const MAX_CHUNKS=48
function getChunk(cx,cy){
  const k=cx+cy*32
  const existing=groundChunks.get(k)
  if(existing){
    groundChunks.delete(k);groundChunks.set(k,existing)
    return existing
  }
  const left=cx*CHUNK_W,top=cy*CHUNK_H
  const img=surface(CHUNK_W,CHUNK_H)
  const oldC=c,oldSeed=seed
  c=img.getContext('2d')
  seed=((cx*73856093)^(cy*19349663)^7147)>>>0
  const data=c.createImageData(CHUNK_W,CHUNK_H),p=data.data
  const ripples=[]
  const right=left+CHUNK_W,bottom=top+CHUNK_H
  // Pre-filter lakes and localized biomes for this chunk (skips ~85% of per-pixel math!)
  const chunkLakes=lakeDefs.filter(([lx,ly,rx,ry])=>lx+rx*1.15>=left&&lx-rx*1.15<=right&&ly+ry*1.15>=top&&ly-ry*1.15<=bottom)
  const hasLakes=chunkLakes.length>0
  const nearSik=6250+760>=left&&6250-760<=right&&1180+760>=top&&1180-760<=bottom
  const nearLukR=9350+760>=left&&9350-760<=right&&2680+760>=top&&2680-760<=bottom
  const nearDev=1550+920>=left&&1550-920<=right&&5650+920>=top&&5650-920<=bottom
  const nearGrave=7160+480>=left&&7160-480<=right&&4760+480>=top&&4760-480<=bottom
  const fastLake=(wx,wy)=>{
    if(!hasLakes)return 2
    let l=2
    for(let i=0;i<chunkLakes.length;i++){
      const [lx,ly,rx,ry]=chunkLakes[i]
      const b=basin(wx-lx,wy-ly,rx,ry)
      if(b<l)l=b
    }
    if(l>1.12)return 2
    return l+.03*Math.sin(wy*.034)+.018*Math.cos(wx*.056+wy*.043)+.009*Math.sin(wy*.112+wx*.09)
  }
  for(let y=0;y<CHUNK_H;y++){
    const wy=top+y
    const heath=wy<=2200?0:wy>=3800?1:(wy-2200)/1600
    for(let x=0;x<CHUNK_W;x++){
      const wx=left+x
      const l=hasLakes?fastLake(wx,wy):2
      const v=vnoise(wx,wy,48)*44+vnoise(wx,wy,12)*22+vnoise(wx,wy,4)*18+rnd(16)-8
      const i=(y*CHUNK_W+x)*4
      if(l<1){
        const wave=vnoise(wx*.15,wy,3.5)*18+rnd(6)+Math.pow(l,9)*38
        p[i]=13+wave*.46;p[i+1]=47+wave;p[i+2]=57+wave
      }else{
        const east=wx<=4800?0:wx>=6600?1:(wx-4800)/1800
        let dr=heath*12-east*8,dg=0,db=east*12
        if(nearSik||nearLukR){
          const d=Math.min(nearSik?Math.hypot(wx-6250,wy-1180):9999,nearLukR?Math.hypot(wx-9350,wy-2680):9999)
          if(d<760){const coal=1-d/760;dr-=coal*26;dg-=coal*28;db-=coal*18}
        }
        if(nearDev){
          const d=Math.hypot(wx-1550,wy-5650)
          if(d<920){const dev=1-d/920;dr-=dev*10;dg+=dev*16;db-=dev*6}
        }
        if(nearGrave){
          const d=Math.hypot(wx-7160,wy-4760)
          if(d<480){const gr=1-d/480;dr-=gr*18;dg-=gr*20;db-=gr*8}
        }
        p[i]=Math.max(8,Math.min(255,62+v*1.1+dr))
        p[i+1]=Math.max(10,Math.min(255,72+v+dg))
        p[i+2]=Math.max(8,Math.min(255,41+v*.42+db))
      }
      p[i+3]=255
    }
  }
  c.putImageData(data,0,0)
  // Grass tufts, rocks, water sheen (4500 tufts looks lush & renders 3x faster!)
  for(let i=0;i<4500;i++){
    const lx=rnd(CHUNK_W),ly=rnd(CHUNK_H),wx=left+lx,wy=top+ly,l=hasLakes?fastLake(wx,wy):2
    if(l<.99){
      box(lx,ly,rnd(13),1,pick(['#a1decc29','#051e2933','#c6ddd811']))
      if(rnd()<.05&&ripples.length<40)ripples.push([wx,wy])
    }else if(l<1.035){
      if(l<1.005)box(lx,ly,6,1,'#bad1ad88')
      else rock(lx,ly,2+rnd(6))
    }else{
      const col=pick(['#151e1899','#222f1baa','#94903e99','#717c36','#cead4966'])
      for(let m=0;m<3;m++)box(lx+rnd(5),ly-rnd(3),1,1+rnd(3),col)
      if(rnd()<.02)box(lx,ly,2,2,pick(['#edc16f','#b07d44','#dbcfa6','#ab4c24']))
    }
  }
  // Roads in this chunk
  const segs=chunkRoads.get(k)
  if(segs){
    c.save();c.translate(-left,-top)
    const trail=[]
    for(const [x,y,u,v] of segs){
      const n=Math.hypot(u-x,v-y)
      for(let j=0;j<=n;j+=4){
        const a=x+(u-x)*j/n,b=y+(v-y)*j/n+4*Math.sin(j/n*6.28)
        if(a<left-30||a>left+CHUNK_W+30||b<top-30||b>top+CHUNK_H+30)continue
        trail.push([a,b])
        oval(a,b,15+rnd(4),11+rnd(3),'#69553288')
      }
    }
    for(const [tx,ty] of trail)for(let j=0;j<24;j++){
      const ang=rnd(6.28),r=rnd(22),px=tx+Math.cos(ang)*r,py=ty+Math.sin(ang)*r*.72
      const col=pick(['#97734b','#b09161','#72573a','#655136','#ac8756','#967c54'])
      if(j<3){
        const s=2+rnd(4)
        oval(px,py,s,2,'#493e2d');oval(px,py-1,s-1,1,col);box(px-s+2,py-2,s,1,'#c2a67899')
      }else box(px,py,1+rnd(3),1+rnd(2),col+'99')
    }
    c.restore()
  }
  // Special town plazas / wheat field / pier / coal forecourts / camp earth
  c.save();c.translate(-left,-top)
  for(const [px,py,rx,ry,col] of [
    [X,Y,64,34,'#7a634388'],[8200,3950,90,46,'#7a654988'],
    [1550,5650,95,52,'#6c593888'],[8860,4350,82,48,'#6d563c88'],
    [6250,1200,72,38,'#26242699'],[9350,2700,76,40,'#242125aa']
  ]){
    if(px+rx<left||px-rx>left+CHUNK_W||py+ry<top||py-ry>top+CHUNK_H)continue
    oval(px,py,rx,ry,col)
  }
  // Mara's wheat field (Donji Lug)
  if(left<1180&&left+CHUNK_W>930&&top<970&&top+CHUNK_H>820){
    for(let j=0;j<10;j++){
      const wy=835+j*12
      box(940,wy,225,12,'#52391f')
      for(let i=0;i<260;i++){
        const u=940+rnd(225),v=wy+rnd(9)
        line(u,v,u-1,v-9,pick(['#967130','#b58941','#826326']))
        box(u-1,v-12,2,5,pick(['#c69c4f','#d4ac53','#e7c175']))
      }
    }
  }
  // Donji Lug pier planks
  if(left<650&&left+CHUNK_W>545&&top<680&&top+CHUNK_H>620){
    for(let x=552;x<638;x+=6){
      box(x,634,6,32,ink);box(x,634,5,30,pick(['#76583b','#876d4b','#60432b']))
      if(x%24===0)for(const y of [634,663]){box(x,y-9,5,15,wood);box(x,y-9,5,3,'#a7895e')}
    }
  }
  c.restore()
  c=oldC;seed=oldSeed
  const entry={img,ripples}
  groundChunks.set(k,entry)
  if(groundChunks.size>MAX_CHUNKS){
    const oldest=groundChunks.keys().next().value
    groundChunks.delete(oldest)
  }
  return entry
}

function drawGround(camX,camY,w,h){
  const minCX=Math.max(0,Math.floor(camX/CHUNK_W))
  const maxCX=Math.min(Math.floor(W/CHUNK_W)-1,Math.floor((camX+w)/CHUNK_W))
  const minCY=Math.max(0,Math.floor(camY/CHUNK_H))
  const maxCY=Math.min(Math.floor(H/CHUNK_H)-1,Math.floor((camY+h)/CHUNK_H))
  for(let cy=minCY;cy<=maxCY;cy++){
    for(let cx=minCX;cx<=maxCX;cx++){
      const chunk=getChunk(cx,cy)
      c.drawImage(chunk.img,cx*CHUNK_W,cy*CHUNK_H)
      for(const [rx,ry] of chunk.ripples){
        box(rx+4*Math.sin(now+rx),ry,6+5*Math.sin(now+ry),1,'#c0e6d977')
      }
    }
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
const houseCache=new Map()
function house(x,y,tower=false,slate=false){
  const key=(tower?2:0)+(slate?1:0)
  let img=houseCache.get(key)
  if(!img){
    img=sprite(140,192,()=>{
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
        for(const j of [-1,1]){
          line(0,-65,j*29,-29,ink,5);line(0,-66,j*29,-30,'#a06e47',2)
        }
        windowAt(-4,-49)
      }
      oval(0,-22,12,11,ink);box(-12,-22,25,22,ink)
      for(let j=-9;j<10;j+=4)box(j,-27+Math.abs(j)*.48,3,27-Math.abs(j)*.48,pick([wood,'#694126']))
      box(-9,-18,19,2,ink);box(-9,-6,19,2,ink);box(5,-13,2,2,gold)
      for(let j=0;j<3;j++)box(-14-j,-3+j*2,28+j*2,2,j%2?'#4d4940':'#91836b')
    })
    houseCache.set(key,img)
  }
  place(img,x,y,50,55)
  if(!tower)smoke.push([x+31,y-98])
  torch(x-16,y)
}
let torchSprite=null
function torch(x,y){
  if(!torchSprite)torchSprite=sprite(12,29,()=>{
    box(-2,-18,4,19,wood);box(-1,-18,1,18,'#cc8840')
    box(-3,-21,6,7,ink);box(-2,-20,4,5,gold)
  })
  place(torchSprite,x,y)
  fires.push([x,y-18])
}
const fenceCache=new Map()
function fence(x,y,n,dy=0){
  let img=fenceCache.get(dy)
  if(!img){
    img=sprite(26,32,()=>{
      for(const j of [-12,-6]){line(-9,j,9,j+dy,wood,3);line(-9,j,9,j+dy,'#ab8350')}
      box(-11,-17,5,18,wood);box(-11,-17,2,18,'#937044');box(-11,-18,5,2,'#c6a775')
    })
    fenceCache.set(dy,img)
  }
  for(let i=0;i<n;i++)place(img,x+i*18,y+i*dy)
}
const trunks=new Map()
function forest(x,y,r,n,dark=false){
  for(let i=0;i<n;i++){
    const a=rnd(6.28),d=Math.sqrt(rnd())*r,u=Math.round(x+d*Math.cos(a)),v=Math.round(y+d*Math.sin(a)*.72)
    if(u<20||v<20||u>W-20||v>H-20||lake(u,v)<1.05)continue
    if(buildings.some(b=>Math.abs(u-b.x)<75&&Math.abs(v-b.y)<86))continue
    // Clear Lukavac, Deathvetak, Macan Marija, Staro groblje, Mines, Mara's field
    if(u>7780&&u<8640&&v>3620&&v<4260)continue
    if(u>1200&&u<1900&&v>5380&&v<5920)continue
    if(u>8660&&u<9080&&v>4180&&v<4520)continue
    if(u>6960&&u<7380&&v>4580&&v<4940)continue
    if(Math.hypot(u-6250,v-1180)<160||Math.hypot(u-9350,v-2680)<160)continue
    if(u>830&&u<1190&&v>740&&v<1040)continue
    let nearRoad=false
    for(let dx=-20;dx<=20;dx+=10)for(let dy=-20;dy<=20;dy+=10)if(onRoad(u+dx,v+dy))nearRoad=true
    if(nearRoad)continue
    const key=Math.floor(u/48)+Math.floor(v/48)*256
    if([-257,-256,-255,-1,0,1,255,256,257].some(k=>trunks.get(key+k)?.some(([a,b])=>Math.hypot(a-u,b-v)<(dark?30:44))))continue
    if(!trunks.has(key))trunks.set(key,[])
    trunks.get(key).push([u,v])
    place(dark?trees[Math.floor(rnd(12))]:pick(trees),u,v,5,6)
  }
}
function minePortalArt(x,y){
  // Mountain mound + heavy timber-framed coal-mine tunnel entrance + iron tracks
  place(sprite(150,130,()=>{
    for(let j=0;j<26;j++){
      const rx=-55+j*4.5,h=22+Math.sin(j/25*Math.PI)*56
      for(let k=0;k<h;k+=6)rock(rx,-k,16-k/h*6)
    }
    // Dark tunnel opening
    oval(0,-24,25,28,ink);box(-25,-24,51,24,ink)
    oval(0,-22,19,22,'#07080a')
    // Timber support beams
    box(-28,-48,7,48,wood);box(21,-48,7,48,wood)
    box(-33,-52,66,8,wood);box(-32,-52,64,2,'#9c7143')
    for(const sx of [-26,23])box(sx,-48,2,46,'#7c5330')
    // Iron tracks leading out
    for(let ry=-6;ry<16;ry+=5)box(-14,ry,28,2,wood)
    line(-9,-18,-13,16,'#8d969c',2);line(9,-18,13,16,'#8d969c',2)
    // Coal piles & jute sacks outside
    oval(-38,-4,13,6,'#1a1d20');oval(-36,-7,8,4,'#32363c')
    oval(36,-6,9,11,'#967549');box(30,-11,12,2,wood)
    // Lanterns on timber posts
    for(const sx of [-24,24]){
      box(sx-2,-34,5,7,'#392d22');box(sx-1,-33,3,5,gold)
      glow(sx,-31,20,'#ff8c2966')
    }
  }),x,y-14,52,24)
  fires.push([x-24,y-45],[x+24,y-45])
  smoke.push([x,y-68])
}
function landscape(){
  ensureTrees()
  markRoadGrid()
  indexRoadsToChunks()
  // Scatter woods across the 4x world
  for(let i=0;i<1150;i++){
    const x=rnd(W),y=rnd(H)
    if(Math.hypot(x-X,y-Y)>420&&Math.hypot(x-1420,y-389)>255)forest(x,y,140,14)
  }
  // Mrka šuma (original dense dark woods)
  for(let x=1850;x<2440;x+=150)for(let y=475;y<=960;y+=140)forest(x,y,175,55,true)
  // Dense dark woods across the wider world (highlands, Tamna dolina, around Staro groblje & Deathvetak)
  for(const [x,y] of [
    [3320,1670],[4700,1920],[6650,2100],[7200,720],[9400,1400],
    [1300,2420],[2750,2700],[4400,3750],[6850,4350],[3600,5650],
    [6400,5800],[8950,5600],[950,4750],[2450,4850],[780,6150]
  ])forest(x,y,460,210,true)
  // Pooled rock ridge sprites (10 cached variants instead of 1,500 separate canvases!)
  const rockPool=Array.from({length:10},(_,idx)=>{
    const h=18+idx*6.2
    return sprite(68,100,()=>{
      for(let k=0;k<h;k+=3)rock(0,-k,20-k/h*10)
      oval(0,-h,11,4,'#61612c')
    })
  })
  for(const [x,y] of [
    [480,243],[1080,371],[1440,186],[900,1050],[354,1090],[1640,230],[2190,190],[2210,1020],[700,1250],[1450,1450],
    [3120,1400],[4550,620],[5200,1320],[6050,920],[6520,1020],[6300,1520],
    [8900,2200],[9650,2520],[9480,3120],[7320,2750],[4900,3200],[2680,4050],
    [3880,4520],[5620,4450],[7450,5520],[9050,4920],[980,5320],[2150,6150],[4250,6100]
  ]){
    for(let j=0;j<52;j++){
      const u=x+rnd(210)-105,v=y+rnd(60)
      if(onRoad(u,v)||lake(u,v)<1.05)continue
      const idx=Math.min(9,Math.floor((1-Math.abs(u-x)/120)*rnd(10)))
      place(rockPool[Math.max(0,idx)],u,v,16,17)
    }
  }
  // Original Donji Lug trees
  for(const a of [[672,470,98,58],[908,442,83,48],[1098,508,66,23],[632,759,91,50],[809,841,108,44],[1100,704,54,17],[1210,405,59,23],[1260,636,68,28],[1420,258,65,24]])forest(...a)
  for(const [x,y,i] of [[647,554,14],[743,522,2],[890,510,13],[1018,567,4],[936,729,15],[640,710,4],[668,724,12],[1029,782,7],[1004,774,1],[738,809,9]])place(trees[i],x,y,5,6)
  // Buildings
  for(const b of buildings)house(b.x,b.y,b.kind==='church',b.kind==='smith'||b.kind==='healer'||b.kind==='trader')
  // Lukavac, Deathvetak, Macan Marija, Staro groblje, Mines
  lukavacLandscape()
  minePortalArt(6250,1180)
  minePortalArt(9350,2680)
  // Pooled ancient ruin pillars (6 cached variants)
  const ruinPool=Array.from({length:6},(_,idx)=>{
    const h=18+idx*9
    return sprite(36,90,()=>{
      masonry(-10,-h,20,h);masonry(-13,-h-6,26,7)
      for(let j=0;j<7;j++)rock(rnd(20)-10,-2,rnd(5)+2)
    })
  })
  for(const [x,y] of [
    [2310,270],[1790,995],[610,1350],[2340,1120],[2180,650],[7160,4680],
    [4850,740],[3750,2240],[2450,3500],[4650,4680],[6150,4620],[8080,5260],[2950,5100]
  ]){
    for(let i=0;i<6;i++)place(pick(ruinPool),x+(i-3)*32,y+Math.abs(i-3)*6,10,8)
    torch(x-21,y+12)
  }
  // Donji Lug fences, barrels, torches, campfire, signposts
  fence(948,964,12);fence(951,815,4);fence(1090,815,4)
  fence(662,580,3);fence(912,568,3);fence(929,697,6,3);fence(677,673,4,3);fence(1375,445,6)
  const barrelImg=sprite(22,30,()=>{
    oval(0,-9,8,10,wood)
    for(let k=-6;k<7;k+=3)box(k,-17,2,17,'#895b34')
    box(-8,-14,17,2,ink);box(-8,-5,17,2,ink);oval(0,-18,7,3,'#af7c44');oval(0,-18,5,2,wood)
  })
  for(const [x,y] of [[653,606],[722,569],[882,614],[919,553],[1016,565],[907,703],[1460,395]]){
    for(let j=0;j<2;j++)place(barrelImg,x+j*15,y+j*4,7,6)
  }
  for(const p of [[760,649],[898,576],[1041,606],[1253,536],[614,631],[1401,423]])torch(...p)
  const campRock=sprite(12,10,()=>rock(0,-2,4))
  for(let j=0;j<12;j++)place(campRock,867+12*Math.cos(j*.524),620+6*Math.sin(j*.524))
  fires.push([867,617]);smoke.push([867,610])
  const signImg=sprite(44,46,()=>{
    box(-2,-35,5,36,wood);box(-1,-35,1,34,'#be8d53')
    poly('#442816',-16,-32,12,-32,19,-27,12,-22,-16,-22)
    box(-15,-31,27,1,'#bb8b54');line(-9,-27,10,-27,'#d2b77c')
    line(6,-30,10,-27,'#d2b77c');line(6,-24,10,-27,'#d2b77c')
  })
  for(const [x,y] of [[747,592],[1055,566],[1248,491],[1426,420],[7890,3920],[1560,5540],[6210,1215],[9300,2715]]){
    place(signImg,x,y,3,3)
  }
  scenery.sort((a,b)=>a.y-b.y)
}
