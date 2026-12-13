import {atelier} from "./atelier"
import type {BoundScene,BindScene} from "./sequence"

type Layer={node:HTMLElement;owner:HTMLElement;key:string;part:string;ink:number;from:number;to:number;offset:number;value:number}
const clamp=(v:number)=>Math.min(1,Math.max(0,v))
const ramp=(t:number)=>t*t*(3-2*t)
const mode="(min-width:1024px) and (min-height:700px) and (hover:hover) and (pointer:fine)"
const within=(n:Element,q:string)=>n.closest(q)
const pageTop=(n:Element)=>n.getBoundingClientRect().top+scrollY
function printed(n:HTMLElement) {
 return Array.from(n.querySelectorAll<HTMLImageElement>("img")).every(img=>
  !img.getClientRects().length||img.dataset.imageState==="decoded_or_ready")
}
function offset(t:number,begin:number,end:number){return ramp(clamp((t-begin)/(end-begin)))}

// Reversible crop coordinates are based on ink, not observer entry. Empty
// space around the edge of a subject must not consume its visible action.
function paperLayers(pinned:boolean,compact:boolean){
 const layers:Layer[]=[]
 function insert(scope:string,part:string,from:number,to:number,ink=0,ownerSelector="",spread=0){
  const nodes=Array.from(document.querySelectorAll<HTMLElement>(scope))
  const rows=new Map<number,HTMLElement[]>()
  for(const node of nodes){
   if(!node.getClientRects().length)continue
   const owner=ownerSelector?node.closest<HTMLElement>(ownerSelector)!:node
   if(!printed(owner))continue
   const y=Math.round(pageTop(owner))
   const row=rows.get(y)||[]
   row.push(node);rows.set(y,row)
  }
  for(const row of rows.values()){
   const rowWidth=row.length
   for(const node of row){
    const owner=ownerSelector?node.closest<HTMLElement>(ownerSelector)!:node
    const box=owner.getBoundingClientRect()
    const factor=rowWidth>1?(box.left+.5*box.width)/innerWidth:0
    const key=(node.closest<HTMLElement>("[data-row]")?.dataset.row||node.closest("section")?.id||"")+":"+part
    const shift=factor*spread
    const offset=box.top+scrollY+box.height*ink
    // On a tall tablet, the top row may already be visible below the cover.
    // Leave room to complete its turn as the visitor enters the directory.
    const peek=part==="directory"&&offset<innerHeight
    const start=peek?Math.min(from-shift,offset/innerHeight+.14):from-shift
    const stop=peek?Math.min(to-shift*.45,offset/innerHeight-.196):to-shift*.45
    layers.push({node,owner,part,key,ink,from:start,to:stop,offset,value:-1})
   }
  }
 }
 insert(".services>a>.still","directory",.963,.695,.05,"",compact?.035:.105)
 insert(".editorial-copy h2 img","story",.925,compact?.56:.52,.025)
 insert(".editorial .environment","studio",.964,.025,0,".editorial")
 insert(".portrait .scarf","scarf",.897,.27,.12,".portrait")
 insert("#collection>.grid .item-open>.still","selection",.944,.55,.09,"",compact?.035:.09)
 insert(".object-photo .still","object",.934,.663,.135,"",.057)
 insert(".paired>.still","paired",.915,.585,.04,"",.049)
 insert(".garment img","hem",.911,compact?.536:.407,.02,".garment")
 if(!pinned){
  insert(".edge .drawing","study",.934,.617,.045)
  insert(".visit-photo","window",.9,.45,.055)
  insert(".visit-photo .shoe-plane","shoe",.96,.687,.055,".visit-photo")
  insert(".visit-photo .fabric-plane","silk",.869,.672,.055,".visit-photo")
 }
 function paint(scroll:number){
  const height=innerHeight
  for(const l of layers){
   const {node,offset:top,from,to,part}=l
   const p=ramp(clamp((from-(top-scroll)/height)/(from-to)))
   if(p===l.value)continue
   l.value=p
   if(part==="studio"){
    // Fit the photograph at the midpoint. Raise zoom only where travel
    // calls for overscan; its nominal resting crop is exact.
    const u=p*2-1,depth=compact?.014:.023
    node.style.translate=(-u*depth*100)+"% "+(u*depth*70)+"%"
    node.style.scale=String(1+Math.abs(u)*depth*2.15)
    continue
   }
   if(part==="scarf"){
    node.style.rotate=(Math.sin((p-.5)*Math.PI)*(compact?.82:1.75))+"deg"
    continue
   }
   if(p===1){node.style.removeProperty("clip-path");continue}
   let mask=""
   if(part==="story"){
    // The alpha gap between the two raster inscriptions spans y=222–257
    // in the original 494px canvas. A single contour leaves no cloned text.
    const first=offset(p,0,.61)*125,second=offset(p,.33,1)*126
    mask="polygon(0 0,"+first+"% 0,"+(first-19)+"% 48%,"+second+"% 48%,"+(second-20)+"% 100%,0 100%)"
   }else if(part==="study"||part==="shoe"||part==="window"){
    mask=part==="study"?"inset(0 0 "+(100-100*p)+"% 0)":
     part==="window"?"polygon(-2% "+(103-p*127)+"%,102% "+(123-p*127)+"%,102% 102%,-2% 102%)":
     "inset("+(100-100*p)+"% -6% -8% -4%)"
   }else if(part==="hem"||part==="silk"){
    const d=p*151
    mask="polygon(0 0,100% 0,100% "+(d-49)+"%,0 "+d+"%)"
   }else if(part==="selection"){
    const d=(1-p)*34
    mask="polygon("+d+"% 0,100% 0,100% 100%,"+Math.max(-3,d-22)+"% 100%)"
   }else if(part==="paired"){
    const d=p*117
    mask="polygon("+(113-d)+"% 0,100% 0,100% 100%,"+(99-d)+"% 100%)"
   }else{
    const angle=part==="directory"?17:part==="object"?37:23
    // Even at first contact, keep the heart over the photograph. On a
    // short opening fold show the service, not a fragment of a face.
    const peek=part==="directory"&&top<height
    const rate=peek?.81+.19*p:part==="directory"?.44+.56*p:p
    const d=(100+angle)*rate
    mask="polygon(0 0,"+d+"% 0,"+(d-angle)+"% 100%,0 100%)"
   }
   node.style.clipPath=mask
  }
 }
 function restore(){
  for(const {node,part} of layers){
   const styles=part==="studio"?["translate","scale"]:part==="scarf"?["rotate"]:["clip-path"]
   for(const k of styles)node.style.removeProperty(k)
  }
 }
 return {paint,restore}
}

