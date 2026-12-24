'use client'

import '@rpg/ui/src/dossie'
import '@rpg/ui/src/dossie/itens/itens.css'
import { SuporteDoEquipado, type LugarEquipado, type PropsSuporte } from '@rpg/ui/src/dossie/suporte'
import '@rpg/ui/src/dossie/suporte/suporte.css'
import { useState } from 'react'
import './suporte-galeria.css'

// Dados de exemplo. Defesa = 10 + Destreza 3 + escudo 3 (regras/03_recursos/defesa.md).
const machadinha = { id: 'machadinha', nome: 'Machadinha', dados: '1d6 + 2 cortante' }
const escudo = { id: 'escudo', nome: 'Escudo de patrulha', dados: '+3 na Defesa' }
const colete = { id: 'colete', nome: 'Colete de placas', dados: '+2 na Defesa', semProficiencia: true }
const pistola = { id: 'faca', nome: 'Facão', dados: '1d6 cortante' }
const ARMA: LugarEquipado = { id: 'a1', tipo: 'arma', rotulo: 'Arma' }
const INICIO: LugarEquipado[] = [
  { ...ARMA, item: machadinha }, { id: 'esc', tipo: 'escudo', rotulo: 'Escudo', item: escudo },
  { id: 'arm', tipo: 'armadura', rotulo: 'Armadura' }, { ...ARMA, id: 'a2' },
]
const NA_MOCHILA: Record<string, NonNullable<LugarEquipado['item']>> = { a1: machadinha, a2: pistola, esc: escudo, arm: colete }
const nada = () => {}
const parado = { aoEscolher: nada, aoTrocar: nada, aoGuardar: nada }

function Vivo() {
  const [lugares, setLugares] = useState(INICIO)
  const [escolhido, setEscolhido] = useState<string>()
  const por = (id: string, item: LugarEquipado['item']) => setLugares(l => l.map(x => x.id === id ? { ...x, item } : x))
  const em = (id: string) => lugares.find(x => x.id === id)?.item
  const defesa = 13 + (em('esc') ? 3 : 0) + (em('arm') ? 2 : 0)
  return <div className="gal-suporte-vivo"><SuporteDoEquipado lugares={lugares} defesa={defesa} escolhido={escolhido}
    maos={{ ocupadas: ['a1', 'a2', 'esc'].filter(em).length, total: 3 }}
    aoEscolher={setEscolhido} aoGuardar={id => por(id, undefined)}
    aoTrocar={id => { por(id, em(id)?.id === NA_MOCHILA[id]!.id ? { ...NA_MOCHILA[id]!, id: `${id}-outro`, nome: `Outro: ${NA_MOCHILA[id]!.nome}` } : NA_MOCHILA[id]); setEscolhido(undefined) }} /></div>
}

const Mostra = ({ legenda, ...p }: { legenda: string } & Partial<PropsSuporte> & { lugares: LugarEquipado[] }) =>
  <figure><div><SuporteDoEquipado {...parado} {...p} rotulo={legenda} /></div><figcaption>{legenda}</figcaption></figure>
const par = (a: Partial<LugarEquipado>, b: Partial<LugarEquipado>) => [{ ...ARMA, ...a }, { ...ARMA, id: 'b', ...b }]

export function GaleriaSuporte() {
  return <>
    <section className="gal-bloco" id="vivo"><h2>Em uso</h2><Vivo /></section>
    <section className="gal-bloco" id="estados">
      <h2>Estados</h2>
      <div className="gal-suporte-estados">
        <Mostra legenda="Vazio e ponteiro" lugares={par({}, { estado: 'cima' })} />
        <Mostra legenda="Em uso e encaixando" lugares={par({ item: machadinha }, { item: machadinha, encaixando: true })} />
        <Mostra legenda="Ponteiro e escolhido" escolhido="b" lugares={par({ item: machadinha, estado: 'cima' }, { item: machadinha })} />
        <Mostra legenda="Foco e apertado" lugares={par({ item: machadinha, estado: 'foco' }, { estado: 'apertado' })} />
        <Mostra legenda="Sem proficiência" lugares={[{ id: 'x', tipo: 'armadura', rotulo: 'Armadura', item: colete }, { id: 'y', tipo: 'escudo', rotulo: 'Escudo', item: { ...escudo, semProficiencia: true } }]} />
        <Mostra legenda="Desligado" lugares={par({ desligado: 'As mãos estão ocupadas' }, { item: machadinha, desligado: 'Ficha só para leitura' })} />
        <Mostra legenda="Kit e item" lugares={[{ id: 'k', tipo: 'kit', rotulo: 'Kit', item: { id: 'k', nome: 'Kit de primeiros socorros' } }, { id: 'i', tipo: 'item', rotulo: 'Item' }]} />
        <Mostra legenda="Armadura e escudo vazios" lugares={[{ id: 'x', tipo: 'armadura', rotulo: 'Armadura' }, { id: 'y', tipo: 'escudo', rotulo: 'Escudo' }]} />
      </div>
    </section>
    <section className="gal-bloco" id="extremos">
      <h2>Casos extremos</h2>
      <div className="gal-suporte-estados">
        <Mostra legenda="Nome longo, Defesa de três casas e seis lugares" defesa={128} maos={{ ocupadas: 4, total: 4 }} escolhido="a1" lugares={[
          { ...ARMA, item: { id: 'l', nome: 'Espingarda de cano serrado do sargento Albuquerque', dados: '10d12 + 25 perfurante, crítico 19', semProficiencia: true } },
          { id: 'n', tipo: 'escudo', rotulo: 'Escudo', item: { id: 'n', nome: 'Inquebrantavelmente' } },
          ...INICIO.slice(2), { ...ARMA, id: 'a3' }, { ...ARMA, id: 'a4' },
        ]} />
        <Mostra legenda="Nenhum lugar" lugares={[]} />
      </div>
    </section>
  </>
}
