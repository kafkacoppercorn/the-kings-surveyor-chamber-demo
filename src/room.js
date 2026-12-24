import {Batch,tau} from './mesh.js'
const {sin,cos,PI}=Math
function rail(b,r,y,n,angle,gap,h,kind){
  const lo=angle+gap,hi=angle+tau-gap
  for(const height of [h,h*.67,.08]){
    b.ring(kind,r,y+height-.024,r,y+height+.024,lo,hi)
    b.ring(kind,r-.032,y+height+.024,r+.032,y+height+.024,lo,hi)
  }
  for(let i=0;i<=n;i++){
    const a=lo+(hi-lo)*i/n,w=i%9===0?.077:.036
    b.box(kind,r*sin(a),y+h*.51,r*cos(a),w,h*1.07,w,a)
  }
}
export function room(mat){
  const b=new Batch()
  // Drum and corbelled vault
  b.ring(0,14,-.3,14,12.6)
  b.ring(1,7.44,2.1,14,2.1)
  for(let j=0;j<32;j++){
    const t=j*PI/64,u=(j+1)*PI/64
    b.grid(180,1,2,(x,v)=>{
      const a=x*tau,e=v?u:t,r=14*cos(e)
      return [r*sin(a),12.6+7.5*sin(e),r*cos(a),a*14,e*9]
    })
  }
  // Arcade. Each bay has a through opening with a curved soffit.
  for(let i=0;i<12;i++){
    const a=i*tau/12,s=sin(a),c=cos(a),half=PI/12
    const xyz=(x,y,r,...uv)=>[r*s+x*c,y,r*c-x*s,...uv]
    const spring=6.06, R=1.69
    for(const radius of [9.7,11.54]){
      const z=radius*cos(half),edge=radius*sin(half)
      for(const sign of [-1,1]){
        b.grid(1,1,0,(u,v)=>{
          const x=sign*(R+u*(edge-R)),y=2.1+v*7.3
          return xyz(x,y,z,x,y,.86+.14*u)
        })
      }
      b.grid(24,1,0,(u,v)=>{
        const x=-R*cos(u*PI),y=v?9.4:spring+R*sin(u*PI)
        return xyz(x,y,z,x,y,v?1:.86)
      })
    }
    for(const sign of [-1,1])b.grid(1,1,0,(u,v)=>xyz(sign*R,2.1+v*3.96,(9.7+1.84*u)*cos(half),u*1.68,v*3.96,.68))
    b.grid(24,1,0,(u,v)=>xyz(-R*cos(u*PI),spring+R*sin(u*PI),(9.7+1.84*v)*cos(half),v*1.68,u*PI*R,.58))
    b.grid(20,1,1,(u,v)=>{
      const x=(u*2-1)*half
      return xyz((v?11.54:9.7)*sin(x),9.4,(v?11.54:9.7)*cos(half),u*5,v*1.68)
    })
    for(let side of [-1,1]){
      const x=side*2.08
      b.box(1,s*9.39+c*x,spring,c*9.39-s*x,.87,.16,.22,a)
    }
  }
  b.ring(0,9.35,8.96,9.35,9.14)
  b.ring(1,9.35,9.14,9.72,9.14)
  b.ring(1,11.09,9.4,14,9.4)
  for(let i=0;i<7;i++){
    const r=4.33+i*.445,y=i*.3
    b.ring(0,r,y,r,y+.3,0,tau,144,.53,.9)
    b.ring(1,r,y+.3,r+.445,y+.3,0,tau,144,1,.62)
  }
  b.ring(1,0,-.08,4.33,-.08)
  rail(b,7.45,2.1,144,-.3,.24,1.05,3)
  rail(b,5.7,1.2,110,-.3,.29,1,3)
  // Channel faces -Z
  b.box(4,0,9.08,-7.25,4.1,.64,5.3)
  for(let side of [-1,1])b.box(4,side*1.87,9.84,-7.25,.36,.88,5.3)
  b.box(7,0,9.414,-7.25,1.66,.018,5.3)
  b.grid(1,1,6,(u,v)=>[(u-.5)*1.66,9.42*v,-4.59,u,v])
  const lift=new Batch()
  rail(lift,4.05,0,94,0,.49,.95,5)
  const pool=new Batch()
  pool.ring(8,.001,0,13.95,0)
  return [b.mesh(mat),lift.mesh(mat),pool.mesh(mat)]
}
