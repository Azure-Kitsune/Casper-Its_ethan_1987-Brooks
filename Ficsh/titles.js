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
  for(const badge of badges)badge.textContent="✦ "+active[1]+" · Titles"
  $("titleCount").textContent="Titles · "+unlocked.length+" / "+entries.length
  list.replaceChildren()
  for(const entry of entries){
   const [id,name,requirement,progress,goal]=entry
   const button=document.createElement("button")
   const label=document.createElement("span"),hint=document.createElement("small"),state=document.createElement("b")
   label.textContent=name
   hint.textContent=requirement
   label.append(hint)
   const locked=!unlocked.includes(entry)
   button.disabled=locked||active===entry
   button.setAttribute("aria-pressed",String(active===entry))
   state.textContent=locked?progress+"/"+goal:active===entry?"Equipped":"Equip"
   button.append(label,state)
   button.onclick=()=>{
    s.title=id
    draw()
    if(panel.hidden)$("sky").style.filter="none"
    render()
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
