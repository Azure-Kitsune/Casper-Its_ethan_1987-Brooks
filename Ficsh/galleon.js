// The deck is composited over the existing ocean and island navigation view.
function makeGalleon(){
 const T=THREE,gl=new T.WebGLRenderer({alpha:true,antialias:true})
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(59,1,.05,500)
 const sun=new T.DirectionalLight(0xffe8bb,2.2),sky=new T.HemisphereLight(0xfff8ec,0xbfb0bb,1.5)
 sun.position.set(-4,9,6);scene.add(sun,sky)
 gl.localClippingEnabled=true
 gl.shadowMap.enabled=true
 gl.shadowMap.type=T.PCFSoftShadowMap
 sun.castShadow=true
 sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-14,right:14,top:15,bottom:-15,near:.1,far:42})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.035
 const oak=0x713917,pine=0xbf7b3e,iron=0x172232,gold=0xe5a642,rope=0x473128
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,14,10),tube=new T.CylinderGeometry(1,1,1,16)
 const materials=new Map()
 function mesh(shape,color,x,y,z,w,h,d,parent=scene){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial(
   color===oak||color===pine?{...marine.timber,color:color===oak?0xdab49b:0xffefd5}:
   color===gold?marine.metal:color===iron?{color,metalness:.65,roughness:.38,envMap:marine.envMap}:{color,roughness:.65}))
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
 const woodMap=marine.deck
 const surface=new T.MeshStandardMaterial({map:woodMap,bumpMap:woodMap,bumpScale:.023,roughness:.88})
 // Curved gunwales, broadside cannons, rigging and lanterns.
 const width=z=>5.1-.014*Math.min(z+2,0)**2
 const floor=new T.PlaneGeometry(26,10.2,52,1)
 const floorPos=floor.attributes.position
 for(let i=0;i<floorPos.count;i++){
  const z=floorPos.getX(i)-5
  floorPos.setXYZ(i,Math.sign(floorPos.getY(i))*width(z),0,z)
 }
 floor.computeVertexNormals()
 const planks=new T.Mesh(floor,surface);planks.receiveShadow=true;scene.add(planks)
 for(const z of [-18,8]){
  for(const y of [.23,.56,1.07])beam(oak,[-width(z),y,z],[width(z),y,z],.12)
  for(let j=-2;j<=2;j++)box(oak,width(z)*j/2,.57,z,.22,1.18,.22)
 }
 for(const side of [-1,1]){
  for(let j=0;j<13;j++){
   const z=8-j*2,x=side*width(z),nx=side*width(z-2)
   box(oak,x,.57,z,.23,1.14,.24)
   box(gold,x,1.17,z,.27,.11,.28)
   for(const y of [.15,.46,1.1])beam(y===1.1?pine:oak,[x,y,z],[nx,y,z-2],.14)
   if(j%3===0){
    pole(iron,x,1.54,z,.19,.66,.19)
    for(const cap of [1.27,1.81])pole(gold,x,cap,z,.24,.065,.24)
    for(let j=0;j<5;j++)pole(iron,x+.21*Math.sin(j*1.257),1.54,z+.21*Math.cos(j*1.257),.017,.53,.017)
    orb(iron,x,1.86,z,.21,.11,.21)
    pole(0xffd56b,x,1.54,z,.21,.49,.21).material.emissive.setHex(0xff941a)
   }
  }
  for(const z of [1,-4,-9]){
   const x=side*(width(z)-.84)
   for(const y of [.33,.56])box(oak,x,y,z,1.48,.215,.88)
   for(const sign of [-1,1]){
    box(pine,x,.73,z+sign*.38,1.3,.22,.12)
    for(const offset of [-.45,.45])orb(gold,x+offset,.72,z+sign*.45,.05,.05,.025)
   }
   for(const d of [-.51,.51])for(const k of [-.45,.45])
   {
    beam(iron,[x+k,.27,z+d-.09],[x+k,.27,z+d+.09],.26)
    beam(oak,[x+k,.27,z+d-.1],[x+k,.27,z+d+.1],.22)
    beam(gold,[x+k,.27,z+d-.12],[x+k,.27,z+d+.12],.072)
   }
   orb(iron,x-side,.82,z,.22,.31,.31)
   orb(gold,x-side*1.23,.78,z,.11,.11,.11)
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
 const fabric=new T.CanvasTexture(cloth);fabric.colorSpace=T.SRGBColorSpace
 let sailStyle=-1
 function weave(style){
  sailStyle=style
  const base=["#ece2cc","#fff2d9","#fffff5","#ffffff","#aae6ff","#fb6320","#713a98"][style]
  const gold=style===4?"#f1ffff":"#ffd575"
  brush.save()
  brush.fillStyle=base;brush.fillRect(0,0,1024,384)
  for(let i=0;i<1024;i+=64){brush.fillStyle="#63371c20";brush.fillRect(i,0,3,384)}
  brush.fillStyle=style===1?"#b08c60":gold
  brush.fillRect(0,355,1024,9);brush.fillRect(0,372,1024,4)
  brush.save();brush.translate(512,183)
  brush.fillStyle=gold;brush.strokeStyle=style===2?"#ac6822":gold
  brush.lineWidth=10;brush.lineJoin="round"
  function crest(points){
   brush.beginPath()
   for(const [x,y] of points)brush.lineTo(x,y)
   brush.closePath();brush.fill();brush.stroke()
  }
  if(style===2){
   crest([[-100,53],[-136,-73],[-60,-19],[0,-108],[60,-19],[136,-73],[100,53]])
   brush.fillStyle="#ab691e";brush.fillRect(-102,70,204,14)
  }else if(style===4){
   for(let i=0;i<6;i++){
    brush.rotate(Math.PI/3);brush.beginPath();brush.moveTo(0,0);brush.lineTo(0,-138)
    brush.moveTo(-42,-119);brush.lineTo(0,-76);brush.lineTo(42,-119);brush.stroke()
   }
  }else if(style===5){
   for(const side of [-1,1]){
    brush.save();brush.scale(side,1)
    crest([[0,123],[14,-22],[48,-62],[39,-10],[185,-117],[127,-21],[77,1],[135,-9],[80,42],[42,47]])
    brush.restore()
   }
  }else if(style===6){
   brush.fillStyle="#fff4db"
   crest([[0,125],[-95,33],[-106,-117],[-37,-57],[37,-57],[106,-117],[95,33]])
   brush.fillStyle=brush.strokeStyle="#8936a3"
   for(const side of [-1,1])crest([[side*17,34],[side*69,4],[side*54,34]])
   crest([[0,-48],[12,-17],[0,4],[-12,-17]])
  }
  brush.restore()
  if(marine.cloth.image?.width){
   brush.globalCompositeOperation="multiply"
   for(let i=0;i<3;i++)brush.drawImage(marine.cloth.image,i*342,0,342,384)
  }
  brush.restore()
  fabric.needsUpdate=true
 }
 if(!marine.cloth.image)marine.cloth.onUpdate=()=>{marine.cloth.onUpdate=null;sailStyle=-1}
 const sailGeo=new T.PlaneGeometry(11.6,3.65,32,10),points=sailGeo.attributes.position
 const sail=new T.Mesh(sailGeo,new T.MeshStandardMaterial({map:fabric,bumpMap:marine.cloth,bumpScale:.035,roughness:.94,side:T.DoubleSide}))
 sail.position.set(0,5.68,-11);scene.add(sail)
 // Batch fixed geometry once. Animated objects stay independent.
 for(const geometry of [cube,tube,sphere]){
  const objects=scene.children.filter(o=>o.geometry===geometry&&!o.material.emissive.getHex())
  if(!objects.length)continue
  // Keep material properties while batching the repeated rails and cannon parts.
  for(const material of new Set(objects.map(o=>o.material))){
   const parts=objects.filter(o=>o.material===material)
   const batch=new T.InstancedMesh(geometry,material,parts.length)
   parts.forEach((o,i)=>{o.updateMatrix();batch.setMatrixAt(i,o.matrix);scene.remove(o)})
   batch.castShadow=true;batch.receiveShadow=true;scene.add(batch)
  }
 }
 // The Pirate Galleon's dark canvas and extra rigging are unique to the starter ship.
 const pirateRig=new T.Group()
 scene.add(pirateRig)
 const blackCanvas=new T.MeshStandardMaterial({map:marine.cloth,color:0x37363b,
  bumpMap:marine.cloth,bumpScale:.04,roughness:.94,side:T.DoubleSide})
 const jollyRoger=blackCanvas.clone()
 jollyRoger.color.setHex(0xffffff)
 jollyRoger.map=pirateSailMap
 const standardSail=sail.material
 const topsails=[]
 function topsail(z,top,span,drop){
  beam(oak,[-span*.53,top,z],[span*.53,top,z],.096,pirateRig)
  const geo=new T.PlaneGeometry(span,drop,24,8)
  const canvas=new T.Mesh(geo,blackCanvas)
  canvas.position.set(0,top-drop/2,z)
  pirateRig.add(canvas)
  topsails.push(geo)
  for(const side of [-1,1]){
   beam(rope,[0,top+1.15,z],[side*span*.52,top,z],.032,pirateRig)
   beam(rope,[side*span*.49,top,z],[side*width(z),1.12,z+1],.027,pirateRig)
  }
 }
 topsail(-11,10.63,8.8,2.73)
 topsail(-16,9.9,7.6,2.1)
 topsail(-16,7.48,9.1,3.35)
 const pennant=new T.PlaneGeometry(3.2,1.08,20,4)
 const flag=new T.Mesh(pennant,jollyRoger)
 flag.position.set(-1.6,11.48,-11)
 pirateRig.add(flag)
 for(const side of [-1,1]){
  // Gunwale planks below the lanterns, with raised brass trim.
  for(let i=0;i<13;i++){
   const z=8-2*i,x=side*width(z),next=side*width(z-2)
   const distance=Math.hypot(2,x-next)
   const wall=box(oak,(x+next)/2,.4,z-1,.18,.8,distance+.02,pirateRig)
   wall.rotation.y=Math.atan2(x-next,2)
   beam(gold,[x,.79,z],[next,.79,z-2],.035,pirateRig)
  }
  beam(rope,[side*5,1.1,5],[0,11.8,-11],.04,pirateRig)
 }
 function trimPirateRig(t){
  for(const geo of topsails){
   const {position:p,uv}=geo.attributes
   for(let i=0;i<p.count;i++){
    const u=uv.getX(i),v=uv.getY(i)
    const fill=Math.sin(Math.PI*u)*(1-v)
    p.setY(i,(v-.5)*geo.parameters.height+.22*fill)
    p.setZ(i,.12+fill*(.64+.1*Math.sin(t*1.6+u*5))+.07*Math.sin(18*u+t)*(1-v))
   }
   p.needsUpdate=true
   geo.computeVertexNormals()
  }
  const {position:p,uv}=pennant.attributes
  for(let i=0;i<p.count;i++){
   const u=1-uv.getX(i)
   p.setZ(i,u*.31*Math.sin(u*8-t*4))
   p.setY(i,(uv.getY(i)-.5)*1.08+u*.09*Math.cos(u*7-t*3))
  }
  p.needsUpdate=true
  pennant.computeVertexNormals()
 }
 const fleet=buildFleet(scene)
 const strongbox=pirateChest(mesh,new T.Vector3(-2.87,.04,1.92),.28,true)
 strongbox.chest.scale.setScalar(1.28);scene.add(strongbox.chest)
 const wheel=new T.Group()
 wheel.position.set(0,1.02,4.25);scene.add(wheel)
 mesh(new T.TorusGeometry(.86,.08,8,44),oak,0,0,0,1,1,1,wheel)
 for(let j=0;j<8;j++){
  const a=j*Math.PI/4,x=Math.cos(a),y=Math.sin(a)
  beam(pine,[0,0,0],[x*1.14,y*1.14,0],.045,wheel)
  beam(gold,[x*.93,y*.93,0],[x*.99,y*.99,0],.072,wheel)
  orb(pine,x*1.13,y*1.13,0,.071,.071,.071,wheel)
  orb(gold,x*.86,y*.86,.06,.055,.055,.055,wheel)
 }
 mesh(new T.TorusGeometry(.855,.017,8,56),gold,0,0,.08,1,1,1,wheel)
 orb(gold,0,0,0,.22,.22,.12,wheel)
function pirate(i){
  const root=new T.Group(),coat=[0x8e1b1d,0x184656,0x5b293f,0x215442,0x392533][i]
  const skin=[0xb96f48,0xe0a074,0x874830][i%3],hair=[0x36221a,0x71351b,0x251817][i%3]
  const legs=[],arms=[],gun=i===1||i===3
  scene.add(root)
  const taper=(parent,color,x,y,z,top,bottom,h,depth=1)=>mesh(new T.CylinderGeometry(top,bottom,h,12),color,x,y,z,1,1,depth,parent)
  taper(root,coat,0,1.14,0,.293,.193,.48,.68)
  taper(root,coat,0,.82,0,.2,.305,.23,.74)
  pole(0x492916,0,.94,0,.253,.115,.18,root)
  box(gold,0,.94,.183,.112,.081,.025,root)
  box(hair,0,.94,.2,.076,.051,.013,root)
  orb(0xe6d5ae,0,1.25,.145,.105,.155,.055,root)
  beam(0x66361f,[-.18,1.39,.16],[.17,.99,.158],.042,root)
  for(const side of [-1,1]){
   beam(gold,[side*.18,1.37,.166],[side*.065,1.01,.177],.011,root)
   for(let n=0;n<4;n++)orb(gold,side*(.115+n*.02),1.03+n*.07,.17,.015,.016,.012,root)
  }
  pole(skin,0,1.425,0,.094,.17,.093,root)
  orb(skin,0,1.59,0,.165,.207,.174,root)
  orb(hair,0,1.47,.034,.171,.138,.153,root)
  orb(skin,0,1.56,.175,.036,.049,.047,root)
  orb(0x1f1011,0,1.495,.18,.056,.012,.013,root)
  beam(iron,[-.153,1.67,.095],[.149,1.57,.101],.012,root)
  for(const side of [-1,1]){
   orb(skin,side*.168,1.575,0,.032,.055,.031,root)
   orb(hair,side*.122,1.56,-.083,.076,.179,.087,root)
   orb(hair,side*.045,1.525,.176,.066,.02,.027,root).rotation.z=-side*.25
   if(side<0)orb(iron,-.067,1.61,.163,.054,.041,.017,root)
   else{
    orb(0xffefd2,.067,1.61,.158,.031,.016,.017,root)
    orb(0x1e1110,.065,1.61,.173,.013,.015,.008,root)
    beam(hair,[.023,1.634,.17],[.105,1.655,.146],.014,root)
   }
   const leg=new T.Group(),arm=new T.Group()
   leg.position.set(side*.115,.81,0);arm.position.set(side*.27,1.328,0)
   legs.push(leg);arms.push(arm);root.add(leg,arm)
   taper(leg,0x31313d,0,-.215,0,.118,.084,.44)
   taper(leg,0x3e2319,0,-.566,0,.103,.073,.38)
   pole(0x61351d,0,-.395,0,.113,.07,.113,leg)
   orb(0x2b201b,0,-.74,.052,.102,.076,.174,leg)
   orb(coat,0,0,0,.106,.106,.124,arm)
   taper(arm,coat,0,-.163,0,.098,.079,.32)
   beam(coat,[0,-.292,0],[0,-.525,.116],.071,arm)
   beam(gold,[0,-.46,.086],[0,-.497,.104],.085,arm)
   orb(skin,0,-.56,.134,.073,.085,.085,arm)
  }
  pole(0x9c201f,0,1.719,0,.188,.085,.185,root)
  taper(root,iron,0,1.83,0,.183,.23,.156)
  for(const sign of [-1,1]){
   box(iron,sign*.131,1.793,.078,.297,.132,.32,root).rotation.z=sign*.31
   box(gold,sign*.131,1.862,.078,.299,.018,.33,root).rotation.z=sign*.31
  }
  orb(0xfae3be,0,1.798,.246,.039,.044,.016,root)
  const hand=new T.Group()
  arms[1].add(hand);hand.position.set(0,-.56,.14)
  let flame
  if(gun){
   beam(oak,[0,-.15,-.07],[0,.07,.045],.051,hand)
   box(oak,0,.071,.198,.083,.078,.47,hand)
   beam(iron,[0,.135,-.053],[0,.135,.56],.052,hand)
   for(const z of [.07,.41,.544])beam(gold,[0,.135,z],[0,.135,z+.025],.058,hand)
   beam(gold,[-.04,.065,0],[-.073,.213,-.056],.022,hand)
   flame=orb(0xffac28,0,.135,.674,.15,.15,.27,hand)
   flame.material.emissive.setHex(0xff7211)
  }else{
   beam(oak,[0,-.17,0],[0,.16,0],.033,hand)
   beam(gold,[-.14,.12,0],[.14,.12,0],.027,hand)
   mesh(new T.TorusGeometry(.149,.015,6,15,Math.PI),gold,0,0,0,1,1,1,hand).rotation.z=-Math.PI/2
   const blade=new T.Shape()
   blade.moveTo(-.042,.14);blade.quadraticCurveTo(-.035,.75,.133,1.12)
   blade.quadraticCurveTo(.127,.65,.054,.14);blade.closePath()
   mesh(new T.ExtrudeGeometry(blade,{depth:.013,bevelThickness:.005,bevelSize:.008,bevelSegments:1}),0xdcedf5,0,0,0,1,1,1,hand)
   hand.rotation.z=-.49
  }
  root.traverse(o=>{if(o.isMesh)o.castShadow=true})
  return {root,legs,arms,hand,flame}
 }
 const crew=Array.from({length:5},(_,i)=>pirate(i))
 function project(obj,level){
  const p=new T.Vector3(0,level,0).applyMatrix4(obj.matrixWorld).project(eye)
  return {x:(1+p.x)*w/2,y:(1-p.y)*h/2,visible:p.z>=-1&&p.z<=1}
 }
 let lastW,lastH
 return function paint(t,light,raid,open,player){
  if(lastW!==w||lastH!==h){
   lastW=w;lastH=h;gl.setSize(w,h,false)
   eye.aspect=w/h;eye.fov=deckFov(eye.aspect);eye.updateProjectionMatrix()
  }
  if(player){
   eye.position.set(player.x,1.68+player.bob+.024*Math.sin(t*1.65),player.z)
   eye.rotation.set(player.pitch,player.yaw,0,"YXZ")
  }else{
   // Cast from beyond the forward mast, looking out over the bow rail.
   if(light.fromBow)eye.position.set(0,2.22+.035*Math.sin(t*1.6),-16.85)
   else eye.position.set(0,3.65+.055*Math.sin(t*1.6),8+(1-Math.min(1,eye.aspect))*5)
   // Match the projected horizon to the ocean canvas at every aspect ratio.
   const focal=h/(2*Math.tan(eye.fov*Math.PI/360))
   eye.rotation.set(Math.atan((light.horizon-h/2)/focal),0,0,"YXZ")
  }
  sun.intensity=1.35+light.daylight*1.45
  wheel.rotation.z=-boat.bank*.86;wheel.visible=!mode&&!lifting
  fleet(t,raid)
  const rival=raid?.target
  const pirate=s.boat===0&&!rival
  pirateRig.visible=pirate
  if(pirate)trimPirateRig(t)
  sail.material=pirate?jollyRoger:standardSail
  const style=rival?0:s.boat
  if(!pirate&&style!==sailStyle)weave(style)
  materials.get(oak).color.setHex(pirate?0x998784:0xdab49b)
  materials.get(pine).color.setHex(pirate?0xc5a583:0xffefd5)
  sail.material.color.setHex(rival?0xd34844:0xffffff)
  surface.color.setHex(rival?0x99544b:pirate?0xb2a19a:0xffffff)
  strongbox.lid.rotation.x=rival?0:open?-1.9:-.69
  strongbox.hoard.visible=!rival&&!!(s.cash||s.seaGems||Object.keys(s.jewels||{}).length)
  strongbox.hoard.scale.y=open?1:.96
  strongbox.syncLoot()
  for(let i=0;i<points.count;i++){
   const x=points.getX(i),y=points.getY(i)
   points.setZ(i,(1.84-y)*(.21+.08*Math.sin(t*2+x*1.3))+.47*Math.cos(x*.62))
  }
  points.needsUpdate=true;sailGeo.computeVertexNormals()
  crew.forEach(({root,legs,arms,hand,flame},i)=>{
   const p=raid?.enemies[i]
   root.visible=!!p&&p.hp>0&&p.delay<=0
   if(!root.visible)return
   const step=Math.sin(p.stride)*.44,wind=p.wind>0,fire=p.burst/.24
   root.position.set(p.x,Math.abs(step)*.07,p.z)
   root.rotation.y=p.angle
   root.rotation.z=p.flash>0?.18:0
   legs[0].rotation.x=step;legs[1].rotation.x=-step
   arms[0].rotation.x=-step*.73
   if(p.gun){
    arms[1].rotation.x=wind?-1.31:fire?-1.31-.35*fire:-.55+step*.35
    hand.rotation.x=-arms[1].rotation.x+(wind?-.05:fire?-.3*fire:.14)
    hand.rotation.y=wind?-.051:0
    flame.visible=fire>.45
   }else{
    arms[1].rotation.x=wind?-2.14:fire?-.65-fire*1.4:-.66+step*.6
    hand.rotation.x=-arms[1].rotation.x+(wind?-.36:fire?1.54-fire*1.65:.3)
    hand.rotation.z=wind?-.7:fire?.64-fire*1.3:-.5
   }
  })
  gl.render(scene,eye)
  ctx.drawImage(gl.domElement,0,0,w,h)
  if(raid)crew.forEach(({root},i)=>{
   if(!root.visible)return
   const top=project(root,2.16),feet=project(root,0)
   Object.assign(raid.enemies[i],{screenX:top.x,screenY:top.y,height:top.visible&&feet.visible?feet.y-top.y:0})
  })
  const chestPoint=project(strongbox.chest,.53)
  return chestPoint.visible?chestPoint:null
 }
}
