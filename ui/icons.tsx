import type {ReactNode} from "react"
const shapes={
 search:<><circle cx="10.2" cy="10.2" r="7.45"/><path d="m15.7 15.7 5.2 5.2"/></>,
 heart:<path d="M12 21 3.2 12.35C-2 6.7 5.25-1.6 12 5.7c6.75-7.3 14 1 8.8 6.65Z"/>,
 hanger:<path d="M9.6 5a2.4 2.4 0 1 1 3.5 2.2Q12 7.7 12 9v1.1L2 17q-2 2.2.8 2.2h18.4c2.6 0 .8-2.2.8-2.2L12 10.1"/>,
 message:<><path d="M3 19.9l.9-4.1A8.9 8.9 0 0 1 2.1 11q.1-8 9.9-8c5.8 0 9.9 3.4 9.9 8.1S18 19.3 12 19.3q-2 0-3.8-.6Z"/><path d="M7.5 9h9M7.5 13h6"/></>,
 arrow:<path d="M2 12h19m-7-7 7 7-7 7"/>,
 close:<path d="m4 4 16 16M20 4 4 20"/>,
 menu:<path d="M1 6h22M1 12h22M1 18h22"/>,
 check:<path d="m3 13 5 5L21 5"/>,
 bodice:<><path d="M4.2 2C2 4.3 1.8 7.8 3.5 9.2c1.6 2 2.2 6.5 1 11.6l7.5 1.4 7.5-1.4c-1.2-5.1-.6-9.6 1-11.6C22.2 7.8 22 4.3 19.8 2L17 2.4l-.6 2.3C14 4.3 12.8 5 12 6.5c-.8-1.5-2-2.2-4.4-1.8L7 2.4Z"/><path d="M3.3 8.5c2.3 2.7 6.2 3.6 8.7.4 2.5 3.2 6.4 2.3 8.7-.4M8 11l1 10m7-10-1 10"/></>,
 length:<path d="M2 10c0-1 .9-6 2.3-6.7C6.5 6 9.7 11 13.5 12.6c.9.4 1.8.25 2.6 0l6.3 3.2c1 .6.9 1.4-.2 1.7L13 19.4c-2.9.4-4.9-7.8-7.85-8.6l-.6 9.4H3.2L3 11Z"/>,
 turn:<><path d="M8.8 2h5.1c.3 6.8 1.1 13.3 8.7 16.4-4.3 2.4-8.7 1.9-12.5 3.1-2.6-.4-5.8-.3-9-2.25C6.5 15 7.7 9 8.8 2Z"/><path d="M10 6q.4 8.7-3.6 14.6m6-10.4q.6 5.7 4.3 9.55"/></>,
 back:<><path d="M7.7 5.7Q5.4 2 9 2c1-1 2-.8 3-.1 1-1.1 2.5-1.1 3.2.1 3.1.1 2.8 2.7 1.1 3.6l5.15 11.95Q19.9 22 12 22q-7.9 0-9.45-4.45Z"/><path d="M7.7 5.7h8.6M11 6l-3.5 15M13.5 6l2 15"/></>,
} satisfies Record<string,ReactNode>
export type IconName=keyof typeof shapes
export function Icon({kind,on=false}:{kind:IconName;on?:boolean}){
 return <svg className={"icon i-"+kind} data-part={"icon-"+kind} width="24" height="24" viewBox="0 0 24 24" fill={on?"currentColor":"none"} stroke="currentColor" strokeLinejoin="round" strokeLinecap="round" strokeWidth={["bodice","turn","length","back"].includes(kind)?1.05:1.55} aria-hidden="true">{shapes[kind]}</svg>
}
export function Jump({id,label,style="btn"}:{id:string;label:string;style?:string}){
 return <a href={"#"+id} className={style}>{label}<Icon kind="arrow"/></a>
}

