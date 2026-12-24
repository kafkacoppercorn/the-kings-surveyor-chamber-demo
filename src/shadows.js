// Orthographic visibility bake in sculpture space. A handful of small
// depth grids are enough for the shadows under the hem, chin and cape.
// Run once, with no textures or external assets to load.
export function carveShadows(geometry){
  const pos=geometry.attributes.position.array
  const idx=geometry.index.array
  const count=pos.length/3,dim=192
  const depth=new Float32Array(dim*dim)
  const x=new Float32Array(count),y=new Float32Array(count),z=new Float32Array(count)
  const visibility=new Float32Array(count)
  const rays=27
  for(let i=0;i<rays;i++){
    const a=2.399963*i,ca=Math.cos(a),sa=Math.sin(a)
    const s=(i+.5)/rays*1.5-.5,c=Math.sqrt(1-s*s)
    for(let k=0;k<count;k++){
      const u=pos[3*k],v=pos[3*k+1]-3,w=pos[3*k+2],r=u*sa+w*ca
      x[k]=dim*.5+dim/4.5*(u*ca-w*sa)
      y[k]=dim*.5+dim/6.7*(v*c-r*s)
      z[k]=v*s+r*c
    }
    depth.fill(-10)
    for(let j=0;j<idx.length;j+=3){
      const o=idx[j],p=idx[j+1],q=idx[j+2]
      const u=x[o],v=y[o],ux=x[p]-u,uy=y[p]-v,vx=x[q]-u,vy=y[q]-v
      const det=ux*vy-uy*vx
      if(Math.abs(det)<.001)continue
      const x0=Math.ceil(Math.min(u,x[p],x[q])),x1=Math.max(u,x[p],x[q])
      const y0=Math.ceil(Math.min(v,y[p],y[q])),y1=Math.max(v,y[p],y[q])
      for(let b=y0;b<=y1;b++)for(let a=x0;a<=x1;a++){
        const f=((a-u)*vy-(b-v)*vx)/det,g=((b-v)*ux-(a-u)*uy)/det
        if(f>=0&&g>=0&&f+g<=1){
          const k=a+b*dim
          depth[k]=Math.max(depth[k],z[o]*(1-f-g)+z[p]*f+z[q]*g)
        }
      }
    }
    for(let k=0;k<count;k++){
      const d=depth[Math.round(x[k])+dim*Math.round(y[k])]-z[k]
      visibility[k]+=Math.min(1,Math.max(0,1.4-d*13))/rays
    }
  }
  const attribute=geometry.attributes.detail
  for(let i=0;i<count;i++){
    if(attribute.getX(i)!==13)attribute.setY(i,attribute.getY(i)*Math.min(1.13,.49+visibility[i]*1.17))
  }
}
