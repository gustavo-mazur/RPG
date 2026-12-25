import { Botao, Painel } from '@rpg/ui/src/dossie'
import type { BlocoDaRevisao as Bloco } from '../../traducao/revisao'

/** Quantas pendências aparecem no bloco. As outras estão no popup. */
const A_VISTA = 3

/** O que foi escolhido numa etapa e o que falta nela. Cada pendência leva à etapa. */
export function BlocoDaRevisao({ bloco: b, aoIr, aoVerTudo }: { bloco: Bloco; aoIr: () => void; aoVerTudo: () => void }) {
  const curtas = b.faltas.length > A_VISTA ? b.faltas.slice(0, A_VISTA - 1) : b.faltas
  return <Painel titulo={b.nome} className="revisao-bloco" acoes={<>
    {b.faltas.length > 0 && <b data-falta>falta {b.faltas.length}</b>}
    <Botao tipo="pequeno" aria-label={'Editar ' + b.nome} onClick={aoIr}>Editar</Botao>
  </>}>
    <div className="revisao-miolo">
      {b.faltas.length > 0 && <ul className="revisao-faltas" aria-label={'Falta em ' + b.nome}>
        {curtas.map(texto => <li key={texto}><button type="button" className="dv-nativo" onClick={aoIr}>{texto}</button></li>)}
        {curtas.length < b.faltas.length && <li><button type="button" className="dv-nativo" onClick={aoVerTudo}>Ver mais {b.faltas.length - curtas.length}</button></li>}
      </ul>}
      {b.numeros && <dl className="revisao-numeros">{b.numeros.map(n => <div key={n.rotulo}><dt>{n.rotulo}</dt><dd>{n.valor}</dd></div>)}</dl>}
      {b.lista && (b.lista.length ? <ul className="revisao-lista" data-colunas={b.lista.length > 4 || undefined}>
        {b.lista.map((x, i) => <li key={i}><b>{x.nome}</b>{x.nota && <span>{x.nota}</span>}</li>)}
      </ul> : <p>Nada escolhido.</p>)}
      {b.linhas && <dl className="revisao-linhas">{b.linhas.map(l => <div key={l.rotulo}><dt>{l.rotulo}</dt><dd>{l.valor}</dd></div>)}</dl>}
    </div>
  </Painel>
}
