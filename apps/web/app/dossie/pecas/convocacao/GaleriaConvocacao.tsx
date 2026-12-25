'use client'

import '@rpg/ui/src/dossie'
import { useEffect, useRef, useState } from 'react'
import { Convocacao, EntrarComCodigo, type PropsConvocacao, type SituacaoDaConvocacao } from '@rpg/ui/src/dossie/convocacao'
import '../../galeria.css'
import './convocacao-galeria.css'

const DADOS = { campanha: 'O andar que não existe', mestre: 'Helena', codigo: 'K7QM2RXD' }
const LONGO = 'O estranho caso do elevador que só para no andar que ninguém consegue encontrar'.padEnd(80, '.').slice(0, 80)

/** A peça como o produto a usaria: a galeria faz o papel do servidor. */
function Viva() {
  const [aberta, setAberta] = useState(false)
  const [situacao, setSituacao] = useState<SituacaoDaConvocacao>('pronta')
  const relogio = useRef<number>(undefined)
  useEffect(() => () => clearTimeout(relogio.current), [])
  return <div id="convocacao-viva">
    <Convocacao {...DADOS} aberta={aberta} situacao={situacao} aoAbrir={() => setAberta(true)} aoRecusar={() => setAberta(false)}
      aoEntrar={() => { setSituacao('entrando'); relogio.current = window.setTimeout(() => setSituacao('entrou'), 1300) }} />
  </div>
}

function Placa({ id, inicio = '', recusa }: { id: string; inicio?: string; recusa?: boolean }) {
  const [valor, setValor] = useState(inicio)
  const [erro, setErro] = useState(recusa && inicio ? 'Convite inválido' : undefined)
  const [enviado, setEnviado] = useState('')
  return <div id={`convocacao-codigo-${id}`}>
    <EntrarComCodigo valor={valor} erro={erro} aoMudar={c => { setValor(c); setErro(undefined); setEnviado('') }}
      aoCompletar={c => recusa ? setErro('Convite inválido') : setEnviado(c)} />
    {enviado && <p>Enviado: {enviado}</p>}
  </div>
}

const ESTADOS: [string, string, Partial<PropsConvocacao>][] = [
  ['lacrada', 'Lacrada', { aberta: false }],
  ['cima', 'Mouse em cima', { aberta: false, 'data-estado': 'cima' }],
  ['aberta', 'Aberta', {}],
  ['entrando', 'Entrando', { situacao: 'entrando' }],
  ['invalido', 'Convite inválido', { aberta: false, situacao: 'invalido' }],
  ['abrindo', 'Abrindo', { aberta: false, situacao: 'abrindo', campanha: undefined }],
  ['falha', 'Falha', { situacao: 'falha', campanha: undefined, codigo: undefined }],
  ['mestre', 'Você é o mestre', { situacao: 'mestre' }],
  ['entrou', 'Entrou', { situacao: 'entrou' }],
  ['semdados', 'Inválido sem dados', { aberta: false, situacao: 'invalido', campanha: undefined }],
  ['longo', 'Nome com 80 letras e mestre comprido', { campanha: LONGO, mestre: 'Maria Antonieta de Albuquerque e Vasconcelos' }],
]

function Trocas() {
  const [situacao, setSituacao] = useState<SituacaoDaConvocacao>('pronta')
  const [volta, setVolta] = useState(0)
  return <div id="convocacao-trocas">
    <p className="gal-convocacao-controles">
      {(['pronta', 'invalido', 'falha', 'entrando', 'entrou'] as const).map(s =>
        <button key={s} id={`convocacao-ir-${s}`} type="button" onClick={() => setSituacao(s)}>{s}</button>)}
      <button type="button" onClick={() => { setSituacao('pronta'); setVolta(volta + 1) }}>Recomeçar</button>
    </p>
    <Convocacao key={volta} {...DADOS} aberta situacao={situacao} />
  </div>
}

export function GaleriaConvocacao() {
  const [volta, setVolta] = useState(0)
  return <main className="dv gal gal-convocacao">
    <h1>Convocação</h1>
    <section className="gal-bloco">
      <p className="gal-convocacao-controles"><button type="button" id="convocacao-recomecar" onClick={() => setVolta(volta + 1)}>Recomeçar</button></p>
      <Viva key={volta} />
    </section>
    <section className="gal-bloco"><h2>Entrar com código</h2>
      <Placa id="viva" />
      <Placa id="parcial" inicio="K7Q" />
      <Placa id="erro" inicio="K7QM2RXD" recusa />
    </section>
    <section className="gal-bloco"><h2>Estados</h2>
      <div className="gal-convocacao-estados">
        {ESTADOS.map(([id, legenda, props]) => <figure key={id} id={`convocacao-${id}`} className="gal-mostra">
          <Convocacao {...DADOS} aberta {...props} /><figcaption>{legenda}</figcaption>
        </figure>)}
      </div>
    </section>
    <section className="gal-bloco"><h2>Trocas de estado</h2><Trocas /></section>
  </main>
}
