'use client';
import { useEffect, useRef } from 'react';

// The path coordinates live in the portrait, not in the viewport. The same
// pleats keep their light when the shot is cropped differently on a phone.
export function SatinLight() {
 const light=useRef<SVGSVGElement>(null);
 const beam=useRef<SVGLinearGradientElement>(null);
 useEffect(()=>{
   const layer=light.current, gradient=beam.current;
   const photo=layer?.parentElement?.querySelector('img');
   if (!layer||!gradient||!photo) return;
   const html=document.documentElement;
   const reduce=matchMedia('(prefers-reduced-motion: reduce)');
   const fine=matchMedia('(hover: hover) and (pointer: fine)');
   const portrait=layer.parentElement;
   const word=document.querySelector<HTMLElement>('.monument');
   const events=new AbortController();
   const opts={passive:true,signal:events.signal};
   let raf=0;
   let stopped=false;
   const settle=()=>{html.dataset.cover='settled'};
   function off() {
     cancelAnimationFrame(raf);
     raf=0;
     layer!.style.opacity='0';
   }
   function draw() {
     raf=0;
     if(stopped||reduce.matches||document.hidden||!photo!.naturalWidth||!photo!.isConnected) {
       off(); return;
     }
     const {top,height}=layer!.getBoundingClientRect();
     const vh=window.innerHeight;
     const center=top+height*.65;
     if(!height||center>vh*.94||center<vh*.12) {off();return}
     const t=(.94-center/vh)/.82;
     const x=27+341*t*t*(3-2*t);
     const strength=fine.matches && window.innerWidth>700 ? .88 : .60;
     gradient!.setAttribute('gradientTransform','translate('+x.toFixed(2)+' 0)');
     layer!.style.opacity=(strength*Math.sin(Math.PI*t)).toFixed(3);
   }
   function schedule() {
     if (!raf&&!stopped&&!reduce.matches&&!document.hidden) raf=requestAnimationFrame(draw);
   }
   function preferences() {
     if(!fine.matches) delete html.dataset.input;
     if(reduce.matches){settle();off()} else schedule();
   }
   function pointer(e:PointerEvent) {
     if(e.pointerType==='mouse'&&fine.matches) {
       if (html.dataset.input!=='mouse') html.dataset.input='mouse';
     } else delete html.dataset.input;
   }
   function suspend() {settle();off();delete html.dataset.input}
   function resume() {if (document.hidden)suspend();else schedule()}
   if(location.hash||window.scrollY>0)settle();
   word?.addEventListener('animationend',settle,opts);
   word?.addEventListener('animationcancel',settle,opts);
   window.addEventListener('pointerover',pointer,opts);
   window.addEventListener('pointerdown',pointer,opts);
   window.addEventListener('keydown',()=>{delete html.dataset.input},opts);
   window.addEventListener('scroll',schedule,opts);
   window.addEventListener('resize',schedule,opts);
   window.addEventListener('pagehide',suspend,opts);
   window.addEventListener('pageshow',resume,opts);
   document.addEventListener('visibilitychange',resume,opts);
   photo.addEventListener('load',schedule,opts);
   photo.addEventListener('error',off,opts);
   fine.addEventListener('change',preferences,opts);
   reduce.addEventListener('change',preferences,opts);
   const size=typeof ResizeObserver==='function'?new ResizeObserver(schedule):null;
   if(portrait)size?.observe(portrait);
   document.fonts.ready.then(schedule);
   preferences();
   return ()=>{
     stopped=true;off();events.abort();size?.disconnect();
     delete html.dataset.input;delete html.dataset.cover;
   };
 },[]);
 return <svg ref={light} className="ribbon-light" viewBox="0 0 458 458" aria-hidden="true" focusable="false">
   <defs>
     <linearGradient ref={beam} id="atlas-gleam" gradientUnits="userSpaceOnUse" x1="-65" x2="65" y1="285" y2="313">
       <stop stopColor="var(--luster)" stopOpacity="0"/>
       <stop offset=".35" stopColor="var(--luster)" stopOpacity=".62"/>
       <stop offset=".49" stopColor="#fff"/>
       <stop offset=".75" stopColor="var(--luster)" stopOpacity=".34"/>
       <stop offset="1" stopColor="var(--luster)" stopOpacity="0"/>
     </linearGradient>
   </defs>
   <g fill="url(#atlas-gleam)">
     <path opacity=".36" d="M56 257 Q83 274 116 274 C184 289 243 260 271 255 Q295 247 308 253 L327 273 Q297 300 225 308 C138 328 72 310 56 257Z"/>
     <path opacity=".67" d="M57 259 Q88 282 151 277 C225 278 254 259 287 250 Q238 281 153 283 Q86 282 57 259Z"/>
     <path opacity=".78" d="M58 267 C87 329 178 322 272 290 Q306 276 322 270 C268 308 113 364 58 267Z"/>
     <path opacity=".46" d="M69 305 C128 351 208 351 313 310 Q293 333 239 337 C148 354 101 336 69 305Z"/>
   </g>
 </svg>;
}
