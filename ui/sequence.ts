// Loaded only for a mouse desktop with measured room for all three plates.
import {gsap} from "gsap"
import {ScrollTrigger} from "gsap/ScrollTrigger"

type Pose={p:number;y:number;end:number;top:number}
type Shape="east"|"west"|"up"|"hem"|"support"|"window"|"press"|"paper"|"plate"|"rule"|"text"
type Track={node:HTMLElement;shape:Shape;state:{amount:number};last:number;action:boolean}
const clamp=(v:number)=>Math.max(0,Math.min(v,1))
export type BoundScene={
 belongs:(n:HTMLElement)=>boolean
 anchor:(n:HTMLElement)=>number|undefined
 refresh:()=>boolean
 sync:()=>void
 snapshot:()=>Pose
 recover:(v:Pose)=>void
 drop:(keep:boolean)=>void
}
export type BindScene=(reel:HTMLElement)=>BoundScene|undefined

function render(track:Track){
 const {node,shape,state}=track
 const gain=clamp(state.amount)
 if(track.last===gain)return
 track.last=gain
 // A plate can be current before every control has cleared its own matte.
 // Do not expose a transparent button to the pointer or accessibility tree.
 if(track.action&&node.inert!==(gain<.96))node.inert=gain<.96
 const d=1-gain
 if(shape==="rule"){node.style.setProperty("--rule-gain",String(gain));return}
 if(shape==="plate"){node.style.setProperty("--paper-gain",String(gain));return}
 node.style.opacity=gain===1?"":String(shape==="paper"||shape==="text"?gain:Math.pow(gain,.64))
 if(shape==="paper"||shape==="text")return
 if(shape==="window"&&gain>0)node.style.removeProperty("opacity")
 if(gain===0||gain===1){
  node.style.removeProperty("translate");node.style.removeProperty("clip-path");return
 }
 const x=node.style
 if(shape==="east"){
  x.translate=d*2.7+"vw 0"
  x.clipPath="inset(-4% -4% -4% "+(d*30-5)+"%)"
 }else if(shape==="west"){
  x.translate=-d*1.1+"vw 0"
  x.clipPath="inset(-6px "+(d*106-5)+"% -6px -6px)"
 }else if(shape==="hem"){
  // Reveal the hem together with its own optical contact. The shoe is already
  // registered on the floor; there is no vertical movement of the heel.
  x.clipPath="polygon(-5% -5%,106% -5%,106% "+(gain*140-31)+"%,-5% "+(gain*140)+"%)"
 }else if(shape==="window"){
  // Clip the entire photograph, including its backdrop. The paper edge is
  // visible at the ankle; no floating fragment against the studio backdrop.
  x.clipPath="polygon(-2% "+(103-gain*127)+"%,102% "+(123-gain*127)+"%,102% 103%,-2% 103%)"
 }else if(shape==="support"){
  x.clipPath="inset("+(d*110-8)+"% -9% -8% -9%)"
 }else if(shape==="press"){
  x.clipPath="inset(-4px "+(d*105-4)+"% -4px -4px)"
 }else{
  x.translate="0 "+d*.64+"em"
  x.clipPath="inset(-5px -5px "+(d*100-4)+"% -5px)"
 }
}

