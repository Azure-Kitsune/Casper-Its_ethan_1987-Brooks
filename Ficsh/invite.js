// Share only the public code and game address. Room tokens stay in the game.
async function shareCrewInvite(code,url,output){
 if(!code)return
 const text=url?"Join my Ficsh crew on the same Wi-Fi! Host code: "+code:
  "Join my Ficsh crew in another tab of this browser. Choose Join and enter "+code+"."
 const message=url?text+"\n"+url:text
 output.replaceChildren()
 if(navigator.share){
  try{
   await navigator.share({title:"Join my Ficsh crew",text,...(url?{url}:{})})
   return
  }catch(e){if(e.name==="AbortError")return}
 }
 try{
  await navigator.clipboard.writeText(message)
  output.textContent="Invite copied. Paste it into a message."
 }catch{
  const field=document.createElement("textarea")
  field.readOnly=true
  field.value=message
  field.setAttribute("aria-label","Invitation to copy")
  field.rows=4
  field.style.cssText="width:100%;box-sizing:border-box;padding:8px;border-radius:10px"
  output.append(field)
  field.focus();field.select()
  if(document.execCommand?.("copy"))output.textContent="Invite copied. Paste it into a message."
  else output.prepend("Copy this invitation to share it.")
 }
}
