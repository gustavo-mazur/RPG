'use client'
import { useMemo } from 'react'
import type { Sheet } from '@rpg/schemas'
import { BotaoPlaca, CaixaDaCampanha, Janela, ProntosDaRolagem, RolagensDoDia, type LinhaDoDia, type PessoaNaCaixa } from '@rpg/ui/src/dossie'
import type { RolagemEmConjunto } from '../../rede/rolagens'
import { motivoDaFicha } from '../../traducao/essencia'
import { pessoa } from '../jogar/amigos'
import { nomeDaFicha } from '../rolagem/partes'
import type { Queda } from './estado'
import { chamados } from './JanelaDoChamado'

type Props = {
  s: Sheet
  conjunto: RolagemEmConjunto | null
  queda: Queda | null
  aberta: boolean
  ocupado: boolean
  falha: string
  aoParar: (id: string, vez: string | number) => void
  aoPreparar: () => void
  aoTeste: () => void
  aoFechar: () => void
}
const NINGUEM: PessoaNaCaixa[] = [], nada = () => {}
const relogio = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })

/**
 * A caixa ampliada da rolagem em conjunto. Vazia enquanto falta alguém; depois, com os dados de todos. O lado muda de
 * assunto sem mudar de tamanho: com outra medida, a caixa jogaria os dados de novo.
 */
export function CaixaEmConjunto({ s, conjunto, queda, aberta, ocupado, falha, aoParar, aoPreparar, aoTeste, aoFechar }: Props) {
  const caidas = queda?.pessoas, pessoas = useMemo(() => caidas?.map(pessoa) ?? NINGUEM, [caidas])
  const hora = useMemo(() => queda ? relogio.format(Date.now()) : '', [queda?.id])
  const faltam = conjunto?.characters.filter(c => !c.ready) ?? []
  // O resultado espera os dados pararem.
  const linhas = pessoas.filter(p => p.parado).map((p): LinhaDoDia => ({
    id: p.id, nome: p.nome, teste: p.teste, hora, cor: p.cor ?? 'amarelo', conjunto: p.conjunto, oculta: false, grupos: [{ dados: p.dados, total: p.total }],
  }))
  return <Janela aberta={aberta} titulo="Rolagem em conjunto" largura="grande" aoFechar={aoFechar} acoes={<>
    {queda ? queda.pedido && <BotaoPlaca tom="escuro" onClick={aoTeste}>Voltar ao teste</BotaoPlaca>
      : <BotaoPlaca disabled={ocupado} onClick={aoPreparar}>Voltar a preparar</BotaoPlaca>}
    <BotaoPlaca onClick={aoFechar}>Fechar</BotaoPlaca>
  </>}>
    <div className="conjunto-caixa">
      <div className="conjunto-bandeja"><CaixaDaCampanha custo={1} motivo={motivoDaFicha(s)} inscricao={nomeDaFicha(s)} pessoas={pessoas} aoPararGrupo={aoParar}
        aviso={queda ? undefined : faltam.length === 1 ? `Esperando ${faltam[0].name}...` : faltam.length ? `Esperando ${faltam.length} pessoas...` : 'Os dados vão cair...'} /></div>
      <section className="conjunto-lado" aria-label={queda ? 'Resultados' : 'Quem está pronto'}>
        {queda ? <RolagensDoDia rotulo="Resultados" itens={linhas} aoRevelar={nada} vazio="Os dados estão caindo…" /> : <div className="conjunto-prontos dv-rola" tabIndex={0} role="region" aria-label="Quem foi chamado">
          {falha && <p role="alert">{falha}</p>}
          {conjunto && <ProntosDaRolagem pessoas={chamados(conjunto)} />}
        </div>}
      </section>
    </div>
  </Janela>
}
