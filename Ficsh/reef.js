let sound, song, beat=0, musicOn=true, endDive=()=>{}
function playMusic(active){
 clearInterval(song)
 if(!active||!musicOn||!window.AudioContext)return
 sound??=new AudioContext()
 sound.resume()
 function note(pitch,length,volume){
  const wave=sound.createOscillator(),gain=sound.createGain(),t=sound.currentTime
  wave.frequency.value=220*2**(pitch/12)
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(volume,t+.05)
  gain.gain.exponentialRampToValueAtTime(.0001,t+length)
  wave.connect(gain).connect(sound.destination)
  wave.start(t);wave.stop(t+length)
 }
 function pulse(){
  const root=[0,-5,-8,-3][beat>>3]
  if(beat%4===0)note(root-12,2,.065)
  if(beat%8!==7)note(root+[12,19,24,19,15,22,19][beat%8],1.3,mode==="dive"?.026:.045)
  beat=(beat+1)%32
 }
 pulse();song=setInterval(pulse,370)
}
$("music").onclick=()=>{
 musicOn=!musicOn
 $("music").textContent=musicOn?"♫ Music on":"♫ Music off"
 playMusic(musicOn)
 if(!musicOn)sound?.suspend()
}
window.addEventListener("keydown",e=>{
 if(e.key.toLowerCase()!=="m"||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return
 $("music").click()
})
$("submerge").onclick=()=>{if(!mode)$("scuba").click()}

let reefRenderer
function diveClimb(signal,held){
 const button=$("climb"),opts={signal}
 let pointer=null
 function release(){
  pointer=null
  button.classList.remove("climbing")
 }
 button.addEventListener("pointerdown",e=>{
  if(pointer!==null||e.button!==0)return
  e.preventDefault()
  button.setPointerCapture(e.pointerId)
  pointer=e.pointerId
 },opts)
 for(const type of ["pointerup","pointercancel","lostpointercapture"]){
  button.addEventListener(type,e=>{if(e.pointerId===pointer)release()},opts)
 }
 window.addEventListener("blur",release,opts)
 signal.addEventListener("abort",release,{once:true})
 return ()=>{
  const active=pointer!==null||held.has("KeyE")
  button.classList.toggle("climbing",active)
  return active
 }
}
function diveMouse(canvas,signal,move){
 const locked=()=>document.pointerLockElement===canvas
 const opts={signal}
 let pending=false,released=false,blocked=!canvas.requestPointerLock
 function failed(){
  pending=false
  released=false
  blocked=true
  canvas.style.cursor="crosshair"
 }
 function request(){
  if(blocked||pending||locked()||signal.aborted)return
  pending=true
  try{
   canvas.requestPointerLock()?.catch(failed)
  }catch{failed()}
 }
 document.addEventListener("pointerlockerror",failed,opts)
 document.addEventListener("pointerlockchange",()=>{
  pending=false
  released=!locked()
  if(!released)blocked=false
  canvas.style.cursor=released?"pointer":"none"
 },opts)
 document.addEventListener("mousemove",e=>{
  if(locked())move(e.movementX,e.movementY)
 },opts)
 document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&locked())document.exitPointerLock()
 },opts)
 signal.addEventListener("abort",()=>{
  if(locked())document.exitPointerLock()
 },{once:true})
 if(matchMedia("(any-pointer: fine)").matches)request()
 return {
  locked,
  freeAim:()=>!pending&&!locked()&&!released,
  resume(e){
   if(e.pointerType!=="mouse"||locked())return false
   request()
   return pending||released
  },
  hint:()=>locked()?" | Esc unlock":released?" | Click to lock mouse":blocked?" | Drag to aim":""
 }
}
let diveGun=diveGuns[0]
function equipDiveGuns(signal){
 const menu=document.createElement("select")
 menu.id="diveGun"
 menu.setAttribute("aria-label","Diving fish gun")
 diveGuns.forEach(({name,trait,immunityBonus},i)=>{
  const locked=!gunAvailable(i)
  const hint=immunityBonus?"Buy or equip Kitsune set":"Buy in Fish guns"
  const option=new Option((i+1)+" · "+name+" · "+(locked?hint:trait),i)
  option.disabled=locked
  menu.add(option)
 })
 function choose(i){
  if(!gunAvailable(i))return
  diveGun=diveGuns[i]
  menu.selectedIndex=i
  menu.style.borderColor=diveGun.color
  if(s.gun!==i){s.gun=i;draw()}
 }
 choose(gunAvailable(s.gun)?s.gun:0)
 menu.onchange=()=>{choose(menu.selectedIndex);menu.blur()}
 $("dive").append(menu)
 window.addEventListener("keydown",e=>{
  if(!e.ctrlKey&&!e.altKey&&!e.metaKey&&/^[1-4]$/.test(e.key))choose(Number(e.key)-1)
 },{signal})
 signal.addEventListener("abort",()=>menu.remove(),{once:true})
}
// Check the center first, then sample outward only when firing.
function diveShot(find){
 const direct=find(0,0)
 if(direct)return direct
 for(let radius=14;radius<=diveGun.assist;radius+=14){
  for(let i=0;i<8;i++){
   const angle=i*Math.PI/4
   const hit=find(radius*Math.cos(angle),radius*Math.sin(angle))
   if(hit)return hit
  }
 }
}
function startDive(){
 if(!world3D||!window.THREE)return startFlatDive()
 try{
  reefRenderer??=new THREE.WebGLRenderer({antialias:true})
  if(reefRenderer.getContext().isContextLost())return startFlatDive()
 }catch{return startFlatDive()}
 change("dive","")
 keys.clear()
 const box=$("dive"),hud=document.createElement("canvas"),pen=hud.getContext("2d")
 hud.style.cssText="position:absolute;inset:0"
 box.append(reefRenderer.domElement,hud)
 const world=new THREE.Scene(),camera=new THREE.PerspectiveCamera(65,1,.05,70)
 world.add(new THREE.HemisphereLight(0xcfffff,0x205076,1.2))
 const sun=new THREE.DirectionalLight(0xfffadd,1)
 sun.position.set(-6,12,4);world.add(sun)
 const ball=new THREE.SphereGeometry(1,16,10),materials=new Map()
 function mesh(shape,color,x,y,z,w,h,d,parent=world){
  if(!materials.has(color))materials.set(color,new THREE.MeshLambertMaterial({color}))
  const obj=new THREE.Mesh(shape,materials.get(color))
  obj.scale.set(w,h,d);obj.position.set(x,y,z);parent.add(obj)
  return obj
 }
 const {bubbles,obstacles,plankton,chests,moveDiver}=buildHabitat(s.place,world,mesh,ball)
 const panorama=surroundDive(world,s.place)
 const inSub=s.boat===submarineId
 const shallow=world.background.clone(),deep=new THREE.Color(diveColors[s.place][1])
 const lamp=new THREE.SpotLight(0xc9efff,65,18,.69,.84,1.65)
 lamp.target.position.set(0,0,-1)
 camera.add(lamp,lamp.target);world.add(camera)
 const targets=[],gemShape=new THREE.OctahedronGeometry(1)
 materials.set(0x48fffc,new THREE.MeshStandardMaterial({...marine.gem,color:0x48fffc,emissive:0x064b51}))
 const bodies=[]
 for(const spawn of reefSpawns(reefSpecies(s.place))){
  const {id}=spawn,obj=new THREE.Group()
  world.add(obj);targets.push(obj)
  obj.userData=spawn
  if(id===null)mesh(gemShape,0x48fffc,0,0,0,.45,.68,.45,obj)
  else{
   const model=swimmingBody(id)
   bodies.push(model.geometry)
   model.scale.setScalar(/shark|marlin|squid|sturgeon|baiji|sea cow|vaquita|manta/i.test(fish[id].name)?3.2:/minnow|pupfish|shrimp|sprat/i.test(fish[id].name)?.84:1.65)
   obj.add(model)
  }
 }
 const held=new Set(),diver=new THREE.Vector3(),velocity=new THREE.Vector3(),wish=new THREE.Vector3()
 let previousTime=0,heading=0
 let pitch=0,touch=null,shot=-Infinity,message=""
 const ray=new THREE.Raycaster(),start=performance.now(),events=new AbortController()
 const climbing=diveClimb(events.signal,held)
 const limit=Math.PI/2-.01
 const mouse=diveMouse(hud,events.signal,(dx,dy)=>{
  heading-=dx*.0025
  pitch=THREE.MathUtils.clamp(pitch-dy*.0025,-limit,limit)
 })
 // With no pointer lock, each drag continues from the previous viewing angle.
 function aim(e){
  if(touch?.id!==e.pointerId||mouse.locked())return
  const dx=e.clientX-touch.x,dy=e.clientY-touch.y
  if(Math.hypot(dx,dy)<6&&!touch.drag)return
  touch.drag=true
  heading=touch.heading-dx*Math.PI/innerWidth
  pitch=THREE.MathUtils.clamp(touch.pitch-dy*Math.PI/innerHeight,-limit,limit)
 }
 equipDiveGuns(events.signal)
 function target(dx=0,dy=0){
  ray.setFromCamera({x:2*dx/innerWidth,y:-2*dy/innerHeight},camera)
  ray.far=30
  const hit=ray.intersectObjects(targets,true).find(({object,uv})=>{
   const mask=object.geometry.userData.mask
   if(!mask)return true
   const {w,h,rgba}=mask
   return rgba[4*(Math.round(uv.x*(w-1))+w*Math.round(uv.y*(h-1)))+3]>0
  })
  if(!hit)return
  ray.far=hit.distance
  if(!ray.intersectObjects(obstacles,false).length)return hit.object.parent
 }
 function nearbyChest(){
  return chests.find(item=>!item.opened&&camera.position.distanceToSquared(item.chest.position)<2.6**2)
 }
 const {openChest,openButton,surface,collect,counts}=diveRewards(nearbyChest)
 let cooldown=0
 function fire(){
  if(performance.now()-shot<cooldown)return
  cooldown=diveGun.delay
  shot=performance.now()
  const obj=diveShot(target)
  message="Miss"
  if(!obj)return
  world.remove(obj);targets.splice(targets.indexOf(obj),1)
  message=collect(obj.userData.id)
 }
 const opts={signal:events.signal}
 reefRenderer.domElement.addEventListener("webglcontextlost",e=>{
  e.preventDefault()
  surface()
  say("Graphics interrupted. Your loot is saved. Dive again to continue in 2D.")
 },opts)
 hud.addEventListener("pointermove",aim,opts)
 hud.addEventListener("pointerdown",e=>{
  if(e.button!==0||mouse.resume(e))return
  if(e.pointerType==="mouse"&&mouse.locked())return fire()
  if(!e.isPrimary)return
  hud.setPointerCapture(e.pointerId)
  touch={id:e.pointerId,x:e.clientX,y:e.clientY,heading,pitch}
 },opts)
 hud.addEventListener("pointerup",e=>{
  if(touch?.id!==e.pointerId)return
  if(!touch.drag)fire()
  touch=null
 },opts)
 hud.addEventListener("pointercancel",()=>{touch=null},opts)
 window.addEventListener("keydown",e=>{
  const lookKey=e.key==="ArrowUp"||e.key==="ArrowDown"?e.key:e.code
  if(lookKey==="ArrowUp"||lookKey==="ArrowDown"){
   e.preventDefault()
   if(!e.repeat)pitch=THREE.MathUtils.clamp(pitch+(lookKey==="ArrowUp"?.085:-.085),-limit,limit)
   held.add(lookKey)
   return
  }
  if(["KeyW","KeyA","KeyS","KeyD","KeyE","ShiftLeft","ShiftRight","ArrowLeft","ArrowRight"].includes(e.code)){
   e.preventDefault();held.add(e.code)
  }
  if(e.code==="Space"){
   e.preventDefault()
   $("surface").click()
  }
  if(e.key.toLowerCase()==="f"&&!e.repeat)openChest()
  if(e.key.toLowerCase()==="x"&&!e.repeat)fire()
 },opts)
 window.addEventListener("keyup",e=>{held.delete(e.code);held.delete(e.key)},opts)
 window.addEventListener("blur",()=>held.clear(),opts)
 endDive=()=>{
  openButton.hidden=true;openButton.onclick=null
  $("surface").onclick=null
  events.abort();hud.remove();reefRenderer.domElement.remove()
  const shapes=new Set()
  world.traverse(o=>{if(o.geometry)shapes.add(o.geometry);if(o.isInstancedMesh){o.dispose();o.material.dispose()}})
  for(const shape of new Set([...shapes,...bodies,gemShape]))shape.dispose()
  plankton.material.dispose()
  panorama.dispose()
  materials.forEach(m=>m.dispose())
  reefRenderer.renderLists.dispose()
  endDive=()=>{}
 }
 function animate(now){
  const t=(now-start)/1000,w=innerWidth,h=innerHeight
  const air=Math.ceil(600+(titlePower.air||0)-t)
  if(air<=0)return surface()
  if(hud.width!==w||hud.height!==h||!t){
   hud.width=w;hud.height=h;reefRenderer.setSize(w,h)
   camera.aspect=w/h;camera.updateProjectionMatrix()
  }
  const dt=Math.min(.08,t-previousTime)
  previousTime=t
  heading+=(held.has("ArrowLeft")-held.has("ArrowRight"))*dt*1.9
  pitch=THREE.MathUtils.clamp(pitch+(held.has("ArrowUp")-held.has("ArrowDown"))*dt*1.9,-limit,limit)
  camera.rotation.set(pitch,heading,0,"YXZ")
  const side=held.has("KeyD")-held.has("KeyA"),forward=held.has("KeyW")-held.has("KeyS")
  wish.set(0,0,-forward).applyQuaternion(camera.quaternion)
  wish.x+=side*Math.cos(heading);wish.z-=side*Math.sin(heading)
  const climb=climbing()
  if(climb)wish.y=1
  else wish.y-=Number(held.has("ShiftLeft")||held.has("ShiftRight"))
  velocity.lerp(wish.clampLength(0,1).multiplyScalar(inSub?7.5:4.5),1-Math.exp(-6*dt))
  moveDiver(diver,velocity,dt,inSub ? .65 : .34,climb)
  camera.position.copy(diver)
  camera.position.y=Math.min(3.7,diver.y+3.6*Math.exp(-t*2)+.065*Math.sin(t*2))
  const depth=seaLevel-camera.position.y
  const darkness=THREE.MathUtils.smoothstep(depth,3,waterDepth)
  panorama.shade(darkness)
  world.background.copy(shallow).lerp(deep,darkness)
  world.fog.color.copy(world.background)
  sun.intensity=1-.78*darkness
  lamp.intensity=inSub?35+darkness*115:darkness*65
  plankton.position.set(Math.sin(t*.21)*1.35,.48*Math.sin(t*.32),Math.cos(t*.18))
  bubbles.forEach((b,i)=>b.position.y=seaFloor+(t*.9+i*3.73)%waterDepth)
  for(const obj of targets){
   const {id,lane:i,cx,cz,depth:homeDepth,radius,phase:startPhase,speed}=obj.userData
   if(id===null){
    obj.position.set(cx,seaLevel-homeDepth+.14*Math.sin(t+startPhase),cz)
    obj.rotation.y=t+startPhase
    continue
   }
   const phase=startPhase+t*speed
   obj.position.set(cx+Math.sin(phase)*radius,
    seaLevel-homeDepth+.55*Math.sin(t*.62+startPhase),cz+Math.cos(phase)*1.45)
   obj.rotation.y=Math.atan2(-1.45*Math.sin(phase),-radius*Math.cos(phase))
   obj.rotation.z=-.085*Math.cos(t+i)
   const geo=obj.children[0].geometry,points=geo.attributes.position
   const beat=t*(4.1+i%4*.66)+i
   for(let k=0;k<points.count;k++){
    const u=points.getX(k)+.5
    const bend=.125*u*u*u*Math.sin(beat-u*5.8)
    points.setZ(k,geo.userData.rest[k*3+2]+bend)
   }
   points.needsUpdate=true
  }
  openButton.hidden=!nearbyChest()
  for(const item of chests){
   if(item.opened){
    item.lid.rotation.x=Math.max(-1.95,item.lid.rotation.x-dt*3)
    if(item.lid.rotation.x<-.7)item.hoard.scale.y=Math.min(1,item.hoard.scale.y+dt*.8)
   }
  }
  reefRenderer.render(world,camera)
  const x=w/2,y=h/2,age=now-shot
  pen.clearRect(0,0,w,h)
  pen.save()
  pen.globalAlpha=1-.95*darkness
  pen.globalCompositeOperation="lighter"
  for(let j=-3;j<=4;j++){
   const top=w*(j*.27+.06*Math.sin(t*.32+j)-.64*Math.sin(heading))
   const shaft=pen.createLinearGradient(0,0,0,h*.85)
   shaft.addColorStop(0,"rgba(176,241,251,.085)")
   shaft.addColorStop(1,"rgba(95,197,216,0)")
   pen.fillStyle=shaft;pen.beginPath();pen.moveTo(top,0);pen.lineTo(top+w*.06,0)
   pen.lineTo(top+w*.49,h);pen.lineTo(top+w*.21,h);pen.fill()
  }
  pen.restore()
  const light=pen.createLinearGradient(0,0,0,h)
  const [,abyss,surfaceLight]=diveColors[s.place]
  light.addColorStop(0,surfaceLight+"52");light.addColorStop(.65,surfaceLight+"00");light.addColorStop(1,abyss+"88")
  pen.globalAlpha=1-.9*darkness
  pen.fillStyle=light;pen.fillRect(0,0,w,h)
  pen.globalAlpha=1
  function line(a,b,c,d,color,size){
   pen.beginPath();pen.moveTo(a,b);pen.lineTo(c,d)
   pen.strokeStyle=color;pen.lineWidth=size;pen.stroke()
  }
  const rim=pen.createRadialGradient(x,y,h*.22,x,y,Math.hypot(w,h)*.54)
  rim.addColorStop(0,"rgba(1,20,29,0)");rim.addColorStop(1,"rgba(0,14,27,.5)")
  pen.fillStyle=rim;pen.fillRect(0,0,w,h)
  if(inSub)subCockpit(pen,w,h,depth,velocity.length()*3.6)
  const recoil=Math.max(0,1-age/230)
  const dx=x+w*.11+3*Math.sin(t*1.7),dy=h*.68+h*.04*recoil+2*Math.sin(t*2)
  pen.save()
  pen.translate(dx,dy)
  pen.rotate(-Math.atan2(dx-x,dy-y))
  const unit=Math.min(h/680,w/640)
  pen.scale(unit,unit)
  drawGun(pen,diveGun,age>=cooldown)
  pen.restore()
  if(age<150)line(dx,dy,x,y,diveGun.color,3)
  if(diveGun.assist){
   pen.beginPath();pen.arc(x,y,diveGun.assist,0,Math.PI*2);pen.strokeStyle=diveGun.color;pen.lineWidth=1;pen.stroke()
  }
  const focus=target(),tint=focus?"#ffe14d":"white"
  pen.beginPath();pen.arc(x,y,16,0,Math.PI*2);pen.strokeStyle=tint;pen.lineWidth=2;pen.stroke()
  line(x-24,y,x+24,y,tint,2);line(x,y-24,x,y+24,tint,2)
  const info=focus?(focus.userData.id===null?"Gem":fish[focus.userData.id].name)+" | X to fire":(t<9?"Mouse or arrows to look | WASD swim | E up | Shift down | Click to fire | Space surface":"X fire | Space surface")
  $("air").textContent=ports[s.place]+" | "+depth.toFixed(1)+" m | Air "+Math.floor(air/60)+":"+String(air%60).padStart(2,"0")+" | "+counts()+" | "+(age<1150?message:info)+mouse.hint()
  frame=requestAnimationFrame(animate)
 }
 animate(start)
}

