// Each lane rolls once at fishing odds. Salvage rolls leave the lane empty.
function reefSpecies(place){
 const local=place<homePorts?new Set([...grounds[place],...waters[place]]).size:atlasIds[place-homePorts].size
 const lanes=local+1+regionalSpecials.filter(item=>item.place===place).length
 return Array.from({length:lanes},()=>catchFish()).filter(id=>!salvage.has(id))
}

const seaLevel=5,waterDepth=50,seaFloor=seaLevel-waterDepth
// Roll positions once per dive, independently of the species and loot rolls.
function reefSpawns(ids,random=Math.random){
 const between=(a,b)=>a+(b-a)*random()
 const lanes=[-5,0,5]
 const gems=[9,22,35].map((depth,i)=>({
  id:null,lane:i,depth:depth+between(0,4),
  cx:lanes.splice(Math.floor(random()*lanes.length),1)[0]+between(-1,1),
  cz:between(-9,-5),phase:between(0,Math.PI*2)
 }))
 // Keep a fish in sight at entry and spread the rest across the water column.
 const spacing=33/Math.max(1,ids.length-1)
 const swimmers=ids.map((id,i)=>{
  const jitter=Math.min(1.5,spacing*.28)
  return {
   id,lane:i+3,depth:i?4+i*spacing+between(-jitter,jitter):between(3,5),
   cx:i?between(-3,3):between(-.5,.5),cz:i?between(-9,-5):between(-9,-8),radius:between(3,6),
   phase:i?between(0,Math.PI*2):between(-.12,.12),
   speed:between(.21,.36)
  }
 })
 return [...gems,...swimmers]
}
function buildHabitat(place,world,mesh,ball){
 const [stone,sand,leaf]=world3D.palettes[place]
 const [water,,surfaceTint]=diveColors[place]
 world.background=new THREE.Color(water)
 world.background.multiplyScalar(.72)
 world.fog=new THREE.FogExp2(world.background,.056)
 let seed=721+place
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 const rock=new THREE.IcosahedronGeometry(1,1)
 const floor=new THREE.PlaneGeometry(80,80,125,125)
 floor.rotateX(-Math.PI/2)
 const pos=floor.attributes.position
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i)
  pos.setY(i,.27*Math.sin(x*.7+z*.2)+.1*Math.sin(z*3+x)+random()*.07)
 }
 floor.computeVertexNormals()
 const bed=mesh(floor,sand,0,seaFloor,0,1,1,1)
 // Project shifting bands of refracted sunlight across the rippled seabed.
 const clock={value:0}
 bed.material.onBeforeCompile=shader=>{
  shader.uniforms.diveTime=clock
  shader.vertexShader="varying vec3 bedPos;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nbedPos=position;")
  shader.fragmentShader="varying vec3 bedPos; uniform float diveTime;\n"+shader.fragmentShader.replace("#include <color_fragment>",`
   #include <color_fragment>
   vec2 p=bedPos.xz*2.3;
   float t=diveTime*.72;
   p+=sin(p.yx*.88+t)*.71+cos(p.xy*1.75-t)*.32;
   float lines=abs(sin(p.x+t)+cos(p.y-t*.71)+.45*sin(p.x+p.y));
   vec2 a=bedPos.xz-vec2(-6.,-10.);
   vec2 b=bedPos.xz-vec2(7.,-9.);
   vec2 c=bedPos.xz-vec2(-5.,4.);
   float shade=exp(-pow(abs(a.x+.59*a.y)/3.4,2.)-a.y*a.y*.038)
    +exp(-pow(abs(b.x-.95*b.y)/3.2,2.)-b.y*b.y*.065)
    +exp(-c.x*c.x*.046-c.y*c.y*.32);
   float grit=fract(sin(dot(floor(bedPos.xz*115.),vec2(12.98,78.23)))*43758.);
   diffuseColor.rgb*=vec3(.72,.87,.95)*(.84+.16*grit)*(1.-.76*min(1.,shade));
   diffuseColor.rgb*=.69+.46*exp(-lines*9.)+.11*sin(p.x*4.);
  `)
 }
 bed.onBeforeRender=()=>{clock.value=performance.now()/1000}
 const ice=place===2||place===7
 const kelp=new THREE.InstancedMesh(new THREE.ConeGeometry(.09,1,5),new THREE.MeshLambertMaterial({color:leaf}),475)
 const blade=new THREE.Object3D()
 world.add(kelp)
 for(let i=0;i<95;i++){
  const x=random()*38-19,z=random()*36-25,r=.22+random()**3*1.4
  mesh(rock,stone,x,seaFloor,z,r*1.3,r*.74,r).rotation.y=random()*6
  if(ice&&i%4===0)mesh(rock,0xc4efff,x,6,z,3,1+random()*2,2)
  if(place===6&&i%6===0){
   const vent=mesh(rock,0xff5211,x,seaFloor+.4,z,1.2,.23,.44)
   vent.material.emissive.setHex(0xe63705)
  }
  for(let k=-2;k<=2;k++){
   const h=.44+random()*(place===8?2.8:1.1)
   blade.position.set(x+k*.13,seaFloor+.05+h*.4,z+.6)
   blade.scale.set(.7,h,1);blade.rotation.z=k*.2;blade.updateMatrix()
   kelp.setMatrixAt(i*5+k+2,blade.matrix)
  }
 }
 // Sloping island shelf beyond the open swimming area.
 for(let j=-8;j<=8;j++){
  mesh(rock,stone,j*2,seaFloor+3,-23+Math.sin(j)*2,3,5+random()*4,4)
  mesh(rock,sand,j*2,seaFloor+1,-20+Math.sin(j),3,2.3,3)
 }
 const wrecks=new THREE.Group()
 wrecks.position.y=seaFloor+5
 world.add(wrecks)
 const collisions=wreckCollisions()
 const {obstacles,holds}=wreckField(wrecks,place,random,collisions)
 const chests=holds.map(({position,angle})=>{
  const loot=pirateChest(mesh,position.add(wrecks.position),angle)
  world.add(loot.chest)
  return loot
 })
 // Keep climbable walls on either side of the view into the channel.
 for(let level=0;level<waterDepth;level+=6){
  for(let j=-3;j<=3;j++){
   if(!j)continue
   const x=Math.sign(j)*(6+Math.abs(j)*4)
   const z=-21+2*Math.sin(level+j)
   mesh(rock,stone,x,seaLevel-level,z,4+random(),5+random()*3,3+random()).rotation.y=random()
   if(j%2===0)mesh(rock,sand,x,seaLevel-level-2,z+2,3,.38,2.6)
  }
 }
 diveLandmarks(place,world,collisions)
 const ceiling=mesh(new THREE.PlaneGeometry(80,80),surfaceTint,0,seaLevel,0,1,1,1)
 ceiling.rotation.x=Math.PI/2
 ceiling.material.emissive.set(surfaceTint).multiplyScalar(.28)
 const bubbles=[]
 for(let i=0;i<100;i++)bubbles.push(mesh(ball,0xabffff,random()*32-16,seaFloor+random()*waterDepth,random()*30-22,.025,.025,.025))
 const drift=new Float32Array(15000)
 for(let i=0;i<drift.length;i+=3){
  drift[i]=random()*36-18;drift[i+1]=seaFloor+random()*waterDepth;drift[i+2]=random()*32-22
 }
 const dust=new THREE.BufferGeometry()
 dust.setAttribute("position",new THREE.BufferAttribute(drift,3))
 const plankton=new THREE.Points(dust,new THREE.PointsMaterial({size:.019,transparent:true,opacity:.48,color:0xb3efff,depthWrite:false}))
 world.add(plankton)
 ceiling.material.onBeforeCompile=shader=>{
  shader.uniforms.clock=clock
  shader.vertexShader="varying vec2 sea;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nsea=position.xy;")
  shader.fragmentShader="uniform float clock; varying vec2 sea;\n"+shader.fragmentShader.replace("#include <color_fragment>",`
   #include <color_fragment>
   vec2 q=sea+sin(sea.yx*1.3+clock*.64)*.45;
   float ripple=sin(q.x*5.+clock)+sin(q.y*8.+clock*.8)+.4*sin(q.x*17.+q.y*11.);
   diffuseColor.rgb*=.48+.32*ripple+.35*max(0.,sin(q.y+q.x*.5));
  `)
 }
 ceiling.onBeforeRender=bed.onBeforeRender
 for(const obj of world.children)if(obj.geometry===rock)collisions.addRock(obj)
 return {bubbles,obstacles,plankton,chests,moveDiver:collisions.move}
}

