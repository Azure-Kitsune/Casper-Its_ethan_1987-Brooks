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

// Keep atlas fish registered in every mode so saved bucket IDs survive travel.
const destinations=maps.map(([name,,species])=>{
 const pool=[]
 species.forEach((label,tier)=>{
  const id=fish.push({
   name:label, image:"../fish/"+slug(label)+".png",
   rarity:["Common","Uncommon","Rare"][tier], value:[12,24,43][tier]
  })-1
  pool.push(...Array([6,3,1][tier]).fill(id))
 })
 return {name,species,pool}
})
const mapId=new URLSearchParams(location.search).get("map")
const destination=destinations.find(d=>slug(d.name)===mapId)

const mythicId=fish.push({
 name:"Devil’s Hole Pupfish", rarity:"Mythic", value:1000,
 image:"../fish/devils-hole-pupfish.svg"
})-1
