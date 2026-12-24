import { createContext, useContext, type ReactNode } from 'react'
import { creationIssues, sectionErrors, type Place, type Section } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import { Note, PanelAction, Store, useSheet } from './common'

// Edição de um painel com a ficha em jogo. O rascunho vive no SheetEditor e só chega à ficha no Salvar.
export type Editing = {
  draft?: Section
  saved: Sheet
  preview: Sheet
  open: (section: Section) => void
  save: () => void
  cancel: () => void
}
export const Draft = createContext<Editing|null>(null)

const names:Record<Section,string>={attributes:'Atributos',aspects:'Aspectos',skills:'Perícias',abilities:'Habilidades'}

/** Painel com botão Editar. `edit` são os mesmos componentes usados na criação. */
export function Editable({section,edit,children}:{section:Section,edit:ReactNode,children:ReactNode}){
  const state=useSheet()
  const {draft,saved,preview,open,save,cancel}=useContext(Draft)!
  const name=names[section]
  if(draft===section){
    const errors=sectionErrors(saved,preview,section)
    return <div className="se-stack se-editing" id={'se-'+section} role="group" aria-label={'Editando '+name}>
      {/* Os componentes da criação mostram saldos e controles quando a ficha não está em jogo. */}
      <Store.Provider value={{...state,active:false}}>{edit}</Store.Provider>
      <div className="se-savebar">
        <Note notes={errors}/>
        <p>Prévia: nada muda na ficha até salvar.</p>
        <button type="button" className="se-btn" onClick={cancel}>Cancelar</button>
        <button type="button" className="se-btn se-primary" disabled={state.busy||state.readOnly||!!errors.length} onClick={save}>Salvar</button>
      </div>
    </div>
  }
  const button=!state.readOnly&&<button type="button" className="se-btn se-edit" aria-label={'Editar '+name} onClick={()=>open(section)}>Editar</button>
  return <fieldset className="se-stack" id={'se-'+section} disabled={!!draft}>
    <PanelAction.Provider value={button}>{children}</PanelAction.Provider>
  </fieldset>
}

const places:Partial<Record<Place,string>>={...names,cards:'Cartas',proficiencies:'Mochila',effects:'Essência'}

/** O que a edição de um painel deixou quebrado em outra parte. Nada é removido automaticamente. */
export function Pending({fix}:{fix:(place:Place)=>void}){
  const {draft,saved}=useContext(Draft)!
  const {readOnly}=useSheet()
  if(readOnly||draft)return null
  const issues=creationIssues(saved,true).filter(i=>places[i.place])
  if(!issues.length)return null
  return <section className="se-pending" aria-label="Pendências da ficha">
    <h2>Pendências · {issues.length}</h2>
    <ul>{issues.map(i=><li key={i.message}>
      <span>{i.message}</span>
      <button type="button" className="se-link" onClick={()=>fix(i.place)}>Corrigir em {places[i.place]}</button>
    </li>)}</ul>
  </section>
}
