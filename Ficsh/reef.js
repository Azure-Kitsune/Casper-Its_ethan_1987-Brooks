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
$("submerge").onclick=()=>{if(!mode)$("scuba").click()}
$("surface").onclick=()=>change("","Back at the surface.")
let reefRenderer
function startDive(){
 try{reefRenderer??=new THREE.WebGLRenderer({antialias:true})}
 catch{return say("Enable WebGL to dive.")}
 change("dive","")
 keys.clear()
 const box=$("dive"),hud=document.createElement("canvas"),pen=hud.getContext("2d")
 hud.style.cssText="position:absolute;inset:0"
 box.append(reefRenderer.domElement,hud)
 const world=new THREE.Scene(),camera=new THREE.PerspectiveCamera(65,1,.05,70)
 world.background=new THREE.Color(0x087b99)
 world.fog=new THREE.FogExp2(0x087b99,.055)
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
 mesh(new THREE.PlaneGeometry(160,160),0xeacb90,0,-5,0,1,1,1).rotation.x=-Math.PI/2
 for(let i=0;i<85;i++){
  const x=Math.random()*48-24,z=-3-Math.random()*36,r=.4+Math.random()*1.8
  mesh(ball,0x336776,x,-5,z,r,r*.65,r)
  const color=[0xff775e,0x13c49a,0xffbf48,0x9b61ce][i%4]
  for(let j=-2;j<=2;j++)mesh(ball,color,x+j*.24,-5+r*.64,z,.13,.4+Math.random(),.16).rotation.z=-j*.32
 }
 const bubbles=[]
 for(let i=0;i<90;i++)bubbles.push(mesh(ball,0xabffff,Math.random()*30-15,Math.random()*17-5,-2-Math.random()*20,.025,.025,.025))
 const targets=[],gemShape=new THREE.OctahedronGeometry(1)
 const tail=new THREE.ConeGeometry(1,1,4)
 function spawn(i){
  const obj=new THREE.Group(),gem=i<3
  world.add(obj);targets.push(obj)
  obj.userData={id:gem?null:catchFish(),lane:i}
  if(gem){
   mesh(gemShape,0x48fffc,0,0,0,.45,.68,.45,obj)
  }else{
   const color=[0xffae25,0xfd6654,0x67f5dd,0xb69aff][i%4]
   mesh(ball,color,0,0,0,.85,.4,.29,obj)
   mesh(tail,color,-.88,0,0,.45,.65,.2,obj).rotation.z=-Math.PI/2
   mesh(ball,0x15324a,.48,.09,.22,.09,.09,.09,obj)
   for(let j=0;j<3;j++)mesh(ball,0xffefbf,.13-j*.26,0,0,.065,.38-j*.025,.30-j*.015,obj)
  }
 }
 for(let i=0;i<13;i++)spawn(i)
 let ax=.5,ay=.5,shot=-Infinity,gems=0,message="",caught=0
 const ray=new THREE.Raycaster(),start=performance.now(),events=new AbortController()
 function aim(e){ax=e.clientX/innerWidth;ay=e.clientY/innerHeight}
 function target(){
  ray.setFromCamera({x:ax*2-1,y:1-ay*2},camera)
  return ray.intersectObjects(targets,true)[0]?.object.parent
 }
 function fire(){
  if(performance.now()-shot<360)return
  shot=performance.now()
  const obj=target()
  message="Miss"
  if(!obj)return
  world.remove(obj);targets.splice(targets.indexOf(obj),1)
  const id=obj.userData.id
  if(id===null){
   message="Gem recovered"
   if(++gems===3){
    const bonus=25+s.place*5
    s.cash+=bonus;message="Treasure +"+bonus+" coins"
   }
  }else{
   recordCatch(id);s.bag.push(id);caught++
   message="Caught "+fish[id].name
  }
  draw()
 }
 const opts={signal:events.signal}
 hud.addEventListener("pointermove",aim,opts)
 hud.addEventListener("pointerdown",e=>{aim(e);fire()},opts)
 window.addEventListener("keydown",e=>{
  if(e.key==="Escape")$("surface").click()
  if(e.key.toLowerCase()==="q"&&!e.repeat)fire()
 },opts)
 endDive=()=>{
  events.abort();hud.remove();reefRenderer.domElement.remove()
  const shapes=new Set()
  world.traverse(o=>{if(o.geometry)shapes.add(o.geometry)})
  for(const shape of [...shapes,tail,gemShape])shape.dispose()
  materials.forEach(m=>m.dispose())
  reefRenderer.renderLists.dispose()
  endDive=()=>{}
 }
 function animate(now){
  const t=(now-start)/1000,w=innerWidth,h=innerHeight
  if(t>=35)return change("","Surfaced with "+caught+" fish and "+gems+" gems.")
  if(hud.width!==w||hud.height!==h||!t){
   hud.width=w;hud.height=h;reefRenderer.setSize(w,h)
   camera.aspect=w/h;camera.updateProjectionMatrix()
  }
  camera.position.set(.35*Math.sin(t*.6),5*Math.exp(-t*2)+.15*Math.sin(t),-t*.09)
  bubbles.forEach((b,i)=>b.position.y=((t*.9+i*3.73)%17)-5)
  for(const obj of targets){
   const i=obj.userData.lane,gem=i<3,z=gem?11:7+i%5*2
   const phase=i*2.4+t*(.23+i*.012)
   obj.position.set((gem?(i-1)*.36:Math.sin(phase)*.51)*camera.aspect*z,
    gem?-3.3:((i%5)-2)*1.05+.46*Math.sin(t+i),-z)
   obj.rotation.y=gem?t:.2*Math.sin(t*6+i)
   obj.scale.x=gem||Math.cos(phase)>0?1:-1
  }
  reefRenderer.render(world,camera)
  const x=ax*w,y=ay*h,age=now-shot
  pen.clearRect(0,0,w,h)
  const light=pen.createLinearGradient(0,0,0,h)
  light.addColorStop(0,"#aaffff99");light.addColorStop(.65,"#09acd000");light.addColorStop(1,"#00213999")
  pen.fillStyle=light;pen.fillRect(0,0,w,h)
  function line(a,b,c,d,color,size){
   pen.beginPath();pen.moveTo(a,b);pen.lineTo(c,d)
   pen.strokeStyle=color;pen.lineWidth=size;pen.stroke()
  }
  const gx=w*.66,gy=h+24,dx=gx+(x-gx)*.39,dy=gy+(y-gy)*.39+Math.max(0,20-age*.1)
  for(const [color,size] of [["#061e33",48],["#518497",38],["#133047",27],["#eba443",16],["#fff6ce",4]])
   line(gx,gy,dx,dy,color,size)
  line(dx-25,dy,dx+25,dy,"#102538",10)
  for(const side of [-1,1])line(dx+side*22,dy,gx+side*9,gy,"#e54e3b",4)
  if(age<150)line(dx,dy,x,y,"#fffbc2",3)
  const tint=target()?"#ffe14d":"white"
  pen.beginPath();pen.arc(x,y,16,0,Math.PI*2);pen.strokeStyle=tint;pen.lineWidth=2;pen.stroke()
  line(x-24,y,x+24,y,tint,2);line(x,y-24,x,y+24,tint,2)
  $("air").textContent="Air "+Math.ceil(35-t)+"s · "+caught+" fish · "+gems+"/3 gems · "+(age<1150?message:"Aim with mouse · Q or tap to fire")
  frame=requestAnimationFrame(animate)
 }
 animate(start)
}
