import {BufferGeometry,Color,ExtrudeGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,Path,Shape,Vector2} from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {CORES_DA_CAIXA} from './cores'
import {desenhoDaCaixa,type Chapa,type Oval,type P} from './desenho'

/** Dá altura à peça e pinta a face e a lateral, cada uma de uma cor só. */
function erguer({pontos,furo,cor,lado=cor,de,ate}:Chapa){
  const v=(ps:P[])=>ps.map(([x,z])=>new Vector2(x,-z)),forma=new Shape(v(pontos))
  if(furo)forma.holes.push(new Path(v(furo)))
  const g:BufferGeometry=new ExtrudeGeometry(forma,{depth:ate-de,bevelEnabled:false}).rotateX(-Math.PI/2).translate(0,de,0)
  const cores=new Float32Array(g.attributes.position.count*3)
  // O three separa a peça em dois grupos: primeiro as faces, depois a lateral.
  g.groups.forEach((parte,i)=>{
    const {r,g:verde,b}=new Color(CORES_DA_CAIXA[i?lado:cor])
    for(let k=parte.start;k<parte.start+parte.count;k++)cores.set([r,verde,b],k*3)
  })
  g.setAttribute('color',new Float32BufferAttribute(cores,3))
  g.deleteAttribute('uv');g.deleteAttribute('normal')
  return g
}

/** A caixa em uma malha só. A cor vai no vértice e não recebe luz: cada plano sai chapado, com o valor exato do token. */
export function criarBandeja(o:Oval){
  const partes=desenhoDaCaixa(o).map(erguer),malha=new Mesh(mergeGeometries(partes),new MeshBasicMaterial({vertexColors:true}))
  partes.forEach(g=>g.dispose())
  return {malha,liberar(){malha.geometry.dispose();malha.material.dispose()}}
}
