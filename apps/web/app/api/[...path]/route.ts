import { NextRequest } from 'next/server'

const origin = process.env.API_ORIGIN || 'http://127.0.0.1:3001'
export const dynamic = 'force-dynamic'

async function forward(req: NextRequest) {
  const host = req.headers.get('host') ?? ''
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
  const headers = new Headers()
  for (const key of ['accept', 'authorization', 'cookie', 'content-type', 'origin', 'x-rpg']) {
    const value = req.headers.get(key)
    if (value) headers.set(key, value)
  }
  // Último IP de x-forwarded-for: o acrescentado pelo túnel ou pelo Next. Nunca repassa x-client-ip do navegador.
  const forwarded = (req.headers.get('x-forwarded-for') ?? '').split(',').map(x => x.trim()).filter(Boolean)
  if (forwarded.length) headers.set('x-client-ip', forwarded[forwarded.length - 1])
  headers.set('x-forwarded-host', host)
  headers.set('x-forwarded-proto', local ? 'http' : 'https')
  if (req.method !== 'GET' && (headers.get('x-rpg') !== '1' ||
      (headers.has('origin') && new URL(headers.get('origin')!, 'https://invalid.local').host !== host))) {
    return Response.json({message: 'Origem não autorizada.'}, {status:403})
  }
  if (Number(req.headers.get('content-length')) > 1_000_000) {
    return Response.json({message:'Ficha muito grande.'},{status:413})
  }
  // As rolagens da campanha chegam por uma conexão que fica aberta: sem prazo, e fechada quando a página fecha.
  const stream = req.method === 'GET' && req.headers.get('accept') === 'text/event-stream'
  try {
    const response = await fetch(origin + req.nextUrl.pathname + req.nextUrl.search, {
      method: req.method, headers, redirect:'manual', cache:'no-store',
      body: req.method === 'GET' ? undefined : await req.arrayBuffer(),
      signal: stream ? req.signal : AbortSignal.timeout(25000)
    })
    // Visitante sem sessão não é erro: evita um 401 vermelho no console a cada abertura.
    if (req.method === 'GET' && req.nextUrl.pathname === '/api/auth/me' && response.status === 401) {
      return new Response('null', {status:200, headers:{'Cache-Control':'private, no-store','Content-Type':'application/json; charset=utf-8'}})
    }
    if (stream && response.ok) {
      // `no-transform` impede a compactação, que seguraria as mensagens.
      return new Response(response.body, {headers:{
        'Cache-Control':'private, no-store, no-transform','Content-Type':'text/event-stream; charset=utf-8','X-Accel-Buffering':'no',
      }})
    }
    // Só imagem JPEG conserva o tipo e o cache da API. Todo o resto sai como JSON sem cache.
    const image = response.headers.get('content-type') === 'image/jpeg'
    const out = new Headers({
      'Cache-Control': (image && response.headers.get('cache-control')) || 'private, no-store',
      'Content-Type': image ? 'image/jpeg' : 'application/json; charset=utf-8',
    })
    for (const cookie of response.headers.getSetCookie()) out.append('Set-Cookie',cookie)
    return new Response(response.body,{status:response.status,headers:out})
  } catch {
    return Response.json({message:'Servidor indisponível. Tente novamente.'},{status:503})
  }
}
export { forward as GET, forward as POST, forward as PATCH, forward as DELETE }
