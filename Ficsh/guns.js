// The shop and both dive views draw the same model, with the muzzle at (0, 0).
const diveGuns=[
 {name:"Speargun",price:0,delay:360,assist:0,color:"#fffbc2",metal:"#a7b9ba",body:"#995833"},
 {name:"Kitsune Koi",price:100000,delay:420,assist:14,color:"#ed94ff",metal:"#ffd576",body:"#7c339e",fish:"kitsune-koi",immunityBonus:true},
 {name:"Bubble Bass",price:350,delay:180,assist:0,color:"#59ffee",metal:"#a9fff9",body:"#028991",fish:"bubble-bass"},
 {name:"Tsunami Shark",price:900,delay:750,assist:28,color:"#68afff",metal:"#cbeaff",body:"#1555b5",fish:"tsunami-shark"}
]
for(const gun of diveGuns){
 gun.trait=gun.assist?gun.assist+" px aim assist":gun.delay<360?"Rapid fire":"Standard"
 if(!gun.fish)continue
 gun.image=new Image()
 gun.image.src="../fish/"+gun.fish+".png"
}
function gunAvailable(i){
 return !!diveGuns[i]&&(s.owned.gun.includes(i)||(diveGuns[i].immunityBonus&&pirateImmunity()))
}
function drawGun(p,gun,loaded=true){
 p.save()
 const {color,metal,body}=gun
 const dark="#07192c"
 function band(y,width,height,tint){
  const g=p.createLinearGradient(-width,0,width,0)
  for(const [stop,c] of [[0,dark],[.23,tint],[.39,"#ffffff"],[.47,tint],[1,dark]])g.addColorStop(stop,c)
  p.fillStyle=g
  p.beginPath();p.roundRect(-width,y,width*2,height,Math.min(7,height/3));p.fill()
 }
 if(loaded){
  band(-48,4,110,metal)
  p.fillStyle=metal;p.beginPath();p.moveTo(0,-66);p.lineTo(-9,-40);p.lineTo(0,-46);p.lineTo(9,-40);p.fill()
 }
 band(0,19,232,metal)
 band(4,12,160,body)
 for(const side of [-1,1]){
  p.save();p.scale(side,1)
  p.beginPath();p.moveTo(13,9);p.quadraticCurveTo(39,60,32,161)
  p.strokeStyle=dark;p.lineWidth=10;p.stroke()
  p.strokeStyle=color;p.lineWidth=3;p.stroke()
  if(gun.fish){
   p.beginPath();p.moveTo(21,114);p.quadraticCurveTo(58,130,64,184)
   p.lineTo(31,165);p.fillStyle=body;p.fill();p.strokeStyle=metal;p.stroke()
  }
  p.restore()
 }
 band(200,29,113,body)
 for(let y=232;y<306;y+=12)band(y,30,7,dark)
 band(305,32,10,metal)
 band(88,38,140,metal);band(95,34,125,body)
 band(0,24,12,metal);band(72,23,9,metal)
 for(const y of [22,39,56,197,210])band(y,11,5,color)
 if(gun.image?.naturalWidth){
  p.translate(0,148);p.rotate(Math.PI/2)
  p.shadowBlur=10;p.shadowColor=color
  p.drawImage(gun.image,-54,-54,108,108)
 }else{
  band(98,10,112,metal)
  for(const y of [115,180])band(y,26,9,metal)
 }
 p.restore()
}
function gunPreview(element,gun){
 const canvas=document.createElement("canvas")
 canvas.width=canvas.height=480
 canvas.style.cssText="display:block;width:100%"
 element.append(canvas)
 const p=canvas.getContext("2d")
 function paint(){
  p.clearRect(0,0,480,480)
  p.save();p.translate(240,240);p.rotate(.76);p.scale(1.43,1.43);p.translate(0,-125)
  drawGun(p,gun)
  p.restore()
 }
 paint()
 if(gun.image&&!gun.image.complete)gun.image.addEventListener("load",paint,{once:true})
}
