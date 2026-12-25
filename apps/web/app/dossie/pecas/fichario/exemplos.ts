import type { AreaDoFichario, NotaDoFichario } from '@rpg/ui/src/dossie/fichario'

export const AREAS: AreaDoFichario[] = [
  { id: 'sessoes', nome: 'Sessões', icone: 'sessoes' }, { id: 'pessoas', nome: 'Pessoas', icone: 'pessoas' },
  { id: 'lugares', nome: 'Lugares', icone: 'lugares' }, { id: 'pistas', nome: 'Pistas', icone: 'pistas' },
  { id: 'pendencias', nome: 'Pendências', icone: 'pendencias' },
]

export const NOTAS: NotaDoFichario[] = [
  { id: 'n6', areaId: 'sessoes', titulo: 'Sessão 3', quando: '22/12, 22:15', fixada: true, texto: 'O elevador do setor 4 parou sozinho em um andar que não existe no painel.' },
  { id: 'n5', areaId: 'pendencias', titulo: 'Dívida com a Irene', quando: '21/12, 21:37', texto: 'Devo uma noite de plantão.' },
  { id: 'n7', areaId: 'pistas', titulo: 'O andar que falta', quando: '22/12, 22:31', texto: 'O painel pula do 6 para o 8. A escada também.' },
  { id: 'n8', areaId: 'pendencias', titulo: '', quando: '22/12, 22:40', texto: 'Perguntar ao mestre sobre o escudo quebrado.' },
  { id: 'n4', areaId: 'pessoas', titulo: 'Irene Salgado', quando: '21/12, 20:41', texto: 'Cobriu minha ronda. Confia em mim mais do que deveria.' },
  { id: 'n3', areaId: 'pessoas', titulo: 'Tomé Quadros', quando: '15/12, 22:10', texto: 'Fala demais quando está nervoso. Conhece alguém no arquivo.' },
  { id: 'n2', areaId: 'lugares', titulo: 'Setor 4', quando: '08/12, 23:05', texto: 'Corredor comprido, luz fria. O elevador é o único acesso.' },
  { id: 'n1', areaId: 'sessoes', titulo: 'Sessão 1', quando: '08/12, 22:58', texto: 'Chegada ao setor 4. Ninguém explicou o uniforme.\n\nSegurei a porta para a Irene passar e levei o golpe no lugar dela.' },
]

export const MUITAS: NotaDoFichario[] = Array.from({ length: 40 }, (_, i) => ({ ...NOTAS[i % 8], id: `m${i}`, fixada: i < 2, titulo: `${NOTAS[i % 8].titulo || 'Sem título'} (${i + 1})` }))

export const LONGA: NotaDoFichario = {
  id: 'longa', areaId: 'sessoes', fixada: true, quando: '22/12, 22:15',
  titulo: 'O elevador do setor 4 parou num andar que não existe e ninguém do plantão viu',
  texto: Array.from({ length: 14 }, () => 'O que vimos lá:\n- Portas sem número\n- Um telefone tocando atrás da parede\n- Pegadas que só iam, nenhuma voltava\n\nTomé quis descer. Eu fui na frente.').join('\n\n'),
}

export const DOZE: AreaDoFichario[] = [...AREAS, ...['Boatos', 'Contatos do arquivo', 'Equipamento', 'Sonhos', 'Dívidas', 'Plantas do prédio', 'Perguntas para o mestre'].map((nome, i) => ({ id: `x${i}`, nome }))]
