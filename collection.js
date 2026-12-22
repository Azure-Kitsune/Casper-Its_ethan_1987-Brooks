const maps = [
 ['Pirate Village','Saltwater harbor',['Mackerel','Red snapper','Goldfin tuna']],
 ['Deserted Island','Tropical shallows',['Clownfish','Parrotfish','Reef shark']],
 ['Sahra Desert','Hidden oasis',['Tilapia','Catfish','Sand perch']],
 ['Volcanic Islands','Lava coast',['Rockfish','Fire eel','Ember marlin']],
 ['Glacier Bay','Arctic fjord',['Arctic char','Cod','Icefin salmon']],
 ['Moonlit Marsh','Quiet wetlands',['Bass','Pike','Moon carp']],
 ['Cursed Ship','Phantom waters',['Ghost eel','Skullfin','Spectral shark']],
 ['Abandoned Store','Flooded aisles',['Shelf perch','Rusty carp','Shopping cart catfish']],
 ['Candy Land','Bubblegum lagoon',['Gummy guppy','Licorice eel','Sugarplum ray']],
 ['Waterbottle Explosion','Soda springs',['Bubble bass','Fizzfin','Rocket tuna']]
]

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
