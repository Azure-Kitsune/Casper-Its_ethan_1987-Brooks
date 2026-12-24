const titlePowers={
 deckhand:{zone:2,description:"+2 points to catch zone"},
 angler:{wait:.75,description:"25% shorter bite wait"},
 reef:{air:300,description:"+5 minutes of dive air"},
 legend:{legendary:2,description:"2× Legendary fish sale price"},
 atlas:{speed:1.25,description:"25% faster sailing"},
 keeper:{lockDamage:6,description:"Half damage to your chest lock"},
 corsair:{damage:2,description:"2× weapon damage against pirates"},
 myth:{conserve:.5,description:"50% chance to keep your bait after reeling"},
 god:{reel:.65,description:"35% slower fishing marker"},
 divine:{sale:2,description:"2× sale price for every fish"},
 master:{zone:10,speed:1.4,wait:.5,description:"+10 catch zone points · 40% faster sailing · Half bite wait"},
 kitsune:{
  fullZone:true,wait:.1,conserve:1,sale:10,speed:2,air:3000,damage:10,invincible:true,
  description:"100% catch zone · 90% shorter bite wait · Unlimited bait · 10× fish sales · 2× sailing speed · 60 min air · 10× weapon damage · Pirate immunity for you and your chest"
 }
}
let titlePower=titlePowers.deckhand
function fishPrice(item){
 const bonus=item.rarity==="Legendary"?titlePower.legendary:1
 return item.value*(titlePower.sale||bonus||1)
}
;(()=>{
 const menu=$("titles"),list=$("titleList")
 const badges=[$("startTitle"),$("playTitle")]

 function milestones(){
  islandBook.refresh()
  atlasBook.refresh()
  const caught=fish.filter(item=>(item.atlas?atlasBook:islandBook).owned.has(item.name))
  const count=caught.length
  const tier=name=>caught.filter(item=>item.rarity===name).length
  return [
   ["deckhand","Deckhand","Start your adventure",1,1],
   ["angler","First Bite","Collect your first fish",count,1],
   ["reef","Reef Scout","Collect 10 species",count,10],
   ["legend","Living Legend","Collect a Legendary fish",tier("Legendary"),1],
   ["atlas","Atlas Explorer","Collect 20 Atlas species",caught.filter(item=>item.atlas).length,20],
   ["keeper","Treasure Keeper","Defend your chest once",s.defenses||0,1],
   ["corsair","Storm Corsair","Win 3 ship raids",s.shipsRaided||0,3],
   ["myth","Myth Seeker","Collect a Mythic fish",tier("Mythic"),1],
   ["god","Ocean Sovereign","Collect a God fish",tier("God"),1],
   ["divine","Divine Angler","Collect a Divine fish",tier("Divine"),1],
   ["master","Master of the Seas","Complete the standard collection",count,fish.length],
   ...(localDeveloper?[["kitsune","Kitsune Emperor","Unlock the Admin Panel",Number(!!s.adminTitles),1]]:[])
  ]
 }

 function render(){
  const entries=milestones()
  const unlocked=localDeveloper&&s.adminTitles?entries:entries.filter(([, , ,progress,goal])=>progress>=goal)
  const active=unlocked.find(([id])=>id===s.title)||entries[0]
  titlePower=titlePowers[active[0]]
  for(const badge of badges){
   badge.textContent="✦ "+active[1]+" · Titles"
   badge.title=titlePower.description
  }
  $("titleCount").textContent="Titles · "+unlocked.length+" / "+entries.length
  list.replaceChildren()
  for(const entry of entries){
   const [id,name,requirement,progress,goal]=entry
   const button=document.createElement("button")
   const label=document.createElement("span"),hint=document.createElement("small"),state=document.createElement("b")
   label.textContent=name
   hint.textContent=requirement
   const power=document.createElement("small")
   power.textContent=titlePowers[id].description
   power.style.color="#86efcd"
   label.append(power,hint)
   const locked=!unlocked.includes(entry)
   button.disabled=locked||active===entry
   button.setAttribute("aria-pressed",String(active===entry))
   state.textContent=locked?progress+"/"+goal:active===entry?"Equipped":"Equip"
   button.append(label,state)
   button.onclick=()=>{
    s.title=id
    render()
    draw()
    if(panel.hidden)$("sky").style.filter="none"
    $("titleStatus").textContent=name+" equipped. "+$("save").textContent
    $("closeTitles").focus({preventScroll:true})
   }
   list.append(button)
  }
 }
 for(const badge of badges)badge.onclick=()=>{
  if(mode||lifting)return
  keys.clear()
  render()
  $("titleStatus").textContent=""
  menu.showModal()
 }
 $("closeTitles").onclick=()=>menu.close()
 render()
})()
