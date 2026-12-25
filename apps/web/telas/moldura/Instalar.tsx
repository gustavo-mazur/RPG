'use client'
import { useEffect, useState } from 'react'
import { AcaoTopo, Janela } from '@rpg/ui/src/dossie'

type Convite = Event & { prompt: () => Promise<void> }

/** Instala o aplicativo, ou explica como quando o navegador não oferece. Some depois de instalado. */
export function Instalar() {
  const [convite, guardar] = useState<Convite>()
  const [instalado, marcar] = useState(false)
  const [ajuda, abrir] = useState(false)
  useEffect(() => {
    const pronto = (e: Event) => { e.preventDefault(); guardar(e as Convite) }
    const feito = () => { marcar(true); abrir(false) }
    if (window.matchMedia('(display-mode: standalone)').matches) feito()
    window.addEventListener('beforeinstallprompt', pronto)
    window.addEventListener('appinstalled', feito)
    return () => { window.removeEventListener('beforeinstallprompt', pronto); window.removeEventListener('appinstalled', feito) }
  }, [])
  if (instalado) return null
  return <>
    <AcaoTopo nome="Instalar" onClick={() => {
      if (!convite) return abrir(true)
      void convite.prompt()
      guardar(undefined) // O navegador só aceita usar o convite uma vez.
    }} />
    <Janela aberta={ajuda} aoFechar={() => abrir(false)} titulo="Instalar o aplicativo" largura="pequena">
      <dl className="conta-passos">
        <dt>iPhone</dt><dd>Abra no Safari, toque em Compartilhar e escolha Adicionar à Tela de Início.</dd>
        <dt>Android</dt><dd>Abra o menu do Chrome e escolha Instalar aplicativo ou Adicionar à tela inicial.</dd>
      </dl>
      <p>Use o endereço HTTPS da mesa. A ficha precisa de conexão para abrir.</p>
    </Janela>
  </>
}
