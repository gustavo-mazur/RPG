'use client'

import type { ReactNode } from 'react'
import { recortar, type Medida } from '../moldura/contorno'
import { chassi, foco, folha } from '../moldura/materiais'
import { desenhar, Moldura } from '../moldura/Moldura'
import { Parafuso } from '../pecas/Metal'
import { Rolete } from '../pecas/Rolete'

const px = (v: number): Medida => ({ f: 0, px: v })
/** Largura do nome, à esquerda do contador. Igual a `--nome` em rodada.css. */
const NOME = 88, NOME_CURTO = 70

/** Caixa de metal que incha em volta do contador. Cada casa acrescenta uma janela. */
function caixa(casas: number, nome: number) {
  const incha = { de: px(nome), ate: px(nome + 54 + casas * 32), fundo: -5 }
  const fora = recortar({ corte: 11, topo: incha, base: incha })
  const dentro = recortar({ corte: 9 })
  const vao = [11, 6, 15, 6] as const
  return {
    fora: desenhar(fora, [
      ...chassi(2),
      { cor: 'var(--dv-tinta)', margem: [0, 0, 4, 0] },
      { cor: 'linear-gradient(var(--dv-metal-luz) 50%, var(--dv-metal-sombra) 0)', recuo: 2, margem: [0, 0, 4, 0] },
      { cor: 'var(--dv-metal)', recuo: 2, margem: [2, 0, 5.5, 0] },
      { cor: 'var(--dv-tinta)', contorno: dentro, margem: vao },
      { cor: 'var(--dv-folha)', contorno: dentro, recuo: 1.5, margem: vao },
    ]),
  }
}
const feitas = new Map<string, ReturnType<typeof caixa>>()
function daCaixa(casas: number, nome: number) {
  const chave = `${casas} ${nome}`
  const pronta = feitas.get(chave) ?? caixa(casas, nome)
  feitas.set(chave, pronta)
  return pronta
}

const VISOR = desenhar(recortar({ corte: 7 }), [{ cor: 'var(--dv-tinta)' }])
const ABERTURA = desenhar(recortar({ corte: 1.5 }), [{ cor: 'linear-gradient(var(--dv-metal-luz) 60%, var(--dv-metal-sombra) 0)' }])
const tecla = recortar({ corte: 4 })
const TECLA = desenhar(tecla, [{ cor: 'var(--dv-tinta)' }, ...folha({ margem: [0, 0, 3, 0] })])
const TECLA_FUNDA = desenhar(tecla, [
  { cor: 'var(--dv-tinta)' }, { cor: 'var(--dv-chassi-aresta)', recuo: 1.5 }, { cor: 'var(--dv-chassi-face)', recuo: 1.5, margem: [0, 0, 1, 0] }, { cor: 'var(--dv-chassi)', recuo: 4 },
])
const FOCO = desenhar(tecla, foco)

type Tecla = { aoAcionar: () => void; disabled?: boolean; 'data-estado'?: string; children: ReactNode }
const BotaoRodada = ({ aoAcionar, children, disabled, ...resto }: Tecla) =>
  <button type="button" {...resto} disabled={disabled} onClick={aoAcionar} className={`dv-nativo dv-tecla ${disabled ? 'dv-desligada' : ''}`}>
    <Moldura desenho={FOCO} className="dv-foco" />
    <Moldura desenho={TECLA} className="dv-tecla-alta" /><Moldura desenho={TECLA_FUNDA} className="dv-tecla-funda" />
    <span>{children}</span>
  </button>

/** Contador de rodadas, folha 10. O número aparece na hora; a roda só percorre o caminho até ele. */
export function Rodada({ valor, aoNovaRodada, aoNovaCena, disabled = false, 'data-estado': estado }: {
  valor: number
  /** Sem as duas ações, a peça é só leitura e não mostra teclas. */
  aoNovaRodada?: () => void
  aoNovaCena?: () => void
  disabled?: boolean
  /** Só para a galeria: `apertado` ou `foco` em "Nova rodada". */
  'data-estado'?: string
}) {
  const casas = Math.max(2, String(valor).length)
  return <div role="group" aria-label="Rodada" className="dv-rodada">
    <div className="dv-rodada-peca">
      <Moldura desenho={daCaixa(casas, NOME).fora} className="dv-rodada-larga" />
      <Moldura desenho={daCaixa(casas, NOME_CURTO).fora} className="dv-rodada-estreita" />
      {[0, 1, 2, 3].map(i => <Parafuso key={i} tipo="fenda" tamanho={9} className="dv-rodada-canto" />)}
      <strong className="dv-rodada-nome" aria-hidden>Rodada</strong>
      <span className="dv-visor">
        {[0, 1, 2, 3].map(i => <Parafuso key={i} tipo="fenda" tamanho={8} />)}
        <Moldura desenho={VISOR} />
        <i className="dv-recartilha" /><span className="dv-visor-janela"><Moldura desenho={ABERTURA} /><Rolete valor={valor} casas={2} /></span><i className="dv-recartilha" />
      </span>
      <span role="status" className="dv-oculto">Rodada {valor}</span>
      {aoNovaRodada && aoNovaCena && <span className="dv-rodada-teclas">
        <BotaoRodada aoAcionar={aoNovaRodada} disabled={disabled} data-estado={estado}>Nova rodada</BotaoRodada>
        <BotaoRodada aoAcionar={aoNovaCena} disabled={disabled}>Nova cena</BotaoRodada>
      </span>}
    </div>
  </div>
}
