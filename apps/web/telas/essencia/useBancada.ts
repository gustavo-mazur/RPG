'use client'
import type { Tecnica } from '@rpg/ui/src/dossie'
import { useAba, useFichaAberta } from '../../app/_rotas/ficha'
import { excluirManifestacao, guardarManifestacao, mudancaDaTecnica, novaManifestacao } from '../../traducao/essencia'
import { useTelaDaFicha } from '../ficha/contexto'
import { ESCOLHIDA } from '../jogar/escolhida'
import { NA_BANCADA, rascunhoAberto, rascunhoMudou, type Rascunho } from './rascunho'
import { useMudar } from './useMudar'

/** O que a bancada abre: uma manifestação nova ou uma da ficha. */
export type Montagem = { tipo: 'criar' } | { tipo: 'editar'; id: string }

/** A manifestação aberta na bancada. Nada entra na ficha até salvar. */
export function useBancada() {
  const { sessao, estado } = useFichaAberta()
  const { avisar, perguntar } = useTelaDaFicha()
  const mudar = useMudar()
  const [, irPara] = useAba()

  const rascunho = rascunhoAberto(estado.espera), mudou = rascunhoMudou(rascunho)
  const nova = !!rascunho && !estado.ficha?.manifestations.some(t => t.id === rascunho.agora.id)
  const falta = nova || mudou
  const guardar = (r: Rascunho | undefined) => sessao.esperar(NA_BANCADA, () => r)

  /** Fecha na hora, como toda edição da ficha. Recusada pelo servidor, a bancada reabre como estava. */
  const salvar = () => {
    const r = rascunhoAberto(sessao.estado().espera), { ficha } = sessao.estado()
    if (!r || !ficha) return false
    const { aceito, mensagem, fim } = sessao.editar({ ...ficha, ...guardarManifestacao(ficha, r.agora) })
    avisar(aceito ? '' : mensagem ?? 'Não foi possível salvar.')
    if (!aceito) return false
    guardar(undefined)
    void fim.then(resultado => {
      if (resultado.ok || resultado.motivo !== 'recusada') return
      const { espera, ficha: atual } = sessao.estado()
      // Só reabre o que ainda é a última versão, e sem tomar o lugar de outra já aberta.
      const naFicha = atual?.manifestations.find(t => t.id === r.agora.id)
      if (!rascunhoAberto(espera) && naFicha && JSON.stringify(naFicha) === JSON.stringify(r.agora)) guardar(r)
    })
    return true
  }

  return {
    rascunho, nova, falta, salvar,
    abrir(montagem: Montagem) {
      const { ficha } = sessao.estado()
      const t = ficha && (montagem.tipo === 'criar' ? novaManifestacao(ficha, crypto.randomUUID()) : ficha.manifestations.find(x => x.id === montagem.id))
      if (t) { avisar(''); guardar({ antes: t, agora: t }) }
    },
    mudar(mudanca: Partial<Tecnica>) {
      const r = rascunhoAberto(sessao.estado().espera)
      if (r) guardar({ ...r, agora: { ...r.agora, ...mudancaDaTecnica(mudanca) } })
    },
    async cancelar() {
      if (mudou && !await perguntar({ titulo: 'Sair sem salvar?', texto: 'O que você mudou nesta manifestação será perdido.', sim: 'Sair sem salvar', nao: 'Continuar aqui', perde: true })) return
      avisar('')
      guardar(undefined)
    },
    excluir() { if (rascunho && mudar(s => excluirManifestacao(s, rascunho.agora.id))) guardar(undefined) },
    /** Salva o que faltar e abre Jogar com ela escolhida. */
    usar() {
      if (!rascunho || (falta && !salvar())) return
      guardar(undefined)
      sessao.esperar(ESCOLHIDA, () => rascunho.agora.id)
      irPara('jogar')
    },
  }
}
