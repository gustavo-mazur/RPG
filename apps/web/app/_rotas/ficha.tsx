'use client'
import { useSearchParams } from 'next/navigation'
import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { criarLeitura } from '../../ficha/leitura'
import { useFicha } from '../../ficha/usar-ficha'
import type { Character } from '../client'
import { useConta } from './conta'
import { ABAS, ETAPAS, type Aba } from './enderecos'
import { useIr } from './Ir'

/** A ficha de outra pessoa, como a API a entregou. */
export type Lida = {
  personagem: Character
  /** Endereço da imagem baixada à parte, no link. Nulo enquanto ela não chega. Sem ele, a imagem vem com o login. */
  foto?: string | null
}
type Aberta = ReturnType<typeof useFicha> & { id: string; /** Só quando a ficha é para ler. */ lida?: Lida }
const Ficha = createContext<Aberta | null>(null)

/**
 * Mantém a sessão da ficha aberta. Fica no layout de `/ficha/[id]`: a fila, a prévia e as rolagens em espera
 * passam de uma aba a outra, e da criação à ficha pronta.
 */
export function FichaAberta({ id, children }: { id: string; children: ReactNode }) {
  const aberta = useFicha(useConta().id, id)
  return <Ficha value={{ ...aberta, id }}>{children}</Ficha>
}
/**
 * **O modo de leitura.** Entrega às mesmas abas uma ficha que só se lê: a sessão daqui não grava nem fala com a rede.
 * Troque a `key` ao trocar de ficha.
 */
export function FichaLida({ lida, children }: { lida: Lida; children: ReactNode }) {
  const { personagem } = lida
  const [sessao] = useState(() => criarLeitura(personagem))
  const estado = useSyncExternalStore(sessao.assinar, sessao.estado, sessao.estado)
  useEffect(() => sessao.receber(personagem), [sessao, personagem])
  return <Ficha value={{ sessao, estado, id: personagem.id, lida }}>{children}</Ficha>
}
/** A ficha em volta é só para ler: some tudo que edita, usa ou gasta. */
export const useSoLeitura = () => !!useFichaAberta().lida
/** `{ sessao, estado, id }` da ficha em volta. */
export function useFichaAberta() {
  const aberta = useContext(Ficha)
  if (!aberta) throw new Error('useFichaAberta fora de /ficha/[id].')
  return aberta
}

/** Rascunho abre na criação, e ficha pronta, nas abas. Verdadeiro quando a pessoa está no lugar certo. `segurar` adia a troca. */
export function useLugarDaFicha(lugar: 'abas' | 'criacao', segurar = false) {
  const { id, estado: { personagem } } = useFichaAberta()
  const ir = useIr()
  const certo = personagem && personagem.active === (lugar === 'abas')
  const etapa = personagem?.step ?? 1
  useEffect(() => {
    if (certo === false && !segurar) ir(lugar === 'abas' ? { tela: 'ficha', id, etapa } : { tela: 'ficha', id }, { trocar: true })
  }, [certo, segurar, lugar, id, etapa, ir])
  return !!certo
}

// `pushState` troca só o endereço: o Next avisa `useSearchParams`, e nada é pedido ao servidor.
function trocarNoEndereco(mudancas: Record<string, string | null>) {
  const busca = new URLSearchParams(location.search), antes = busca.toString()
  for (const [nome, valor] of Object.entries(mudancas)) if (valor === null) busca.delete(nome); else busca.set(nome, valor)
  if (busca.toString() === antes) return
  // O `#` guarda o segredo do link de leitura.
  history.pushState(null, '', '?' + busca + location.hash)
}

/** A aba em `?aba=` e como trocá-la. Voltar no navegador volta à aba anterior. */
export function useAba() {
  const pedida = useSearchParams().get('aba')
  const aba = ABAS.find(nome => nome === pedida) ?? 'jogar'
  return [aba, (nova: Aba) => trocarNoEndereco({ aba: nova, ver: null })] as const
}

/** Compartilhar abre no lugar da aba, em `&ver=compartilhar`. Voltar no navegador, ou escolher uma aba, volta à ficha. */
export function useCompartilhando() {
  const aberto = useSearchParams().get('ver') === 'compartilhar'
  return [aberto, (abrir: boolean) => trocarNoEndereco({ ver: abrir ? 'compartilhar' : null })] as const
}

/** A etapa em `?etapa=`, de 1 a 7, e como trocá-la. Sem ela no endereço, vale a etapa em que a pessoa parou. */
export function useEtapa() {
  const pedida = Number(useSearchParams().get('etapa'))
  const { estado } = useFichaAberta()
  const valida = Number.isInteger(pedida) && pedida >= 1 && pedida <= ETAPAS
  return [valida ? pedida : estado.personagem?.step ?? 1, (nova: number) => trocarNoEndereco({ etapa: String(nova) })] as const
}
