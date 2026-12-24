// Run with node multiplayer.cjs. Only game assets and room state are served.
const http=require("node:http"),fs=require("node:fs"),path=require("node:path")
const {randomBytes,randomInt}=require("node:crypto")
const rooms=new Map()
const expiry=30000
function cleanup(){
 const cutoff=Date.now()-expiry
 for(const [key,room] of rooms){
  if(room.players.get(room.host).seen<cutoff){rooms.delete(key);continue}
  for(const [token,p] of room.players)if(p.seen<cutoff)room.players.delete(token)
 }
}
setInterval(cleanup,10000).unref()
function handle(data){
 cleanup()
 let {action,code,token}=data
 if(action==="check")return {available:true}
 let room=rooms.get(code)
 if(action==="host"){
  if(rooms.size>=300)return {error:"Server full. Try again later."}
  do{code=String(randomInt(100000000)).padStart(8,"0")}while(rooms.has(code))
  room={players:new Map(),next:1}
  rooms.set(code,room)
 }
 if(!room)return {error:"Room not found. Check the host code."}
 const entering=action==="host"||action==="join"
 if(entering){
  if(room.players.size>=6)return {error:"This room is full."}
  token=randomBytes(24).toString("hex")
  if(action==="host")room.host=token
  room.players.set(token,{id:room.next++,seen:Date.now()})
 }
 const player=room.players.get(token)
 if(!player)return {error:"Connection expired. Join again."}
 if(action==="leave"){
  if(token===room.host)rooms.delete(code)
  else room.players.delete(token)
  return {}
 }
 player.seen=Date.now()
 const {x,y,a,activity}=data
 if([x,y,a].every(n=>Number.isFinite(n)&&Math.abs(n)<1e7)){
  Object.assign(player,{x,y,a,activity:["Fishing","Diving","Ashore","Sailing"].includes(activity)?activity:"Sailing"})
 }
 return {code,id:player.id,token:entering?token:undefined,players:[...room.players.values()]}
}
const types={".html":"text/html",".css":"text/css",".js":"text/javascript",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".txt":"text/plain"}
const server=http.createServer(async(req,res)=>{
 function fail(n){res.writeHead(n);res.end()}
 try{
  if(req.url==="/crew"&&req.method==="POST"){
   if(req.headers["content-type"]!=="application/json")return fail(415)
   let input=""
   for await(const chunk of req){input+=chunk;if(input.length>2048)return fail(413)}
   const data=JSON.parse(input)
   const result=handle(data)
   if(data.action==="host"&&result.code&&server.address().address==="0.0.0.0"&&req.socket.remoteAddress==="127.0.0.1"){
    const interfaces=Object.entries(require("node:os").networkInterfaces())
    const addresses=interfaces.sort(([a],[b])=>Number(/wi-fi|wireless/i.test(b))-Number(/wi-fi|wireless/i.test(a))).flatMap(([,nets])=>nets)
    const lan=addresses.find(net=>net.family==="IPv4"&&!net.internal&&/^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(net.address))
    if(lan)result.lan="http://"+lan.address+":"+port
   }
   res.writeHead(200,{"Content-Type":"application/json","Cache-Control":"no-store"})
   return res.end(JSON.stringify(result))
  }
  if(req.method!=="GET"&&req.method!=="HEAD")return fail(405)
  let name=decodeURIComponent(new URL(req.url,"http://localhost").pathname).slice(1)||"index.html"
  if(!/^(?:(?:Ficsh|fish|maps)\/(?:[a-z0-9_-]+\/)*)?[a-z0-9 _'().-]+\.[a-z0-9]+$/i.test(name))return fail(404)
  const type=types[path.extname(name).toLowerCase()]
  if(!type||name.startsWith(".")||name.includes("/.")||(name.toLowerCase()==="ficsh/admin.js"&&!["127.0.0.1","::1"].includes(req.socket.remoteAddress)))return fail(404)
  const file=path.join(__dirname,name)
  const info=await fs.promises.stat(file)
  if(!info.isFile())return fail(404)
  res.writeHead(200,{"Content-Type":type,"Content-Length":info.size,"X-Content-Type-Options":"nosniff"})
  if(req.method==="HEAD")return res.end()
  fs.createReadStream(file).on("error",()=>res.destroy()).pipe(res)
 }catch{fail(400)}
})
const port=Number(process.env.PORT||8787)
server.listen(port,process.env.HOST||"127.0.0.1",()=>{
 console.log("Ficsh is running. Press Ctrl+C to stop.")
 if(server.address().address==="0.0.0.0"){
  for(const net of Object.values(require("node:os").networkInterfaces()).flat())
   if(net.family==="IPv4"&&!net.internal)console.log("Wi-Fi address: http://"+net.address+":"+port)
 }
 console.log("On this computer: http://127.0.0.1:"+port)
})
