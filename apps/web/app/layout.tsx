import type { Metadata, Viewport } from 'next'
import './design.css'
import './base.css'
export const metadata: Metadata = {
  title: 'A Convergência RPG', description:'Crie seu agente e acompanhe a sessão no celular.',
  icons:{
    icon:[{url:'/favicon.ico',sizes:'32x32'},{url:'/favicon.svg',type:'image/svg+xml'}],
    apple:'/apple-touch-icon.png'
  },
  appleWebApp:{capable:true,title:'Convergência'}
}
export const viewport: Viewport = {themeColor:'#211c26',width:'device-width',initialScale:1}
export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="pt-BR"><body>{children}</body></html>
}
