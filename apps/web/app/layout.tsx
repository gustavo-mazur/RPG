import type { Metadata, Viewport } from 'next'
export const metadata: Metadata = {
  title: 'A Convergência RPG', description:'Crie seu agente e acompanhe a sessão no celular.',
  icons:{
    icon:[{url:'/favicon.ico',sizes:'32x32'},{url:'/favicon.svg',type:'image/svg+xml'}],
    apple:'/apple-touch-icon.png'
  },
  appleWebApp:{capable:true,title:'Convergência'}
}
export const viewport: Viewport = {themeColor:'#05171a',width:'device-width',initialScale:1}
/**
 * Sem CSS de propósito: cada grupo, `(antigo)` e `(novo)`, traz o seu. O Next não retira folhas de estilo ao
 * trocar de rota, então a passagem de um grupo ao outro sempre recarrega a página (ver `_rotas/Ir.tsx`).
 */
export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="pt-BR">
    {/* Com cookies: sem eles o ngrok gratuito devolve a página de aviso no lugar do manifesto. */}
    <head><link rel="manifest" href="/manifest.webmanifest" crossOrigin="use-credentials"/></head>
    <body>{children}</body></html>
}
