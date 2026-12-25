import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import '@rpg/ui/src/dossie/arquivo/arquivo.css'
import '@rpg/ui/src/dossie/distribuir/distribuir.css'
import '@rpg/ui/src/dossie/convocacao/convocacao.css'
import '@rpg/ui/src/dossie/convocacao/codigo.css'
import '@rpg/ui/src/dossie/fichario/fichario.css'
import '../galeria.css'
import './arquivo/arquivo.css'
import './carga/galeriaCarga.css'
import './convocacao/convocacao-galeria.css'
import './distribuir/distribuir.css'
import './fichario/fichario.css'
import './pecas.css'
import { Galeria } from '../Galeria'
import { GaleriaArquivo } from './arquivo/GaleriaArquivo'
import { GaleriaAvisos } from './avisos/GaleriaAvisos'
import { GaleriaBancada } from './bancada/GaleriaBancada'
import { GaleriaBaralho } from './baralho/GaleriaBaralho'
import { GaleriaCampanha } from './campanha/GaleriaCampanha'
import { GaleriaCampos } from './campos/GaleriaCampos'
import { GaleriaCarga } from './carga/GaleriaCarga'
import { GaleriaCartuchos } from './cartuchos/GaleriaCartuchos'
import { GaleriaChaves } from './chaves/GaleriaChaves'
import { GaleriaConvocacao } from './convocacao/GaleriaConvocacao'
import { GaleriaCredencial } from './credencial/GaleriaCredencial'
import { GaleriaDinheiro } from './dinheiro/GaleriaDinheiro'
import { GaleriaDistribuir } from './distribuir/GaleriaDistribuir'
import { GaleriaEstante } from './estante/GaleriaEstante'
import { GaleriaFichario } from './fichario/GaleriaFichario'
import { GaleriaImplantes } from './implantes/GaleriaImplantes'
import { GaleriaItens } from './itens/GaleriaItens'
import { GaleriaPendencias } from './pendencias/GaleriaPendencias'
import { GaleriaRoda } from './roda/GaleriaRoda'
import { GaleriaRoleta } from './roleta/GaleriaRoleta'
import { GaleriaSuporte } from './suporte/GaleriaSuporte'
import { GaleriaTrilho } from './trilho/GaleriaTrilho'

export const metadata: Metadata = { title: 'Dossiê vivo · todas as peças', robots: { index: false } }

const PECAS = [
  ['roda', 'Roda de aspectos', GaleriaRoda], ['estante', 'Habilidades', GaleriaEstante], ['roleta', 'Roleta da Essência', GaleriaRoleta],
  ['cartuchos', 'Cartuchos', GaleriaCartuchos], ['bancada', 'Bancada', GaleriaBancada], ['baralho', 'Baralho', GaleriaBaralho],
  ['carga', 'Carga', GaleriaCarga], ['itens', 'Itens', GaleriaItens], ['suporte', 'Equipado', GaleriaSuporte],
  ['implantes', 'Implantes', GaleriaImplantes], ['dinheiro', 'Dinheiro', GaleriaDinheiro], ['credencial', 'Credencial', GaleriaCredencial],
  ['arquivo', 'Personagens', GaleriaArquivo], ['distribuir', 'Atributos', GaleriaDistribuir], ['campos', 'Campos e escolha', GaleriaCampos],
  ['fichario', 'Fichário', GaleriaFichario], ['trilho', 'Etapas', GaleriaTrilho], ['pendencias', 'Falta preencher', GaleriaPendencias],
  ['campanha', 'Campanha', GaleriaCampanha], ['convocacao', 'Convocação', GaleriaConvocacao], ['chaves', 'Chaves de leitura', GaleriaChaves],
  ['avisos', 'Avisos', GaleriaAvisos],
  ['tela-jogar', 'Tela Jogar e mestre', Galeria],
] as const
/** Estas já trazem o próprio `main`. */
const COM_MOLDURA = ['arquivo', 'baralho', 'convocacao', 'dinheiro', 'distribuir', 'estante', 'fichario', 'implantes', 'roda', 'tela-jogar', 'trilho']

/** Vitrine de desenvolvimento. Em produção a rota responde 404. */
export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <div className="dv gal-tudo">
    <nav className="gal-indice" aria-label="Peças">{PECAS.map(([id, nome]) => <a key={id} href={`#peca-${id}`}>{nome}</a>)}</nav>
    {PECAS.map(([id, nome, Peca]) => <section key={id} id={`peca-${id}`} aria-label={nome}>
      {COM_MOLDURA.includes(id) ? <Peca /> : <div className="dv gal"><Peca /></div>}
    </section>)}
  </div>
}
