// Draw the collection portrait and the underwater mesh texture from one silhouette.
function specialArt(kind){
 const canvas=document.createElement("canvas")
 canvas.width=640;canvas.height=320
 const c=canvas.getContext("2d")
 c.scale(4,4)
 function path(color,d){
  c.fillStyle=color
  c.fill(new Path2D(d))
 }
 function oval(color,x,y,a,b=a,angle=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,angle,0,Math.PI*2);c.fill()
 }
 function shade(top,mid,base){
  const g=c.createLinearGradient(0,16,0,63)
  g.addColorStop(0,top);g.addColorStop(.55,mid);g.addColorStop(1,base)
  return g
 }
 function eye(x,y,r){
  oval("#ffedc0",x,y,r+1)
  oval("#101e31",x,y,r)
  oval("white",x-.35*r,y-.4*r,r*.3)
 }
 if(kind==="baiji"){
  path("#638aa7","M65 31 Q83 9 94 14 Q86 23 93 31 M133 42 Q143 24 159 28 L146 44 L157 58 Q140 56 133 42")
  path(shade("#4c7396","#b3d6e7","#fffdf1"),"M2 45 L24 37 C30 13 93 17 120 35 L144 42 Q121 43 85 52 Q40 60 23 45 Q0 51 2 45")
  path("#719ab5","M51 42 Q54 60 84 67 L68 47")
  path("#456885","M3 46 L38 41 Q26 45 3 46")
  eye(33,35,1.6)
 }else if(kind==="cow"){
  path("#554945","M124 43 Q144 15 159 24 L148 41 L157 58 Q137 59 124 43")
  path(shade("#423932","#786457","#bda98a"),"M5 43 Q7 23 32 25 C70 3 105 19 119 32 L141 41 C106 47 107 68 55 62 Q29 59 18 50 Q1 60 5 43")
  for(let i=0;i<55;i++)oval("#dac9a33b",29+i*37%77,33+i*23%17,1+i%4,.7,-.3)
  oval("#544941",13,48,11,7)
  path("#51463e","M38 44 Q36 62 55 72 Q66 72 53 52")
  eye(20,35,2)
  oval("#241e1d",7,44,2,1)
 }else if(kind==="gold"){
  path("#df8422","M113 40 Q147 6 156 22 Q148 39 156 60 Q146 74 113 40 M59 25 Q85 0 109 20 L98 34 M70 54 L105 71 L96 49")
  path(shade("#945022","#ffb827","#fff3a2"),"M4 39 Q40 2 98 29 L129 34 L129 47 Q109 44 85 55 Q38 75 4 39")
  for(let x=42;x<108;x+=6)for(let y=32;y<51;y+=6)oval("#fff7aa99",x+y%4,y,2,1.4)
  path("#ea8c21","M37 42 L65 47 Q50 65 37 42")
  eye(22,35,4)
 }else{
  path("#ffabc2","M50 38 Q86 8 116 37 Q139 52 158 28 Q142 72 96 53 L55 55")
  for(let x of [43,83])path("#ec86a1",`M${x} 43 l9 19 9 6 -9 -1 -1 6 -4 -8 -14 -14`)
  path(shade("#ffa2b0","#ffd0d2","#fff4dc"),"M7 45 Q6 20 45 32 Q78 27 112 43 Q140 52 158 28 Q144 60 106 50 Q7 70 7 45")
  for(let i=0;i<3;i++){
   const x=38+i*6,y=10+i*12
   oval("#ee537e",x,y+6,4,12,.7+i*.3)
   for(let j=0;j<6;j++)oval("#ff829a",x+j*2-5,y+10-j*1.5,1,5,.1)
  }
  eye(16,40,3)
  path("#a43e62","M8 47 Q18 52 24 46 Q18 54 8 47")
 }
 const image=new Image()
 image.src=canvas.toDataURL()
 const texture=document.createElement("canvas")
 texture.width=160;texture.height=80
 const ctx=texture.getContext("2d")
 ctx.drawImage(canvas,0,0,160,80)
 return {image,pixels:ctx.getImageData(0,0,160,80).data}
}
