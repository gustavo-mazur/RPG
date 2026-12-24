import type { ComponentProps, ReactNode } from 'react'
import { Icone } from '../icones/Icone'
import { Moldura } from '../moldura/Moldura'
import { Orelha, Parafuso, Presilha } from '../pecas/Metal'
import { FORMAS } from './formas'

/** `data-estado` força um estado visual (`cima`, `apertado` ou `foco`). Só a galeria usa. */
type Nativo = Omit<ComponentProps<'button'>, 'children'> & { 'data-estado'?: string }

/** Botão da folha 17. Use um principal por tela; o resto é secundário ou pequeno. */
export function Botao({ tipo = 'secundario', children, className = '', disabled, ...nativo }:
  Nativo & { tipo?: 'principal' | 'secundario' | 'pequeno'; children: ReactNode }) {
  const forma = FORMAS[tipo]
  const prende = tipo === 'principal' ? <Orelha /> : <Parafuso tamanho={tipo === 'pequeno' ? 8 : 10} />
  return <button type="button" {...nativo} disabled={disabled} data-tipo={tipo}
    className={`dv-nativo dv-botao ${disabled ? 'dv-desligada' : ''} ${className}`}>
    <Moldura desenho={forma.foco} className="dv-foco" />
    <Moldura desenho={forma.chassi} />
    <span className="dv-tampa">
      <Moldura desenho={forma.tampa} />
      {tipo === 'principal' && <i className="dv-alca" aria-hidden />}
      {prende}<span className="dv-botao-texto">{children}</span>{prende}
    </span>
    <Presilha />
  </button>
}

/** Mais e menos dos medidores: placa quadrada de metal com quatro rebites. */
export function BotaoMetal({ sinal, rotulo, className = '', disabled, ...nativo }:
  Omit<Nativo, 'aria-label'> & { sinal: 'mais' | 'menos'; /** O que acontece, por exemplo "Diminuir PV". */ rotulo: string }) {
  return <button type="button" {...nativo} disabled={disabled} aria-label={rotulo}
    className={`dv-nativo dv-botao dv-metalico ${disabled ? 'dv-desligada' : ''} ${className}`}>
    <Moldura desenho={FORMAS.metalico.foco} className="dv-foco" />
    <Moldura desenho={FORMAS.metalico.chassi} />
    <span className="dv-tampa">
      <Moldura desenho={FORMAS.metalico.tampa} />
      {[0, 1, 2, 3].map(i => <Parafuso key={i} tamanho={5} />)}
      <Icone nome={sinal} tamanho={18} />
    </span>
  </button>
}
