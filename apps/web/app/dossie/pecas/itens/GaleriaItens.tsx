'use client'

import '@rpg/ui/src/dossie'
import { Item, ObjetoDoTipo, VagaDeItem, type PropsItem, type TipoDeItem } from '@rpg/ui/src/dossie/itens'
import '@rpg/ui/src/dossie/itens/itens.css'
import { useState } from 'react'
import './itens.css'

const ITENS: (PropsItem & { id: string })[] = [
  { id: 'machadinha', nome: 'Machadinha', tipo: 'arma', descricao: 'Cabo curto, presa no cinto.', espacos: 1 },
  { id: 'escudo', nome: 'Escudo de patrulha', tipo: 'escudo', descricao: 'Placa oval com a marca do setor raspada.', espacos: 2 },
  { id: 'kit', nome: 'Kit de primeiros socorros', tipo: 'kit', descricao: 'Bandagem, tesoura e antisséptico.', espacos: 1 },
  { id: 'colete', nome: 'Colete de placas', tipo: 'armadura', descricao: 'Placa no peito e fivelas gastas.', espacos: 2 },
  { id: 'corda', nome: 'Corda, 10 m', tipo: 'item', descricao: 'Aguenta duas pessoas.', espacos: 1 },
  { id: 'racao', nome: 'Ração', tipo: 'item', descricao: 'Uma por dia.', espacos: 3, quantidade: 3 },
]
const TIPOS: TipoDeItem[] = ['arma', 'armadura', 'escudo', 'kit', 'item']
const machadinha = ITENS[0]!

const Mostra = ({ legenda, children }: { legenda: string; children: React.ReactNode }) =>
  <figure className="gal-mostra gal-itens-mostra">{children}<figcaption>{legenda}</figcaption></figure>

export function GaleriaItens() {
  const [escolhido, setEscolhido] = useState<string>()
  const [uso, setUso] = useState<string[]>([])
  const [novos, setNovos] = useState(0)
  return <>
    <section className="gal-bloco" id="vivo">
      <h2>Itens</h2>
      <div className="gal-itens">
        {ITENS.map(x => <Item key={x.id} {...x} escolhido={escolhido === x.id} emUso={uso.includes(x.id)} onClick={() => setEscolhido(e => e === x.id ? undefined : x.id)} />)}
        {Array.from({ length: novos }, (_, i) => <Item key={i} nome="" tipo="item" espacos={null} />)}
        <VagaDeItem onClick={() => setNovos(n => n + 1)} />
      </div>
      <p className="gal-acao"><button type="button" id="usar" disabled={!escolhido}
        onClick={() => {
        const guardando = uso.includes(escolhido!)
        setUso(u => guardando ? u.filter(i => i !== escolhido) : [...u, escolhido!])
        // Guardado, o item volta ao repouso, com a cinta fechada.
        if (guardando) setEscolhido(undefined)
      }}>Usar ou guardar o escolhido</button></p>
    </section>
    <section className="gal-bloco" id="estados">
      <h2>Estados</h2>
      <div className="gal-itens-estados">
        <Mostra legenda="Guardada"><Item {...machadinha} compacto /></Mostra>
        <Mostra legenda="Mouse em cima"><Item {...machadinha} compacto data-estado="cima" /></Mostra>
        <Mostra legenda="Em uso"><Item {...machadinha} compacto emUso /></Mostra>
        <Mostra legenda="Vaga"><VagaDeItem /></Mostra>
        <Mostra legenda="Foco"><Item {...machadinha} compacto data-estado="foco" /></Mostra>
        <Mostra legenda="Apertada"><Item {...machadinha} compacto data-estado="apertado" /></Mostra>
        <Mostra legenda="Escolhida"><Item {...machadinha} escolhido /></Mostra>
        <Mostra legenda="Desligada"><Item {...machadinha} disabled /></Mostra>
        <Mostra legenda="Sem proficiência"><Item {...machadinha} emUso semProficiencia /></Mostra>
        <Mostra legenda="Kit aberto"><Item {...ITENS[2]!} data-estado="cima" /></Mostra>
      </div>
    </section>
    <section className="gal-bloco" id="tipos">
      <h2>Um desenho por tipo, e o recorte</h2>
      <div className="gal-itens-tipos">
        {TIPOS.flatMap(t => [false, true].map(r => <Mostra key={t + r} legenda={r ? `${t}, recorte` : t}>
          <span className="gal-itens-poco"><ObjetoDoTipo tipo={t} recorte={r} /></span>
        </Mostra>))}
      </div>
    </section>
    <section className="gal-bloco" id="extremos">
      <h2>Casos extremos</h2>
      <div className="gal-itens">
        <Item nome="Espingarda de cano serrado do sargento Albuquerque" tipo="arma" descricao="Coronha remendada com fita, gatilho duro e um nome riscado embaixo. Só dispara bem depois de limpa, e o mestre cobra a limpeza entre as cenas." espacos={12.5} quantidade={10} />
        <Item nome="Inquebrantavelmente" tipo="item" espacos={null} />
        <Item nome="" tipo="kit" espacos={null} />
      </div>
    </section>
  </>
}
