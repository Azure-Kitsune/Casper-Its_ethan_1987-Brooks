const fish = [
  {name:"Atlantic Cod", rarity:"Common", value:12},
  {name:"Greenland Cod", rarity:"Common", value:14},
  {name:"Silver Herring", rarity:"Common", value:10},
  {name:"Coral Snapper", rarity:"Uncommon", value:24},
  {name:"Aurora Trout", rarity:"Rare", value:42},
  {name:"Moonfin", rarity:"Legendary", value:85}
]

// Append new entries so existing saved bucket indices remain valid.
const grounds=watersForIslands()
function watersForIslands(){
 const pools=[[],[],[]]
 const groups=[
  ["Common",12,5,["Haddock|Mackerel|Mullet|Sardine|Sea Bass|Porgy","Shrimp|Mullet|Porgy|Sardine|Sea Bass|Anchovy","Haddock|Mackerel|Sardine|Herring|Capelin|Pollock"]],
  ["Uncommon",23,3,["Salmon|Amberjack|Flounder|Striped Bass","Barracuda|Amberjack|Grouper|Red Snapper","Salmon|Halibut|Arctic Char|Wolffish"]],
  ["Rare",43,2,["Bluefin Tuna|Swordfish|Blue Shark","Mahi-Mahi|Sailfish|Yellowfin Tuna|Wahoo","Oarfish|Greenland Shark|Porbeagle"]],
  ["Legendary",90,1,["Great White Shark","Whale Shark|Great Hammerhead Shark","Colossal Squid"]]
 ]
 for(const [rarity,value,weight,regions] of groups){
  regions.forEach((names,place)=>{
   for(const name of names.split("|")){
    let id=fish.findIndex(f=>f.name===name)
    if(id<0)id=fish.push({name,rarity,value})-1
    pools[place].push(...Array(weight).fill(id))
   }
  })
 }
 return pools
}

const offshore=[[],[],[4,5,5]]
const waters=[[0,1,0,1,2,3],[2,3,3,0,1,4],[1,1,0,4,4,5]]
const ports=["Pine Island","Sunset Cay","Frost Isle"]

function catchPool(place,boat=0,bait=0,hook=0){
 const pool=grounds[place].concat(...Array(5).fill(waters[place]),...Array(9).fill(offshore[boat]))
 return pool.flatMap(i=>{
  const match=[false,i<=1,fish[i].rarity!=="Common",["Rare","Legendary"].includes(fish[i].rarity)][bait]
  return Array(gearWeight(fish[i].rarity,boat,hook)*(match?[1,2,2,3][bait]:1)).fill(i)
 })
}

// Register these after legacy catches to keep existing saved bucket IDs stable.
function addRegionalFish(){
 const names=['Pine Trout','Sunset Butterflyfish','Crystal Smelt']
 names.forEach((name,place)=>{
  const image=new Image()
  image.src=new URL('../fish/'+name.toLowerCase().replaceAll(' ','-')+'.png',document.querySelector('script[src$="fish.js"]').src).href
  const id=fish.push({name,image,rarity:'Rare',value:50})-1
  grounds[place].push(id,id)
 })
}
