'use client';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { anchorNav, gowns, guide, modes, salon, services } from './content';
import { initialDraft, localDate, message, setMode, toggle } from './model';
import { Icon } from './icons';

type Pane='menu'|'shortlist'|'form'|'review'|'guide'|'service'|'dress';
type Panel={pane:Pane;id?:string};
type Store={open:(panel:Panel)=>void; save:(id:string)=>void; saved:string[]};
const Desk=createContext<Store | null>(null);
function useDesk(){const ctx=useContext(Desk);if(!ctx) throw Error('Missing fitting room');return ctx}

export function Trigger({pane,id,label,className='',children}:{pane:Pane;id?:string;label?:string;className?:string;children:ReactNode}){
 const {open}=useDesk();
 return <button type="button" className={className} aria-haspopup="dialog" aria-label={label} data-opens={pane} data-choice={id} onClick={()=>open({pane,id})}>{children}</button>
}
export function Count(){const {saved}=useDesk();return <span className="badge" aria-live="polite">{saved.length||null}</span>}
export function Heart({id,title}:{id:string;title:string}){
 const {saved,save}=useDesk();
 return <button type="button" data-heart={id} className="heart" aria-label={'В избранное: '+title} aria-pressed={saved.includes(id)} onClick={()=>save(id)}><Icon name="heart"/></button>
}

