const crew=(()=>{
 const dialog=$("joinRoom"),codeInput=$("joinCode"),error=$("joinError")
 const lobby=$("hostRoom")
 const validCode=code=>typeof code==="string"&&/^[0-9]{8}$/.test(code)
 function random(){
  const value=new Uint32Array(1)
  do{crypto.getRandomValues(value)}while(value[0]>=4200000000)
  return String(value[0]%100000000).padStart(8,"0")
 }
 let room=null,channel=null,timer,epoch=0,pending=false,server=false
 let peers=[],guestTab=false,inviteUrl=""
 // Two tabs share localStorage. Keep temporary guest progress out of the captain's save.
 function protectSave(){
  try{
   const key="ficsh.host."+room.code
   if(room.id===1)localStorage.setItem(key,"active")
   else guestTab=!server||localStorage.getItem(key)==="active"
  }catch{guestTab=room.id!==1&&!server}
 }
 const online=location.protocol!=="file:"
 const available=online?fetch("../crew",{signal:AbortSignal.timeout(4000),method:"POST",headers:{"Content-Type":"application/json"},body:'{"action":"check"}'})
  .then(r=>r.ok&&r.headers.get("Content-Type")?.includes("application/json")).catch(()=>false):Promise.resolve(false)
 function status(note=""){
  const info={type:"crew-room",code:room?.code||"",host:room?.id===1,count:peers.length+1,server,note,inviteUrl}
  if(lobby.open){
   $("hostRoomCode").textContent=info.code
   $("hostHint").textContent=note||(server?"Friends on the same server can press Join and enter this code.":"Use Join in another tab of this browser. For other devices, launch Play on WiFi.")
   $("hostCount").textContent=info.host?info.count+" of 6 players":""
   $("hostShare").disabled=$("hostCopy").disabled=$("hostStart").disabled=!info.host
  }
  if(parent!==window)parent.postMessage(info,"*")
  $("crewInfo").hidden=!room&&!note
  $("crewInfo").textContent=note||(info.host?"Host code ":"Room ")+info.code+" · "+info.count+"/6"
 }
 function position(){
  if(lobby.open)return {x:0,y:0,a:Math.atan2(islands[0].y,islands[0].x),activity:"Sailing"}
  if(!boat)return {}
  const {x,y,a}=boat
  return {x,y,a,activity:mode==="dive"?"Diving":walker||ocean.hidden?"Ashore":mode?"Fishing":"Sailing"}
 }
 function update(players){
  const before=peers.length
  peers=players.filter(p=>p.id!==room.id&&[p.x,p.y,p.a].every(Number.isFinite))
  if(before!==peers.length)status()
 }
 async function send(action,fields={}){
  const res=await fetch("../crew",{method:"POST",headers:{"Content-Type":"application/json"},
   body:JSON.stringify({action,...fields}),keepalive:action==="leave",signal:AbortSignal.timeout(5000)})
  if(!res.ok)throw Error("Cannot reach the room server.")
  const data=await res.json()
  if(data.error)throw Error(data.error)
  return data
 }
 function close(note=""){
  epoch++;clearInterval(timer);inviteUrl=""
  if(room?.id===1)try{localStorage.removeItem("ficsh.host."+room.code)}catch{}
  if(room&&server)send("leave",room).catch(()=>{})
  if(channel&&room)channel.postMessage({leave:room.id})
  channel?.close();channel=null;peers=[];room=null;pending=false;status(note)
 }
 function startServer(data){
  const current=epoch
  room={code:data.code,token:data.token,id:data.id}
  if(room.id===1){
   const base=data.lan||(!["localhost","127.0.0.1","[::1]"].includes(location.hostname)&&location.origin)
   if(base)inviteUrl=new URL("/#join="+room.code,base).href
  }
  protectSave();update(data.players);status()
  let last=Date.now()
  async function poll(){
   if(!room||current!==epoch)return
   try{
    const data=await send("sync",{...room,...position()})
    if(current!==epoch)return
    last=Date.now();update(data.players)
   }catch(e){
    if(current!==epoch)return
    if(Date.now()-last>8000||/expired|not found/.test(e.message))return close("Room closed. Playing solo.")
   }
   timer=setTimeout(poll,250)
  }
  poll()
 }
 function startTabs(code,host){
  channel=new BroadcastChannel("ficsh-"+code)
  const id=host?1:random()
  const members=new Map()
  let last=Date.now()
  const pulse=()=>{
   if(!room)return
   if(!host&&Date.now()-last>10000)return close("Host disconnected. Playing solo.")
   for(const [key,p] of members)if(Date.now()-p.time>10000)members.delete(key)
   if(host){
    update([...members.values()])
    channel.postMessage({list:[{id,...position()},...members.values()]})
   }else channel.postMessage({id,...position()})
  }
  channel.onmessage=({data})=>{
   if(host){
    if(data.leave)members.delete(data.leave)
    if(data.id&&(members.has(data.id)||members.size<5))members.set(data.id,{...data,time:Date.now()})
   }else if(data.leave===1)close("Host disconnected. Playing solo.")
   else if(data.list){last=Date.now();update(data.list)}
  }
  room={code,id};protectSave();status();pulse();timer=setInterval(pulse,300)
 }
 async function begin(){
  if(room||pending)return
  const current=++epoch
  pending=true;status("Creating host code...")
  server=await available
  if(current!==epoch)return
  if(server){
   try{
    const data=await send("host",position())
    if(current!==epoch){send("leave",data).catch(()=>{});return}
    startServer(data)
   }catch{if(current===epoch)status("Hosting unavailable. Playing solo.")}
  }else if(window.BroadcastChannel)startTabs(random(),true)
  else status("Hosting unavailable. Playing solo.")
  if(current===epoch)pending=false
 }
 function findTab(code){
  return new Promise((resolve,reject)=>{
   const probe=new BroadcastChannel("ficsh-"+code)
   const stop=setTimeout(()=>{probe.close();reject(Error("No host found in this browser. Check the code."))},2200)
   probe.onmessage=({data})=>{
    if(!data.list)return
    clearTimeout(stop);probe.close()
    if(data.list.length>=6)return reject(Error("This room is full."))
    resolve(data.list[0])
   }
  })
 }
 $("hostShare").onclick=()=>shareCrewInvite(room?.code,inviteUrl,$("hostFeedback"))
 $("host").onclick=()=>{
  $("hostFeedback").replaceChildren()
  $("hostCopy").textContent="Copy code"
  lobby.showModal()
  begin()
 }
 function cancelHosting(){
  lobby.close()
  close()
 }
 $("cancelHost").onclick=cancelHosting
 lobby.oncancel=e=>{e.preventDefault();cancelHosting()}
 $("hostStart").onclick=()=>{
  if(room?.id!==1)return
  lobby.close()
  launch(-1)
 }
 $("hostCopy").onclick=async()=>{
  if(!room)return
  try{
   await navigator.clipboard.writeText(room.code)
   $("hostCopy").textContent="Copied!"
  }catch{
   window.getSelection().selectAllChildren($("hostRoomCode"))
   $("hostCopy").textContent="Code selected"
  }
 }
 $("join").onclick=async()=>{
  error.textContent="";codeInput.value="";dialog.showModal();codeInput.focus()
  $("joinHint").textContent=await available?"Use the host code from Settings.":"Use a code from another tab in this browser. For Wi-Fi play, open the host's game address."
 }
 function invited(code){
  if(!panel.hidden||!validCode(code))return
  $("join").click()
  codeInput.value=code
  $("joinSubmit").focus()
 }
 window.addEventListener("message",event=>{
  if(event.source===parent&&event.data?.type==="crew-invite")invited(event.data.code)
 })
 if(parent!==window)parent.postMessage({type:"crew-ready"},"*")
 $("cancelJoin").onclick=()=>dialog.close()
 dialog.onclose=()=>{if(!room){epoch++;pending=false}$("joinSubmit").disabled=false}
 $("joinForm").onsubmit=async e=>{
  e.preventDefault()
  if(pending)return
  const code=codeInput.value.trim()
  if(!validCode(code)){
   error.textContent="Enter the 8-digit host code.";return
  }
  pending=true;const current=++epoch
  $("joinSubmit").disabled=true;error.textContent="Joining..."
  try{
   server=await available
   const data=server?await send("join",{code}):await findTab(code)
   if(current!==epoch){if(server)send("leave",data).catch(()=>{});return}
   const host=server?data.players.find(p=>p.id===1):data
   if(server)startServer(data)
   else startTabs(code,false)
   dialog.close()
   launch(-1)
   if(host&&Number.isFinite(host.x)){
    boat.x=host.x-38*Math.cos(host.a);boat.y=host.y-38*Math.sin(host.a);boat.a=host.a
   }
   say("Joined "+code+". Teal markers show your crew.")
  }catch(e){error.textContent=e.message}
  finally{if(current===epoch){pending=false;$("joinSubmit").disabled=false}}
 }
 window.addEventListener("pagehide",()=>close())
 function radar(heading){
  for(const p of peers){
   const d=dist(p),a=Math.atan2(p.y-boat.y,p.x-boat.x)-heading
   const r=Math.min(39,9+d/7)
   const x=53+r*Math.sin(a),y=86-r*Math.cos(a)
   oval(x,y,5,5,"#002228");oval(x,y,3.5,3.5,"#34ffda")
  }
  if(peers.length){
   const p=peers.reduce((a,b)=>dist(a)<dist(b)?a:b)
   label((p.id===1?"Host":"Crew")+" · "+p.activity+" · "+Math.round(dist(p))+" m",w/2,h*.22,13)
  }
 }
 return {begin,close,radar,get peers(){return peers},get guestTab(){return guestTab}}
})()
