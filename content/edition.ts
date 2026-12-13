import { compose, type Edition, type Item, sample } from "./catalog"
const verified:Partial<Edition> = {}
const initial=compose(verified)
const unique=(items:Item[])=>[...new Map(items.map(item=>[item.id,item])).values()]
const canonical=unique([...initial.collection,...initial.extras,...(verified.collection??[]),...(verified.extras??[])])
const synced=(list:Item[])=>list.map(v=>canonical.find(i=>i.id===v.id)!)
export const data={...initial,collection:synced(initial.collection),extras:synced(initial.extras)}
export const mixed=(key:keyof Edition)=>data[key].some(v=>v.status==="verified")&&data[key].some(v=>v.status==="illustrative")
export const items=unique([...data.collection,...data.extras])
export const referenceItems=unique([...sample.collection,...sample.extras,...items])
export const getItem=(id:string)=>referenceItems.find(v=>v.id===id)!
export const scene = { story:getItem("mist"), looks:getItem("line"), comb:getItem("leaf"), belt:getItem("thread") }

