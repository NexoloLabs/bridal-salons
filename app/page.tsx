import Image from './photo';
import { SatinLight } from './movement';
import { salon, gowns, services, anchorNav } from './content';
import { Count, FittingRoom, Heart, Trigger } from './fitting';
import { Icon, type IconName } from './icons';

export const dynamic='force-static';
function Signature(){
 return <a className="signature" href="#top">
   <strong data-extended={salon.name.length>14||undefined}>{salon.name}</strong><span>{salon.subtitle}</span>
 </a>
}

function Mast(){
 return <header className="mast" id="top">
    <nav aria-label="Основная навигация">{anchorNav.map(n=><a key={n.id} href={'#'+n.id}>{n.label}</a>)}</nav>
    <Trigger pane="menu" className="menu" label="Открыть меню"><Icon name="menu"/></Trigger>
    <Signature/>
    <div className="tools">
      <Trigger pane="shortlist" label="Избранное"><Icon name="heart"/><span className="tool-name">Избранное</span><Count/></Trigger>
      <Trigger pane="form" label="Моя примерка"><Icon name="hanger"/><span className="tool-name">Примерка</span></Trigger>
    </div>
 </header>
}

function Cover(){
 return <section id="cover" className="cover" aria-labelledby="offer">
   <div className="display" aria-hidden="true"><div className="monument" style={{'--letters':salon.backword.length} as React.CSSProperties}>{salon.backword}</div></div>
   <div className="stride" data-subject="bride">
     <i className="penumbra"/><i className="toe"/><i className="sole"/>
     <picture>
       <source media="(max-width: 700px)" srcSet="/photo/bride-s.webp 600w, /photo/bride.webp 1024w" sizes="68vw"/>
       <Image className="bride" src="/photo/bride.webp" alt="Невеста в атласном платье цвета слоновой кости с тёмной накидкой" width={1024} height={1536} unoptimized loading="eager" fetchPriority="high"/>
     </picture>
   </div>
   <h1 className="editorial" id="offer">{salon.heading.map((line,i)=><span key={i}>{line} </span>)}</h1>
   <div className="cover-buttons">
     <Trigger pane="form" className="button primary">{salon.cta}<Icon name="arrow"/></Trigger>
     <a className="button line-button" href="#dresses">{salon.browse}</a>
   </div>
   <p className="editorial imprint">{salon.imprint.map((line,i)=><span key={i}>{line} </span>)}</p>
 </section>
}

function Directory(){
 return <section className="directory" id="services" aria-label="Услуги салона">
   {services.length?services.map(s=>
     <article className={'pair pair-'+s.id} key={s.id}>
       <div className="frame" data-still={s.photo}>
         <Image src={'/photo/'+s.photo+'.webp'} alt={s.alt} width={460} height={505} unoptimized/>
       </div>
       <div className="pair-copy">
         <h2>{s.name}</h2><p>{s.blurb}</p>
         <Trigger pane="service" id={s.id} className="minor">{s.action}<Icon name="arrow"/></Trigger>
       </div>
     </article>
   ):<Trigger pane="form" className="minor">Задать вопрос о примерке<Icon name="arrow"/></Trigger>}
 </section>
}
function Portrait(){
 return <section className="portrait" id="fit" aria-labelledby="fit-title">
   <picture className="backplate">
     <source media="(max-width:700px)" srcSet="/photo/studio-s.webp"/>
     <Image src="/photo/studio.webp" alt="" width={1774} height={887} unoptimized/>
   </picture>
   <div className="portrait-model" data-subject="detail">
     <picture>
       <source media="(max-width:700px)" srcSet="/photo/detail-s.webp 680w, /photo/detail.webp 1254w" sizes="89vw"/>
       <Image className="bodice" src="/photo/detail.webp" width={1254} height={1254} alt="Посадка корсета и складки атласа на лифе свадебного платья" unoptimized/>
     </picture>
     <SatinLight/>
   </div>
   <div className="portrait-copy">
     <p className="kicker">{salon.portrait.season}</p>
     <h2 id="fit-title">{salon.portrait.title.map(line=><span key={line}>{line} </span>)}</h2>
     <p className="portrait-info">{salon.portrait.body}</p>
     <Trigger pane="guide" className="button">{salon.portrait.button}<Icon name="arrow"/></Trigger>
   </div>
 </section>
}
function Reminder(){
 return salon.steps.length?<section className="notes" id="before" aria-label="Что подготовить к примерке">
   {salon.steps.map(s=><div key={s.id}>
     <Icon name={s.id as IconName}/>
     <div><h3>{s.name}</h3><span>{s.note}</span></div>
   </div>)}
 </section>:<p className="notice" id="before">Подготовьте вопросы к примерке.</p>
}
function Collection(){
 return <section className="collection" id="dresses" aria-labelledby="collection-title">
   <div className="collection-head">
     <h2 id="collection-title">{salon.collection}</h2>
     <Trigger pane="shortlist" className="underline">Избранное <Count/><Icon name="arrow"/></Trigger>
   </div>
   {gowns.length?<div className="plates">
     {gowns.map(g=><article key={g.id} className="plate">
       <Trigger pane="dress" id={g.id} className="view-dress">
         <span className={'study study-'+g.photo}>
           <Image unoptimized src={'/photo/'+g.photo+'.webp'} alt="" width={398} height={724}/>
         </span>
         <span className="dress-name">{g.name}</span>
         <span className="dress-note">{g.note}</span>
       </Trigger>
       <Heart id={g.id} title={g.name}/>
     </article>)}
   </div>:<Trigger pane="form" className="button">Описать пожелания<Icon name="arrow"/></Trigger>}
   <p className="notice">{gowns.length?salon.notice:'Опишите платье, которое хотите примерить.'}</p>
 </section>
}
export default function Home(){
 return <FittingRoom>
   <a className="skip" href="#offer">К предложению</a>
   <Mast/>
   <main>
     <Cover/>
     <noscript><style>{'.tools,.menu,button:not(.view-dress){display:none!important}.view-dress{pointer-events:none;cursor:default}.notice{padding:10px 5vw}'}</style><div className="notice">Для избранного и составления сообщения включите JavaScript. Можно скопировать: «Здравствуйте! Хочу примерить свадебные платья. Когда можно прийти и какие фасоны есть в моём размере?»</div></noscript>
     <Directory/>
     <Portrait/>
     <Reminder/>
     <Collection/>
   </main>
   <footer><Signature/>
     {salon.contacts&&<p>{salon.contacts.label}: {salon.contacts.value}</p>}
     <div className="footer-links"><a className="underline" href="#top">Наверх</a>
       <Trigger pane="form" className="button">{salon.cta}<Icon name="arrow"/></Trigger></div>
   </footer>
 </FittingRoom>
}
