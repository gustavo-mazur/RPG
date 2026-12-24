import type { ReactNode } from 'react'
import { Moldura } from '../moldura/Moldura'
import { Campo } from '../pecas/Papel'
import { Defesa } from './Defesa'
import { CRACHA } from './formas'
import { JanelaFoto, type FotoCracha } from './JanelaFoto'
import { PresilhaCracha } from './metais'
import { tamanhoDoNome } from './nome'

export type PropsCracha = {
  nome: string
  nivel: number
  patente?: string
  esquadrao?: string
  foto?: FotoCracha | null
  /** Com ação, a janela da foto vira botão. */
  aoEscolherFoto?: () => void
  /** Sem valor, a placa some e o nome usa a largura toda. */
  defesa?: number
  /** Insígnia do esquadrão. Sem ela, fica a vaga tracejada. */
  insignia?: ReactNode
  /** Nível do título do nome na página. */
  nivelTitulo?: 1 | 2 | 3
}

/** Crachá do agente, folha 02. Só a foto estica: ela ocupa a altura que sobrar. */
export function Cracha({ nome, nivel, patente = 'Recruta', esquadrao = 'Sem designação', foto, aoEscolherFoto, defesa, insignia, nivelTitulo = 1 }: PropsCracha) {
  const Titulo = `h${nivelTitulo}` as const
  const escrito = nome.trim() || 'Sem nome'
  return <section className="dv-cracha" aria-label="Crachá">
    <Moldura desenho={CRACHA} />
    <PresilhaCracha />
    <i className="dv-cracha-furos" aria-hidden />
    <JanelaFoto foto={foto} aoEscolher={aoEscolherFoto} />
    <div className="dv-cracha-identidade">
      <div>
        <span className="dv-cracha-ecee">ECEE</span>
        <Titulo className="dv-cracha-nome" data-tamanho={tamanhoDoNome(escrito, defesa === undefined ? 284 : 190)} title={escrito}><span>{escrito}</span></Titulo>
      </div>
      {defesa !== undefined && <Defesa valor={defesa} />}
    </div>
    <dl className="dv-campos dv-cracha-campos">
      <Campo rotulo="Patente">{patente}</Campo><Campo rotulo="Nível">{nivel}</Campo><Campo rotulo="Esquadrão">{esquadrao}</Campo>
    </dl>
    <div className="dv-cracha-vaga" data-vazia={!insignia || undefined}><svg aria-hidden><rect /></svg>{insignia}</div>
  </section>
}
