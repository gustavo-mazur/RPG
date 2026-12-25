import type { Item, Sheet } from '@rpg/schemas'
import { CaixaDeMarcar, CampoDeTexto, CampoLongo, Seletor } from '@rpg/ui/src/dossie'
import { ALVOS_DE_AJUSTE, ataqueDaArma, atributoDaArma, atributosDaArma, faltaProficiencia, mudarTipo, PERICIAS, proficienciasDoTipo, TIPOS } from '../../traducao/mochila'
import { CampoNumero } from './CampoNumero'
import { Escolher } from './Escolher'

type Texto = 'category' | 'damage' | 'damageType' | 'critical' | 'range'

export function EditarItem({ ficha, item, mudar }: { ficha: Sheet; item: Item; mudar: (mudanca: Partial<Item>) => void }) {
  const texto = (campo: Texto, rotulo: string, exemplo?: string) =>
    <CampoDeTexto compacto rotulo={rotulo} placeholder={exemplo} value={item[campo] ?? ''} onChange={e => mudar({ [campo]: e.target.value.slice(0, 240) })} />
  const ataque = ataqueDaArma(ficha, item), semProficiencia = faltaProficiencia(ficha, item)
  return <>
    <CampoDeTexto compacto data-foco-inicial rotulo="Nome" value={item.name} onChange={e => mudar({ name: e.target.value.slice(0, 240) })} />
    <Seletor compacto rotulo="Tipo" opcoes={TIPOS} valor={item.kind} aoMudar={kind => mudar(mudarTipo(item, kind))} />
    <div className="mochila-linha">
      <CampoNumero rotulo="Quantidade" min={1} valor={item.quantity} aoMudar={quantity => mudar({ quantity })} />
      <CampoNumero rotulo="Espaços por un." opcional decimal valor={item.spaces} aoMudar={spaces => mudar({ spaces })} />
      <Escolher rotulo="Proficiência" vazio="Sem categoria" opcoes={proficienciasDoTipo(item.kind)} valor={item.proficiency} aoMudar={id => mudar({ proficiency: id as Item['proficiency'] })} />
    </div>
    <div className="mochila-linha">
      <CaixaDeMarcar compacto rotulo="Preparado" checked={item.prepared} onChange={e => mudar({ prepared: e.target.checked })} />
      <CaixaDeMarcar compacto rotulo="Em uso" checked={item.equipped} onChange={e => mudar({ equipped: e.target.checked })} />
      {item.kind === 'weapon' && <CaixaDeMarcar compacto rotulo="Corpo a corpo" checked={!!item.melee} onChange={e => mudar({ melee: e.target.checked })} />}
    </div>
    {semProficiencia && <p className="mochila-alerta">{semProficiencia}</p>}
    {item.kind === 'weapon' && <>
      <div className="mochila-linha">
        <Escolher rotulo="Perícia" vazio="Escolher" opcoes={PERICIAS} valor={item.skill} aoMudar={skill => mudar({ skill })} />
        <Escolher rotulo="Atributo" vazio={item.melee ? undefined : 'Escolher'} opcoes={atributosDaArma(item)} valor={atributoDaArma(item)} aoMudar={attribute => mudar({ attribute })} />
        {texto('category', 'Categoria da arma', 'Ex. Leve')}
      </div>
      <div className="mochila-linha">
        {texto('damage', 'Dano base', 'Ex. 1d6')}{texto('damageType', 'Tipo de dano', 'Ex. Cortante')}
        {texto('critical', 'Crítico')}{texto('range', 'Alcance', 'Ex. Toque')}
      </div>
      {ataque && <p className="mochila-efeito"><b>Dano no ataque:</b> {ataque}</p>}
    </>}
    {(item.kind === 'armor' || item.kind === 'shield') && <div className="mochila-linha">
      <CampoNumero rotulo="Bônus de Defesa" valor={item.defense ?? 0} aoMudar={defense => mudar({ defense })} />
      <CampoNumero rotulo="Penalidade" valor={item.penalty ?? 0} aoMudar={penalty => mudar({ penalty })} />
      <Escolher rotulo="Penalidade em" vazio="Sem alvo" opcoes={ALVOS_DE_AJUSTE} valor={item.penaltyTarget} aoMudar={penaltyTarget => mudar({ penaltyTarget })} />
    </div>}
    <CampoLongo compacto rotulo="Descrição" rows={3} value={item.description} onChange={e => mudar({ description: e.target.value.slice(0, 8000) })} />
  </>
}
