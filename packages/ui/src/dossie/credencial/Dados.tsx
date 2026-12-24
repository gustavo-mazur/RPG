import { useId, type ReactNode } from 'react'
import { Botao } from '../botoes/Botao'
import { tamanhoDoNome } from '../identidade/nome'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { BARRA, FOLHA_TEXTO, METADE_DADOS, PLACA_MOTIVO } from './formas'
import { Grampo } from './metais'
import { PlacaNivel } from './PlacaNivel'

export type DadosCredencial = {
  nome: string; jogador: string; patente: string; esquadrao: string
  motivacao: string; descricao: string; historia: string
}
export type PropsDados = {
  dados: DadosCredencial
  nivel: number
  editando?: boolean
  aoMudar?: (campo: keyof DadosCredencial, valor: string) => void
  aoEditar?: (editando: boolean) => void
  aoFechar?: () => void
  /** Situação do salvamento ou aviso, como "Texto salvo". */
  situacao?: ReactNode
  virando?: boolean
  /** A capa está fechando por cima: nada responde. */
  inerte?: boolean
}
const LIMITE = { nome: 80, jogador: 120, patente: 120, esquadrao: 120, motivacao: 1000, descricao: 20000, historia: 20000 }

/** Metade dos dados. Em edição, os mesmos lugares viram campos com rótulo. */
export function Dados({ dados, nivel, editando = false, aoMudar, aoEditar, aoFechar, situacao, virando, inerte }: PropsDados) {
  const id = useId()
  const nome = dados.nome.trim() || 'Sem nome'
  const campo = (k: keyof DadosCredencial, dica: string) => ({
    id: id + k, value: dados[k], maxLength: LIMITE[k], placeholder: dica, onChange: (e: { target: { value: string } }) => aoMudar?.(k, e.target.value),
  })
  const rotulo = (k: keyof DadosCredencial, texto: string) => editando ? <label htmlFor={id + k}>{texto}</label> : <span>{texto}</span>

  const coluna = (k: 'patente' | 'esquadrao' | 'jogador', texto: string, vazio: string) => <div data-campo={k}>
    {rotulo(k, texto)}
    {editando ? <input {...campo(k, vazio)} /> : <b>{dados[k].trim() || vazio}</b>}
    {k === 'patente' && <i className="dv-credencial-barra" aria-hidden><Moldura desenho={BARRA} /><ParafusoForte tipo="liso" tamanho={14} /><ParafusoForte tipo="liso" tamanho={14} /></i>}
    {k === 'esquadrao' && !dados.esquadrao.trim() && <i className="dv-credencial-vaga" aria-hidden><svg><rect /></svg></i>}
  </div>

  const texto = (k: 'descricao' | 'historia', titulo: string, dica: string) => <section className="dv-credencial-folha">
    <Moldura desenho={FOLHA_TEXTO} />
    <Grampo />
    <h3>{editando ? <label htmlFor={id + k}>{titulo}</label> : titulo}</h3>
    {editando
      ? <textarea className="dv-credencial-pauta" {...campo(k, dica)} />
      : <div className="dv-credencial-pauta" tabIndex={0} role="region" aria-label={titulo}>{dados[k] || <span>Sem {titulo.toLowerCase()} registrada.</span>}</div>}
  </section>

  return <div className="dv-credencial-metade dv-credencial-dados" data-editando={editando || undefined} inert={inerte}>
    <Moldura desenho={METADE_DADOS} />
    {editando
      ? <div className="dv-credencial-nome-campo">{rotulo('nome', 'Nome')}<input {...campo('nome', 'Nome do personagem')} /></div>
      : <h2 className="dv-credencial-nome" data-tamanho={tamanhoDoNome(nome, 284)} title={nome}><span>{nome}</span></h2>}
    <PlacaNivel nivel={nivel} virando={virando} />
    <div className="dv-credencial-colunas">
      {coluna('patente', 'Patente', 'Recruta')}{coluna('esquadrao', 'Esquadrão', 'Sem designação')}{coluna('jogador', 'Jogador', 'Não informado')}
    </div>
    <div className="dv-credencial-motivo">
      <Moldura desenho={PLACA_MOTIVO} />
      {[0, 1, 2, 3].map(i => <ParafusoForte key={i} tipo="fenda" giro={[40, -40, -40, 40][i]} tamanho={14} />)}
      {rotulo('motivacao', 'Motivação')}
      {editando ? <textarea rows={2} {...campo('motivacao', 'O que levou seu agente ao ECEE?')} />
        : <p tabIndex={dados.motivacao.length > 70 ? 0 : undefined} data-longo={dados.motivacao.length > 24 || undefined}>{dados.motivacao.trim() || 'Não informada'}</p>}
    </div>
    <div className="dv-credencial-textos">
      {texto('descricao', 'Descrição', 'Aparência, jeito de falar, manias.')}
      {texto('historia', 'História', 'De onde veio e o que o trouxe até aqui.')}
    </div>
    {(aoEditar || aoFechar || situacao) && <div className="dv-credencial-rodape">
      <div role="status">{situacao}</div>
      {aoEditar && <Botao tipo="pequeno" onClick={() => aoEditar(!editando)}>{editando ? 'Concluir' : 'Editar'}</Botao>}
      {aoFechar && <Botao tipo="pequeno" onClick={aoFechar}>Fechar</Botao>}
    </div>}
  </div>
}
