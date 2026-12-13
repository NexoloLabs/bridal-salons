import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { salon } from './content';
import './style.css';

const serif = localFont({src:'./fonts/cormorant-garamond-cyrillic-wght-normal.woff2',weight:'300 700',variable:'--roman',display:'swap',adjustFontFallback:'Times New Roman'});
const serifLatin = localFont({src:'./fonts/cormorant-garamond-latin-wght-normal.woff2',weight:'300 700',variable:'--roman-extra',display:'swap',adjustFontFallback:false,preload:false});
const grotesk = localFont({src:'./fonts/inter-cyrillic-wght-normal.woff2',weight:'100 900',variable:'--grotesk',display:'swap',adjustFontFallback:'Arial'});
const latin = localFont({src:'./fonts/inter-latin-wght-normal.woff2',weight:'100 900',variable:'--grotesk-extra',display:'swap',adjustFontFallback:false,preload:false});

export const metadata:Metadata = {
  title:salon.name+' | '+salon.subtitle,
  description:'Сравните силуэты свадебных платьев, выберите покупку или прокат и подготовьте вопросы к индивидуальной примерке.',
  robots:{index:false,follow:false}
};
export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="ru" className={[serif.variable,serifLatin.variable,grotesk.variable,latin.variable].join(' ')}>
    <body>{children}</body>
  </html>
}
