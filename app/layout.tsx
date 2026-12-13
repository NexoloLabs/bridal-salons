import localFont from "next/font/local"
import type {Metadata} from "next"
import {brand} from "@/content/catalog"
import "./style.css"

const roman=localFont({src:"../fonts/stix.woff2",weight:"400 600",display:"swap",variable:"--roman",adjustFontFallback:"Times New Roman"})
const utility=localFont({src:"../fonts/source.woff2",weight:"500",display:"swap",variable:"--sans",adjustFontFallback:"Arial"})
export const metadata: Metadata = {
 title: brand.title, description:brand.description, robots:{index:false,follow:false}
}
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="ru" className={roman.variable+" "+utility.variable}><body>{children}</body></html>
}
