'use client'
import { useEffect, useRef } from 'react'
import { DadoDaRolagem, DadosDaRolagem, FormulaDaRolagem, GrupoDaRolagem, type Faces, type PropsPainelDeRolagem } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { prontos } from './andamento'
import { AindaEmSegredo, useMostrar } from './campanha'
import { chaveDoDano, contaDoDano, danoNaMesa, facesDoDano, formulaDoDano, origemDoDado, totalDoDano, type Dano, type DanoNaMesa } from './dano'
import { Tres } from './partes'
import { nomeDaHabilidade } from './pedido'
import { sortearTodos } from './sorteio'
import { useMesa } from './useMesa'

const NENHUM: Omit<DanoNaMesa, 'dano'> = { valores: [], digitando: null, fisicos: false, vez: 0 }
/** Quem confirma com dois toques não pode jogar o dano com o segundo. */
const DOIS_TOQUES = 400

type Etapa = Pick<PropsPainelDeRolagem, 'titulo' | 'opcoes' | 'trava' | 'espera' | 'resultado' | 'dados' | 'lado' | 'acoes'> & { mesa: ReturnType<typeof useMesa>['mesa'] }

/**
 * O dano, depois de confirmar um acerto ou uma conjuração. É a segunda etapa do mesmo painel e da mesma bandeja, e não
 * cobra nada. Fica na sessão até terminar: fechar no meio não perde os dados.
 */
export function useDano(chave: string, aoFechar: () => void) {
  const { sessao, estado } = useFichaAberta()
  const nome = chaveDoDano(chave), guardado = estado.espera[nome] as DanoNaMesa | undefined
  const { valores, digitando, fisicos, vez } = guardado ?? NENHUM
  const dano = guardado?.dano, faces = dano ? facesDoDano(dano) : []
  const naMesa = valores.map((valor, i) => ({ faces: faces[i], valor, mantido: true }))
  const { mesa, rolando, correr } = useMesa({ vez: 'dano' + vez, dados: naMesa })
  useMostrar({ chave, titulo: 'Dano: ' + (dano?.de ?? ''), dados: naMesa, total: dano && valores.length ? totalDoDano(dano, valores) : null, rolando, so: null })
  const chegou = useRef(0)
  useEffect(() => { chegou.current = dano ? performance.now() : 0 }, [dano])

  const mudar = (m: Partial<DanoNaMesa>) => sessao.esperar(nome, a => a && { ...a as DanoNaMesa, ...m })
  const comecar = (novo: Dano) => sessao.esperar(nome, a => danoNaMesa(novo, a as DanoNaMesa | undefined))
  if (!dano) return { comecar, etapa: null }

  const jogar = (novos: number[], digitados: boolean) => { if (correr()) mudar({ valores: novos, digitando: null, fisicos: digitados, vez: vez + 1 }) }
  const rolar = () => { if (performance.now() - chegou.current > DOIS_TOQUES) jogar(sortearTodos(faces), false) }
  const digitar = () => mudar({ digitando: faces.map(() => null), valores: [] })
  const terminar = () => { sessao.esperar(nome, () => undefined); aoFechar() }
  const rolou = valores.length > 0, digitados = digitando && prontos(digitando, faces)
  const total = rolou ? totalDoDano(dano, valores) : 0, { tipo, critico, texto, de } = dano

  const etapa: Etapa = {
    titulo: 'Dano: ' + de, mesa,
    trava: undefined,
    opcoes: <>
      <GrupoDaRolagem titulo="Dano" nota={[texto, tipo?.toLowerCase()].filter(Boolean).join(' ')} />
      {dano.rolagem.dice.some(d => d.source === 'power') && <GrupoDaRolagem titulo={nomeDaHabilidade('golpe-poderoso')} nota="+1 dado do mesmo tipo" />}
      {critico && <GrupoDaRolagem titulo="Crítico" nota={`${critico}. O livro não traz a conta: combine com o mestre.`} />}
      <AindaEmSegredo chave={chave} />
    </>,
    espera: 'Role o dano',
    resultado: rolou ? {
      total, veredito: 'Dano', conta: contaDoDano(dano, valores), nota: tipo,
      fala: `Dano ${total}${tipo ? ' ' + tipo.toLowerCase() : ''}. ${valores.map((v, i) => `${v} no d${faces[i]}`).join(', ')}.`,
    } : null,
    dados: <DadosDaRolagem titulo="Dados do dano" quantos={faces.length} baixas nota={digitando ? 'Escreva o que saiu nos seus dados' : 'Todos contam'}>
      {faces.map((f, i) => <DadoDaRolagem key={i} faces={f as Faces} origem={origemDoDado(dano, i)} valor={rolou && !rolando ? valores[i] : null}
        digitar={digitando ? { valor: digitando[i], primeiro: !i, aoMudar: v => mudar({ digitando: digitando.map((x, k) => k === i ? v : x) }) } : undefined} />)}
    </DadosDaRolagem>,
    lado: <>
      <GrupoDaRolagem titulo="Conta" nota="Rolar o dano não gasta nada."><FormulaDaRolagem>{formulaDoDano(dano)}</FormulaDaRolagem></GrupoDaRolagem>
    </>,
    acoes: rolando ? <Tres principal={['Rolando…']} segundo={['Rolar de novo']} terceiro={['Descartar']} />
      : digitando ? <Tres principal={['Pôr na mesa', digitados ? () => jogar(digitados, true) : undefined]} segundo={['Voltar', () => mudar({ digitando: null })]} terceiro={['Encerrar', terminar]} />
      : rolou ? <Tres principal={['Concluir', terminar]} segundo={fisicos ? ['Digitar de novo', digitar] : ['Rolar de novo', rolar]} terceiro={['Descartar', () => mudar({ valores: [] })]} />
      : <Tres principal={['Rolar dano', rolar]} segundo={['Digitar dados', digitar]} terceiro={['Encerrar', terminar]} />,
  }
  return { comecar, etapa }
}
