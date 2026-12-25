import type { efeitoDaMudanca } from '../../traducao/mochila'

/** O que a mudança faz com os números da ficha. Sem efeito, não aparece. */
export function Efeito({ titulo, mudancas }: { titulo: string; mudancas: ReturnType<typeof efeitoDaMudanca> }) {
  if (!mudancas.length) return null
  return <p className="mochila-efeito" role="status"><b>{titulo}:</b> {mudancas.map(m => `${m.nome} de ${m.antes} para ${m.depois}`).join('; ')}.</p>
}
