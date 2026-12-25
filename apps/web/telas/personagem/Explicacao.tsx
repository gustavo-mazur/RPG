'use client'
import type { ReactNode } from 'react'
import type { Sheet } from '@rpg/schemas'
import { ATRIBUTOS, Campo, EstanteDeHabilidades, Janela, PastaDeHabilidade, type Aspecto, type NomeAtributo } from '@rpg/ui/src/dossie'
import { numberParts } from '@rpg/rules'
import { atributosDaFicha, distribuicao } from '../../traducao/atributos'
import { estante, porNivel } from '../../traducao/habilidades'
import { pericias } from '../../traducao/pericias'
import { textoDaPericia, textoDoAspecto, textoDoAtributo } from '../../traducao/personagem'
import { comSinal } from '../../traducao/texto'

export type Assunto = { tipo: 'atributo'; atributo: NomeAtributo } | { tipo: 'pericia'; id: string } | { tipo: 'aspecto'; aspecto: Aspecto }

/** O que o livro diz do que foi tocado, com os números do personagem. */
export function Explicacao({ ficha, assunto, aoFechar }: { ficha: Sheet; assunto: Assunto | null; aoFechar: () => void }) {
  const { titulo, texto } = assunto ? conteudo(ficha, assunto) : { titulo: '', texto: null }
  return <Janela aberta={!!assunto} titulo={titulo} largura={assunto?.tipo === 'aspecto' ? 'grande' : 'media'} aoFechar={aoFechar}>
    <div className="personagem-explicacao">{texto}</div>
  </Janela>
}

function conteudo(s: Sheet, assunto: Assunto): { titulo: string; texto: ReactNode } {
  if (assunto.tipo === 'atributo') {
    const { atributo } = assunto, { description, page } = textoDoAtributo(atributo)
    const { valor, dado } = atributosDaFicha(s).find(a => a.atributo === atributo)!
    const { ser, sobrecarga } = distribuicao(s)
    return {
      titulo: ATRIBUTOS[atributo].nome, texto: <>
        <dl className="dv-campos"><Campo rotulo="Valor">{valor}</Campo><Campo rotulo="Dado">{dado ? 'd' + dado : 'Sem dado'}</Campo></dl>
        <p>{description}</p>
        {atributo === 'ser' && <p>{ser.nota}</p>}
        {sobrecarga === atributo && <p><b>É o seu atributo de Sobrecarga.</b></p>}
        <p className="personagem-pagina">Livro, p. {page}</p>
      </>,
    }
  }
  if (assunto.tipo === 'pericia') {
    const { nome, texto, pagina, atributos, aspectos } = textoDaPericia(assunto.id)
    const { grau } = pericias(s).find(p => p.id === assunto.id)!, { parts } = numberParts(s, assunto.id)
    return {
      titulo: nome, texto: <>
        <dl className="dv-campos">
          <Campo rotulo="Grau">{grau || 'Sem treino'}</Campo><Campo rotulo="Atributos">{atributos.join(', ')}</Campo>
          <Campo rotulo="Aspectos">{aspectos.join(', ') || 'Nenhum'}</Campo>
        </dl>
        <p>{texto}</p>
        {parts.length > 0 && <p><b>Ajustes:</b> {parts.map(p => `${p.name} ${comSinal(p.value)}`).join(', ')}</p>}
        <p className="personagem-pagina">Livro, p. {pagina}</p>
      </>,
    }
  }
  const { nome, texto, pagina, pericias: treina } = textoDoAspecto(assunto.aspecto), { valor, pastas } = estante(s, assunto.aspecto)
  return {
    titulo: `${nome} ${valor}`, texto: <>
      <p>{texto}</p>
      {assunto.aspecto === 'introspeccao' && <p><b>Cartas transportadas:</b> Regra da mesa desde 18/12/2026: leva o dobro da Introspecção.</p>}
      <p><b>Perícias que treina:</b> {treina.join(', ')}. <span className="personagem-pagina">Livro, p. {pagina}</span></p>
      <EstanteDeHabilidades aspecto={assunto.aspecto} valor={valor} semPlaca>
        {porNivel(pastas).map(({ id, vezes, recusa, ...p }) => <PastaDeHabilidade key={id} {...p} />)}
      </EstanteDeHabilidades>
    </>,
  }
}
