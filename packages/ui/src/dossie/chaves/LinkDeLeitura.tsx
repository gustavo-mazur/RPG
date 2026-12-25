'use client'

import { useRef } from 'react'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Elos, Trava } from './Ferragens'
import { AVISO, BOTAO, BOTAO_FOCO, BOTAO_PARADO, ENDERECO, NOTA, PAINEL } from './formas'
import type { Endereco } from './logica'
import { NaoVe, Ve } from './Portas'

export type Copia = 'copiado' | 'falhou' | undefined

export function LinkDeLeitura({ endereco, quantos, copia, aoCopiar }: {
  endereco?: Endereco
  quantos: number
  copia: Copia
  aoCopiar: (campo: HTMLInputElement) => void
}) {
  const campo = useRef<HTMLInputElement>(null)
  const texto = copia === 'copiado' ? 'Link copiado.'
    : copia === 'falhou' ? 'Não copiou. Selecione o endereço e copie o texto.'
    : endereco ? 'Copie agora. O endereço só aparece nesta sessão.'
    : quantos ? 'Link antigo não pode ser lido de novo. Crie outro para copiar.'
    : 'Crie um link para alguém ler a ficha.'
  return <section className="dv-chaves-painel dv-chaves-link" aria-label="Seu link de leitura">
    <Moldura desenho={PAINEL} />
    <Trava lado="e" /><Trava lado="d" />
    <ParafusoForte tipo="liso" tamanho={15} className="dv-chaves-canto" />
    <ParafusoForte tipo="liso" tamanho={15} className="dv-chaves-canto" />
    <header><Elos /><h2>Seu link de leitura</h2></header>
    <div className="dv-chaves-linha">
      <label className="dv-chaves-endereco" data-vazio={!endereco || undefined}>
        <Moldura desenho={ENDERECO} />
        <ParafusoForte tipo="liso" tamanho={10} />
        <input ref={campo} readOnly aria-label="Link de leitura" value={endereco?.url ?? ''}
          placeholder={quantos ? 'Endereço não disponível' : 'Nenhum link'} disabled={!endereco} onFocus={e => e.target.select()} />
        <ParafusoForte tipo="liso" tamanho={10} />
      </label>
      <button type="button" className="dv-nativo dv-chaves-copiar" disabled={!endereco}
        onClick={() => aoCopiar(campo.current!)}>
        <Moldura desenho={BOTAO_FOCO} className="dv-foco" />
        <Moldura desenho={endereco ? BOTAO : BOTAO_PARADO} />
        {[0, 1, 2, 3].map(i => <ParafusoForte key={i} tipo="liso" tamanho={10} />)}
        <span>{copia === 'copiado' ? 'Copiado' : 'Copiar'}</span>
      </button>
    </div>
    <p className="dv-chaves-aviso" role="status" data-tom={endereco ? 'alerta' : 'nota'}>
      <Moldura desenho={endereco ? AVISO : NOTA} />
      <ParafusoForte tipo="liso" tamanho={12} /><span>{texto}</span><ParafusoForte tipo="liso" tamanho={12} />
    </p>
    <div className="dv-chaves-janelas"><Ve aberta={quantos > 0} /><NaoVe /></div>
  </section>
}
