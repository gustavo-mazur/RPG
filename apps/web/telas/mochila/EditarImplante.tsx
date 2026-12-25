import type { Implant } from '@rpg/schemas'
import { CaixaDeMarcar, CampoDeTexto, CampoLongo } from '@rpg/ui/src/dossie'
import { CampoNumero } from './CampoNumero'

export function EditarImplante({ implante, mudar }: { implante: Implant; mudar: (mudanca: Partial<Implant>) => void }) {
  return <>
    <CampoDeTexto compacto data-foco-inicial rotulo="Nome" value={implante.name} onChange={e => mudar({ name: e.target.value.slice(0, 240) })} />
    <div className="mochila-linha">
      <CampoNumero rotulo="Dias de implantação" valor={implante.days} aoMudar={days => mudar({ days })} />
      <CaixaDeMarcar compacto rotulo="Instalado" checked={implante.installed} onChange={e => mudar({ installed: e.target.checked })} />
      <CaixaDeMarcar compacto rotulo="Cibernético" checked={implante.cybernetic} onChange={e => mudar({ cybernetic: e.target.checked })} />
    </div>
    <CampoLongo compacto rotulo="Descrição e efeitos" rows={5} value={implante.description} onChange={e => mudar({ description: e.target.value.slice(0, 8000) })} />
  </>
}
