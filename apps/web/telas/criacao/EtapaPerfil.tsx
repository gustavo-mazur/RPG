'use client'
import { useQuery } from '@tanstack/react-query'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { abrirPerfil, type Perfil } from '../../rede/perfil'
import { Consulta } from '../moldura'
import { CredencialDoPerfil } from '../perfil/CredencialDoPerfil'
import { chaveDoPerfil, usePerfil } from '../perfil/usePerfil'
import { AvisoDaEtapa } from './AvisoDaEtapa'
import '../perfil/perfil.css'

/** Etapa 1: a mesma credencial da aba Perfil, sempre em edição. Só o nome é obrigatório. */
export function EtapaPerfil() {
  const { id } = useFichaAberta()
  const perfil = useQuery({ queryKey: chaveDoPerfil(id), queryFn: () => abrirPerfil(id) })
  if (perfil.data) return <Aberto perfil={perfil.data} />
  return <Consulta consulta={perfil} procurando="Abrindo Perfil…" falha="Não foi possível abrir o Perfil"
    semConexao="Reconecte o aparelho para ver o Perfil.">{() => null}</Consulta>
}

function Aberto({ perfil }: { perfil: Perfil }) {
  const { aviso, trocarImagem, credencial } = usePerfil(perfil)
  return <div className="criacao-perfil">
    <AvisoDaEtapa aviso={aviso} />
    <CredencialDoPerfil {...credencial} editando aoEditar={undefined} aoTrocarImagem={trocarImagem} />
    <p className="criacao-nota">Todos começam como recrutas de nível 1. O esquadrão é escolhido após a Missão de Desígnio.</p>
  </div>
}