// Shallows, depths and surface light in port order.
const diveColors=[
 ['#237e78','#052824','#9bf6bf'], ['#168aa0','#10234c','#ffbc87'],
 ['#569ace','#0b2347','#c2e9ff'], ['#256779','#091c30','#ffcf87'],
 ['#059fac','#032944','#87ffec'], ['#488e78','#16302c','#ffe496'],
 ['#593c56','#210d22','#ff8960'], ['#328bbc','#062142','#9cfaff'],
 ['#255955','#071e2b','#acbcff'], ['#173d50','#0a1023','#59ffcf'],
 ['#416574','#101c29','#e2fdda'], ['#9658ad','#310f4a','#ffbddd'],
 ['#168fce','#05265b','#bfffff']
]

// Batch the scenery along the island wall by shape, keeping the central swim path open.
function diveLandmarks(place,world,collisions){
 const batches=new Map(),part=new THREE.Object3D()
 function piece(kind,color,x,y,z,w,h,d,angle=0){
  part.position.set(x,y,z)
  part.rotation.z=angle
  part.scale.set(w,h,d)
  part.updateMatrix()
  if(!batches.has(kind))batches.set(kind,[])
  batches.get(kind).push([part.matrix.clone(),color])
  if(kind==='beam')collisions.add(part.matrix,false)
 }
 for(let row=0;row<6;row++)for(let side=-1;side<=1;side+=2){
  const x=side*(6+1.6*Math.sin(row*4+side)),y=1-row*7,z=-13.6+Math.sin(row+side)
  const beam=(c,a,b,w,h,r=0)=>piece('beam',c,x+a,y+b,z,w,h,.48,r)
  const orb=(c,a,b,r)=>piece('orb',c,x+a,y+b,z+.25,r,r,r)
  switch(place){
   case 0: // Waving kelp fronds
    for(let j=-3;j<=3;j++)for(let k=0;k<6;k++){
     const a=j*.49+.43*Math.sin(k+j),b=k*.97-3
     piece('orb',j%2?0x669339:0x99be52,x+a,y+b,z,.24,1,.09,.42*Math.cos(k+j))
    }
    break
   case 1: case 4: // Branching coral and broad table coral
    for(let j=-3;j<=3;j++){
     const a=j*.52,h=3.8-Math.abs(j)*.6
     piece('orb',place===1?0xff7459:0xf4b156,x+a,y-2,z,.22,h*.69,.21,-j*.22)
     if(place===4)piece('orb',0xff9778,x+a*1.45,y-2+h*.55,z,1,.22,1)
     else for(let k=-1;k<=1;k+=2)piece('orb',0xffad81,x+a*1.6+k*.24,y-2+h*.54,z,.13,.68,.14,-k*.55)
    }
    break
   case 2: case 7:
    for(let j=-2;j<=2;j++)piece('spire',j%2?0x85dfff:0xe0ffff,x+j,y,z,1.5,4+3*Math.abs(Math.cos(j+row)),1.7,place===2?j*.17:Math.PI+j*.08)
    break
   case 3: case 9: // Harbor pilings and broken masts
    beam(0x543421,0,0,.65,8,place===3?0:side*.42)
    beam(0xab7448,0,1,5,.36,place===3?0:side*.42)
    if(place===3)beam(0x795133,0,0,.38,6,side*.67)
    else for(let j=-2;j<=2;j++)orb(0x76ffcd,j*.84,1+j*side*.38,.15)
    break
   case 5:
    for(let j=0;j<5;j++)beam(j%2?0xe6ac68:0xc47c47,0,j*1.4-3,6-j*.77,1.46,.045*side)
    break
   case 6:
    for(let j=-2;j<=2;j++){
     const h=4+2*Math.sin(row+j)
     beam(0x302535,j,-3+h/2,1,h)
     beam(0xff581a,j,h-3,1,.18)
    }
    break
   case 8:
    for(let j=-2;j<=2;j++)beam(0x513d30,j*.65,-.5,.36,5,j*.31)
    beam(0x47362b,0,3,1,3)
    break
   case 10:
    for(const a of [-2,2])beam(0x435962,a,0,.18,7)
    for(let k=-3;k<=3;k+=2){
     beam(0xa3b4ad,0,k,4.2,.16)
     for(let j=-2;j<=2;j++)beam([0xfd9843,0x44bfa2,0xd74347][(j+row+2)%3],j*.7,k+.56,.56,.93)
    }
    break
   case 11:
    beam(0xfff5db,0,-2,.3,4)
    orb(0xff538d,0,1,2)
    for(let j=0;j<22;j++){
     const r=.08*j
     piece('orb',0xffead7,x+r*Math.cos(j*.47),y+1+r*Math.sin(j*.47),z+.25+Math.sqrt(4-r*r),.29,.29,.29)
    }
    break
   case 12:
    beam(0x66dfff,0,-1,2,4)
    beam(0xc4ffff,0,-1,2.04,1.3)
    beam(0x2872df,0,1.4,.84,.8)
    for(let j=0;j<8;j++)orb(0xafffff,Math.sin(j)*.55,2+j*.42,.09+j*.024)
  }
 }
 for(const [kind,items] of batches){
  const geometry=kind==='beam'?new THREE.BoxGeometry():kind==='spire'?new THREE.ConeGeometry(.5,1,5):new THREE.IcosahedronGeometry(1,1)
  const group=new THREE.InstancedMesh(geometry,new THREE.MeshLambertMaterial(),items.length)
  items.forEach(([matrix,color],i)=>{group.setMatrixAt(i,matrix);group.setColorAt(i,new THREE.Color(color))})
  world.add(group)
 }
}
