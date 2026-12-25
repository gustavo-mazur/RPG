'use client'
import { useQuery } from '@tanstack/react-query'
import { useCompartilhando, useFichaAberta, useSoLeitura } from '../../app/_rotas/ficha'
import { abrirPerfil, type Perfil as DadosDoPerfil } from '../../rede/perfil'
import { MesaDaFicha } from '../ficha/MesaDaFicha'
import { Consulta } from '../moldura'
import { CredencialDoPerfil } from './CredencialDoPerfil'
import { LinkAtivo } from './LinkAtivo'
import { PerfilLido } from './PerfilLido'
import { chaveDoPerfil, usePerfil } from './usePerfil'
import './perfil.css'

const QUEM_VE = ['O mestre vê tudo', 'Jogadores veem imagem e nomes']

/** Quem é o personagem: a credencial com imagem, identificação, descrição e história. */
export const Perfil = () => useSoLeitura() ? <PerfilLido /> : <PerfilDaConta />

function PerfilDaConta() {
  const { id } = useFichaAberta()
  const perfil = useQuery({ queryKey: chaveDoPerfil(id), queryFn: () => abrirPerfil(id) })
  if (perfil.data) return <PerfilAberto perfil={perfil.data} />
  return <MesaDaFicha titulo="Perfil">
    <Consulta consulta={perfil} procurando="Abrindo Perfil…" falha="Não foi possível abrir o Perfil"
      semConexao="Reconecte o aparelho para ver o Perfil.">{() => null}</Consulta>
  </MesaDaFicha>
}

function PerfilAberto({ perfil }: { perfil: DadosDoPerfil }) {
  const { aviso, trocarImagem, credencial } = usePerfil(perfil)
  const [, compartilhar] = useCompartilhando()
  return <MesaDaFicha titulo="Perfil" resumo={QUEM_VE} aviso={aviso} acoes={perfil.shared && !aviso && <LinkAtivo aoVer={() => compartilhar(true)} />}>
    <div className="perfil">
      <CredencialDoPerfil {...credencial} aoTrocarImagem={trocarImagem} />
    </div>
  </MesaDaFicha>
}
