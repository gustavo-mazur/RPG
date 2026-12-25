import type { ReactNode } from 'react'
import { JanelaFoto, type FotoCracha } from '../identidade/JanelaFoto'
import { Moldura } from '../moldura/Moldura'
import { CRACHA, FOCO_BOTAO, MIOLO } from './formas'
import { Grampo, Rasgo } from './Ferragens'

export type Pessoa = { id: string; nome: string; jogador?: string; foto?: FotoCracha | null }

export const nomeDe = (p: Pessoa) => p.nome.trim() || 'Novo personagem'

function Base({ tipo, rasgado = false, children }: { tipo: string; rasgado?: boolean; children?: ReactNode }) {
  return <span className="dv-campanha-cracha" data-tipo={tipo}>
    <Moldura desenho={CRACHA} />
    {rasgado && <Rasgo />}
    {children}
    <Grampo />
  </span>
}

/** Crachá com foto. `comNome` escreve o nome embaixo; sem ele, só a foto. */
export function CrachaDaPasta({ pessoa, comNome = false, tipo = 'colega' }: { pessoa: Pessoa; comNome?: boolean; tipo?: 'colega' | 'membro' | 'meu' }) {
  const nome = nomeDe(pessoa), dica = pessoa.jogador ? `${nome}, de ${pessoa.jogador}` : nome
  return <Base tipo={tipo}>
    <span className="dv-campanha-miolo" title={dica}>
      <Moldura desenho={MIOLO} />
      <JanelaFoto foto={pessoa.foto && { ...pessoa.foto, alt: dica }} />
      {comNome ? <span className="dv-campanha-nome">{nome}</span> : <span className="dv-oculto">{dica}</span>}
    </span>
  </Base>
}

/** O crachá da pessoa enquanto sai: o papel com a foto é a parte que cai; por baixo fica o rasgo. */
export function CrachaArrancado({ pessoa }: { pessoa?: Pessoa | null }) {
  return <Base tipo="meu" rasgado>
    {pessoa && <span className="dv-campanha-miolo dv-campanha-arrancado" aria-hidden>
      <Moldura desenho={MIOLO} />
      <JanelaFoto foto={pessoa.foto} />
      <span className="dv-campanha-nome">{nomeDe(pessoa)}</span>
    </span>}
  </Base>
}

/** Vaga tracejada. Com ação, é um botão; sem ela, só o aviso. */
export function VagaDaPasta({ texto, tipo, aoEscolher }: { texto: string; tipo: 'membro' | 'meu'; aoEscolher?: () => void }) {
  const miolo = <>
    <Base tipo={tipo}>
      <span className="dv-campanha-miolo">
        <Moldura desenho={MIOLO} />
        <svg className="dv-campanha-tracejado" aria-hidden><rect /></svg>
        <span>{aoEscolher ? `+ ${texto}` : 'Sem ficha'}</span>
      </span>
    </Base>
  </>
  return aoEscolher
    ? <button type="button" className="dv-nativo dv-campanha-vaga" onClick={aoEscolher} aria-label={texto}><Moldura desenho={FOCO_BOTAO} className="dv-foco" />{miolo}</button>
    : <span className="dv-campanha-vaga">{miolo}</span>
}

export const PlacaResto = ({ resto, tipo }: { resto: number; tipo: 'membro' | 'colega' }) => <Base tipo={tipo}>
  <span className="dv-campanha-miolo dv-campanha-resto" title={`Mais ${resto}`}><Moldura desenho={MIOLO} /><b>+ {resto}</b></span>
</Base>
