'use client'
import { useEffect, useRef, useState } from 'react'
import { Botao } from '@rpg/ui/src/dossie'
import { useFichaAberta, useSoLeitura } from '../../app/_rotas/ficha'
import { totaisDaEdicao } from '../../traducao/personagem'
import { MesaDaFicha } from '../ficha/MesaDaFicha'
import { Contas } from './Contas'
import { Edicao } from './Edicao'
import { Leitura } from './Leitura'
import { useEdicao } from './useEdicao'
import './personagem.css'

/** Quem o personagem é nas regras: atributos, aspectos, perícias e habilidades. Editar abre a aba inteira. */
export function Personagem() {
  const { estado } = useFichaAberta(), lendo = useSoLeitura()
  const { previa, erros, mudar, abrir, cancelar, salvar } = useEdicao()
  const [contas, verContas] = useState(false)
  const ficha = estado.ficha!, editando = !!previa

  // Os botões trocam ao abrir e fechar a edição: o foco vai junto.
  const antes = useRef(editando), inicio = useRef<HTMLDivElement>(null), editar = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (antes.current === editando) return
    antes.current = editando
    if (editando) inicio.current?.focus({ preventScroll: true }); else editar.current?.querySelector('button')?.focus({ preventScroll: true })
  }, [editando])

  const verConta = <Botao onClick={() => verContas(true)}>Ver as contas</Botao>
  return <MesaDaFicha titulo="Personagem" resumo={previa ? totaisDaEdicao(ficha, previa.ficha) : []}
    aviso={erros.length ? { texto: 'Para salvar: ' + erros.join(' ') } : null}
    acoes={estado.situacao === 'conflito' ? undefined : previa
      ? <div className="personagem-acoes" data-editando key="edicao">
        {verConta}
        <Botao onClick={cancelar}>Cancelar</Botao>
        <Botao disabled={!previa.mudou || erros.length > 0 || estado.ocupada} onClick={() => void salvar()}>Salvar</Botao>
      </div>
      : <div className="personagem-acoes" key="leitura">
        {verConta}
        {!lendo && <span ref={editar}><Botao disabled={estado.ocupada} onClick={abrir}>Editar personagem</Botao></span>}
      </div>}>
    {previa
      ? <div ref={inicio} tabIndex={-1} role="region" aria-label="Editando personagem" className="personagem-edicao"><Edicao ficha={previa.ficha} mudar={mudar} /></div>
      : <Leitura ficha={ficha} />}
    <Contas ficha={previa?.ficha ?? ficha} aberta={contas} aoFechar={() => verContas(false)} />
  </MesaDaFicha>
}