function diveRewards(nearbyChest){
 const haul=[],notice=$("diveCatch")
 let gems=0
 notice.textContent=""
 let reward=0,opened=0,stolen=0
 const openButton=$("openChest")
 function openChest(){
  const item=nearbyChest()
  if(!item)return
  item.opened=true
  opened++
  const coins=100+Math.floor(Math.random()*151)
  reward+=coins;s.cash+=coins
  s.jewels??={}
  const finds=Object.entries(item.loot)
  for(const [name,count] of finds){
   s.jewels[name]=(s.jewels[name]||0)+count
   stolen+=count
  }
  notice.textContent="Pirate treasure! +"+coins+" coins | "+finds.map(([name,n])=>name+" x "+n).join(", ")
  openButton.hidden=true
  draw()
 }
 openButton.onclick=openChest
 function surface(){
  const items=haul.map(id=>fish[id].name)
  if(gems)items.push(gems+(gems===1?" gem":" gems"))
  if(opened)items.push(opened+(opened===1?" chest":" chests"))
  if(stolen)items.push(stolen+" stolen gems")
  if(reward)items.push(reward+" bonus coins")
  change("",items.length?"You got "+items.join(", ")+".":"Back at the surface.")
 }
 $("surface").onclick=surface
 function collect(id){
  let message
  if(id===null){
   s.seaGems=(s.seaGems||0)+1
   message="Sea gem added to your chest"
   if(++gems===3){
    const bonus=25+s.place*5
    reward+=bonus;s.cash+=bonus;message="Treasure +"+bonus+" coins"
   }
  }else{
   const first=recordCatch(id)
   s.bag.push(id);haul.push(id)
   const item=fish[id]
   message="Fish added to your bag"
   notice.textContent=(first?"New catch! ":"")+"You got "+item.name+" | "+item.rarity+" | Worth "+fishPrice(item)+" coins"
  }
  draw()
  return message
 }
 const counts=()=>haul.length+" fish | "+gems+"/3 gems"
 return {openChest,openButton,surface,collect,counts}
}
