import * as T from '../vendor/three.module.min.js'

// Red is a tileable relief / value study, green and blue hold noise fields
// at two wavelengths, also used to break up water and light.
export function stone(){
  const n=256,data=new Uint8Array(4*n*n)
  let seed=684
  const hash=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const random=Float32Array.from({length:n*n},hash)
  const at=(x,y,k)=>random[(y&k-1)*n+(x&k-1)]
  const mix=(a,b,t)=>a+(b-a)*t
  function noise(x,y,size){
    const u=x/size,v=y/size,i=Math.floor(u),j=Math.floor(v),m=n/size
    return mix(mix(at(i,j,m),at(i+1,j,m),u-i),mix(at(i,j+1,m),at(i+1,j+1,m),u-i),v-j)
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=4*(y*n+x),f=hash(),b=noise(x,y,4),c=noise(x,y,16),d=noise(x+11,y,32)
    const v=y+1.15*(noise(x,y,8)-.5)+f*.8
    const u=x+32*(Math.floor(v/32)%2)+2*(b-.5)+.6*hash()+64
    const tile=at(~~(u/64),Math.floor(v/32),4)
    const edge=Math.min(u%64,64-u%64,v%32,32-v%32)
    const seam=edge<.79+.86*(b-.5)?-.43:edge<2?.13:0
    const value=.55+.19*(tile-.5)+.32*(b-.5)+.17*(f-.5)+.38*(c-.5)+seam
    data[i]=255*Math.max(.015,Math.min(1,value))
    data[i+1]=255*(.45*d+.32*c+.16*b+.07*f)
    data[i+2]=255*(.56*noise(x,y,8)+.22*b+.22*f)
    data[i+3]=255*f
  }
  const tex=new T.DataTexture(data,n,n)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.NearestFilter
  tex.minFilter=T.NearestMipmapNearestFilter
  tex.generateMipmaps=true
  tex.needsUpdate=true
  return tex
}
