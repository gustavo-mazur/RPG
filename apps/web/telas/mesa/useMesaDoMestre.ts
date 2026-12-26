'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { DiceSet } from '@rpg/schemas'
import { ApiError, message } from '../../app/client'
import {
  fazerSuspense, idDaRolagem, listarRolagensDoDia, ouvirRolagens, revelarRolagem, rolarComoMestre, type RolagemDoMestre,
} from '../../rede/rolagens'
import { chegou, chegouDoMestre, noPrazo, parou, pessoa, proximoPrazo, type NaCaixa } from '../jogar/amigos'
import { useAcao, type PropsAviso } from '../moldura'
import { aVista, juntar, linhaDoDia, recebeu, semVelhas, type Linha } from './doDia'
import { prontaParaEnviar, reenvio, type Montagem, type Presa } from './montagem'

const MINUTO = 60_000
/** Quanto fica a confirmação do suspense: o mesmo tempo em que os jogadores o veem. */
const CONFIRMADO = 10_000
/** Quedas mais curtas do que isto, como a renovação da conexão a cada meia hora, passam sem aviso. */
const CAIU = 8_000

const semResposta = (e: unknown) => e instanceof ApiError && (e.status === 0 || e.status >= 500)
/** A falha em uma frase que diz também o que não se perdeu. */
async function explicar<T>(tarefa: Promise<T>, frase: (e: unknown) => string | false) {
  try { return await tarefa } catch (e) { throw new Error(frase(e) || message(e)) }
}

