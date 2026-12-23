// Stable string keys keep salvage separate from numeric collection IDs.
const salvage=new Map()
function addSalvage(key,name,weight){
 const image=new Image()
 image.fetchPriority="low"
 image.src=new URL("salvage/"+key+".png",document.currentScript.src).href
 salvage.set("scrap-"+key,{image,name,value:0,weight,rarity:"Garbage"})
}
addSalvage("can","Dented Soda Can",36)
addSalvage("tin","Rusty Tin Can",25)
addSalvage("chain","Broken Anchor Chain",20)
addSalvage("anchor","Wreck Anchor",13)
addSalvage("bell","Brass Ship Bell",6)
function rollSalvage(){
 let roll=Math.random()*100
 for(const [id,item] of salvage){
  roll-=item.weight
  if(roll<0)return id
 }
}
function bagItem(id){return salvage.get(id)||fish[id]}
