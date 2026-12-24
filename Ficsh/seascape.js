// A seamless, distant underwater landscape shared by the two dive cameras.
function divePanorama(place){
 const canvas=document.createElement("canvas")
 canvas.width=canvas.height=1024
 const p=canvas.getContext("2d")
 const [water,deep,light]=diveColors[place]
 let seed=1909+place*853
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 function gradient(...colors){
  const g=p.createLinearGradient(0,0,0,1024)
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
  return g
 }
 function oval(x,y,w,h,color,angle=0){
  p.fillStyle=color;p.beginPath();p.ellipse(x,y,w,h,angle,0,Math.PI*2);p.fill()
 }
 function line(color,width,...points){
  p.strokeStyle=color;p.lineWidth=width;p.beginPath()
  for(let i=0;i<points.length;i+=2)p.lineTo(points[i],points[i+1])
  p.stroke()
 }
 function shape(color,...points){
  p.fillStyle=color;p.beginPath()
  for(let i=0;i<points.length;i+=2)p.lineTo(points[i],points[i+1])
  p.fill()
 }
 function glow(x,y,r,color){
  const g=p.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color+"00")
  p.fillStyle=g;p.fillRect(x-r,y-r,r*2,r*2)
 }
 // Repeat the same drawing across the seam, including its random details.
 function tile(x,y,draw){
  const start=seed
  for(const offset of [0,x<512?1024:-1024]){
   seed=start;p.save();p.translate(x+offset,y);draw();p.restore()
  }
 }
 p.lineCap="round";p.lineJoin="round"
 p.fillStyle=gradient(water,water,deep);p.fillRect(0,0,1024,1024)
 for(let i=0;i<28;i++)tile(random()*1024,0,()=>{
  const width=6+random()*95
  shape(gradient(light+"47",light+"03",light+"00"),0,0,width,0,250+width*2,760,185,760)
 })
 // Silhouettes fade into the water at different distances.
 for(let layer=0;layer<3;layer++){
  p.globalAlpha=.22+layer*.14
  for(let i=0;i<12;i++)tile(i*86+random()*25,150+layer*230+random()*260,()=>{
   const r=36+random()*87
   shape(deep,-r,1024,-r,90,-r*.56,12,0,-24,r*.8,0,r,160,r,1024)
   oval(0,4,r*.79,21,deep)
  })
 }
 p.globalAlpha=1
 function branch(x,y,length,angle,n,color){
  const a=x+Math.sin(angle)*length,b=y-Math.cos(angle)*length
  line(color,n*2+2,x,y,a,b)
  if(n>0)for(const sign of [-1,1])branch(a,b,length*(.58+.24*random()),angle+sign*(.28+.4*random()),n-1,color)
  else oval(a,b,3,4,light)
 }
 function landmark(){
  switch(ports[place]){
   case "Pine Island":
    for(let i=0;i<8;i++){
     const x=i*24-90,phase=random()*6
     let prev=x
     for(let j=1;j<=16;j++){
      const a=x+Math.sin(j*.45+phase)*18
      line("#103e38",4,prev,18-j*18,a,-j*18)
      oval(a+(j%2?9:-9),-j*18,6,22,j%2?"#56904f":"#205e46",j%2?.55:-.55)
      prev=a
     }
    }
    break
   case "Sunset Cay":
    for(let i=-2;i<=2;i++)branch(i*43,0,46+random()*46,i*.17,4,i%2?"#ff9473":"#c84c68")
    break
   case "Deserted Island":
    for(let i=0;i<10;i++){
     const x=random()*190-95,y=-i*20
     line("#605181",9,0,0,x,y)
     oval(x,y,51,13,"#86528a");oval(x,y-5,52,10,i%2?"#ffd381":"#ed886a")
    }
    break
   case "Frost Isle":
   case "Glacier Bay":
    for(let j=-3;j<=3;j++){
     const x=j*30,h=(place===2?-1:1)*(90+random()*210)
     shape("#589eca",x-44,0,x+10,h,x+38,0)
     shape("#d4ffff",x-44,0,x+10,h,x-13,h*.5)
     shape("#90e4ff",x-13,h*.5,x+10,h,x+2,0)
    }
    break
   case "Pirate Village":
   case "Cursed Ship":
    p.rotate(place===9?-.37:.06)
    shape("#1c2931",-125,-39,118,-39,85,2,-77,2)
    line("#815b42",6,-125,-40,118,-40)
    for(let j=-3;j<=3;j++)oval(j*23,-22,5,5,light)
    for(let j=-1;j<=1;j++){
     const x=j*64,y=-224+42*Math.abs(j)
     line(deep,6,x,-36,x,y)
     line(deep,2,x,y,x-55,-40)
     for(let k=0;k<2;k++){
      const top=y+14+k*58
      line(deep,5,x-30,top,x+30,top)
      shape(place===9?"#56717b":"#baaa83",x-27,top,x+27,top,x+34,top+50,x,top+42,x-34,top+50)
     }
     if(place===9)glow(x,-22,43,"#61ffcd")
    }
    break
   case "Sahra Desert":
    for(let i=0;i<6;i++){
     const y=-i*33,r=122-i*11
     shape(i%2?"#c07e49":"#905438",-r,y,r,y,r-8,y-34,-r+16,y-34)
     line("#edb473",5,-r+12,y-32,r-10,y-32)
    }
    break
   case "Volcanic Islands":
    for(let i=-3;i<=3;i++){
     const x=i*34,y=-65-random()*148
     shape("#251b33",x-32,16,x-18,y,x+16,y+4,x+39,16)
     line("#ff5e24",5,x-17,y,x+8,y+5,x,y+27,x+11,y+46)
     glow(x,y,46,"#ff6227");oval(x,y,13,3,"#ffe589")
     for(let j=0;j<12;j++)oval(x+random()*32-16,y-random()*87,1.7,3,"#ffb554")
    }
    break
   case "Moonlit Marsh":
    for(let j=-3;j<=3;j++){
     const x=j*35
     line("#183338",11,0,-280,x*.4,-115,x,-58,x+random()*35,16)
     for(let k=0;k<6;k++)glow(x,-random()*205,9,"#c9ff7d")
    }
    break
   case "Abandoned Store":
    p.rotate(random()*.23-.1)
    for(const x of [-105,105])line(deep,9,x,10,x,-236)
    for(let y=0;y>-236;y-=46){
     line("#344351",9,-112,y,112,y)
     for(let i=-4;i<=4;i++)if(random()>.2){
      p.fillStyle=["#d9ab5f","#c56053","#67ab97","#8492bc"][(i+4)%4]
      p.fillRect(i*22-8,y-31,17,26)
      p.fillStyle="#dedec5";p.fillRect(i*22-8,y-24,17,7)
     }
    }
    break
   case "Candy Land":
    for(let j=-1;j<=1;j++){
     const x=j*80,y=-140-random()*115
     line("#ffebcc",10,x,5,x,y)
     oval(x,y,49,49,j?"#ec508b":"#7b62e6")
     p.strokeStyle="#ffe6dd";p.lineWidth=7;p.beginPath()
     for(let a=0;a<19;a+=.16)p.lineTo(x+2.4*a*Math.cos(a),y+2.4*a*Math.sin(a))
     p.stroke()
    }
    break
   case "Waterbottle Explosion":
    for(let j=-1;j<=1;j++){
     const x=j*69,y=-130-random()*80
     shape("#56cbf2",x-29,0,x-29,y+36,x-12,y,x+12,y,x+29,y+36,x+29,0)
     line("#dbffff",12,x-12,y,x+12,y)
     line("#3365cb",45,x-8,y*.5,x+8,y*.5)
     for(let k=0;k<24;k++){
      p.strokeStyle="#d0ffff";p.lineWidth=1.7;p.beginPath()
      p.arc(x+random()*50-25,y-random()*165,random()*8+2,0,Math.PI*2);p.stroke()
     }
    }
  }
 }
 for(let row=0;row<4;row++)for(let i=0;i<3;i++){
  const x=(i*341+row*139+random()*110)%1024
  const base=(place===7?0:199)+row*246+random()*94
  tile(x,base,()=>{
   const size=.56+random()*.7
   p.globalAlpha=.26+size*.32
   p.scale(random()<.5?-size:size,size)
   p.rotate((random()-.5)*.19)
   const down=place===7?-1:1
   const bank=p.createLinearGradient(0,0,0,down*215)
   bank.addColorStop(0,deep);bank.addColorStop(1,deep+"00")
   shape(bank,-172,0,-82,-12,46,-8,135,-16,168,7,112,down*85,92,down*214,-126,down*214,-138,down*63)
   oval(0,0,150,13,deep)
   landmark()
  })
 }
 p.fillStyle=gradient(light+"25",water+"36",deep+"95")
 p.fillRect(0,0,1024,1024)
 return canvas
}

function surroundDive(world,place){
 const map=new THREE.CanvasTexture(divePanorama(place))
 map.colorSpace=THREE.SRGBColorSpace
 map.wrapS=THREE.RepeatWrapping
 map.repeat.x=3
 const material=new THREE.MeshBasicMaterial({map,side:THREE.BackSide,fog:false})
 const wall=new THREE.Mesh(new THREE.CylinderGeometry(30,30,waterDepth,96,1,true),material)
 wall.position.y=seaLevel-waterDepth/2
 world.add(wall)
 return {
  shade(darkness){material.color.setScalar(.65-.43*darkness)},
  dispose(){map.dispose();material.dispose()}
 }
}
