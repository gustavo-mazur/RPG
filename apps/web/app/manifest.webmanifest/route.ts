import type { MetadataRoute } from 'next'
// Rota própria em vez de app/manifest.ts: o link gerado pelo Next não leva cookies (ver layout.tsx).
export const dynamic = 'force-static'
function manifest(): MetadataRoute.Manifest {
  return {
    id:'/',name:'A Convergência RPG',short_name:'Convergência',
    description:'Personagens e fichas de jogo do primeiro playtest.',
    start_url:'/',scope:'/',display:'standalone',lang:'pt-BR',
    background_color:'#cddcd0',theme_color:'#05171a',
    icons:[
      ...[192,512].map(n=>({src:'/icon-'+n+'.png',sizes:n+'x'+n,type:'image/png'})),
      {src:'/icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'},
      {src:'/icon-mono-512.png',sizes:'512x512',type:'image/png',purpose:'monochrome'}
    ]
  }
}
export function GET() {
  return new Response(JSON.stringify(manifest()), {headers:{'Content-Type':'application/manifest+json'}})
}
