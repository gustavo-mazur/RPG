'use client'
import { useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Credencial } from '@rpg/ui/src/dossie'
import { useCompartilhando, useFichaAberta } from '../../app/_rotas/ficha'
import { abrirPerfil, type Perfil as DadosDoPerfil } from '../../rede/perfil'
import { MesaDaFicha } from '../ficha/MesaDaFicha'
import { Consulta } from '../moldura'
import { LinkAtivo } from './LinkAtivo'
import { chaveDoPerfil, usePerfil } from './usePerfil'
import './perfil.css'

const QUEM_VE = ['O mestre vê tudo', 'Jogadores veem imagem e nomes']

/** Quem é o personagem: a credencial com imagem, identificação, descrição e história. */
export function Perfil() {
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
  const arquivo = useRef<HTMLInputElement>(null)
  return <MesaDaFicha titulo="Perfil" resumo={QUEM_VE} aviso={aviso} acoes={perfil.shared && !aviso && <LinkAtivo aoVer={() => compartilhar(true)} />}>
    <div className="perfil">
      <Credencial aberta {...credencial} aoEscolherFoto={() => arquivo.current?.click()} />
      <input ref={arquivo} type="file" hidden aria-label="Imagem do personagem" accept="image/jpeg,image/png,image/webp" onChange={e => {
        const escolhido = e.target.files?.[0]
        e.target.value = ''
        if (escolhido) trocarImagem(escolhido)
      }} />
    </div>
  </MesaDaFicha>
}
