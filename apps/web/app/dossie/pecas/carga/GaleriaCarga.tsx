'use client'

import { useState } from 'react'
import { Botao } from '@rpg/ui/src/dossie'
import { EstojoDeCarga, type ItemCarregado, type PropsEstojoDeCarga } from '@rpg/ui/src/dossie/carga'
import '../../galeria.css'
import './galeriaCarga.css'

const item = (nome: string, espacos: number | null, preparado = false): ItemCarregado => ({ id: nome, nome, espacos, preparado })
const NOVE = [item('Faca de combate', 1, true), item('Pistola', 1, true), item('Kit médico', 1, true), item('Rádio', 1, true),
  item('Rifle', 2), item('Corda', 1), item('Lanterna', 1), item('Rações', 1)]
const EXTRAS = [item('Mochila de ferramentas', 2), item('Máscara de gás', 1), item('Sinalizador', 1), item('Granada', 1)]
const DOZE = [...NOVE, ...EXTRAS.slice(0, 2)]
const CATORZE = [...DOZE, ...EXTRAS.slice(2)]

export function GaleriaCarga() {
  const [itens, setItens] = useState(NOVE)
  const [limite, setLimite] = useState(12)
  const [escolhido, setEscolhido] = useState<string | null>(null)
  const proximo = EXTRAS.find(e => !itens.some(i => i.id === e.id)) ?? item(`Caixa ${itens.length}`, 1)
  const estados: [string, PropsEstojoDeCarga][] = [
    ['Vazia', { itens: [], limite: 12 }], ['9 de 12', { itens: NOVE, limite: 12 }], ['Cheia', { itens: DOZE, limite: 12 }],
    ['Acima do limite', { itens: CATORZE, limite: 12 }], ['Escolhido', { itens: NOVE, limite: 12, escolhido: 'Rifle' }],
    ['Desligado', { itens: NOVE, limite: 12, desligado: true }],
  ]
  const extremos: [string, PropsEstojoDeCarga][] = [
    ['Limite 0', { itens: [item('Faca', 1)], limite: 0 }], ['Limite 1', { itens: [item('Faca', 1)], limite: 1 }],
    ['Limite 40', { itens: [...CATORZE, item('Gerador', 8)], limite: 40 }],
    ['Meio espaço, zero e sem informação', { itens: [item('Isqueiro', 0.5), item('Mapa', 0), item('Relíquia sem ficha', null), item('Escudo', 2)], limite: 6 }],
    ['Sem limite definido', { itens: NOVE, limite: null }],
    ['Nomes longos e muito acima', { itens: [...CATORZE, item('Estojo de calibração de implantes cibernéticos de campo', 4), item('Bateria', 3)], limite: 6 }],
  ]
  return <>
    <h1>Estojo de carga</h1>
    <section className="gal-bloco gal-carga-viva" id="jogar">
      <EstojoDeCarga itens={itens} limite={limite} escolhido={escolhido} aoEscolher={id => setEscolhido(e => e === id ? null : id)} />
      <div className="gal-pecas">
        <Botao id="por" onClick={() => setItens([...itens, proximo])}>Pôr item</Botao>
        <Botao id="tirar" disabled={!itens.length} onClick={() => setItens(itens.filter(i => i.id !== (escolhido ?? itens.at(-1)?.id)))}>Tirar item</Botao>
        <Botao id="menos" disabled={limite === 0} onClick={() => setLimite(limite - 1)}>Diminuir limite</Botao>
        <Botao id="mais" onClick={() => setLimite(limite + 1)}>Aumentar limite</Botao>
      </div>
    </section>
    {[['Estados da folha', estados] as const, ['Casos extremos', extremos] as const].map(([titulo, casos]) =>
      <section key={titulo} className="gal-bloco">
        <h2>{titulo}</h2>
        <div className="gal-carga">
          {casos.map(([legenda, p]) => <figure key={legenda} className="gal-mostra"><EstojoDeCarga {...p} /><figcaption>{legenda}</figcaption></figure>)}
        </div>
      </section>)}
  </>
}