export function FittingRoom({children}:{children:ReactNode}){
 const [active,setActive]=useState<Panel|null>(null);
 const [draft,setDraft]=useState(initialDraft);
 const [edits,setEdits]=useState<Record<string,string>>({});
 const [copied,announce]=useState('');
 const [dateError,error]=useState('');
 const dialog=useRef<HTMLDialogElement>(null);
 const caption=useRef<HTMLHeadingElement>(null);
 const target=useRef<HTMLTextAreaElement>(null);
 const original=useRef<HTMLElement|null>(null);
 const copyRequest=useRef(0);
 const pane=active?.pane;
 const d=gowns.find(g=>g.id===active?.id);
 const s=services.find(v=>v.id===active?.id);
 const source=message(draft);
 const final=edits[source]??source;
 const selected=draft.gowns.flatMap(id=>gowns.filter(g=>g.id===id));
 const titles={menu:'Меню',shortlist:'Избранное',form:'Моя примерка',guide:'Проверка посадки',review:'Сообщение салону',dress:d?.name, service:s?.name};

 function open(next:Panel) {
   if(!active) original.current=document.activeElement as HTMLElement;
   copyRequest.current++; announce(''); error(''); setActive(next);
 }
 function close(focus=true){
   copyRequest.current++; dialog.current?.close(); setActive(null);
   if(focus) original.current?.focus({preventScroll:true});
 }
 function save(id:string){setDraft(p=>({...p,gowns:toggle(p.gowns,id)}))}
 useEffect(()=>{
   const el=dialog.current;
   if(!active||!el) return;
   if(!el.open)el.showModal();
   el.scrollTop=0; caption.current?.focus({preventScroll:true});
 },[active]);
 async function copy(){
   const request=++copyRequest.current;
   try{await navigator.clipboard.writeText(final);
     if(copyRequest.current===request) announce('Текст скопирован. Откройте переписку с салоном и вставьте его.');
   }catch{
     if(copyRequest.current!==request)return;
     target.current?.focus();target.current?.select();announce('Не удалось скопировать автоматически. Выделите текст и скопируйте вручную.');
   }
 }
 const chips=<div className="choices" aria-label="Выбранные фасоны">{selected.map(g=><button type="button" key={g.id} aria-label={'Убрать: '+g.name} onClick={()=>save(g.id)}>{g.name}<Icon name="close"/></button>)}</div>;
 const questions=draft.prompts.length>0&&<fieldset className="questions"><legend>Вопросы салону</legend>{draft.prompts.map(q=><label key={q}><input type="checkbox" checked onChange={()=>setDraft(p=>({...p,prompts:toggle(p.prompts,q)}))}/>{q}</label>)}</fieldset>;
 const edit=<button className="button" type="button" onClick={()=>open({pane:'form'})}>{salon.cta}<Icon name="arrow"/></button>;
 const browse=<a className="underline" href="#dresses" onClick={()=>close(false)}>{salon.browse}<Icon name="arrow"/></a>;
 return <Desk.Provider value={{open,save,saved:draft.gowns}}>
   {children}
   <dialog id="fitting" aria-labelledby="modal-heading" ref={dialog} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}}}>
     {pane&&<div className="sheet" data-pane={pane}>
       <div className="sheet-head"><span className="kicker">{salon.name}</span><button type="button" aria-label="Закрыть" onClick={()=>close()}><Icon name="close"/></button></div>
       <h2 id="modal-heading" ref={caption} tabIndex={-1}>{titles[pane]}</h2>
       {pane==='menu'&&<nav className="sheet-links" aria-label="Навигация по салону">{anchorNav.map(n=><a href={'#'+n.id} key={n.id} onClick={()=>close(false)}>{n.label}<Icon name="arrow"/></a>)}{edit}</nav>}
       {pane==='shortlist'&&<>
         {selected.length?<>{chips}<p>Эти фасоны войдут в сообщение салону. Уточните, какие похожие модели можно примерить.</p></>:<p>Пока ничего не выбрано. Отметьте сердцем понравившиеся силуэты или сразу обсудите примерку.</p>}
         <div className="sheet-actions">{edit}{browse}</div>
       </>}
       {pane==='service'&&s&&<>
         <p>{s.details}</p><fieldset className="questions"><legend>Что добавить в сообщение?</legend>
           {s.prompts.map(q=><label key={q}><input type="checkbox" checked={draft.prompts.includes(q)} onChange={()=>setDraft(p=>({...s.mode?setMode(p,s.mode):p,prompts:toggle((s.mode?setMode(p,s.mode):p).prompts,q)}))}/>{q}</label>)}
         </fieldset>
         <button className="button" type="button" onClick={()=>{if(s.mode)setDraft(p=>setMode(p,s.mode!));open({pane:'form'})}}>К примерке<Icon name="arrow"/></button>
       </>}
       {pane==='dress'&&d&&<>
         <div className="preview"><div className={'study study-'+d.photo} style={{backgroundImage:'url(/photo/'+d.photo+'.webp)'}} role="img" aria-label={d.name}/><div><h3>{d.note}</h3><p>{d.detail}</p></div></div>
         <p className="small">{salon.notice}</p>
         <div className="sheet-actions"><button type="button" className="button" onClick={()=>{if(!draft.gowns.includes(d.id))save(d.id);open({pane:'form'})}}>Хочу примерить<Icon name="arrow"/></button>
         <button type="button" className="underline" onClick={()=>save(d.id)}>{draft.gowns.includes(d.id)?'Убрать из избранного':'В избранное'}</button></div>
       </>}
       {pane==='guide'&&<>
         <p>Примеряйте платье в обуви с той высотой каблука, которую вы выбрали для свадьбы.</p>
         <ol className="fitting-list">{guide.map(t=><li key={t.id}><h3>{t.title}</h3>{t.text}</li>)}</ol>
         {edit}
       </>}
       {pane==='form'&&<>
         <p>Соберите пожелания для салона. Дату примерки нужно будет подтвердить в переписке.</p>
         <fieldset className="mode"><legend>Что вас интересует?</legend>{modes.map(m=><label key={m.id}><input type="radio" name="mode" value={m.id} checked={draft.mode===m.id} onChange={()=>setDraft(p=>setMode(p,m.id))}/>{m.name}</label>)}</fieldset>
         {selected.length>0&&chips}
         {gowns.length>0&&<details><summary>Выбрать фасоны</summary><div className="questions">{gowns.map(g=><label key={g.id}><input type="checkbox" checked={draft.gowns.includes(g.id)} onChange={()=>save(g.id)}/>{g.name}</label>)}</div></details>}
         {questions}
         <label className="field">Желаемая дата примерки<input type="date" min={localDate()} value={draft.date} aria-invalid={!!dateError} aria-describedby={dateError?'date-note':undefined} onChange={e=>{error('');setDraft({...draft,date:e.target.value})}}/></label>
         {dateError&&<span className="problem" role="alert" id="date-note">{dateError}</span>}
         <label className="field">Ваши пожелания<textarea rows={2} placeholder="Например, платье с открытыми плечами" maxLength={1600} value={draft.note} onChange={e=>setDraft({...draft,note:e.target.value})}/></label>
         <button className="button" type="button" onClick={()=>{
           const input=dialog.current?.querySelector<HTMLInputElement>('input[type=date]');
           if((draft.date&&draft.date<localDate())||!input?.validity.valid){error('Укажите сегодняшнюю или будущую дату либо оставьте поле пустым.');input?.focus();return}
           open({pane:'review'});
         }}>Проверить текст<Icon name="arrow"/></button>
       </>}
       {pane==='review'&&<>
         <p>Это черновик. Сообщение не отправлено, примерка не забронирована.</p>
         <label className="field">Текст можно изменить<textarea rows={8} ref={target} value={final} onChange={e=>{copyRequest.current++;announce('');setEdits({...edits,[source]:e.target.value})}}/></label>
         {Object.keys(edits).length>0&&<p className="small">Правки сохраняются для выбранных параметров, пока открыта страница. Изменение пожеланий создаёт другой текст.</p>}
         <div className="sheet-actions">
            <button type="button" className="button copy" disabled={!final.trim()} onClick={copy}>Скопировать<Icon name="check"/></button>
            <button type="button" className="underline" onClick={()=>open({pane:'form'})}>Назад</button>
         </div><p role="status">{copied}</p>
       </>}
     </div>}
   </dialog>
 </Desk.Provider>
}
