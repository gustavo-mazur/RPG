import type { Enquadramento } from '@rpg/ui/src/dossie'
import { cropThumb, reduce } from '../../app/image'
import { baixarImagem, enviarImagem } from '../../rede/perfil'
import { enquadramentoDaApi } from '../../traducao/identidade'

const base64 = (blob: Blob) => new Promise<string>((pronto, falhou) => {
  const leitor = new FileReader()
  leitor.onload = () => pronto(String(leitor.result).split(',')[1])
  leitor.onerror = () => falhou(leitor.error)
  leitor.readAsDataURL(blob)
})

/** Reduz no aparelho e envia a imagem com a miniatura, começando pelo centro. */
export async function trocarImagem(id: string, arquivo: File) {
  const crop = enquadramentoDaApi({})
  const image = await reduce(arquivo), thumb = await cropThumb(image, crop)
  return enviarImagem(id, { image: await base64(image), thumb: await base64(thumb), crop })
}
/** Refaz só a miniatura, a partir da imagem que está no servidor. */
export async function enquadrarImagem(id: string, versao: string, enquadramento: Enquadramento) {
  const crop = enquadramentoDaApi(enquadramento)
  const thumb = await cropThumb(await baixarImagem(id, versao), crop)
  return enviarImagem(id, { thumb: await base64(thumb), crop })
}
