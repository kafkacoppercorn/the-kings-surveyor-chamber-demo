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
// Short returns onto the inner treads, seen edge-on on the left in Stair.
function gateRail(b,a){
  const bar=(r,y,w,h,d)=>b.box(3,r*sin(a),y,r*cos(a),w,h,d,a)
  for(const height of [2.41,2.1,1.28])bar(5.1,height,.066,.059,.97)
  for(let i=0;i<5;i++)bar(4.62+i*.24,1.8,.051,1.31,.051)
}
export function room(mat,wet){
  const b=new Batch()
  const obstacles=[]
  function solid(kind,x,y,z,w,h,d,a=0){
    b.box(kind,x,y,z,w,h,d,a)
    obstacles.push({x,y,z,s:sin(a),c:cos(a),u:w/2+.16,v:h/2+.16,t:d/2+.16})
  }
  // Drum and corbelled vault
  b.ring(0,14,-.3,14,13.15)
  b.ring(1,7.44,2.1,14,2.1)
  b.ring(1,9.68,9.398,11.59,9.398,0,tau,200)
  for(let j=0;j<32;j++){
    const t=j*PI/64,u=(j+1)*PI/64
    b.grid(180,1,2,(x,v)=>{
      const a=x*tau,e=v?u:t,r=14*cos(e)
      return [r*sin(a),13.15+7.53*sin(e),r*cos(a),a*14,e*9]
    })
  }
  // Arcade. Each bay has a through opening with a curved soffit.
  for(let i=0;i<10;i++){
    const a=i*tau/10,s=sin(a),c=cos(a),half=PI/10
    const xyz=(x,y,r,...uv)=>{
      const radius=r/cos(half)
      const z=Math.sqrt(radius*radius-x*x)
      return [z*s+x*c,y,z*c-x*s,...uv]
    }
    const spring=5.75, R=1.93
    for(const radius of [9.7,11.54]){
      const z=radius*cos(half),edge=radius*sin(half)
      for(const sign of [-1,1]){
        b.grid(4,1,0,(u,v)=>{
          const x=sign*(R+u*(edge-R)),y=2.1+v*7.3
          return xyz(x,y,z,x,y,.86+.14*u)
        })
      }
      b.grid(24,1,0,(u,v)=>{
        const x=-R*cos(u*PI),y=v?9.4:spring+R*sin(u*PI)
        return xyz(x,y,z,x,y,v?1:.86)
      })
    }
    for(const sign of [-1,1])b.grid(1,1,0,(u,v)=>xyz(sign*R,2.1+v*3.65,(9.7+1.84*u)*cos(half),u*1.68,v*3.65,.68))
    b.grid(24,1,0,(u,v)=>xyz(-R*cos(u*PI),spring+R*sin(u*PI),(9.7+1.84*v)*cos(half),v*1.68,u*PI*R,.58))
    b.grid(20,1,1,(u,v)=>{
      const x=(u*2-1)*half
      return xyz((v?11.54:9.7)*sin(x),9.4,(v?11.54:9.7)*cos(half),u*5,v*1.68)
    })
    for(let side of [-1,1]){
      const x=side*2.46
      b.box(1,s*9.34+c*x,spring,c*9.34-s*x,1.09,.16,.22,a)
    }
  }
  b.ring(0,9.59,8.96,9.59,9.14)
  b.ring(1,9.59,9.14,9.72,9.14)
  b.ring(1,9.59,8.96,9.72,8.96)
  b.ring(1,11.54,9.4,14,9.4,0,tau,200)
  b.ring(0,11.43,9.4,11.43,9.56)
  b.ring(1,11.43,9.56,11.72,9.56)
  b.ring(0,11.72,9.4,11.72,9.56)
  b.ring(1,11.54,7.96,14,7.96)
  b.ring(0,13.7,2.1,13.7,2.46)
  for(let i=0;i<7;i++){
    const r=4.33+i*.445,y=i*.3
    b.ring(0,r,y,r,y+.3,0,tau,144,.53,.9)
    b.ring(1,r,y+.3,r+.445,y+.3,0,tau,144,1,.62)
  }
  b.ring(1,0,-.08,4.33,-.08)
  rail(b,7.45,2.1,125,-1.67,.17,1.17,3)
  rail(b,5.58,1.2,91,.49,.86,1.22,3)
  for(const a of [-.37,.19,1.35])gateRail(b,a)
  // Freestanding lintel and guide post visible from the stairs.
  for(const gate of [-1.67,1.67]){
    for(const sign of [-1,1]){
      const x=sign*.59
      solid(0,8.1*sin(gate)+x*cos(gate),3.29,8.1*cos(gate)-x*sin(gate),.32,2.38,.54,gate)
    }
    solid(1,8.1*sin(gate),4.45,8.1*cos(gate),1.81,.32,.6,gate)
    solid(3,8.1*sin(gate),5.46,8.1*cos(gate),.09,2.2,.09,gate)
  }
  // Shallow, dark arched opening above the opposite walk.
  b.grid(14,1,3,(u,v)=>[.64+.86*cos(PI*u),9.38+v*(.14+.85*sin(PI*u)),13.88,u,v,.12])
  // Cut the front of the channel to a radius, leaving the two side
  // walls projecting slightly farther than the falling sheet.
  const lip=x=>-Math.sqrt(4.92**2-x*x)
  for(const y of [8.78,9.4]){
    b.grid(40,1,4,(u,v)=>{
      const x=(u-.5)*4.38,z=v?lip(x):-9.72
      return [x,y,z,x,z,1.08]
    })
  }
  for(const sign of [-1,1]){
    b.grid(1,1,4,(u,v)=>{
      const x=sign*2.19,z=u?lip(x):-9.72
      return [x,8.78+v*.62,z,z,.62*v]
    })
    b.box(4,sign*2,9.86,-6.75,.38,.92,4.62)
  }
  b.grid(40,1,4,(u,v)=>{
    const x=(u-.5)*4.38
    return [x,8.78+v*.62,lip(x),x,.62*v,1.14]
  })
  b.grid(18,1,7,(u,v)=>{
    const x=(u-.5)*1.76
    return [x,9.416,v?lip(x):-9.32,u,v]
  })
  const sheet=new Batch()
  sheet.grid(18,1,6,(u,v)=>{
    const x=(u-.5)*1.76
    return [x,9.418*v,lip(x)+.024,u,v]
  })
  for(let i=0;i<2;i++){
    const sign=i===0?1:-1
    solid(1,sign*3.03,9.62,-10.65,.43,.44,2.43)
  }
  const lift=new Batch()
  rail(lift,4.05,0,94,0,.49,.95,5)
  const pool=new Batch()
  pool.ring(8,.001,0,13.95,0)
  // The spill fades up with the lantern. Keep its alpha separate from
  // the depth-writing floor so the far masonry shows through the sheet.
  return {walls:b.mesh(mat),lift:lift.mesh(mat),water:pool.mesh(mat),curtain:sheet.mesh(wet),obstacles}
}
