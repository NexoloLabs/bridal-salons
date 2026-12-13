// A proof is an existing, readable typographic or photographic unit. Its
// window is measured once, from the *undisturbed* printed line. The paper
// travels natively. No element is hidden until a callback happens to run.
type Stop = {
 el: HTMLElement
 from: number
 span: number
 last: number
}
const clamp=(v:number)=>Math.min(1,Math.max(0,v))
const soften=(v:number)=>v*v*(3-2*v)
const turn=(v:number)=>soften(clamp(v))
const root=document.documentElement
type Binding=[string,string,number,number]
// name · real ink · depth of the reading window in screens · offset by column
const page:Binding[]=[
 ["caption","#cover .cover-note",.123,0],
 ["directory",".service-copy strong",.204,.044],
 ["note",".service-copy>span:not(.directory-link), .service-copy>small",.187,.052],
 ["lead",".directory-link",.199,.045],
 ["explanation",".editorial-copy p, .look-text>p:not(.disclosure), .intro p, .alter-list>p:not(.disclosure)",.254,.041],
 ["line",".checks .icon",.198,.083],
 ["hint",".checks p",.174,.074],
 ["line-end",".checks p span",.149,.058],
 ["heading","#collection .flex-heading h2, .look-text h2, .intro h2, .alter-list h2, #fitting h2",.31,.026],
 ["button",".heart .icon",.223,.049],
 ["label",".item-open .name, .pair h3, .zone h3",.202,.054],
 ["value",".item-open .price, .paired .price",.171,.054],
 ["turn",".look-frame",.37,0],
 ["table",".tabletop",.259,0],
 ["fit",".paired p, .zone p",.208,.028],
 ["thin",".zone, .questions>details, .selection li",.222,.03],
 ["column","#reviews h2,#questions h2,.contact-body h2",.259,.021],
 ["voice",".quotes blockquote",.287,.07],
 ["credit",".quotes figcaption",.164,.036],
 ["answer",".questions summary span:first-child, .questions details[open] p",.237,.03],
 ["legend","form legend, .fields label, .fields>small, .picks h3",.191,.046],
 ["question",".picks p, .selection li>div, .contact-body p:not(.people)",.204,.022],
 ["channel",".people>span",.183,.099],
 ["colophon","footer .brand img",.19,0],
 ["sign","footer p:not(.disclosure)",.163,0],
 ["disclosure","main .disclosure:not(.cover-note),footer .disclosure",.162,.014],
 ["action","main :is(a,button):not(.item-open,.heart,.services>a), footer .nav a, footer button, form :is(input,textarea)",.167,.04],
 ["rule","#questions,#contacts,#footer",.235,0],
 ["register",".index-black,.editorial,#checks,.wardrobe,#alterations",.281,0]
]
const flow:Binding[]=[
 ["heading",".edge-description h2, #terms h2, .visit-intro h2",.281,0],
 ["legend",".edge-description legend",.197,.024],
 ["explanation",".edge-description>p:not(.disclosure), .visit-intro p",.241,.021],
 ["thin",".rate",.263,.027],
 ["label",".rate h3,.visit-steps h3",.203,.049],
 ["value",".rate .price",.206,.028],
 ["answer",".rate p,.visit-steps p,.rate>div:first-child>span",.214,.016],
 ["register",".edge",.284,0]
]
const panels:Binding[]=[
 ["label",".item-open .name",.207,.035],
 ["value",".price",.22,.043],
 ["fit",".detail-info p:not(.disclosure), .message p:not(.disclosure)",.242,.015],
 ["disclosure",".disclosure,.detail-info>small,.message details[open]>p",.176,.025],
 ["legend","legend,label,.results>p[role=status]",.231,.018],
 ["action","button:not(.item-open,.heart),a,input,textarea",.215,.043],
 ["button",".heart .icon",.225,.046],
 ["folio",".still",.323,.058]
]
function press(scope:ParentNode, bindings:Binding[], small:boolean, skipStage=false, tray?:HTMLElement){
 const vv=window.visualViewport
 const h=tray?.clientHeight||Math.min(innerHeight,vv?.height||innerHeight)
 const off=tray?tray.getBoundingClientRect().top-tray.scrollTop:-scrollY
 const end=Math.max(0,tray?tray.scrollHeight-h:root.scrollHeight-innerHeight)
 const tracks:Stop[]=[]
 const marked=new Set<HTMLElement>()
 const toMark:[HTMLElement,string][]=[]
 const paths:SVGPathElement[]=[]
 for(const [kind,selector,depth,overlap] of bindings){
  const nodes=scope.querySelectorAll<HTMLElement>(selector)
  for(const el of nodes){
   if((!tray&&el.closest("dialog"))||marked.has(el)||(skipStage&&el.closest(".plates"))||el.closest("[hidden]"))continue
   const box=el.getBoundingClientRect()
   if(!box.width||!box.height)continue
   // The leading edge of each row enters sooner than its baseline. Nested
   // labels, table photographs and the last colophon have different windows.
   const fraction=clamp((box.x+box.width/2)/innerWidth)
   const ink=kind==="turn"?.094:kind==="table"?.095:0
   const at=box.top-off+box.height*ink
   const open=at-h+Math.min(.047*h,box.height*.12)+h*fraction*overlap
   const travel=Math.max(26,h*(small?.74:1)*(depth-.24*overlap*fraction)+Math.min(.075*h,.16*box.height))
   const finalLine=at>end+h-100
   const reserve=finalLine?0:Math.min(34,.03*h)
   const until=Math.min(end-reserve,open+travel)
   // If a line is already visible at y=0 leave it typeset. Very tall devices
   // may show some services below the cover. No borrowed time or extra space.
   let start=Math.max(0,finalLine?at-h-Math.min(28,box.height):open)
   if(start>=until-18)start=Math.max(0,until-Math.min(travel,Math.max(28,end*.62)))
   if(until-start<18)continue
   marked.add(el)
   toMark.push([el,kind])
   tracks.push({el,from:start,span:until-start,last:-1})
   if(kind==="line")paths.push(...Array.from(el.querySelectorAll<SVGPathElement>("path")))
  }
 }
 for(const [node,kind] of toMark)node.dataset.print=kind
 for(const part of paths)part.setAttribute("pathLength","100")
 function paint(position:number){
  for(const stop of tracks){
   const initial=1-turn((position-stop.from)/stop.span)
   if(initial===stop.last)continue
   stop.last=initial
   if(initial===0)stop.el.style.removeProperty("--unfold")
   else stop.el.style.setProperty("--unfold",initial.toFixed(4))
  }
 }
 function restore(){
  for(const {el} of tracks){
   delete el.dataset.print
   el.style.removeProperty("--unfold")
  }
  for(const part of paths)part.removeAttribute("pathLength")
 }
 return {paint,restore}
}

