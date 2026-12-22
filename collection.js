const maps = [
 ['Pirate Village','Saltwater harbor',['Mackerel','Red snapper','Goldfin tuna','Treasure Grouper']],
 ['Deserted Island','Tropical shallows',['Clownfish','Parrotfish','Reef shark','Lagoon Wrasse']],
 ['Sahra Desert','Hidden oasis',['Tilapia','Catfish','Sand perch','Dune Loach']],
 ['Volcanic Islands','Lava coast',['Rockfish','Fire eel','Ember marlin','Magma Lionfish']],
 ['Glacier Bay','Arctic fjord',['Arctic char','Cod','Icefin salmon','Glacier Sturgeon']],
 ['Moonlit Marsh','Quiet wetlands',['Bass','Pike','Moon carp','Glow Gar']],
 ['Cursed Ship','Phantom waters',['Ghost eel','Skullfin','Spectral shark','Phantom Angler']],
 ['Abandoned Store','Flooded aisles',['Shelf perch','Rusty carp','Shopping cart catfish','Copper Suckerfish']],
 ['Candy Land','Bubblegum lagoon',['Gummy guppy','Licorice eel','Sugarplum ray','Peppermint Koi']],
 ['Waterbottle Explosion','Soda springs',['Bubble bass','Fizzfin','Rocket tuna','Jetwing']]
]

const cursedShipName='Cursed Ship'
const atlasOdds=new Map()
for(const [,,names] of maps){
 const legendary=['Ember marlin','Moon carp','Spectral shark','Sugarplum ray','Rocket tuna'].includes(names[2])
 const rates=legendary?[55,30,5,10]:[55,30,10,5]
 names.forEach((name,i)=>atlasOdds.set(name,{
  rarity:['Common','Uncommon',legendary?'Legendary':'Rare',legendary?'Rare':'Legendary'][i],chance:rates[i]
 }))
}
function trophy(rarity){return rarity==="Rare"||rarity==="Legendary"}
function gearWeight(rarity,boat,hook){
 return trophy(rarity)?(2+boat)*(2+hook):4
}
function savedGear(){
 let state={}
 try{state=JSON.parse(localStorage.ficsh1||'{}')}catch{}
 const boat=state.boat||0
 return {boat:state.equipmentVersion?boat:[0,1,1,2][boat],hook:state.hook||0,bait:state.bait||0}
}
function atlasChances(names,{boat,hook}=savedGear()){
 const weights=names.map(name=>{
  const {rarity,chance}=atlasOdds.get(name)
  return chance*gearWeight(rarity,boat,hook)
 })
 const total=weights.reduce((a,b)=>a+b,0)
 return weights.map(weight=>100*weight/total)
}
function rollAtlas(names,gear){
 const chances=atlasChances(names,gear)
 let roll=Math.random()*100
 return names.find((_,i)=>(roll-=chances[i])<0)||names[names.length-1]
}

const collectionPage=new URL('Fish-Unlocked.html',document.currentScript.src)
function collection(group,bag=[]){
 const key='ficsh.collection.'+group
 const owned=new Set()
 function refresh(){
  try{
   for(const name of JSON.parse(localStorage.getItem(key)||'[]')) owned.add(name)
  }catch{}
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify([...owned]))}catch{}
 }
 refresh()
 for(const i of bag) if(fish[i])owned.add(fish[i].name)
 if(bag.length)save()
 const button=document.getElementById('collectionButton')
 const dialog=document.createElement('dialog')
 dialog.className='collectionWindow'
 dialog.setAttribute('aria-label','Fish collection')
 dialog.innerHTML='<button aria-label="Close collection">×</button><iframe title="Fish collection"></iframe>'
 dialog.querySelector('button').onclick=()=>dialog.close()
 document.body.append(dialog)
 button.onclick=()=>{
  refresh()
  const page=new URL(collectionPage)
  page.searchParams.set('group',group)
  page.searchParams.set('caught',JSON.stringify([...owned]))
  dialog.querySelector('iframe').src=page.href
  dialog.showModal()
 }
 return {unlock(name){refresh();owned.add(name);save()}}
}