// The group's translate channel is independent of every letter's entrance,
// and never touches the woman, the supports or the interactive foreground.
function repel(node:HTMLElement,scope:AbortSignal){
 let x=0,y=0,dx=0,dy=0,tick=0,previous=0
 function settle(now:number){
  tick=0
  const factor=1-Math.exp(-Math.min((now-previous)||16,48)/105);previous=now
  x+=(dx-x)*factor;y+=(dy-y)*factor
  const still=Math.abs(dx-x)+Math.abs(dy-y)<.035
  if(still){x=dx;y=dy}
  if(x||y)node.style.translate=x.toFixed(2)+"px "+y.toFixed(2)+"px"
  else node.style.removeProperty("translate")
  if(!still)tick=requestAnimationFrame(settle)
 }
 const request=()=>{if(!tick)tick=requestAnimationFrame(settle)}
 function reset(){dx=0;dy=0;request()}
 function clear(){if(tick)cancelAnimationFrame(tick);x=y=dx=dy=tick=0;node.style.removeProperty("translate")}
 function off(){document.documentElement.removeAttribute("data-salon-mouse");reset()}
 function point(e:PointerEvent){
  if(e.pointerType!=="mouse"){off();return}
  if(document.hidden)return
  if(!document.documentElement.hasAttribute("data-salon-mouse"))document.documentElement.setAttribute("data-salon-mouse","")
  if(document.querySelector("dialog[open]")){reset();return}
  const r=node.getBoundingClientRect(),a=r.left-x,b=r.top-y
  const vx=a+r.width/2-e.clientX,vy=b+r.height/2-e.clientY
  const distance=Math.hypot(vx,vy),out=Math.hypot(Math.max(0,Math.abs(vx)-r.width/2),Math.max(0,Math.abs(vy)-r.height/2))
  const power=(1-ramp(clamp(out/(r.height*.46))))*offset(distance,9,r.height*.36)
  const reach=Math.min(a*.29,(innerWidth-a-r.width)*.32,r.width*.011)
  dx=reach*power*vx/Math.max(1,distance)
  dy=r.height*.028*power*vy/Math.max(1,distance)
  request()
 }
 document.addEventListener("pointermove",point,{signal:scope,passive:true})
 const clearAll=()=>{document.documentElement.removeAttribute("data-salon-mouse");clear()}
 document.documentElement.addEventListener("pointerleave",off,{signal:scope})
 addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse")off()},{signal:scope,passive:true})
 addEventListener("blur",off,{signal:scope})
 addEventListener("scroll",reset,{signal:scope,passive:true})
 document.addEventListener("visibilitychange",clearAll,{signal:scope})
 scope.addEventListener("abort",clearAll,{once:true})
}

