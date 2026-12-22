import type { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
  return {
    id:'/',name:'A Convergência RPG',short_name:'Convergência',
    description:'Personagens e fichas de jogo do primeiro playtest.',
    start_url:'/',scope:'/',display:'standalone',lang:'pt-BR',
    background_color:'#f2eeea',theme_color:'#211c26',
    icons:[
      ...[192,512].map(n=>({src:'/icon-'+n+'.png',sizes:n+'x'+n,type:'image/png'})),
      {src:'/icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'},
      {src:'/icon-mono-512.png',sizes:'512x512',type:'image/png',purpose:'monochrome'}
    ]
  }
}
