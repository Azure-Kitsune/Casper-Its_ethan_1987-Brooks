// The host assigns seats and relays only bounded, public game coordinates.
const crew=(()=>{
 const dialog=$("roomDialog"),input=$("joinCode")
 const origin=location.protocol==="file:"?"*":location.origin
 const prefix="ficsh-crew-v1-"
 const activities=["Sailing","Fishing","Diving","On shore"]
 const colors=["#ffcf68","#66ffe4","#fa99fe","#91baff"]
 let room=null,others=[],joining=false

 function update(message=""){
  const active=!!room?.ready
  const count=active?others.length+1:0
  $("roomHeading").textContent=active?(room.host?"Your room code":"Joined room"):joining?"Join a game":"Host a game"
  $("joinForm").hidden=!joining||!!room
  $("hostForm").hidden=joining||!!room
  $("roomInfo").hidden=!active
  $("roomStop").hidden=!room
  $("roomStop").textContent=!active?"Cancel":room.host?"End room":"Leave room"
  $("roomCode").textContent=active?room.code:""
  $("crewCount").textContent=count+"/4 players · "+["You",...others.map(p=>name(p.id))].join(", ")
  $("roomNotice").textContent=message
  if(parent!==window)parent.postMessage({type:"room-status",code:active?room.code:"",host:!!room?.host,count},origin)
 }
 function open(join){
  if(dialog.open||document.querySelector("dialog[open]"))return
  joining=join
  keys.clear()
  update(room&&!room.ready?"Connecting…":"")
  dialog.showModal()
  if(join)input.focus()
 }
 function disconnect(message=""){
  const old=room
  room=null
  others=[]
  if(old){
   clearInterval(old.timer)
   clearTimeout(old.timeout)
   if(old.host)for(const link of old.links.values())send(link,"ended")
   old.peer.destroy()
  }
  update(message)
  if(message&&!dialog.open){
   if(panel.hidden)dialog.showModal()
   else say(message)
  }
 }
 $("joinGame").onclick=()=>open(true)
 $("settingsRoom").onclick=()=>{
  $("gameSettings").close()
  open(false)
 }
 $("roomGear").onclick=()=>{
  keys.clear()
  $("settingsRoom").textContent=room?"Crew room · "+room.code:"Host a game"
  $("settingsEquipment").disabled=shipDefense.active
  $("gameSettings").showModal()
 }
 $("closeSettings").onclick=()=>$("gameSettings").close()
 $("roomClose").onclick=()=>dialog.close()
 dialog.addEventListener("close",()=>{
  if(room&&!room.ready)disconnect()
  if(!panel.hidden)ocean.focus()
 })
 $("roomStop").onclick=()=>{disconnect();dialog.close()}
 $("hostGame").onclick=()=>connect("")
 $("joinForm").onsubmit=e=>{
  e.preventDefault()
  if(/^\d{8}$/.test(input.value))connect(input.value)
 }
 window.addEventListener("message",e=>{
  if(parent===window||e.source!==parent||e.data?.type!=="room-settings"||panel.hidden)return
  if(origin!=="*"&&e.origin!==origin)return
  open(false)
 })
 window.addEventListener("pagehide",()=>disconnect())

 function name(id){return id===0?"Host":"Player "+(id+1)}
 function position(){
  const p=ocean.hidden?islands[s.place]:boat
  return [p.x,p.y+(ocean.hidden?78:0),boat?.a||0,mode==="dive"?2:walker||ocean.hidden?3:mode?1:0]
 }
 function valid(p){
  return Array.isArray(p)&&p.length===4&&p.every(n=>Number.isFinite(n)&&Math.abs(n)<1e8)&&Number.isInteger(p[3])&&p[3]>=0&&p[3]<4
 }
 function display(rows,own){
  const previous=others
  others=[]
  rows.forEach((p,id)=>{
   if(id===own||!valid(p))return
   const last=previous.find(q=>q.id===id)
   others.push({id,x:p[0],y:p[1],a:p[2],activity:activities[p[3]],px:last?.px??p[0],py:last?.py??p[1]})
  })
  if(previous.map(p=>p.id).join()!==others.map(p=>p.id).join())update()
 }
 function send(link,data){
  if(!link.open||link.dataChannel?.bufferedAmount>16384)return
  try{link.send(data)}catch{link.close()}
 }
 function hostLoop(r){
  const rows=[position(),null,null,null]
  for(const [id,link] of r.links){
   if(link.lastSeen&&Date.now()-link.lastSeen>30000){
    r.links.delete(id)
    link.close()
   }else rows[id]=link.pos||null
  }
  display(rows,0)
  for(const [id,link] of r.links)send(link,{id,rows})
 }
 function accept(r,link){
  const id=[1,2,3].find(i=>!r.links.has(i))
  if(!id){
   link.on("open",()=>{send(link,"full");setTimeout(()=>link.close(),500)})
   return
  }
  r.links.set(id,link)
  const timeout=setTimeout(()=>{if(!link.pos){drop();link.close()}},15000)
  function drop(){
   clearTimeout(timeout)
   if(r.links.get(id)===link)r.links.delete(id)
  }
  link.on("close",drop)
  link.on("error",drop)
  link.on("data",data=>{
   if(valid(data)){link.pos=data;link.lastSeen=Date.now()}
  })
 }
 function join(r){
  const link=r.peer.connect(prefix+r.code,{serialization:"json"})
  const lost=()=>{if(room===r)disconnect("Host disconnected. You can keep playing solo.")}
  link.on("close",lost)
  link.on("error",lost)
  link.on("data",data=>{
   if(room!==r)return
   if(data==="full")return disconnect("Room full. Ask the host for a free spot.")
   if(data==="ended")return lost()
   if(![1,2,3].includes(data?.id)||!Array.isArray(data.rows)||data.rows.length!==4||!valid(data.rows[0]))return
   r.lastSeen=Date.now()
   if(!r.ready){
    clearTimeout(r.timeout)
    r.ready=true
    const [x,y,a]=data.rows[0]
    launch(-1)
    // Spawn alongside the host, clear of island collision boundaries.
    for(let step=0;step<12;step++){
     const angle=a+data.id*Math.PI/2+step*Math.PI/6
     boat.x=x+18*Math.cos(angle);boat.y=y+18*Math.sin(angle)
     if(islands.every(p=>dist(p)>=58))break
    }
    boat.a=Math.atan2(y-boat.y,x-boat.x)
    dialog.close()
    joining=false
    say("Joined! Look for your crew on the radar.")
    r.timer=setInterval(()=>{
     if(Date.now()-r.lastSeen>30000)lost()
     else send(link,position())
    },100)
    send(link,position())
   }
   display(data.rows,data.id)
  })
 }
 function connect(code,retries=2){
  if(room)return
  if(!window.Peer||!window.RTCPeerConnection)return update("Online play needs a WebRTC browser and the PeerJS library.")
  const host=!code
  if(host)code=String(10000000+crypto.getRandomValues(new Uint32Array(1))[0]%90000000)
  let peer
  try{peer=new Peer(host?prefix+code:undefined,{secure:true,debug:0})}
  catch{return update("Could not start online play. Check your browser and try again.")}
  const r=room={peer,host,code,links:new Map(),ready:false}
  update("Connecting…")
  r.timeout=setTimeout(()=>{if(room===r)disconnect("Connection timed out. Check the room code and network.")},20000)
  peer.on("open",()=>{
   if(room!==r||r.ready)return
   if(!host)return join(r)
   clearTimeout(r.timeout)
   r.ready=true
   r.timer=setInterval(()=>hostLoop(r),100)
   update("Friends can enter this code from Join game.")
  })
  peer.on("connection",link=>{
   if(room===r&&host&&link.serialization==="json")accept(r,link)
   else link.close()
  })
  peer.on("error",err=>{
   if(room!==r)return
   if(host&&err.type==="unavailable-id"&&retries>0){disconnect();connect("",retries-1);return}
   if(host&&r.ready&&["peer-unavailable","webrtc"].includes(err.type))return
   disconnect(err.type==="peer-unavailable"?"Room not found. Check the code and ask if the host is online.":"Could not connect. Check your internet connection and try again.")
  })
  peer.on("disconnected",()=>{
   if(room===r&&r.ready)disconnect("Room service disconnected. Reopen Settings to host again.")
  })
 }
 function paintBoats(heading,f,horizon,renderedFleet){
  for(const p of others){
   p.px+=(p.x-p.px)*.24;p.py+=(p.y-p.py)*.24
   const dx=p.px-boat.x,dy=p.py-boat.y
   const z=dx*Math.cos(heading)+dy*Math.sin(heading)
   if(z<2)continue
   const x=w/2+(dy*Math.cos(heading)-dx*Math.sin(heading))*f/z
   if(x<0||x>w)continue
   const y=horizon+3*f/z,k=Math.max(.28,Math.min(2.5,f/z/9))
   if(renderedFleet&&dist(p)<420){
    label(name(p.id)+" · "+p.activity,x,Math.max(24,y-56*k),13)
    continue
   }
   ctx.save()
   ctx.translate(x,y);ctx.scale(k,k)
   const side=Math.sin(p.a-heading)
   ctx.scale(.5+Math.abs(side)*.5,1)
   poly("#342438",-32,-12,32,-12,21,0,-21,0)
   poly(colors[p.id],-31,-12,31,-12,28,-8,-28,-8)
   line("#59361f",3,0,-12,0,-52)
   poly("#fff3d7",-2,-47,-2,-16,-23,-16)
   poly(colors[p.id],2,-48,23,-16,2,-16)
   poly(colors[p.id],0,-52,side<0?-16:16,-49,0,-45)
   ctx.restore()
   label(name(p.id)+" · "+p.activity,x,Math.max(24,y-56*k),13)
  }
 }
 function paintRadar(heading){
  for(const p of others){
   const a=Math.atan2(p.y-boat.y,p.x-boat.x)-heading
   const radius=Math.min(36,10+dist(p)/6)
   const x=53+radius*Math.sin(a),y=86-radius*Math.cos(a)
   oval(x,y,6,6,"#061724");oval(x,y,4,4,colors[p.id])
  }
 }
 return {disconnect,paintBoats,paintRadar,get peers(){return others}}
})()