export const bindScene:BindScene=(reel)=>{
 const get=(q:string)=>reel.querySelector<HTMLElement>(q)!
 const plates=get(".plates")
 const views=Array.from(plates.querySelectorAll<HTMLElement>(":scope > section"))
 const heights=()=>views.map(n=>n.getBoundingClientRect().height)
 function fits(){
  return views.length===3&&heights().every(h=>h>0&&h+3<=innerHeight)
   &&!get("#terms").querySelector('[aria-expanded="true"]')
   &&!get("#visit").querySelector('[aria-expanded="true"]')
 }
 if(!fits())return
 gsap.registerPlugin(ScrollTrigger)
 ScrollTrigger.enable()
 const origin=views.map(n=>n.getBoundingClientRect())
 const lower=origin.at(-1)!.bottom
 const painted=Array.from(plates.querySelectorAll<HTMLImageElement>("img"))
 const clock=gsap.timeline({paused:true})
 const records:Track[]=[]
 let cue:number[]=[],distance=0,sceneHeight=0,clean=false,settled=-1,decoded=false
 const triggerFor=(el:HTMLElement)=>views.findIndex(v=>v.contains(el))
 const top=()=>reel.getBoundingClientRect().top+scrollY
 const end=()=>top()+distance
 const progress=()=>clamp(-reel.getBoundingClientRect().top/distance)
 const hold=(index:number)=>index===0?cue[0]*.45:index===1?(cue[1]+cue[2])/2:(cue[3]+1)/2
 function sync(){
  if(clean)return
  const p=progress()
  const reading=p<(cue[0]+cue[1])/2?0:p<(cue[2]+cue[3])/2?1:2
  // A fast jump into a not-yet-decoded scene gets a finished, registered
  // proof, never a partial animation of a missing shoe or dress.
  const at=decoded?p:hold(reading)
  clock.progress(at,true)
  for(const entry of records)render(entry)
  if(settled!==reading){
   views.forEach((v,i)=>{v.inert=reading!==i})
   reel.dataset.reading=views[reading].id
   settled=reading
  }
 }
 function restore(){
  clock.clear()
  for(const {node,action} of records){
   if(action)node.inert=false
   for(const k of ["opacity","translate","clip-path","--rule-gain","--paper-gain"])node.style.removeProperty(k)
  }
  records.length=0
 }
 function calibrate(){
  restore()
  const [a,b,c]=heights()
  const words=views.map(n=>n.textContent!.trim().length)
  const rates=Array.from(get("#terms .rate-list").querySelectorAll<HTMLElement>(".rate[data-row]"))
  const steps=Array.from(get("#visit .visit-steps").querySelectorAll<HTMLElement>(":scope > [data-row]"))
  const reading=(h:number,i:number)=>.22*innerHeight+.24*h+Math.min(words[i]*.32,.19*innerHeight)
  const periods=[reading(a,0),(.46+.019*rates.length)*innerHeight,reading(b,1),(.48+.027*steps.length)*innerHeight,reading(c,2)]
  distance=Math.round(periods.reduce((x,y)=>x+y))
  sceneHeight=innerHeight
  const total=periods.reduce((x,y)=>x+y)
  let sum=0
  cue=periods.slice(0,4).map(n=>(sum+=n)/total)
  const first=(f:number)=>cue[0]+f*(cue[1]-cue[0])
  const second=(f:number)=>cue[2]+f*(cue[3]-cue[2])
  const erase=(a:number,b:number):[number,number]=>[first(a),first(b)]
  const enter=(a:number,b:number):[number,number]=>[second(a),second(b)]
  const push=(el:HTMLElement|string,shape:Shape,incoming?:[number,number],outgoing?:[number,number])=>{
   const node=typeof el==="string"?get(el):el
   if(!node)return
   const state={amount:incoming?0:1}
   const action=node.matches("button,a")||!!node.querySelector("button,a")
   records.push({node,shape,state,last:-1,action})
   if(incoming)clock.to(state,{amount:1,duration:incoming[1]-incoming[0],ease:"power1.inOut"},incoming[0])
   if(outgoing)clock.to(state,{amount:0,duration:outgoing[1]-outgoing[0],ease:"power1.inOut"},outgoing[0])
  }
  clock.to({p:0},{p:1,duration:1,ease:"none"},0)
  push(".paper-tone","paper",undefined,erase(.05,.87))
  push(".edge-description h2","west",undefined,erase(.13,.41))
  push(".edge-description>p:first-of-type","text",undefined,erase(.10,.34))
  push(".edge-description fieldset:first-of-type","west",undefined,erase(0,.27))
  push(".edge-description fieldset:last-of-type","west",undefined,erase(.04,.31))
  push(".edge-answer","text",undefined,erase(.06,.32))
  push(".edge-description .control-pair","west",undefined,erase(.05,.32))
  push(".edge-description .disclosure","text",undefined,erase(.25,.5))
  push(".drawing","east",undefined,erase(.32,.795))
  push("#terms h2","up",erase(.316,.508),enter(.105,.438))
  push("#terms>.disclosure","text",erase(.46,.60),enter(.3,.48))
  push("#terms .rate-list","rule",erase(.66,1),enter(.12,.43))
  for(const node of rates){
   const f=rates.indexOf(node)/Math.max(1,rates.length-1)
   const start=.568+f*.115,leave=f*.096
   push(node,"press",erase(start,start+.30),enter(leave+.062,leave+.39))
   push(node.children[0] as HTMLElement,"up",erase(start-.015,start+.18),enter(leave+.12,leave+.331))
   push(node.children[1] as HTMLElement,"text",erase(start+.04,start+.24),enter(leave+.05,leave+.28))
   push(node.querySelector<HTMLElement>(".textlink")!,"text",erase(start+.13,start+.312),enter(leave,leave+.17))
  }
  push("#terms>.extra-row","text",erase(.78,1),enter(0,.2))
  push(".visit-photo","plate",enter(.334,.578))
  push(".visit-photo","window",enter(.373,.887))
  push(".shoe-plane","support",enter(.302,.572))
  push(".fabric-plane","hem",enter(.404,.614))
  push(".visit-intro h2","up",enter(.21,.435))
  push(".visit-intro p","text",enter(.415,.648))
  for(const step of steps){
   const i=steps.indexOf(step)/Math.max(1,steps.length-1)
   push(step,"west",enter(.593+i*.155,.786+i*.155))
  }
  push("#visit>.extra-row","text",enter(.785,.962))
  push("#visit>.btn","up",enter(.816,1))
  push("#visit>.disclosure","text",enter(.453,.662))
  decoded=painted.every(n=>n.dataset.imageState==="decoded_or_ready")
  reel.dataset.held=decoded?"live":"proof"
  reel.dataset.phases=cue.map(n=>n.toFixed(5)).join(" ")
  reel.style.height=sceneHeight+distance+"px"
  plates.style.height=sceneHeight+"px"
  plates.style.setProperty("--split",get(".design-sheet").getBoundingClientRect().left+"px")
  sync()
 }
 calibrate()
 const controller=ScrollTrigger.create({
  id:"salon-paper",trigger:reel,start:"top top",end:()=>"+="+distance,
  onUpdate:sync,onRefresh:sync,invalidateOnRefresh:true
 })
 function restoreReading(p:number){
  scrollTo(0,top()+p*distance);sync()
 }
 // Preserve position if deferred code arrives after a native hash jump.
 if(lower<0)scrollBy(0,views[0].parentElement!.parentElement!.getBoundingClientRect().bottom-lower)
 else if(origin[0].top<0)restoreReading(hold(Math.max(0,origin.findIndex(v=>v.bottom>innerHeight*.32))))
 else sync()
 const snapshot=()=>({p:progress(),y:scrollY,end:end(),top:top()})
 function recover(v:Pose){
  if(v.y>v.end){
   const delta=end()-v.end
   if(Math.abs(delta)>1)scrollTo(0,v.y+delta)
  }else if(v.y>=v.top&&Math.abs(v.p*distance+top()-v.y)>1)restoreReading(v.p)
 }
 function drop(keep:boolean){
  if(clean)return
  const v=snapshot(),oldBottom=reel.getBoundingClientRect().bottom
  clean=true
  controller.kill()
  if(!ScrollTrigger.getAll().length)ScrollTrigger.disable(false)
  restore();clock.kill()
  views.forEach(n=>{n.inert=false})
  delete reel.dataset.held;delete reel.dataset.reading;delete reel.dataset.phases
  reel.style.removeProperty("height")
  plates.style.removeProperty("height");plates.style.removeProperty("--split")
  if(keep){
   if(v.y>v.end)scrollBy(0,views.at(-1)!.getBoundingClientRect().bottom-oldBottom)
   else if(v.y>=v.top){
    const target=views[settled].getBoundingClientRect()
    scrollBy(0,target.top-Math.max(0,(innerHeight-target.height)/2))
   }
  }
 }
 return {
  belongs:n=>triggerFor(n)>=0,
  anchor:n=>{const i=triggerFor(n);return i<0?undefined:top()+hold(i)*distance},
  refresh:()=>{if(!fits())return false;calibrate();controller.refresh();return true},
  sync,snapshot,recover,drop
 }
}
