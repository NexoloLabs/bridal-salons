import { gowns, services, type Mode } from './content';

export type Draft={gowns:string[]; mode:Mode; date:string; prompts:string[]; note:string};
export const initialDraft:Draft={gowns:[],mode:'either',date:'',prompts:[],note:''};
export function toggle(values:string[],id:string) {
 return values.includes(id)?values.filter(v=>v!==id):[...values,id];
}
export function localDate() {
 const d=new Date(); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
export function setMode(d:Draft,m:Mode) {
 const invalid=services.filter(s=>s.mode&&s.mode!==m).flatMap(s=>s.prompts);
 return {...d,mode:m,prompts:d.prompts.filter(p=>!invalid.includes(p))}
}
export function message(d:Draft) {
 const names=d.gowns.map(id=>gowns.find(x=>x.id===id)?.name).filter(Boolean);
 const subject=d.mode==='rent'?'Интересует прокат.':d.mode==='buy'?'Хочу купить платье.':'Сравниваю покупку и прокат.';
 return [
   'Здравствуйте! Хочу записаться на примерку свадебного платья. '+subject,
   d.date?'Подойдёт ли '+d.date.split('-').reverse().join('.')+'?':'Подскажите, когда можно прийти?',
   names.length?'Хотелось бы примерить: '+names.join(', ')+'.':'',
   ...d.prompts,d.note.trim()
 ].filter(Boolean).join('\n');
}
