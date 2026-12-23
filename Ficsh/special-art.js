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
 }
 const image=new Image()
 image.src=canvas.toDataURL()
 const texture=document.createElement("canvas")
 texture.width=160;texture.height=80
 const ctx=texture.getContext("2d")
 ctx.drawImage(canvas,0,0,160,80)
 return {image,pixels:ctx.getImageData(0,0,160,80).data}
}
