// The deck is composited over the existing ocean and island navigation view.
function makeGalleon(){
 const T=THREE,gl=new T.WebGLRenderer({alpha:true,antialias:true})
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(59,1,.05,90)
 const sun=new T.DirectionalLight(0xffe8bb,2.2),sky=new T.HemisphereLight(0xfff8ec,0xbfb0bb,1.5)
 sun.position.set(-4,9,6);scene.add(sun,sky)
 const oak=0x713917,pine=0xbf7b3e,iron=0x172232,gold=0xe5a642,rope=0x473128
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,14,10),tube=new T.CylinderGeometry(1,1,1,16)
 const materials=new Map()
 function mesh(shape,color,x,y,z,w,h,d,parent=scene){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.65}))
  const obj=new T.Mesh(shape,materials.get(color))
  obj.position.set(x,y,z);obj.scale.set(w,h,d);parent.add(obj);return obj
 }
 const box=(...args)=>mesh(cube,...args),orb=(...args)=>mesh(sphere,...args)
 const pole=(...args)=>mesh(tube,...args)
 function beam(color,a,b,r,parent=scene){
  const v=new T.Vector3(...a),u=new T.Vector3(...b),m=v.clone().lerp(u,.5)
  const part=pole(color,m.x,m.y,m.z,r,v.distanceTo(u),r,parent)
  part.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.sub(v).normalize())
  return part
 }
 // Curved gunwales, broadside cannons, rigging and lanterns.
 const width=z=>5.1-.014*Math.min(z+2,0)**2
 for(let i=0;i<52;i++){
  const z=7.75-i*.5
  box([0xad6c3c,0x905127,0xa05c30,0xbe7943,0x9c5827][i%5],0,-.14,z,width(z)*2,.28,.49)
 }
 for(const side of [-1,1]){
  for(let j=0;j<13;j++){
   const z=8-j*2,x=side*width(z),nx=side*width(z-2)
   box(oak,x,.57,z,.23,1.14,.24)
   box(gold,x,1.17,z,.27,.11,.28)
   for(const y of [.15,.46,1.1])beam(y===1.1?pine:oak,[x,y,z],[nx,y,z-2],.14)
   if(j%3===0){
    pole(iron,x,1.54,z,.19,.66,.19)
    pole(0xffd56b,x,1.54,z,.21,.49,.21).material.emissive.setHex(0xff941a)
   }
  }
  for(const z of [1,-4,-9]){
   const x=side*(width(z)-.84)
   box(0x76251c,x,.46,z,1.4,.52,.88)
   for(const d of [-.51,.51])for(const k of [-.45,.45])
    beam(iron,[x+k,.27,z+d-.09],[x+k,.27,z+d+.09],.26)
   beam(iron,[x-side,.82,z],[x+side*1.64,1.28,z],.31)
   for(const u of [-.65,.65,1.45])beam(gold,[x+side*u,1+.17*u,z],[x+side*(u+.08),1.014+.17*u,z],.335)
  }
  for(const z of [4,1,-2,-5,-8,-11,-14])beam(rope,[side*width(z),1,z],[0,10,-11],.032)
  for(let i=0;i<10;i++){
   const v=i*.064
   beam(rope,[side*width(-2)*(1-v),1+9*v,-2-9*v],[side*width(1)*(1-v),1+9*v,1-12*v],.027)
  }
 }
 for(const z of [-11,-16]){
  pole(oak,0,6,z,.23,12,.23)
  for(const y of [.3,1,5.9,8.7])pole(gold,0,y,z,.265,.14,.265)
  beam(oak,[-6,7.5,z],[6,7.5,z],.13)
 }
 // Wind-filled canvas with a stitched black and gold pennant.
 const cloth=document.createElement("canvas");cloth.width=1024;cloth.height=384
 const brush=cloth.getContext("2d")
 brush.fillStyle="#ede1bd";brush.fillRect(0,0,1024,384)
 for(let i=0;i<1024;i+=64){brush.fillStyle="#8b542620";brush.fillRect(i,0,3,384)}
 brush.fillStyle="#701d22";brush.fillRect(0,345,1024,26)
 brush.fillStyle="#141929";brush.fillRect(371,0,282,344)
 brush.strokeStyle="#ffcf64";brush.lineWidth=9;brush.strokeRect(380,-10,264,343)
 brush.translate(512,170);brush.fillStyle="#fff1cb";brush.strokeStyle="#fff1cb"
 for(const a of [-.56,.56]){
  brush.save();brush.rotate(a);brush.fillRect(-108,44,216,14)
  for(const u of [-108,108])for(const v of [43,59]){brush.beginPath();brush.arc(u,v,11,0,7);brush.fill()}
  brush.restore()
 }
 brush.beginPath();brush.arc(0,-34,72,0,7);brush.fill();brush.fillRect(-42,0,84,65)
 brush.fillStyle="#141929"
 for(const u of [-31,31]){brush.beginPath();brush.arc(u,-28,19,0,7);brush.fill()}
 for(const u of [-22,0,22])brush.fillRect(u-3,37,6,30)
 const fabric=new T.CanvasTexture(cloth);fabric.colorSpace=T.SRGBColorSpace
 const sailGeo=new T.PlaneGeometry(11.6,3.65,32,10),points=sailGeo.attributes.position
 const sail=new T.Mesh(sailGeo,new T.MeshLambertMaterial({map:fabric,side:T.DoubleSide}))
 sail.position.set(0,5.68,-11);scene.add(sail)
 // Batch fixed geometry once. Animated objects stay independent.
 for(const geometry of [cube,tube,sphere]){
  const objects=scene.children.filter(o=>o.geometry===geometry&&!o.material.emissive.getHex())
  if(!objects.length)continue
  const batch=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({roughness:.72}),objects.length)
  objects.forEach((o,i)=>{o.updateMatrix();batch.setMatrixAt(i,o.matrix);batch.setColorAt(i,o.material.color);scene.remove(o)})
  scene.add(batch)
 }
 const strongbox=pirateChest(mesh,new T.Vector3(-2.87,.04,1.92),.28,true)
 strongbox.chest.scale.setScalar(1.28);scene.add(strongbox.chest)
 const wheel=new T.Group()
 wheel.position.set(0,1.02,4.25);scene.add(wheel)
 mesh(new T.TorusGeometry(.86,.08,8,44),oak,0,0,0,1,1,1,wheel)
 for(let j=0;j<8;j++){
  const a=j*Math.PI/4,x=Math.cos(a),y=Math.sin(a)
  beam(pine,[0,0,0],[x*1.14,y*1.14,0],.045,wheel)
  orb(gold,x*.86,y*.86,.06,.055,.055,.055,wheel)
 }
 orb(gold,0,0,0,.22,.22,.12,wheel)
 function pirate(i){
  const root=new T.Group(),coat=[0x9a1824,0x1e4c61,0x632645][i%3],skin=[0xaf623b,0xe2a273,0x784027][i%3]
  const legs=[],arms=[]
  scene.add(root)
  pole(coat,0,1.01,0,.32,.76,.24,root)
  pole(iron,0,.86,0,.35,.13,.265,root)
  box(gold,0,.86,.27,.13,.1,.05,root)
  orb(skin,0,1.66,0,.275,.32,.26,root)
  orb(0x382421,0,1.47,.07,.27,.21,.23,root)
  for(const side of [-1,1]){
   const leg=new T.Group(),arm=new T.Group()
   leg.position.set(side*.16,.73,0);arm.position.set(side*.35,1.29,0)
   legs.push(leg);arms.push(arm);root.add(leg,arm)
   pole(0x262338,0,-.34,0,.125,.63,.13,leg)
   box(0x321d14,0,-.62,.065,.25,.22,.38,leg)
   pole(coat,0,-.25,0,.11,.53,.11,arm)
   orb(skin,0,-.55,0,.115,.125,.115,arm)
   orb(iron,side*.105,1.69,.246,side<0?.088:.034,side<0?.078:.04,.03,root)
  }
  pole(0xb71a25,0,1.86,0,.297,.14,.275,root)
  pole(iron,0,1.99,0,.31,.22,.29,root)
  for(const sign of [-1,1]){
   box(iron,sign*.2,1.94,.12,.5,.19,.53,root).rotation.z=sign*.32
   box(gold,sign*.2,2.04,.12,.49,.028,.54,root).rotation.z=sign*.32
  }
  beam(gold,[-.16,-.55,.1],[.16,-.55,.1],.035,arms[1])
  beam(0xd5e9ec,[0,-.55,.1],[.19,-.58,.94],.048,arms[1])
  return {root,legs,arms}
 }
 const crew=Array.from({length:5},(_,i)=>pirate(i))
 function project(obj,level){
  const p=new T.Vector3(0,level,0).applyMatrix4(obj.matrixWorld).project(eye)
  return {x:(1+p.x)*w/2,y:(1-p.y)*h/2}
 }
 let lastW,lastH
 return function paint(t,light,raid,open){
  sail.material.color.setHex(catalog.boat[s.boat][3]?.sail??0xffffff)
  if(lastW!==w||lastH!==h){
   lastW=w;lastH=h;gl.setSize(w,h,false)
   eye.aspect=w/h;eye.fov=Math.max(59,Math.min(99,75/eye.aspect));eye.updateProjectionMatrix()
  }
  const narrow=Math.min(1,eye.aspect)
  eye.position.set(0,3.65+.055*Math.sin(t*1.6),8+(1-narrow)*5)
  eye.rotation.set(raid?-.34:-.215,0,.009*Math.sin(t*1.5)+boat.bank*.025)
  sun.intensity=1.35+light.daylight*1.45
  wheel.rotation.z=-boat.bank*.86;wheel.visible=!raid&&!mode&&!lifting
  strongbox.lid.rotation.x=open?-1.9:-.69
  strongbox.hoard.visible=!!(s.cash||s.seaGems||Object.keys(s.jewels||{}).length)
  strongbox.hoard.scale.y=.87
  strongbox.syncLoot()
  for(let i=0;i<points.count;i++){
   const x=points.getX(i),y=points.getY(i)
   points.setZ(i,(1.84-y)*(.21+.08*Math.sin(t*2+x*1.3))+.47*Math.cos(x*.62))
  }
  points.needsUpdate=true
  crew.forEach(({root,legs,arms},i)=>{
   const p=raid?.enemies[i]
   root.visible=!!p&&p.hp>0&&p.progress>=0
   if(!root.visible)return
   const u=Math.min(1,p.progress),side=i%2?1:-1
   const step=Math.sin(9*t+i)*.47*(1-Math.floor(u))
   root.position.set(side*(3.3-u*2.6)*narrow-.68*u,Math.abs(step)*.14,-7+u*8.1)
   root.rotation.y=-side*.25-.85*Math.max(0,u-.78)*4
   root.rotation.z=p.flash>0?.18:0
   legs[0].rotation.x=step;legs[1].rotation.x=-step
   arms[0].rotation.x=-step;arms[1].rotation.x=u===1?Math.sin(t*6)*.75:step-.48
  })
  gl.render(scene,eye)
  ctx.drawImage(gl.domElement,0,0,w,h)
  if(raid)crew.forEach(({root},i)=>{
   if(!root.visible)return
   const top=project(root,2.16),feet=project(root,0)
   Object.assign(raid.enemies[i],{x:top.x,y:top.y,height:feet.y-top.y})
  })
  return project(strongbox.chest,.53)
 }
}
