import { Moldura, type Desenho } from '../moldura/Moldura'
import { em } from './Carta'
import { AMBAR, CLARO, ENTRAR, PLAQUINHA, type Caixa, type Medidas } from './formas'

export type Situacao = 'pronta' | 'abrindo' | 'invalido' | 'falha' | 'mestre' | 'entrando' | 'entrou'
export type Avisos = { aoEntrar?: () => void; aoRecusar?: () => void; aoTentar?: () => void; aoVoltar?: () => void }

function Acao({ onde, desenho, className = '', children, ...nativo }:
  { onde: Caixa; desenho: Desenho; className?: string; children: string; disabled?: boolean; onClick?: () => void }) {
  return <button type="button" className={`dv-nativo dv-convocacao-botao ${className}`} style={em(onde)} {...nativo}>
    <Moldura desenho={desenho} /><span>{children}</span>
  </button>
}

export function Plaquinha({ onde, children, cadeado, ambar, visto, className = '' }:
  { onde: Caixa; children: string; cadeado?: boolean; ambar?: boolean; visto?: boolean; className?: string }) {
  return <p className={`dv-convocacao-placa ${className}`} data-ambar={ambar || undefined} style={em(onde)}>
    <Moldura desenho={ambar ? AMBAR : PLAQUINHA} />
    {visto
      ? <svg className="dv-convocacao-visto" viewBox="0 0 28 24" aria-hidden><path d="M1 12L6 7L11 12L22 1L27 6L11 22Z" fill="currentColor" /></svg>
      : <i aria-hidden />}
    <span>{children}</span>
    {cadeado && <svg viewBox="0 0 24 28" aria-hidden>
      <path d="M6 13V9a6 6 0 0 1 12 0v4" fill="none" stroke="currentColor" strokeWidth="3.6" />
      <path d="M2 12H22V27H2Z" fill="currentColor" /><path d="M10.5 16.5h3v6h-3Z" fill="var(--dv-folha)" />
    </svg>}
    {ambar && <i aria-hidden />}
  </p>
}

/** O que fica no corpo do envelope: a decisão, o que o mestre vê e os avisos. */
export function Acoes({ m, situacao, aoEntrar, aoRecusar, aoTentar, aoVoltar }: Avisos & { m: Medidas; situacao: Situacao }) {
  const { entrar, recusar, placa1, placa2, etiqueta } = m
  if (situacao === 'abrindo') return null
  if (situacao === 'invalido') return <>
    <Plaquinha onde={etiqueta} ambar className="dv-convocacao-etiqueta">Convite inválido</Plaquinha>
    <Acao onde={placa1[2] > 400 ? [389, placa1[1], 300, 60] : recusarEm(m, 1)} desenho={CLARO} onClick={aoVoltar}>Voltar</Acao>
  </>
  if (situacao === 'falha') return <>
    <Plaquinha onde={etiqueta} ambar className="dv-convocacao-etiqueta">Sem conexão</Plaquinha>
    <Acao onde={placa1[2] > 400 ? [200, placa1[1], 399, 60] : recusarEm(m, 0)} desenho={ENTRAR} className="dv-convocacao-escuro" onClick={aoTentar}>Tentar novamente</Acao>
    <Acao onde={placa1[2] > 400 ? [630, placa1[1], 273, 60] : recusarEm(m, 1)} desenho={CLARO} onClick={aoVoltar}>Voltar</Acao>
  </>
  if (situacao === 'entrou') return <Plaquinha onde={etiqueta} visto className="dv-convocacao-entrou">Você entrou na campanha</Plaquinha>
  const indo = situacao === 'entrando', eu = situacao === 'mestre'
  return <>
    <Acao onde={entrar} desenho={ENTRAR} className="dv-convocacao-escuro" disabled={indo || eu} onClick={aoEntrar}>
      {indo ? 'Entrando…' : 'Entrar na campanha'}
    </Acao>
    <Acao onde={recusar} desenho={CLARO} disabled={indo} onClick={aoRecusar}>{eu ? 'Voltar' : 'Recusar'}</Acao>
    {eu
      ? <Plaquinha onde={[placa1[0], placa1[1], placa2[0] + placa2[2] - placa1[0], placa1[3]]} ambar>Você é o mestre desta campanha</Plaquinha>
      : <>
        <Plaquinha onde={placa1}>O mestre poderá ler as fichas que você levar, incluindo o Perfil</Plaquinha>
        <Plaquinha onde={placa2} cadeado>Suas anotações continuam só suas</Plaquinha>
      </>}
  </>
}

/** Na medida estreita, os botões de aviso ocupam as linhas das plaquinhas. */
const recusarEm = ({ placa1, placa2 }: Medidas, linha: 0 | 1): Caixa => linha ? placa2 : placa1