// The non-interactive advice stays behind the new sheet for just its own
// height. The opaque front sheet and the printed page are the same element.
// No clone, spacer, fixed hit target, second scroll container or wheel hook.
function binding(eligible:boolean,held:boolean){
 const paper=document.querySelector<HTMLElement>(".turn")!
 const tips=document.getElementById("checks")!
 const collection=document.getElementById("collection")!
 const b=tips.getBoundingClientRect(),to=collection.getBoundingClientRect().top+scrollY
 const from=b.top+scrollY
 const during=eligible&&b.height<innerHeight*.32&&!tips.querySelector("a,button,input,[tabindex]:not([tabindex='-1'])")
 const stage=document.querySelector<HTMLElement>(".reel")!
 const mount=stage.getBoundingClientRect().top+scrollY
 const down=stage.getBoundingClientRect().bottom+scrollY-innerHeight
 const h=innerHeight
 let last="",start=-1,finish=-1
 function sync(y:number){
  // Keep the pinned playhead and the two boundary mattes independent.
  // Never consume the stage's first/last reading holds in a transition.
  if(held){
   const incoming=turn(((mount-y)/h-.12)/.77)
   const departing=turn(((y-down)/h-.07)/.64)
   if(incoming!==start){
    start=incoming;stage.style.setProperty("--opening",incoming.toFixed(5))
   }
   if(departing!==finish){
    finish=departing;stage.style.setProperty("--closing",departing.toFixed(5))
   }
  }
  const state=during?(y>to+2?"closed":"held"):"flow"
  if(last!==state){paper.dataset.turn=state;last=state}
  const p=clamp((y-(during?from:from-innerHeight*.56))/(during?Math.max(1,to-from):innerHeight*.42))
  if(p>0&&p<1)paper.style.setProperty("--seam",String(p))
  else if(paper.style.getPropertyValue("--seam"))paper.style.removeProperty("--seam")
 }
 function reset(){
  delete paper.dataset.turn
  paper.style.removeProperty("--seam")
  stage.style.removeProperty("--opening");stage.style.removeProperty("--closing")
 }
 return {sync,reset,anchor:(el:HTMLElement)=>el===tips?from:undefined}
}