/** A bandeja com os dados de todos, a lista do dia e o que o mestre faz com elas. */
export function useMesaDoMestre(campanha: string) {
  const [linhas, mudarLinhas] = useState<readonly Linha[]>([]), [caixa, mudarCaixa] = useState<readonly NaCaixa[]>([])
  const [leitura, ler] = useState<{ pronta: boolean; erro: string }>({ pronta: false, erro: '' })
  const [suspense, mudarSuspense] = useState(0)
  // Rolar, revelar e fazer suspense não esperam um pelo outro.
  const jogada = useAcao(), revelacao = useAcao(), doSuspense = useAcao(), { fazer } = jogada, { fazer: fazerRevelar } = revelacao, { fazer: fazerAviso } = doSuspense
  const [ouvindo, ouvir] = useState(true)
  const [revelando, marcar] = useState<string | null>(null)

  const presa = useRef<Presa | null>(null)
  /** A resposta se perdeu, mas a rolagem saiu: o próximo toque já é outra. */
  const saiu = (id: string) => { if (presa.current && id.endsWith(presa.current.rolagem.id)) presa.current = null }

  const pedido = useRef(0)
  const atualizar = useCallback(async () => {
    const vez = ++pedido.current, pedidaEm = Date.now()
    try {
      const daApi = await listarRolagensDoDia(campanha)
      if (vez !== pedido.current) return
      for (const { roll } of daApi) saiu(roll.id)
      mudarLinhas(l => juntar(l, daApi, pedidaEm, Date.now()))
      ler({ pronta: true, erro: '' })
    } catch (e) { if (vez === pedido.current) ler(l => ({ ...l, erro: message(e) })) }
  }, [campanha])

  // A resposta e o evento contam a mesma coisa. O segundo a chegar não pode tirar da bandeja uma rolagem mais nova.
  const jaCaiu = useRef(new Set<string>())
  const chegouMinha = useCallback((rolagem: RolagemDoMestre) => {
    saiu(rolagem.id)
    const agora = Date.now(), instante = performance.now(), queda = rolagem.id + rolagem.revealed
    mudarLinhas(l => recebeu(l, { kind: 'master', roll: rolagem }, agora))
    if (jaCaiu.current.has(queda)) return
    jaCaiu.current.add(queda)
    mudarCaixa(c => chegouDoMestre(c, rolagem, instante))
  }, [])
  useEffect(() => {
    // Já ao abrir, sem esperar a conexão. Quando ela abre, a lista vem de novo com o que caiu no meio.
    void atualizar()
    let queda: ReturnType<typeof setTimeout> | undefined
    const parar = ouvirRolagens(campanha, {
      aoAbrir() { clearTimeout(queda); queda = undefined; ouvir(true); void atualizar() },
      aoCair() { queda ??= setTimeout(() => ouvir(false), CAIU) }, aoMestre: chegouMinha,
      aoRolar(rolagem) {
        const agora = Date.now(), instante = performance.now()
        mudarLinhas(l => recebeu(l, { kind: 'player', roll: rolagem }, agora))
        mudarCaixa(c => chegou(c, rolagem, instante))
      },
    })
    return () => { parar(); clearTimeout(queda); pedido.current++ }
  }, [campanha, atualizar, chegouMinha])
  useEffect(() => {
    const t = setInterval(() => mudarLinhas(l => semVelhas(l, Date.now())), MINUTO)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    if (!caixa.length) return
    const t = setTimeout(() => mudarCaixa(c => noPrazo(c, performance.now())), Math.max(0, proximoPrazo(caixa) - performance.now()) + 20)
    return () => clearTimeout(t)
  }, [caixa])
  useEffect(() => {
    if (!suspense) return
    const t = setTimeout(() => mudarSuspense(0), CONFIRMADO)
    return () => clearTimeout(t)
  }, [suspense])

  // `fazer` recusa a segunda ação enquanto a primeira está no ar: o toque duplo não joga duas vezes.
  const rolar = useCallback((montagem: Montagem, set: DiceSet, hidden: boolean) => void fazer('Rolando…', async () => {
    const rolagem = reenvio(presa.current, montagem, set, hidden) ?? prontaParaEnviar(montagem, { id: idDaRolagem(), set, hidden })
    presa.current = { montagem, rolagem }
    try { chegouMinha(await rolarComoMestre(campanha, rolagem)) } catch (e) {
      // O evento trouxe a rolagem antes: ela saiu, e só a resposta se perdeu.
      if (!presa.current) return
      if (semResposta(e)) throw new Error('A rolagem não teve resposta. O que você montou continua aqui: tente de novo.')
      presa.current = null
      throw e
    }
  }), [campanha, fazer, chegouMinha])
  const revelar = useCallback((id: string) => void fazerRevelar('Revelando…', async () => {
    marcar(id)
    chegouMinha(await explicar(revelarRolagem(campanha, id), e => {
      if (!(e instanceof ApiError) || e.status !== 404) return semResposta(e) && 'A revelação não teve resposta. Tente de novo.'
      void atualizar()
      return 'Esta rolagem saiu da lista do dia e não pode mais ser revelada.'
    }).finally(() => marcar(null)))
  }), [campanha, fazerRevelar, chegouMinha, atualizar])
  const criarSuspense = useCallback(() => void fazerAviso('Fazendo suspense…', async () => {
    await explicar(fazerSuspense(campanha), e => semResposta(e) && 'O suspense não teve resposta. Tente de novo.')
    mudarSuspense(v => v + 1)
  }), [campanha, fazerAviso])

  const aoParar = useCallback((id: string, vez: string | number) => mudarCaixa(c => parou(c, id, vez)), [])
  const falhou = [jogada, revelacao, doSuspense].find(a => a.erro)
  const aviso: PropsAviso | null = falhou ? { texto: falhou.erro, aoFechar: falhou.limpar }
    : !ouvindo ? { texto: 'A mesa parou de receber as rolagens. Ela tenta voltar sozinha.' }
    : leitura.erro ? { texto: 'A lista do dia pode estar incompleta. ' + leitura.erro, aoTentar: () => void atualizar() } : null
  return {
    pessoas: useMemo(() => caixa.map(pessoa), [caixa]), itens: useMemo(() => aVista(linhas, caixa).map(linhaDoDia), [linhas, caixa]),
    procurando: !leitura.pronta && !leitura.erro, aviso, rolando: !!jogada.ocupado, ocupada: !!doSuspense.ocupado, revelando, suspense: suspense > 0, rolar, revelar, criarSuspense, aoParar,
  }
}
