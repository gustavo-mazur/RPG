'use client'

import { useLayoutEffect, useRef, type Ref } from 'react'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { BotaoDaFolha } from './BotaoDaFolha'
import { Desenho } from './Ferragens'
import { FOLHA, PLAQUETA } from './formas'
import type { AreaDoFichario, MudancaDaNota, NotaDoFichario } from './logica'

export type PropsFolha = {
  nota?: NotaDoFichario
  areas: readonly AreaDoFichario[]
  somenteLeitura?: boolean
  dono?: 'jogador' | 'mestre'
  /** "Texto salvo", "Gravando o texto…". */
  situacao?: string
  criando?: boolean
  confirmando: boolean
  aoMudar: (mudanca: MudancaDaNota) => void
  aoFixar: () => void
  aoPedirExclusao: () => void
  aoCancelar: () => void
  aoExcluir: () => void
  aoVoltar: () => void
}

export function Folha({ nota, areas, somenteLeitura, dono = 'jogador', situacao, criando, confirmando, aoMudar, aoFixar, aoPedirExclusao, aoCancelar, aoExcluir, aoVoltar, ref }:
  PropsFolha & { ref?: Ref<HTMLDivElement> }) {
  const [area, semArea, privado] = dono === 'mestre' ? ['Sobre', 'Ninguém em especial', 'Os jogadores não têm acesso.'] : ['Área', 'Sem área', 'O mestre não tem acesso.']
  const titulo = useRef<HTMLTextAreaElement>(null)
  const rodape = useRef<HTMLDivElement>(null)
  const devolver = useRef(false)

  // O título longo quebra em linhas; a altura segue o texto e a largura.
  useLayoutEffect(() => {
    const el = titulo.current
    if (!el) return
    const medir = () => { el.style.height = '0'; el.style.height = `${el.scrollHeight}px` }
    medir()
    const olho = new ResizeObserver(() => medir())
    olho.observe(el.parentElement!)
    document.fonts?.ready.then(medir)
    return () => olho.disconnect()
  }, [nota?.titulo, nota?.id])

  // A pergunta começa em Cancelar, o gesto seguro.
  useLayoutEffect(() => {
    const botao = (classe: string) => rodape.current?.querySelector<HTMLElement>(classe)
    if (confirmando) botao('.dv-fichario-cancelar')?.focus({ preventScroll: true })
    else if (devolver.current) { devolver.current = false; botao('.dv-fichario-excluir')?.focus({ preventScroll: true }) }
  }, [confirmando])
  const cancelar = () => { devolver.current = true; aoCancelar() }

  return <div ref={ref} className="dv-fichario-folha" data-vazia={!nota || undefined}>
    <Moldura desenho={FOLHA} />
    <button type="button" className="dv-nativo dv-fichario-voltar" onClick={aoVoltar}>‹ Notas</button>
    {nota ? <>
      <textarea ref={titulo} className="dv-nativo dv-fichario-cabeca" rows={1} maxLength={120} aria-label="Título" placeholder="Sem título" data-longo={nota.titulo.length > 30 || undefined}
        value={nota.titulo} readOnly={somenteLeitura} onChange={e => aoMudar({ titulo: e.target.value.replace(/\n/g, ' ') })}
        onKeyDown={e => { if (e.key === 'Enter') e.preventDefault() }} />
      <p className="dv-fichario-data"><span>{nota.quando}</span><span role="status">{somenteLeitura ? 'Somente leitura' : situacao}</span></p>
      <textarea key={nota.id} className="dv-nativo dv-fichario-texto dv-fichario-rola" maxLength={20_000} aria-label="Texto da nota"
        placeholder={somenteLeitura ? '' : 'Escreva aqui'} value={nota.texto} readOnly={somenteLeitura} onChange={e => aoMudar({ texto: e.target.value })} />
    </> : <p className="dv-fichario-sem">{criando ? 'Abrindo a nota nova…' : 'Nenhuma nota aberta.'}</p>}
    <div ref={rodape} className="dv-fichario-pe" onKeyDown={e => { if (confirmando && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancelar() } }}>
      {nota && !confirmando && (somenteLeitura
        ? <p className="dv-fichario-area">{area} <b>{areas.find(a => a.id === nota.areaId)?.nome ?? semArea}</b></p>
        : <label className="dv-fichario-area">{area}
            <select value={nota.areaId ?? ''} onChange={e => aoMudar({ areaId: e.target.value || null })}>
              <option value="">{semArea}</option>
              {areas.map(a => <option key={a.id} value={a.id}>{a.nome}</option>)}
            </select>
          </label>)}
      {nota && !somenteLeitura && (confirmando
        ? <div className="dv-fichario-confirma" role="alertdialog" aria-label="Excluir esta anotação?">
            <p>Excluir esta anotação?</p>
            <BotaoDaFolha forte onClick={e => { if (e.detail < 2) aoExcluir() }}>Excluir</BotaoDaFolha>
            <BotaoDaFolha className="dv-fichario-cancelar" onClick={cancelar}>Cancelar</BotaoDaFolha>
          </div>
        : <span className="dv-fichario-acoes">
            <BotaoDaFolha aria-pressed={!!nota.fixada} onClick={aoFixar}>{nota.fixada ? 'Soltar' : 'Fixar'}</BotaoDaFolha>
            <BotaoDaFolha className="dv-fichario-excluir" onClick={aoPedirExclusao}>Excluir</BotaoDaFolha>
          </span>)}
      {!confirmando && <p className="dv-fichario-privado" title={privado}>
        <Moldura desenho={PLAQUETA} /><ParafusoForte tipo="cruz" tamanho={14} giro={40} /><Desenho nome="cadeado" tamanho={24} />
        <span>Só você vê</span><span className="dv-oculto"> estas anotações. {privado}</span><ParafusoForte tipo="cruz" tamanho={14} giro={-20} />
      </p>}
    </div>
  </div>
}
