const shipDefense=(()=>{
 const bar=$("shipBar"),rack=$("weapons"),vault=$("shipChest"),status=$("raidStatus")
 const arms=[
  {name:"Flintlock",delay:.38,damage:1},
  {name:"Musket",delay:1.04,damage:3},
  {name:"Katana",delay:.29,damage:3,reach:2.65},
  {name:"Storm katana",delay:.85,damage:2,reach:3.7}
 ]
 const held=new Set()
 let player=null,drag=null
 function onDeck(on){
  held.clear();keys.clear();drag=null
  player=on?deckPlayer():null
  document.body.classList.toggle("onDeck",on)
  $("deckMode").textContent=on?"G ? Take helm":"G ? Walk deck"
  $("deckTips").hidden=!on||!!raid
  if(on)boat.v=0
 }
 $("deckMode").onclick=()=>{if(ready()&&!raid)onDeck(!player)}
 window.addEventListener("keyup",e=>held.delete(e.key.toLowerCase()))
 window.addEventListener("blur",()=>{held.clear();drag=null})
 let paused=false
 window.addEventListener("message",e=>{
  if(e.source===parent&&e.data?.type==="menu-state"){
   paused=e.data.open
   if(paused){keys.clear();held.clear()}
  }
 })
 let raid=null,nextRaid=45,selected=0,reload=0,flash=0,feedback="",paintShip,boxPos
 const aim={x:0,y:0}
 let canRender=!!world3D
 function aboard(){return canRender&&!ocean.hidden&&!walker&&s.boat!==submarineId}
 function ready(){return !paused&&aboard()&&!mode&&!lifting&&!document.querySelector("dialog[open]")}
 function select(i){
  selected=i
  Array.from(rack.children).forEach((button,j)=>button.setAttribute("aria-pressed",String(j===i)))
  feedback=""
 }
 arms.forEach(({name},i)=>{
  const b=document.createElement("button")
  b.textContent=(i+1)+" "+name;b.onclick=()=>select(i);rack.append(b)
 })
 select(0)
 function open(){
  if(!ready()||raid)return
  keys.clear();held.clear()
  $("vaultCoins").textContent=s.cash+" coins"
  $("vaultGems").replaceChildren()
  const list=[...Object.entries(s.jewels||{}),["Sea gem",s.seaGems||0]]
  for(const [name,n] of list){
   if(!n)continue
   const row=document.createElement("span")
   const color=pirateJewels.find(([type])=>type===name)?.[1]??0x42ffe0
   row.style.setProperty("--gem","#"+color.toString(16).padStart(6,"0"))
   row.textContent=name+" x "+n
   $("vaultGems").append(row)
  }
  if(!$("vaultGems").childElementCount)$("vaultGems").textContent="Dive for gems in the wrecks below."
  $("victories").textContent="Raids repelled: "+(s.defenses||0)
  vault.showModal()
 }
 $("chestButton").onclick=open
 $("shutChest").onclick=()=>vault.close()
 vault.onclose=()=>ocean.focus()
 function begin(){
  if(raid||!ready())return
  keys.clear();boat.v=0;reload=flash=0;feedback=""
  aim.x=w/2;aim.y=h*.46
  if(!player)onDeck(true)
  held.clear();player.health=100;player.hurt=0
  $("deckTips").hidden=true
  raid={shield:100,elapsed:0,enemies:Array.from({length:5},(_,i)=>newBoarder(i))}
  document.body.classList.add("boarding")
  bar.hidden=true;rack.hidden=status.hidden=false
  status.textContent="Pirates boarding! Defend your chest."
 }
 $("raidButton").onclick=begin
 function reset(){
  raid=null;nextRaid=60;onDeck(false)
  document.body.classList.remove("boarding")
  bar.hidden=rack.hidden=status.hidden=true
  if(vault.open)vault.close()
 }
 function finish(won){
  reset()
  if(won){
   s.cash+=150;s.defenses=(s.defenses||0)+1;draw()
   say("Raid repelled! 150 coins added to your chest.")
  }else say("The pirates took the raid bounty. Your saved treasure is safe.")
  ocean.focus()
 }
 function tick(dt){
  if(player&&!aboard())reset()
  bar.hidden=!aboard()||!!raid||!!mode||!!lifting
  if(!ready()||document.hidden)return
  if(player)walkDeck(player,held,dt)
  if(!raid){
   nextRaid-=dt
   $("raidButton").textContent=nextRaid<=10?"Boarding in "+Math.ceil(nextRaid)+"s":"R · Start raid"
   if(nextRaid<=0)begin()
   return
  }
  raid.elapsed+=dt
  reload=Math.max(0,reload-dt);flash=Math.max(0,flash-dt)
  player.hurt=Math.max(0,player.hurt-dt)
  for(const p of raid.enemies)boarderTurn(p,player,raid,dt)
  if(!player.health||!raid.shield)return finish(false)
  const remaining=raid.enemies.filter(p=>p.hp).length
  const tips=selected>=2?"Strike nearby pirates":"Aim and click or press X"
  const threat=raid.enemies.find(p=>p.hp&&p.wind>0&&!p.locked)
  const warning=threat?(threat.gun?"Dodge the shot!":"Step back!"):""
  status.textContent="Health "+player.health+" | Lock "+Math.ceil(raid.shield)+"%  |  "+remaining+" pirates  |  "+(feedback&&flash>0?feedback:reload?(selected>=2?"Recovering":"Reloading"):warning||tips)
 }
 function attack(){
  if(!raid||reload||!ready())return
  const weapon=arms[selected]
  reload=weapon.delay;flash=.22
  const alive=raid.enemies.filter(p=>p.hp&&p.delay<=0)
  const hit=weapon.reach?alive.filter(p=>{
   const d=deckDistance(player,p)
   const forward=-(p.x-player.x)*Math.sin(player.yaw)-(p.z-player.z)*Math.cos(player.yaw)
   return d<weapon.reach&&forward>-.08*d
  }):alive.filter(p=>p.height>0&&Math.abs(aim.x-p.x)<Math.max(18,p.height*.26)&&aim.y>=p.y-6&&aim.y<=p.y+p.height+5)
   .sort((a,b)=>deckDistance(player,a)-deckDistance(player,b)).slice(0,1)
  feedback=hit.length?"Hit!":selected>=2?"Out of reach":"Miss"
  for(const p of hit){p.hp=Math.max(0,p.hp-weapon.damage);p.flash=.16}
  if(!raid.enemies.some(p=>p.hp))finish(true)
 }
 ocean.addEventListener("pointermove",e=>{
  if(raid){aim.x=e.clientX;aim.y=e.clientY}
  if(!player||!drag||!ready())return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(Math.hypot(dx,dy)>5)drag.moved=true
  player.yaw=drag.yaw-dx*4/w
  player.pitch=THREE.MathUtils.clamp(drag.pitch-dy*2.5/h,-1.12,.94)
 })
 ocean.addEventListener("pointerdown",e=>{
  if(!ready()||!e.isPrimary)return
  if(player){
   ocean.setPointerCapture(e.pointerId)
   drag={x:e.clientX,y:e.clientY,yaw:player.yaw,pitch:player.pitch}
  }else if(boxPos&&Math.hypot(e.clientX-boxPos.x,e.clientY-boxPos.y)<Math.max(40,h*.12))open()
 })
 ocean.addEventListener("pointerup",e=>{
  if(!drag||!e.isPrimary)return
  const click=!drag.moved
  drag=null
  if(!click)return
  aim.x=e.clientX;aim.y=e.clientY
  if(raid)attack()
  else if(boxPos&&Math.hypot(e.clientX-boxPos.x,e.clientY-boxPos.y)<h*.18)open()
 })
 ocean.addEventListener("pointercancel",()=>{drag=null})
 window.addEventListener("keydown",e=>{
  if(!ready()||e.altKey||e.ctrlKey||e.metaKey)return
  const k=e.key.toLowerCase()
  const move=["w","a","s","d","shift","arrowleft","arrowright","arrowup","arrowdown"].includes(k)
  if(!player&&!["g","r","c"].includes(k))return
  if(player&&!move&&!["1","2","3","4","x","escape","z"," ","f","g","r","c"].includes(k))return
  e.preventDefault();e.stopImmediatePropagation()
  if(move){held.add(k);return}
  if(e.repeat)return
  if(!raid){
   if(k==="r")begin()
   else if(k==="c")open()
   else if(k==="g"||k==="escape")onDeck(!player)
   return
  }
  if(k==="escape")finish(false)
  else if(k==="x")attack()
  else if(["1","2","3","4"].includes(k))select(Number(k)-1)
 },true)
 function overlay(){
  for(const p of raid.enemies){
   if(!p.hp||p.delay>0||!p.height)continue
   const size=Math.min(110,Math.max(32,p.height*.47))
   ctx.fillStyle="#230e16";ctx.fillRect(p.x-size/2-2,p.y-12,size+4,9)
   ctx.fillStyle=p.flash?"white":p.wind>0?"#ffcb47":"#fc6050";ctx.fillRect(p.x-size/2,p.y-10,size*p.hp/p.max,5)
  }
  if(player.hurt>0){
   const shade=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.hypot(w,h)/2)
   shade.addColorStop(0,"transparent");shade.addColorStop(1,"rgba(188,36,17,"+player.hurt*2+")")
   ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)
  }
  const x=aim.x,y=aim.y
  ctx.save()
  ctx.translate(w*.82,h+22)
  const scale=Math.min(h/670,w/940)
  ctx.scale(scale,scale)
  const recoil=Math.sin(flash/.22*Math.PI)
  ctx.rotate(Math.atan2(x-w*.82,h+22-y)*.64+(selected>=2?recoil*1.35-.32:recoil*.08))
  if(selected>=2){
   const steel=ctx.createLinearGradient(-10,0,14,0)
   steel.addColorStop(0,selected===3?"#00f2ff":"#547797");steel.addColorStop(.56,"#faffff");steel.addColorStop(1,selected===3?"#994cff":"#93bdd7")
   ctx.fillStyle=steel;ctx.beginPath();ctx.moveTo(-12,-96);ctx.quadraticCurveTo(-10,-270,21,-423)
   ctx.quadraticCurveTo(39,-383,29,-355);ctx.lineTo(10,-96);ctx.fill()
   oval(0,-96,45,9,"#dfae48")
   line("#152234",24,0,-90,0,0)
   for(let j=0;j<7;j++)line("#bb2923",6,-10,-91+j*13,10,-81+j*13)
   if(flash){ctx.strokeStyle="#ecffffcc";ctx.lineWidth=6;ctx.beginPath();ctx.arc(-230,-80,325,-1.7,-.15);ctx.stroke()}
  }else{
   const len=selected?355:217
   line("#311c16",70,0,0,0,40-len)
   line("#985632",55,0,0,0,40-len)
   for(const [width,color] of [[39,"#172433"],[30,"#677779"],[12,"#283a43"],[4,"#cad4cd"]])line(color,width,0,0,0,-len)
   for(const j of [55,len-26])line("#e1af54",13,-22,-j,22,-j)
   line("#986734",14,-21,-86,-43,-122)
   if(flash>.11){oval(0,-len-27,31,49,"#ffc140bd");oval(0,-len-27,14,36,"#fff9c7")}
  }
  ctx.restore()
  const color=reload?"#ffc776":"#ffffff"
  ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,13,0,Math.PI*2);ctx.stroke()
  line(color,2,x-21,y,x+21,y);line(color,2,x,y-21,x,y+21)
 }
 function paint(t,light){
  if(!canRender)return
  try{paintShip??=makeGalleon()}
  catch{canRender=false;reset();return}
  boxPos=paintShip(t,light,raid,vault.open,player)
  if(raid)overlay()
 }
 return {tick,paint,reset,get player(){return player},get active(){return !!raid}}
})()
