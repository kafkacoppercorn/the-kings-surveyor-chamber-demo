import {Batch} from './mesh.js'
export function statue(mat){
  const b=new Batch()
  b.ring(9,1,0,.62,3)
  b.ring(9,.62,3,.77,4.35)
  b.ring(9,.77,4.35,.27,4.98)
  b.ring(9,.37,4.98,.43,6)
  b.box(9,-.6,2.8,.4,.55,2,.63)
  b.box(9,1,3.54,.46,.54,1.96,.68)
  b.box(10,-.05,3.94,1,.32,.5,.32)
  return b.mesh(mat)
}
