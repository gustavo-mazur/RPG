'use client'
import { useState, type CSSProperties } from 'react'
import { Botao, Habilidade, Habilidades, Janela, Painel } from '@rpg/ui/src/dossie'
import { useSoLeitura } from '../../app/_rotas/ficha'
import { habilidades, type HabilidadeDaFicha } from '../../traducao/habilidades'
import { useJogo } from './contexto'

/** Com o texto, cabem três. Só com o nome, seis. */
const COM_TEXTO = 3, SO_NOME = 6

/** Linhas de texto à vista: um custo comprido desce para a linha de baixo e toma o lugar delas. */
const linhas = ({ nome, custo }: HabilidadeDaFicha) => custo.length > 32 ? 2 : nome.length + custo.length > 36 ? 3 : 4

export function HabilidadesDaMesa() {
  const { s, rolar } = useJogo()
  const soLeitura = useSoLeitura()
  const [lendo, ler] = useState<HabilidadeDaFicha | null>(null)
  const [todas, verTodas] = useState(false)
  const lista = habilidades(s), compacta = lista.length > COM_TEXTO, cabem = lista.length <= SO_NOME ? lista : lista.slice(0, SO_NOME)
  // As sempre ativas não se usam, e na leitura nenhuma: o botão abre o texto inteiro do livro.
  const acao = (h: HabilidadeDaFicha) => h.usavel && !soLeitura ? { nome: 'Usar', aoAcionar: () => { verTodas(false); rolar({ tipo: 'habilidade', id: h.id }) } }
    : { nome: 'Ler', inteira: true, aoAcionar: () => { verTodas(false); ler(h) } }
  const peca = (h: HabilidadeDaFicha, curta: boolean) => <li key={h.chave} style={{ '--linhas': linhas(h) } as CSSProperties}>
    <Habilidade nome={h.nome} aspecto={h.aspecto} custo={h.custo} impedimento={soLeitura ? undefined : h.impedimento} compacta={curta} nivel={3} acao={acao(h)}><Texto h={h} /></Habilidade>
  </li>
  return <Painel titulo="Habilidades" className="jogar-habilidades" acoes={lista.length > SO_NOME && <Botao tipo="pequeno" onClick={() => verTodas(true)}>Ver todas</Botao>}>
    {lista.length ? <Habilidades rotulo="Habilidades">{cabem.map(h => peca(h, compacta))}</Habilidades> : <p className="jogar-nada">{soLeitura ? 'Nenhuma habilidade.' : 'Nenhuma habilidade. Escolha em Personagem.'}</p>}
    <Janela aberta={todas} titulo="Habilidades" aoFechar={() => verTodas(false)}><ul className="jogar-todas">{lista.map(h => peca(h, false))}</ul></Janela>
    <Janela aberta={!!lendo} titulo={lendo?.nome ?? ''} aoFechar={() => ler(null)}>{lendo && <div className="jogar-texto"><p><b>{lendo.custo}</b></p><Texto h={lendo} /></div>}</Janela>
  </Painel>
}
const Texto = ({ h }: { h: HabilidadeDaFicha }) => <>
  {h.texto.split('\n').filter(Boolean).map(t => <p key={t}>{t}</p>)}
  {h.vinculo && <p><b>Vinculada a {h.vinculo}.</b></p>}
</>
