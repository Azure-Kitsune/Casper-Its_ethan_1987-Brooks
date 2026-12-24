// Side view of the same 50 m dive. Canvas works without a GPU context.
function startFlatDive(){
 change("dive","")
 keys.clear()
 const canvas=document.createElement("canvas"),p=canvas.getContext("2d")
 $("dive").append(canvas)
 const events=new AbortController(),opts={signal:events.signal},held=new Set()
 const sub=s.boat===submarineId,ids=reefSpecies(s.place)
 const [water,deep,tint]=diveColors[s.place]
 const panorama=divePanorama(s.place)
 const targets=reefSpawns(ids)
 const chestCount=[3,9].includes(s.place)?4:3
 const chests=Array.from({length:chestCount},(_,i)=>{
  const loot={}
  for(let j=0;j<24;j++){
   const [name]=pirateJewels[Math.floor(Math.random()*pirateJewels.length)]
   loot[name]=(loot[name]||0)+1
  }
  return {loot,across:(i+.35+Math.random()*.3)/chestCount,
   depth:i===chestCount-1?waterDepth:17+i*10+Math.random()*4}
 })
 let look=0,depth=5,x=innerWidth/2,y=innerHeight/2,drag,shot=-Infinity,feedback=""
 const nearby=()=>chests.find(c=>!c.opened&&Math.abs(c.depth-1-depth)<2.6)
 const {collect,counts,openButton,openChest,surface}=diveRewards(nearby)
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
 const scale=()=>Math.max(16,innerHeight/16)
 equipDiveGuns(events.signal)
 const climbing=diveClimb(events.signal,held)
 const focus=(dx=0,dy=0)=>targets.find(o=>Math.hypot((o.x-x-dx)/o.rx,(o.y-y-dy)/o.ry)<=1)
 let cooldown=0
 function fire(){
  const now=performance.now()
  if(now-shot<cooldown)return
  cooldown=diveGun.delay
  shot=now
  const hit=diveShot(focus)
  if(!hit){feedback="Miss";return}
  targets.splice(targets.indexOf(hit),1)
  feedback=collect(hit.id)
 }
 const mouse=diveMouse(canvas,events.signal,(dx,dy)=>{
  x=clamp(x+dx,0,innerWidth)
  y=clamp(y+dy,0,innerHeight)
  if(drag){
   drag.delta+=dy
   if(Math.abs(drag.delta)>6)drag.moved=true
   if(drag.moved)depth=clamp(drag.depth-drag.delta/scale(),1,48)
  }
 })
 document.addEventListener("pointerlockchange",()=>{drag=null},opts)
 canvas.addEventListener("pointerdown",e=>{
  if(e.button!==0||mouse.resume(e))return
  if(mouse.locked()){drag={delta:0,depth,moved:false};return}
  canvas.setPointerCapture(e.pointerId)
  drag={y:e.clientY,depth,moved:false}
 },opts)
 canvas.addEventListener("pointermove",e=>{
  if(e.pointerType==="mouse"&&!mouse.freeAim())return
  x=clamp(e.clientX,0,innerWidth);y=clamp(e.clientY,0,innerHeight)
  if(!drag)return
  if(Math.abs(y-drag.y)>6)drag.moved=true
  if(drag.moved)depth=clamp(drag.depth+(drag.y-y)/scale(),1,48)
 },opts)
 canvas.addEventListener("pointerup",e=>{
  if(!drag)return
  if(!mouse.locked()){x=clamp(e.clientX,0,innerWidth);y=clamp(e.clientY,0,innerHeight)}
  if(drag&&!drag.moved)fire()
  drag=null
 },opts)
 canvas.addEventListener("pointercancel",()=>drag=null,opts)
 window.addEventListener("keydown",e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(e.code==="Space"){e.preventDefault();return surface()}
  if(e.code==="KeyX"&&!e.repeat)fire()
  if(e.code==="KeyF"&&!e.repeat)openChest()
  if(e.code.startsWith("Arrow"))e.preventDefault()
  if(!e.repeat&&(e.key==="ArrowUp"||e.key==="ArrowDown"))look=clamp(look+(e.key==="ArrowUp"?.06:-.06),-.45,.45)
  held.add(e.code)
 },opts)
 window.addEventListener("keyup",e=>held.delete(e.code),opts)
 window.addEventListener("blur",()=>{held.clear();drag=null},opts)
 endDive=()=>{
  events.abort();canvas.remove()
  openButton.hidden=true;openButton.onclick=$("surface").onclick=null
  endDive=()=>{}
 }
 function sprite(id,size){
  const img=fish[id].image||catchSheets[id>=32?4:Math.floor(id/8)]
  if(!img?.naturalWidth){
   p.fillStyle="#ffd57a";p.beginPath();p.ellipse(0,0,size/2,size/5,0,0,Math.PI*2);p.fill()
   return
  }
  const single=!!fish[id].image,col=single?1:id>=32?3:2,row=single?1:id>=32?3:4
  const cell=single?0:id>=32?id-32:id%8
  const sw=img.naturalWidth/col,sh=img.naturalHeight/row
  const height=Math.min(size*.8,size*sh/sw)
  p.drawImage(img,cell%col*sw,Math.floor(cell/col)*sh,sw,sh,-size/2,-height/2,size,height)
 }
 const start=performance.now()
 let previous=start
 function animate(now){
  const t=(now-start)/1000,dt=Math.min(.08,(now-previous)/1000),air=Math.ceil(600+(titlePower.air||0)-t)
  previous=now
  if(air<=0)return surface()
  const w=innerWidth,h=innerHeight,k=scale()
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const down=held.has("KeyS")||held.has("ShiftLeft")||held.has("ShiftRight")
  const up=climbing()||held.has("KeyW")
  depth=clamp(depth+(down-up)*dt*(sub?7.5:4.5),1,48)
  x=clamp(x+dt*300*((held.has("ArrowRight")||held.has("KeyD"))-(held.has("ArrowLeft")||held.has("KeyA"))),0,w)
  look=clamp(look+dt*.85*(held.has("ArrowUp")-held.has("ArrowDown")),-.45,.45)
  const center=h*(.5+look)
  y=clamp(y,0,h)
  const bg=p.createLinearGradient(0,0,0,h)
  bg.addColorStop(0,tint);bg.addColorStop(.28,water);bg.addColorStop(1,deep)
  p.fillStyle=bg;p.fillRect(0,0,w,h)
  const span=Math.ceil(h*2.55),top=Math.round((center-h*.5)*.55-(span-h)*depth/waterDepth)
  p.globalAlpha=.76
  for(let left=Math.round(w/2+span/2)%span-span;left<w;left+=span){
   p.drawImage(panorama,left,top,span,span)
  }
  p.globalAlpha=.46*depth/waterDepth;p.fillStyle=deep;p.fillRect(0,0,w,h);p.globalAlpha=1
  const glow=p.createRadialGradient(x,y,0,x,y,sub?280:160)
  glow.addColorStop(0,sub?"#adffff66":"#adffff33");glow.addColorStop(1,"#adffff00")
  p.fillStyle=glow;p.fillRect(0,0,w,h)
  p.strokeStyle="#b6ffff55";p.lineWidth=1
  for(let i=0;i<65;i++){
   p.beginPath();p.arc((i*173)%w+6*Math.sin(t+i),h-(i*79+t*26+depth*k-look*h)%h,1+i%4,0,Math.PI*2);p.stroke()
  }
  const floor=center+(waterDepth-depth)*k
  p.fillStyle=water;p.fillRect(0,floor,w,h)
  chests.forEach(c=>{
   const left=c.across*w-21,base=center+(c.depth-depth)*k
   if(c.depth<waterDepth){
    p.fillStyle=deep;p.beginPath();p.moveTo(left-16,base);p.lineTo(left+59,base)
    p.lineTo(left+39,base+22);p.lineTo(left+3,base+15);p.fill()
   }
   p.fillStyle=c.opened?"#402d29":"#b56022";p.fillRect(left,base-29,42,29)
   p.fillStyle=c.opened?"#916747":"#ffcf52";p.fillRect(left,base-21,42,4);p.fillRect(left+18,base-22,6,10)
  })
  for(const o of targets){
   const phase=o.phase+t*(o.speed?o.speed*1.7:.4)
   const gem=o.id===null,size=clamp(k*2,54,108)
   o.x=gem?w*(.5+o.cx/16):w/2+(o.cx+Math.sin(phase)*o.radius)/9*Math.max(0,w/2-size*.55)
   o.y=center+(o.depth-depth)*k+6*Math.sin(phase*3)
   o.rx=gem?24:size*.5;o.ry=gem?25:Math.max(20,size*.3)
   if(o.y < -size||o.y>h+size)continue
   p.save();p.translate(o.x,o.y)
   if(gem){
    p.rotate(Math.PI/4);p.fillStyle="#52fffa";p.fillRect(-11,-11,22,22)
    p.fillStyle="white";p.fillRect(-9,-9,7,7)
   }else{
    if(Math.cos(phase)>0)p.scale(-1,1)
    sprite(o.id,size)
   }
   p.restore()
  }
  const hit=focus()
  p.save()
  const gunScale=Math.min(w/920,h/1050)
  p.translate(w*.65,h-160*gunScale)
  p.rotate(Math.atan2(x-w*.65,Math.max(1,h-y))*.55)
  p.scale(gunScale,gunScale)
  drawGun(p,diveGun,now-shot>=cooldown)
  p.restore()
  p.strokeStyle=diveGun.color;p.lineWidth=2
  if(now-shot<150){
   p.beginPath();p.moveTo(w*.65,h-160*gunScale);p.lineTo(x,y);p.stroke()
  }
  if(diveGun.assist){
   p.beginPath();p.arc(x,y,diveGun.assist,0,Math.PI*2);p.stroke()
  }
  if(hit)p.strokeStyle="#ffdd52"
  p.beginPath();p.arc(x,y,15,0,Math.PI*2);p.moveTo(x-21,y);p.lineTo(x+21,y);p.moveTo(x,y-21);p.lineTo(x,y+21);p.stroke()
  openButton.hidden=!nearby()
  const hint=hit?(hit.id===null?"Gem":fish[hit.id].name)+" · X or tap":"W/S or drag to swim · ↑ ↓ look · X or tap to catch"
  $("air").textContent="2D "+(sub?"sub":"dive")+" · "+ports[s.place]+" · "+depth.toFixed(1)+" m · "+Math.floor(air/60)+":"+String(air%60).padStart(2,"0")+" · "+counts()+" · "+(now-shot<1150?feedback:hint)+mouse.hint()+" | Space surface"
  frame=requestAnimationFrame(animate)
 }
 animate(start)
}
