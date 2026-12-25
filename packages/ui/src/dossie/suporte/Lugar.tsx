'use client'

import { useRef } from 'react'
import { Botao } from '../botoes/Botao'
import { ObjetoDoTipo } from '../itens'
import { Moldura } from '../moldura/Moldura'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { Parafuso } from '../pecas/Metal'
import { CELULA, FOCO_CELULA, PLACA, PLACA_ESCOLHIDA, TECLA_VAGA } from './formas'
import { Ganchos } from './Ganchos'
import { animarLugar } from './movimento'
import { descreverLugar, type LugarEquipado } from './texto'

export type AcoesDoLugar = {
  escolhido?: string
  aoEscolher: (lugarId: string | undefined) => void
  /** Lugar vazio ou "Trocar": a tela abre a escolha. */
  aoTrocar?: (lugarId: string) => void
  /** Sem trocar nem guardar, o suporte é só leitura: tocar só escolhe, e o lugar vazio não responde. */
  aoGuardar?: (lugarId: string) => void
}

export function Lugar({ lugar, escolhido, aoEscolher, aoTrocar, aoGuardar }: { lugar: LugarEquipado } & AcoesDoLugar) {
  const { id, tipo, rotulo, item, encaixando, desligado, estado } = lugar
  const raiz = useRef<HTMLLIElement>(null)
  const botao = useRef<HTMLButtonElement>(null)
  const { anterior, atual, vez } = useMudou(item?.id)
  const marcado = !!item && !desligado && escolhido === id
  const nome = item?.nome.trim() || 'Sem nome'

  useMovimento(raiz, () => {
    const li = raiz.current
    if (!li || !vez || encaixando) return
    const fim = () => { delete li.dataset.movendo }
    li.dataset.movendo = ''
    // Com o ponteiro parado em cima, os ganchos não reabrem logo depois de fechar.
    li.dataset.recem = ''
    animarLugar(anterior !== undefined, atual !== undefined, fim)
    return fim
  }, [vez])

  return <li ref={raiz} className={`dv-suporte-lugar ${desligado ? 'dv-desligada' : ''}`} data-tipo={tipo}
    data-ocupado={item ? '' : undefined} data-encaixando={(item && encaixando) || undefined}
    data-escolhido={marcado || undefined} data-estado={estado}
    onPointerLeave={e => { delete e.currentTarget.dataset.recem }}
    onKeyDown={e => { if (e.key === 'Escape' && marcado) { aoEscolher(undefined); botao.current?.focus() } }}>
    <Moldura desenho={FOCO_CELULA} className="dv-foco" />
    <Moldura desenho={CELULA} />
    <h3>{rotulo}</h3>
    <i className="dv-suporte-furos" aria-hidden />
    <button ref={botao} type="button" className="dv-nativo dv-suporte-alvo" disabled={!!desligado || (!item && !aoTrocar)}
      aria-pressed={item ? marcado : undefined} aria-label={descreverLugar(lugar)} title={item && nome}
      onClick={() => item ? aoEscolher(marcado ? undefined : id) : aoTrocar?.(id)} />
    <span className="dv-suporte-palco" aria-hidden>
      <span className="dv-suporte-cena">
        <Ganchos tipo={tipo} camada="tras" />
        {!item && <span className="dv-suporte-vazio"><span className="dv-suporte-objeto">
          <ObjetoDoTipo tipo={tipo} recorte className="dv-suporte-sombra" />
        </span></span>}
        <span className="dv-suporte-voo"><span className="dv-suporte-objeto">
          <ObjetoDoTipo tipo={tipo} recorte className="dv-suporte-projecao" />
          <ObjetoDoTipo tipo={tipo} />
        </span></span>
        <Ganchos tipo={tipo} camada="frente" />
      </span>
    </span>
    <div className="dv-suporte-base">
      {!desligado && aoTrocar && aoGuardar && <div className="dv-suporte-acoes" data-aberto={marcado || undefined}>
        <Botao tipo="pequeno" aria-label={`Trocar ${rotulo.toLowerCase()}: ${nome}`} onClick={() => aoTrocar(id)}>Trocar</Botao>
        <Botao tipo="pequeno" aria-label={`Guardar ${nome}`} onClick={() => { botao.current?.focus(); aoEscolher(undefined); aoGuardar(id) }}>Guardar</Botao>
      </div>}
      {item ? <span className="dv-suporte-placa" aria-hidden>
        <Moldura desenho={marcado ? PLACA_ESCOLHIDA : PLACA} />
        <Parafuso tamanho={11} /><Parafuso tamanho={11} />
        <strong data-longo={nome.length > 18 || undefined}>{nome}</strong>
        {item.dados && <span>{item.dados}</span>}
        {item.semProficiencia && <em>Sem proficiência</em>}
        {desligado && <span>{desligado}</span>}
      </span> : <span className="dv-suporte-vaga" aria-hidden>
        <Moldura desenho={TECLA_VAGA} />
        <svg><rect x="1.5" y="1.5" rx="10" /></svg>
        <b>{aoTrocar ? `+ ${rotulo}` : 'Vazio'}</b>
        {desligado && <span>{desligado}</span>}
      </span>}
    </div>
  </li>
}