function light(signal:AbortSignal){
 const surface=document.querySelector<HTMLElement>(".satin")!
 const toggle=document.getElementById("pause-light") as HTMLButtonElement
 const cover=document.getElementById("cover")!
 let onPage=cover.getBoundingClientRect().bottom>0
 const paused=()=>toggle.getAttribute("aria-pressed")==="true"
 function state(){
  const show=onPage&&!paused()&&!document.hidden&&!document.querySelector("dialog[open]")
  surface.classList.toggle("running",show)
 }
 toggle.hidden=false
 toggle.addEventListener("click",()=>{
  toggle.setAttribute("aria-pressed",String(!paused()))
  toggle.title=paused()?"Продолжить движение света":"Остановить свет на атласе"
  state()
 },{signal})
 document.addEventListener("visibilitychange",state,{signal})
 const eye=new IntersectionObserver(events=>{onPage=events[0].isIntersecting;state()})
 eye.observe(surface)
 const sheet=new MutationObserver(state)
 sheet.observe(document.querySelector("dialog")!,{attributes:true,attributeFilter:["open"]})
 state()
 signal.addEventListener("abort",()=>{
  eye.disconnect();sheet.disconnect()
  surface.classList.remove("running")
  toggle.hidden=true
 },{once:true})
}

export function atelier(signal:AbortSignal,queue:()=>void){
 let sheets:ReturnType<typeof press>|undefined
 let leaves:ReturnType<typeof binding>|undefined
 let mini:ReturnType<typeof press>|undefined
 let dialog:HTMLElement|null=null,dirty=true,small=false
 light(signal)
 function clear(){
  leaves?.reset();sheets?.restore();mini?.restore()
  leaves=sheets=mini=undefined
 }
 function updateDialog(){dirty=true;queue()}
 function measure(eligible:boolean,compact:boolean,held:boolean){
  small=compact
  leaves=binding(eligible,held)
  sheets=press(document.getElementById("edition")!,held?page:[...page,...flow],small,held)
  dirty=true
 }
 function paint(y:number){
  if(dirty){
   dirty=false
   mini?.restore()
   dialog=document.querySelector<HTMLElement>("dialog[open] .scroll-area")
   mini=dialog?press(dialog,panels,small,false,dialog):undefined
  }
  mini?.paint(dialog?.scrollTop||0)
  sheets?.paint(y)
  leaves?.sync(y)
 }
 // Dialog scrolling belongs to its own scrollport; ordinary document
 // scrolling is driven by the existing shared animation frame in journey.
 document.addEventListener("scroll",e=>{if(e.target===dialog)queue()},{capture:true,passive:true,signal})
 signal.addEventListener("abort",clear,{once:true})
 return {measure,paint,clear,updateDialog,anchor:(el:HTMLElement)=>leaves?.anchor(el)}
}
