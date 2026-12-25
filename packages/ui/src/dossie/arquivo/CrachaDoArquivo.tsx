'use client'

import { useRef, useState } from 'react'
import { JanelaFoto, type FotoCracha } from '../identidade/JanelaFoto'
import { MedidorPE } from '../identidade/MedidorPE'
import { MedidorPV } from '../identidade/MedidorPV'
import { MedidorSobrecarga } from '../identidade/MedidorSobrecarga'
import { PresilhaCracha } from '../identidade/metais'
import { tamanhoDoNome } from '../identidade/nome'
import { Moldura } from '../moldura/Moldura'
import { RodaPequena, type ValoresDosAspectos } from '../roda'
import { Confirmacao } from './Confirmacao'
import { CRACHA_ARQUIVO, FOCO_ARQUIVO } from './formas'
import { OrelhaDeAcao } from './Orelha'
import { useTriturador } from './useTriturador'

type Recurso = { valor: number; maximo: number }
export type PersonagemDoArquivo = {
  id: string
  nome: string
  patente?: string
  nivel: number
  esquadrao?: string
  /** Aparece embaixo do esquadrão e na pergunta de excluir. */
  campanha?: string
  foto?: FotoCracha | null
  aspectos: ValoresDosAspectos
  /** Limite de pontos por aspecto no nível, para a roda. */
  limiteAspecto?: number
  pv: Recurso
  pe: Recurso
  sobrecarga: Recurso
}
export type PropsCrachaDoArquivo = Omit<PersonagemDoArquivo, 'id'> & {
  aoAbrir: () => void
  aoDuplicar: () => void
  /** Só chega depois da confirmação, que é da própria peça. */
  aoExcluir: () => void
  desligado?: boolean
  /** No toque, o primeiro toque escolhe (sobe e mostra as ações) e o segundo abre. O teclado abre direto. */
  escolhido?: boolean
  aoEscolher?: () => void
  abrindo?: boolean
  triturando?: boolean
  /** Fim do triturador. Sem ela, a peça fica parada no meio do corte. */
  aoTriturado?: () => void
  /** Só a galeria usa: força o ponteiro em cima ou a confirmação aberta. */
  estado?: 'cima' | 'confirmando'
}

/** Crachá em pé no arquivo, folha 36. */
export function CrachaDoArquivo({ nome, patente = 'Recruta', nivel, esquadrao, campanha, foto, aspectos, limiteAspecto, pv, pe, sobrecarga,
  aoAbrir, aoDuplicar, aoExcluir, desligado, escolhido, aoEscolher, abrindo, triturando, aoTriturado, estado }: PropsCrachaDoArquivo) {
  const raiz = useRef<HTMLElement>(null)
  const [confirmando, setConfirmando] = useState(estado === 'confirmando')
  const escrito = nome.trim() || 'Novo personagem'

  useTriturador(raiz, '.dv-arquivo-corpo', triturando, aoTriturado)

  const cancelar = () => {
    setConfirmando(false)
    requestAnimationFrame(() => raiz.current?.querySelector<HTMLButtonElement>('[data-acao=Excluir]')?.focus())
  }
  return <article ref={raiz} tabIndex={-1} className="dv-arquivo-cracha" aria-label={escrito} inert={triturando && !!aoTriturado}
    data-escolhido={escolhido || undefined} data-abrindo={abrindo || undefined} data-triturando={triturando || undefined}
    data-confirmando={confirmando || undefined} data-estado={estado}>
    <div className="dv-arquivo-corpo">
      <Moldura desenho={FOCO_ARQUIVO} className="dv-foco" />
      <Moldura desenho={CRACHA_ARQUIVO} />
      <span className="dv-arquivo-presilha"><PresilhaCracha /></span>
      <i className="dv-arquivo-furos" aria-hidden />
      <div className="dv-arquivo-foto"><JanelaFoto foto={foto} /></div>
      <div className="dv-arquivo-quem">
        <h3 className="dv-arquivo-nome" data-tamanho={tamanhoDoNome(escrito, 150)}>
          <button type="button" className="dv-nativo dv-arquivo-abrir" disabled={desligado} title={`Abrir a ficha de ${escrito}`}
            aria-current={abrindo || undefined}
            onClick={e => { if (aoEscolher && !escolhido && e.detail > 0 && window.matchMedia('(hover: none)').matches) aoEscolher(); else aoAbrir() }}>{escrito}</button>
        </h3>
        <RodaPequena valores={aspectos} limite={limiteAspecto} tamanho={46} />
      </div>
      {!confirmando && <>
        <p className="dv-arquivo-posto"><span>{patente}, nível {nivel}</span><span>{esquadrao || 'Sem esquadrão'}</span><span title={campanha}>{campanha || 'Sem campanha'}</span></p>
        <div className="dv-arquivo-medidores"><MedidorPV {...pv} /><MedidorPE {...pe} /><MedidorSobrecarga {...sobrecarga} /></div>
      </>}
      {confirmando && <Confirmacao quem={escrito} campanha={campanha} desligada={desligado}
        aoCancelar={cancelar} aoConfirmar={() => { setConfirmando(false); raiz.current?.focus(); aoExcluir() }} />}
    </div>
    {!triturando && !confirmando && <>
      <OrelhaDeAcao lado="esquerda" acao="Duplicar" quem={escrito} desligada={desligado} aoEscolher={aoDuplicar} />
      <OrelhaDeAcao lado="direita" acao="Excluir" quem={escrito} desligada={desligado} aoEscolher={() => setConfirmando(true)} />
    </>}
  </article>
}
