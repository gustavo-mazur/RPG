import type { Sheet } from '@rpg/schemas'
import { Habilidade, Habilidades, Painel } from '@rpg/ui/src/dossie'
import { useSoLeitura } from '../../app/_rotas/ficha'
import { habilidades } from '../../traducao/habilidades'
import { faltaNaHabilidade, paginaDaHabilidade } from '../../traducao/personagem'

/** As habilidades aprendidas, com o texto inteiro. Usar é com a aba Jogar. */
export function HabilidadesDaFicha({ ficha }: { ficha: Sheet }) {
  const lista = habilidades(ficha), lendo = useSoLeitura()
  return <Painel titulo="Habilidades" className="personagem-habilidades" acoes={<span className="personagem-conta">{lista.length} de 3</span>}>
    {lista.length ? <Habilidades rotulo="Habilidades aprendidas">{lista.map(h => <li key={h.chave}>
      <Habilidade nome={h.nome} aspecto={h.aspecto} custo={`${h.custo} · p. ${paginaDaHabilidade(h.id)}`} nivel={3} impedimento={faltaNaHabilidade(ficha, h.nome)}>
        {h.texto.split('\n').filter(Boolean).map(t => <p key={t}>{t}</p>)}
        {h.vinculo && <p><b>Vinculada a {h.vinculo}.</b></p>}
      </Habilidade>
    </li>)}</Habilidades> : <p className="personagem-nada">{lendo ? 'Nenhuma habilidade.' : 'Nenhuma habilidade. Edite o personagem para escolher três.'}</p>}
  </Painel>
}
