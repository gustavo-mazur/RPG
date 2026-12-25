'use client'
import type { Sheet } from '@rpg/schemas'
import { CampoDeTexto, CampoLongo, Janela } from '@rpg/ui/src/dossie'
import { mudarIdentidade, type CampoDaIdentidade } from '../../traducao/essencia'
import type { Mudar } from './useMudar'

const CAMPOS: { campo: CampoDaIdentidade; rotulo: string; exemplo: string }[] = [
  { campo: 'concept', rotulo: 'Elemento ou conceito', exemplo: 'Ex. Vibração' },
  { campo: 'primaryForm', rotulo: 'Forma primária', exemplo: 'Ex. Ondas' },
  { campo: 'primaryEffect', rotulo: 'Efeito primário', exemplo: 'Ex. Dano' },
]

/** Cada mudança é gravada na hora, como no editor da carta. O sinal acompanha o efeito primário. */
export function EditarIdentidade({ ficha, mudar, aberta, aoFechar }: { ficha: Sheet; mudar: Mudar; aberta: boolean; aoFechar: () => void }) {
  const e = ficha.essence
  return <Janela aberta={aberta} titulo="Editar Essência" aoFechar={aoFechar}>
    <div className="essencia-campos">
      {CAMPOS.map(({ campo, rotulo, exemplo }) => <CampoDeTexto key={campo} rotulo={rotulo} placeholder={exemplo} maxLength={120} value={e[campo]}
        onChange={x => { const valor = x.target.value; mudar(s => mudarIdentidade(s, campo, valor)) }} />)}
      <CampoLongo rotulo="Descrição" rows={5} maxLength={1000} value={e.description}
        onChange={x => { const valor = x.target.value; mudar(s => mudarIdentidade(s, 'description', valor)) }} />
    </div>
  </Janela>
}