export function direct(signal:AbortSignal){
 const root=document.documentElement
 const fine=matchMedia("(hover:hover) and (pointer:fine)")
 const large=matchMedia(mode)
 const touchFirst=()=>navigator.maxTouchPoints>0
 const reel=document.querySelector<HTMLElement>(".reel")!
 const studio=atelier(signal,()=>queue())
 let bind:BindScene|undefined,scene:BoundScene|undefined,reveals:ReturnType<typeof paperLayers>|undefined
 let mouse:AbortController|undefined,frame=0,refreshNeeded=true,requesting=false,failed=false,reading=false
 let navigation=0,first=true,lastHash=location.hash
 let earlyTarget=""
 const eligible=()=>large.matches&&!touchFirst()&&!reading
 function deepLink(){
  const target=document.getElementById(location.hash.slice(1))
  if(target&&scene?.belongs(target))jump(target.id,true)
 }
 function requestScene(){
  if(!eligible()||bind||requesting||failed)return
  requesting=true
  import("./sequence").then(lib=>{
   if(signal.aborted)return
   bind=lib.bindScene
   if(eligible()){
    refresh()
    if(earlyTarget)jump(earlyTarget,true)
    else if(first&&location.hash===lastHash)deepLink()
   }
   first=false
  }).catch(()=>{failed=true;queue(true)}).finally(()=>{requesting=false})
 }
 function controls(){
  mouse?.abort();mouse=undefined
  if(fine.matches&&!touchFirst()&&innerWidth>=1024){
   mouse=new AbortController()
   repel(document.querySelector<HTMLElement>(".word")!,mouse.signal)
  }
  requestScene()
 }
 function refresh(){
  if(signal.aborted)return
  refreshNeeded=false
  reveals?.restore()
  studio.clear()
  const previous=scene?.snapshot()
  if(!eligible()||!bind){scene?.drop(true);scene=undefined}
  else if(scene){
   if(!scene.refresh()){scene.drop(true);scene=undefined}
  }else if(!failed){
   try{scene=bind(reel)}catch{failed=true}
  }
  if(scene&&previous){scene.recover(previous);scene.sync()}
  root.dataset.flow=scene?"held":"paper"
  reveals=paperLayers(!!scene,innerWidth<=760||touchFirst())
  studio.measure(eligible(),innerWidth<=760||touchFirst(),!!scene)
  reveals.paint(scrollY)
  studio.paint(scrollY)
 }
 function queue(remeasure=false){
  if(signal.aborted)return
  if(remeasure)refreshNeeded=true
  if(frame||document.hidden)return
  frame=requestAnimationFrame(()=>{
   frame=0
   if(refreshNeeded)refresh()
   // The three plates use exactly the same scroll sample as the paper.
   // Their paused GSAP timeline needs no second scroll or resize driver.
   else {scene?.sync();reveals?.paint(scrollY);studio.paint(scrollY)}
  })
 }
 function stop(){if(navigation)cancelAnimationFrame(navigation);navigation=0;earlyTarget=""}
 function jump(id:string,now=false){
  const target=document.getElementById(id)
  if(!target||signal.aborted)return
  stop()
  const start=scrollY
  if(requesting&&!scene&&reel.contains(target))earlyTarget=id
  const measure=()=>Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,scene?.anchor(target)??studio.anchor(target)??pageTop(target)))
  const finish=()=>{
   navigation=0
   const focus=id==="rental"?document.getElementById("terms")!:target
   scene?.sync()
   if(!focus.matches("button,a,input,[tabindex]"))focus.setAttribute("tabindex","-1")
   focus.focus({preventScroll:true})
   queue()
  }
  const span=Math.abs(start-measure()),duration=Math.min(730,165+Math.sqrt(span)*6.8)
  const arrival=performance.now()
  if(now||span<4){scrollTo(0,measure());finish();return}
  function step(time:number){
   const t=clamp((time-arrival)/duration)
   scrollTo(0,start+(measure()-start)*ramp(t))
   if(t>=1)finish()
   else navigation=requestAnimationFrame(step)
  }
  navigation=requestAnimationFrame(step)
 }
 function go(id:string){
  const hash="#"+id
  if(location.hash!==hash)history.pushState(null,"",hash)
  lastHash=hash
  stop()
  // React commits the menu dismissal and lays out any selected items first.
  navigation=requestAnimationFrame(()=>{if(refreshNeeded)refresh();jump(id)})
 }
 function links(e:MouseEvent){
  if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||!(e.target instanceof Element))return
  const link=within(e.target,"a[href^='#']") as HTMLAnchorElement|null
  if(!link||!link.hash||!document.getElementById(link.hash.slice(1)))return
  e.preventDefault();go(link.hash.slice(1))
 }
 function keys(e:KeyboardEvent){
  if(["ArrowDown","ArrowUp","Space"," ","PageDown","PageUp","Home","End","Tab","Escape"].includes(e.key))stop()
  // Keep the entire sequence directly addressable in reading order. Never
  // move focus to a hidden frame or trap keyboard users in a pinned stage.
  if(e.key==="Tab"&&!reading&&!document.querySelector("dialog[open]")){
   reading=true;refresh()
  }
 }
 function hashChange(){
  stop();lastHash=location.hash
  if(lastHash)requestAnimationFrame(()=>jump(lastHash.slice(1),true))
 }
 function resize(){stop();controls();queue(true)}
 const observe=new ResizeObserver(()=>queue(true))
 for(const node of document.querySelectorAll("header,section,footer,.wardrobe,.edge,.extra-row,.plate,.questions,.gallery"))observe.observe(node)
 const monitor=new MutationObserver(changes=>{
  if(changes.some(x=>x.target instanceof Element&&!x.target.closest("dialog")))queue(true)
  else studio.updateDialog()
 })
 monitor.observe(document.getElementById("edition")!,{subtree:true,childList:true,attributeFilter:["hidden","open","aria-expanded"]})
 controls()
 refresh()
 if(!requesting)first=false
 addEventListener("resize",resize,{signal})
 window.visualViewport?.addEventListener("resize",()=>queue(true),{signal,passive:true})
 fine.addEventListener("change",resize,{signal})
 large.addEventListener("change",resize,{signal})
 document.fonts.addEventListener("loadingdone",()=>queue(true),{signal})
 document.addEventListener("click",links,{signal})
 addEventListener("edition:go",e=>{e.preventDefault();go((e as CustomEvent<string>).detail)},{signal})
 addEventListener("edition:decoded",()=>queue(true),{signal})
 addEventListener("hashchange",hashChange,{signal})
 addEventListener("pageshow",()=>{queue(true);deepLink()},{signal})
 document.addEventListener("keydown",keys,{signal,capture:true})
 document.addEventListener("visibilitychange",()=>{stop();if(!document.hidden)queue(true)},{signal})
 addEventListener("wheel",()=>{
  stop()
  if(reading&&!(document.activeElement&&reel.contains(document.activeElement))){
   reading=false;requestScene();queue(true)
  }
 },{signal,passive:true})
 addEventListener("pointerdown",e=>{
  stop()
  if(reading&&e.pointerType==="mouse"&&!reel.contains(e.target as Node)){reading=false;requestScene();queue(true)}
 },{signal,passive:true})
 addEventListener("touchstart",stop,{signal,passive:true})
 addEventListener("scroll",()=>queue(),{signal,passive:true})
 signal.addEventListener("abort",()=>{
  stop();mouse?.abort();cancelAnimationFrame(frame);monitor.disconnect();observe.disconnect()
  reveals?.restore();scene?.drop(true);delete root.dataset.flow
 },{once:true})
}
