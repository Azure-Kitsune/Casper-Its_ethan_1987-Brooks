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
 if(kind==="solar"){
  for(let i=0;i<12;i++){
   c.save();c.translate(59,40);c.rotate(i*Math.PI/6)
   path("#ffb723","M-7 24 L0 40 L7 24Z")
   c.restore()
  }
  path("#ff631b","M91 40 Q126 3 157 6 L137 29 L158 24 L145 41 L158 59 L136 51 L155 75 Q117 65 91 40")
  path(shade("#b52a22","#ffbb23","#fff4ae"),"M5 41 Q40 -11 120 40 Q44 92 5 41")
  for(let i=0;i<6;i++)oval("#fff4ae",48+i*10,39,4,13-i*1.7,.42)
  path("#a72b25","M34 45 Q59 43 75 64 Q45 61 34 45 M8 42 Q9 64 29 67 Q6 67 8 42")
  eye(24,36,4)
 }else if(kind==="koi"){
  for(let i=-4;i<=4;i++){
   c.save();c.translate(103,40);c.rotate(i*.17)
   path(i%2?"#ff8255":"#ae386a","M0 0 Q24 -16 52 -3 Q35 10 0 4")
   path("#fff1bd","M34 -6 L52 -3 L37 2 L42 -2Z")
   c.restore()
  }
  path("#f45b31","M37 29 Q58 1 91 16 L76 28 M46 50 Q60 78 91 70 L74 50")
  path(shade("#ffc572","#fff9e4","#ef9874"),"M6 41 Q33 0 108 36 L110 45 Q42 79 6 41")
  oval("#ec4031",35,27,13,6,-.22);oval("#ff7132",78,41,16,10)
  path("#e44339","M17 43 L40 32 L32 43 M44 44 Q60 39 69 57 Q52 58 44 44")
  eye(24,38,3)
 }else if(kind==="aurora"){
  path(shade("#ccfff9","#39e4c8","#7354ff"),"M35 28 L47 5 L56 18 L72 1 L80 19 L105 7 L95 30 L116 42 L98 68 L78 60 L66 78 L41 53 M107 40 L155 9 L140 41 L155 72Z")
  path(shade("#24489c","#35d5ee","#edfffe"),"M6 42 Q42 -5 119 40 Q49 88 6 42")
  for(let x=40;x<103;x+=15){
   path("#eaffff",`M${x} 40 l5 -10 5 10 -5 10Z`)
   oval("#437aca",x+5,40,2,4)
  }
  eye(24,37,4)
 }else if(kind==="eclipse"){
  path("#9951cf","M83 42 L151 14 L137 44 L153 73Z M59 30 L77 6 L83 21 L103 14 L98 40")
  oval(shade("#71399c","#191039","#693aac"),65,46,51,29)
  path("#eab3ff","M65 24 Q43 -14 14 14 Q43 -8 57 25 M68 47 Q88 40 95 61 Q77 59 68 47")
  oval("#ffda63",14,14,10);oval("#32154c",16,12,8)
  path("#110a29","M14 42 Q32 60 56 52 Q36 83 14 50")
  for(let x=22;x<=46;x+=8)path("#fff3bb",`M${x} 53 l5 1 -3 8Z`)
  eye(40,36,6)
  for(let i=0;i<8;i++)oval("#ffde8c",57+i*7,36-7*Math.sin(i*.6),1.5)
 }else if(kind==="baiji"){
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
