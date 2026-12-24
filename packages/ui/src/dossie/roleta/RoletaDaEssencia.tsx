'use client'

import { useRef } from 'react'
import { Icone } from '../icones/Icone'
import { BotaoMetal } from '../botoes/Botao'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { AnelDaRoleta, type ItemDaRoleta, type PropsAnel } from './AnelDaRoleta'
import { Carcaca, Ferragens, Iris } from './Aro'
import { Garra, Ligacao } from './Garra'
import { useGarraELigacao } from './movimento'
import { useArrasto } from './arrasto'
import { discoDe, GAVETA, PLACA, raioDe, VISOR, VISOR_FUNDO, vizinho, type Anel } from './formas'

export type PropsRoleta = {
  /** Nome da Essência do personagem, como "Desinteresse". */
  conceito?: string
  formaPrimaria?: string
  efeitoPrimario?: string
  /** Sinal da Essência: caminho de traço em caixa de 24 × 24. Sem ele, a íris fica fechada. */
  motivo?: string
  formas: readonly ItemDaRoleta[]
  efeitos: readonly ItemDaRoleta[]
  /** Lugares ainda vazios em cada anel. */
  vagasDeForma?: number
  vagasDeEfeito?: number
  /** Item parado no ponteiro. Sem ele, nada está escolhido. */
  forma?: string
  efeito?: string
  aoEscolherForma: (id: string) => void
  aoEscolherEfeito: (id: string) => void
  /** Com valor, as vagas viram botão. */
  aoAdicionarForma?: () => void
  aoAdicionarEfeito?: () => void
  disabled?: boolean
  /** Por que está desligada. */
  aviso?: string
}

const contar = (n: number, palavra: string) => `${n} ${palavra}${n === 1 ? '' : 's'}`

/** Nome do item no ponteiro, com anterior e próximo. */
function Visor({ anel, itens, vagas, ativo, aoEscolher, disabled }: PropsAnel) {
  const indice = itens.findIndex(i => i.id === ativo)
  const nome = anel === 'forma' ? 'Forma' : 'Efeito'
  const ir = (passo: 1 | -1) => aoEscolher(itens[vizinho(indice, passo, itens.length)].id)
  const parado = disabled || !itens.length || (itens.length === 1 && indice === 0)
  return <div className="dv-roleta-visor" data-anel={anel}>
    <BotaoMetal sinal="menos" rotulo={`${nome} anterior`} disabled={parado} onClick={() => ir(-1)} className="dv-roleta-volta" />
    <p>
      <Moldura desenho={anel === 'forma' ? VISOR : VISOR_FUNDO} />
      <small>{nome}<span className="dv-roleta-conta">{` · ${contar(itens.length, anel === 'forma' ? 'conhecida' : 'conhecido')}`}{vagas > 0 && `, ${contar(vagas, 'vaga')}`}</span></small>
      <strong data-longo={(itens[indice]?.nome.length ?? 0) > 18 || undefined}>{itens[indice]?.nome ?? (itens.length ? 'Nada no ponteiro' : anel === 'forma' ? 'Nenhuma forma conhecida' : 'Nenhum efeito conhecido')}</strong>
    </p>
    <BotaoMetal sinal="mais" rotulo={anel === 'forma' ? 'Próxima forma' : 'Próximo efeito'} disabled={parado} onClick={() => ir(1)} className="dv-roleta-avanca" />
  </div>
}

/** Roleta da Essência, folha 21: formas no anel de dentro, efeitos no de fora. */
export function RoletaDaEssencia({ conceito, formaPrimaria, efeitoPrimario, motivo, formas, efeitos, vagasDeForma = 0, vagasDeEfeito = 0, forma, efeito,
  aoEscolherForma, aoEscolherEfeito, aoAdicionarForma, aoAdicionarEfeito, disabled = false, aviso }: PropsRoleta) {
  const base = { disabled }
  const soltura = { vez: 0, de: 0 }
  const aneis: Record<Anel, PropsAnel> = {
    forma: { ...base, soltura, anel: 'forma', itens: formas, vagas: vagasDeForma, ativo: forma, aoEscolher: aoEscolherForma, aoAdicionar: aoAdicionarForma },
    efeito: { ...base, soltura, anel: 'efeito', itens: efeitos, vagas: vagasDeEfeito, ativo: efeito, aoEscolher: aoEscolherEfeito, aoAdicionar: aoAdicionarEfeito },
  }
  const { solturas, gestos } = useArrasto(aneis)
  const temForma = !disabled && formas.some(f => f.id === forma), temEfeito = !disabled && efeitos.some(e => e.id === efeito)
  const totalE = efeitos.length + vagasDeEfeito, totalF = formas.length + vagasDeForma
  // Centro e raio das duas fichas no ponteiro, de onde saem a garra e a ligação.
  const noAlto = { y: 500 - raioDe('efeito', totalE), r: discoDe('efeito', totalE) / 2 }
  const dentro = { y: 500 - raioDe('forma', totalF), r: discoDe('forma', totalF) / 2 }
  const mostrador = useRef<HTMLDivElement>(null)
  useGarraELigacao(mostrador, { forma, efeito, vezForma: solturas.forma.vez, vezEfeito: solturas.efeito.vez })

  return <section className={`dv-roleta ${disabled ? 'dv-desligada' : ''}`} aria-label={`Roleta da Essência${conceito ? `: ${conceito}` : ''}`}>
    <div className="dv-roleta-roda">
      <div ref={mostrador} className="dv-roleta-mostrador" {...gestos}>
        <Carcaca />
        <Iris motivo={disabled ? undefined : motivo} />
        <Ligacao efeito={temEfeito ? noAlto : undefined} forma={temForma ? dentro : undefined} />
        <AnelDaRoleta {...aneis.efeito} soltura={solturas.efeito} />
        <AnelDaRoleta {...aneis.forma} soltura={solturas.forma} />
        <Ferragens />
        <Garra ficha={noAlto} presa={temEfeito} />
      </div>
    </div>
    <div className="dv-roleta-placa">
      <Moldura desenho={PLACA} />
      <ParafusoForte tipo="fenda" tamanho={16} giro={-35} /><ParafusoForte tipo="fenda" tamanho={16} giro={50} />
      <h3 data-longo={(conceito?.length ?? 0) > 14 || undefined}>{conceito || 'Essência sem nome'}</h3>
      <dl>
        <div><dt>Forma primária</dt><dd>{formaPrimaria || 'A definir'}</dd></div>
        <div><dt>Efeito primário</dt><dd>{efeitoPrimario || 'A definir'}</dd></div>
      </dl>
    </div>
    <div className="dv-roleta-visores" role="status">
      <Moldura desenho={GAVETA} />
      <Visor {...aneis.forma} />
      <Visor {...aneis.efeito} />
    </div>
    {aviso && <p className="dv-roleta-aviso"><Icone nome="essencia" tamanho={18} />{aviso}</p>}
  </section>
}
