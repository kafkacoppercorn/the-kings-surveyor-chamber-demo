import * as T from '../vendor/three.module.min.js'
export const tau=Math.PI*2
// A surface batch. w stores a material or carving index, k local occlusion.
export class Batch {
  pos=[];uv=[];detail=[];idx=[]
  grid(m,n,kind,point){
    const base=this.pos.length/3
    for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
      const u=i/m,v=j/n
      const [x,y,z,s=u,t=v,k=1]=point(u,v,i,j)
      this.pos.push(x,y,z);this.uv.push(s,t);this.detail.push(kind,k)
      if(i&&j){
        const q=base+j*(m+1)+i
        this.idx.push(q-m-2,q-m-1,q,q-m-2,q,q-1)
      }
    }
  }
  ring(kind,r1,y1,r2,y2,start=0,end=tau,n=144,k=1,l=k){
    this.grid(n,1,kind,(u,v)=>{
      const a=start+(end-start)*u,r=v?r2:r1
      return [r*Math.sin(a),v?y2:y1,r*Math.cos(a),a*(r1+r2)*.5,v*Math.hypot(y2-y1,r2-r1),v?l:k]
    })
  }
  box(kind,x,y,z,w,h,d,a=0,k=1){
    const s=Math.sin(a),c=Math.cos(a)
    for(let i=0;i<3;i++)for(let side of [-.5,.5]){
      const sizes=[w,h,d],j=(i+1)%3,l=(i+2)%3
      this.grid(1,1,kind,(u,v)=>{
        const b=[];b[i]=side*sizes[i];b[j]=(u-.5)*sizes[j];b[l]=(v-.5)*sizes[l]
        return [x+c*b[0]+s*b[2],y+b[1],z+c*b[2]-s*b[0],i===0?b[2]:b[0],i===1?b[2]:b[1],k]
      })
    }
  }
  mesh(mat){
    const g=new T.BufferGeometry()
    for(const [name,data,size] of [['position',this.pos,3],['uv',this.uv,2],['detail',this.detail,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size))
    g.setIndex(this.idx);g.computeVertexNormals()
    return new T.Mesh(g,mat)
  }
}
