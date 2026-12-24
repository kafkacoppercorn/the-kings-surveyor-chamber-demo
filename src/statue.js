import {Vector3} from '../vendor/three.module.min.js'
import {Batch,tau} from './mesh.js'
import {carveShadows} from './shadows.js'
const {cos,sin,PI,abs,pow,max,min}=Math
const robe=9,skin=10,locks=11,bronze=12,glass=13,cut=14,trim=15

// All profiles are in the moving shrine's coordinates. The 4th and 5th
// numbers in a stroke are the radii of a section across the stroke.
export function statue(mat){
  const b=new Batch()
  function stroke(id,path,k=1,n=10){
    const p=path.map(([x,y,z])=>new Vector3(x,y,z))
    let right=new Vector3(1,0,0),front
    b.grid(n,path.length-1,id,(u,v,i,j)=>{
      if(!i){
        const t=p[min(p.length-1,j+1)].clone().sub(p[max(j-1,0)]).normalize()
        if(abs(t.dot(right))>.97)right.set(0,0,1)
        front=right.clone().cross(t).normalize()
        right=t.clone().cross(front)
      }
      const [,,,rx,rz=rx,shade=1]=path[j]
      const a=u*tau
      return [...p[j].clone().addScaledVector(right,rx*sin(a)).addScaledVector(front,rz*cos(a)).toArray(),u,v,k*shade]
    })
  }
  function oval(id,x,y,z,w,h,d,k=1,n=12){
    stroke(id,Array.from({length:9},(_,j)=>{
      const a=j*PI/8-PI/2
      return [x,y+h*sin(a),z,w*cos(a),d*cos(a)]
    }),k,n)
  }
  function profile(id,rows,fn=()=>{},n=48){
    b.grid(n,rows.length-1,id,(u,v,i,j)=>{
      const a=(u-.5)*tau
      const [y,rx,rz,cx=0,cz=0,shade=1]=rows[j]
      const [dy=0,dr=0,k=1,dx=0,dz=0]=fn(a,v,j)||[]
      return [cx+dx+(rx+dr)*sin(a),y+dy,cz+dz+(rz+dr)*cos(a),u,v,k*shade]
    })
  }
  // Weighted skirt. A few deep hanging ridges shadow the shallow pleats.
  const pleat=(a,v)=>pow((1+cos(12*a+sin(5*a+.6)+.58*v+sin(a*3+v)))*.5,2)
  profile(robe,[[-.23,.99,.9,.03,-.05,.64],[.08,1.02,.92],[.7,.96,.85],[1.5,.87,.76],[2.28,.665,.61],[2.91,.555,.46],[3.3,.51,.4]],
    (a,v)=>[0,(pleat(a,v)-.3)*(.17-.08*v),.64+.42*pleat(a,v)+.07*sin(5*a)],112)
  // Overlapping asymmetric skirt panels. Compressed strips at the hem
  // form the shaded returns, and keep the edges readable from below.
  for(const [a0,a1,fall,slant] of [[-.94,.05,1.45,-.66],[.12,1.45,1.14,.62],[-.16,.41,2.4,-.17],[-1.88,-.75,2,.47],[1.19,2.4,1.9,-.35],[-.48,.01,2.05,.85]]){
    b.grid(18,6,robe,(u,v,i,j)=>{
      const q=[0,.03,.08,.28,.6,.87,1][j]
      const a=a0+(a1-a0)*u+.17*(1-q)*sin(2*a0)
      const y=2.78-.24*cos(a*3)-(1-q)*(fall+slant*(u-.5)+.1*cos(u*PI))
      const groove=sin(10*a+q+.4)
      const r=1.14-y*.152+.044*groove+.023*cos(a*17)+[ -.09,0,.03,.03,.05,.04,0 ][j]
      return [r*sin(a),y,r*.9*cos(a),u,v,[.36,.55,.88,1,1,.86,.64][j]*(.92+.1*groove)]
    })
  }
  // Fitted bodice, a scalloped waist and high collar.
  profile(robe,[[2.78,.61,.535,0,0,.45],[2.819,.752,.66],[3.01,.727,.637],[3.4,.51,.415],[3.64,.52,.45],[3.93,.62,.56,0,.04],[4.18,.67,.59,0,.04],[4.46,.72,.44],[4.58,.65,.36],[4.77,.25,.24],[4.79,.16,.17]],
    (a,v,j)=>[j<3?-.205*cos(a*3)-.07*max(0,cos(a)):0,.014*sin(8*a+v*2),1])
  profile(skin,[[4.53,.28,.26],[4.83,.21,.205],[5.16,.237,.24,0,.02,.69]])
  // Mantle with a shaded underside, lifted over the bent right elbow.
  profile(robe,[[3.88,.84,.59,0,0,.4],[3.91,.99,.67],[3.98,1.01,.68],[4.25,.95,.58],[4.49,.84,.48],[4.57,.69,.42],[4.72,.35,.29],[4.8,.22,.21]],
    (a,v)=>[pow(1-v,1.8)*(.44*cos(a)+.11*sin(3*a)-.09*sin(a)),.021*sin(a*7+v),.96+.06*cos(5*a)])
  // Heavy back cloth, hanging in broad folds.
  b.grid(58,7,robe,(u,v)=>{
    const a=1.02+u*(tau-2.04),wave=cos(a*10+v)
    const r=1.11-.36*v+.07*wave
    return [sin(a)*r,4.27*v+(1-v)*(.49+.3*sin(6*a)+.17*wave),cos(a)*r-.11,u,v,.79+.16*wave]
  })
  stroke(robe,[[-.82,3.54,.21,.28],[-.79,3.88,.05,.31],[-.65,4.33,0,.22]])
  stroke(robe,[[.68,4.3,.08,.23],[.81,3.94,.09,.26],[.92,3.56,.19,.25],[1.08,3.25,.41,.275],[1.24,2.98,.56,.27],[1.23,2.99,.55,.165,.165,.43]])
  // Draped sleeve falls well below the arm on the lamp side.
  for(const side of [-1,1]){
    b.grid(36,7,robe,(u,v,i,j)=>{
      const a=u*tau,fold=cos(5*a+v)
      const bottom=side<0?1.59+.47*sin(a)+.22*cos(a):1.66+.46*cos(a)
      const q=[0,.025,.08,.25,.5,.75,.95,1][j]
      const x=side<0?-.92+.2*q:.82+.28*q
      const size=(j===0?.73:1)*(.306-q*.085+.037*fold)
      return [x+sin(a)*size,bottom*(1-q)+(side<0?3.67:3.26)*q,.24+cos(a)*size*1.35+.18*q,u,v,(j===0?.38:.93)+.12*fold]
    })
  }
  stroke(robe,[[-.86,3.53,.19,.26],[-.81,3.58,.48,.234],[-.6,3.59,.76,.216],[-.39,3.62,.88,.205]])
  stroke(trim,[[-.48,3.62,.85,.233],[-.39,3.63,.88,.226],[-.36,3.63,.89,.16]])
  // Open hand and individually carved fingers.
  stroke(skin,[[1.15,3.11,.48,.135],[1.34,2.86,.68,.117],[1.45,2.74,.81,.149,.081],[1.56,2.66,.89,.139,.058],[1.6,2.65,.91,.057]])
  for(let i=0;i<4;i++){
    const o=(i-1.5)*.064,l=[.19,.25,.28,.245][i]
    stroke(skin,[[1.53+o,2.69,.87-o,.042],[1.6+o,2.63,.94-o,.038],[1.58+o+l*.56,2.59,.97+l*.18-o,.032],[1.55+o+l*.82,2.6,.97+l*.25-o,.01]],1,7)
  }
  stroke(skin,[[1.47,2.75,.88,.068],[1.46,2.7,.99,.06],[1.51,2.7,1.09,.043],[1.54,2.73,1.11,.014]])
  stroke(skin,[[-.45,3.62,.89,.109],[-.26,3.62,.98,.12,.145],[-.1,3.65,1.058,.14,.12],[.032,3.68,1.1,.125,.088]])
  for(let i=0;i<4;i++){
    const o=i*.052
    stroke(skin,[[-.17+o,3.64,1.144-o*.25,.043],[-.08+o,3.71,1.203-o*.33,.039],[o+.015,3.82,1.2-o*.37,.034],[o+.026,3.895-i*.009,1.16-o*.38,.012]],1,7)
  }
  stroke(skin,[[-.31,3.64,.98,.082],[-.265,3.78,1.07,.062],[-.2,3.88,1.084,.022]])
  // Lantern and handle
  for(const [y0,y1,r0,r1,id] of [[3.71,3.77,.137,.2,bronze],[3.77,3.8,.2,.17,bronze],[3.8,4.09,.146,.146,glass],[4.09,4.13,.205,.199,bronze],[4.13,4.2,.18,.042,bronze]]){
    profile(id,[[y0,r0,r0,-.05,1],[y1,r1,r1,-.05,1]],undefined,8)
  }
  for(let i=0;i<6;i++){
    const a=i*tau/6
    b.box(bronze,-.05+.162*sin(a),3.94,1+.162*cos(a),.038,.34,.044,a)
  }
  stroke(bronze,Array.from({length:11},(_,i)=>[-.05+.155*cos(i*PI/10),4.12+.242*sin(i*PI/10),1,.018]),1,6)
  const first=b.pos.length
  head(profile,stroke,oval)
  // Bow the head about the neck. The ends of the curls stay on the cape.
  for(let i=first;i<b.pos.length;i+=3){
    const y=b.pos[i+1]-5.28,z=b.pos[i+2],a=.31*max(0,min(1,(y+1.02)*1.6))
    b.pos[i]*=.9
    b.pos[i+1]=5.28+cos(a)*y-sin(a)*z
    b.pos[i+2]=.04+sin(a)*y+cos(a)*z
  }
  for(let i=0;i<b.pos.length;i+=3){
    const x=b.pos[i],y=b.pos[i+1]
    if(x>1.18)b.pos[i]=1.18+.76*(x-1.18)
    if(y<3.6&&y>2.42&&x>1.18)b.pos[i+2]*=.93
  }
  const mesh=b.mesh(mat)
  carveShadows(mesh.geometry)
  return mesh
}

function head(profile,stroke,oval){
  profile(skin,[[4.945,.08,.095,0,.215],[5.02,.207,.19,0,.125],[5.17,.303,.268,0,.081],[5.32,.338,.312,0,.04],[5.46,.349,.32,0,.034],[5.65,.334,.314],[5.79,.267,.218],[5.87,.02,.02]],
    (a,v,j)=>[0,0,j===3?.79:1,0,.065*max(0,cos(a))*(1-v)])
  oval(locks,0,5.49,-.1,.424,.486,.46,.91,24)
  stroke(skin,[[0,5.24,.386,.033],[0,5.275,.423,.066,.059],[0,5.34,.411,.052],[0,5.47,.347,.066]])
  for(const s of [-1,1]){
    stroke(locks,[[s*.032,5.433,.378,.02],[s*.127,5.47,.368,.032],[s*.239,5.454,.297,.022],[s*.268,5.42,.253,.006]],.75)
    stroke(cut,[[s*.068,5.36,.382,.009],[s*.147,5.353,.37,.017],[s*.222,5.37,.318,.009]],.77)
    stroke(skin,[[s*.052,5.37,.374,.009],[s*.138,5.389,.36,.026],[s*.225,5.389,.305,.011]])
    stroke(locks,[[s*.28,5.25,.165,.076],[s*.265,5.53,.27,.112],[s*.108,5.671,.345,.098],[0,5.72,.35,.075]])
    for(let i=0;i<5;i++){
      const path=[]
      for(let j=0;j<=16;j++){
        const v=j/16,t=i*1.3,r=.042+.039*sin(PI*v)
        path.push([s*(.215+.188*sin(PI*v)+.048*sin(17*v+t)+.242*v),
          5.79-v*(1.38-.24*sin(i*2)),.24-i*.113-.19*sin(PI*v)+.325*v*v+.07*sin(15*v+i),j===16?.018:r])
      }
      stroke(locks,path,.84+.06*i,8)
    }
  }
  stroke(skin,[[-.097,5.154,.371,.008],[0,5.15,.393,.032],[.097,5.154,.371,.008]])
  stroke(cut,[[-.101,5.166,.379,.005],[0,5.169,.409,.01],[.101,5.166,.379,.005]])
  for(let i=0;i<7;i++){
    const x=(i-3)*.094
    stroke(locks,Array.from({length:14},(_,j)=>{
      const a=.43+j*.157
      return [x+.029*sin(j+i),5.48+.472*sin(a)-x*x,.445*cos(a)-.082,.071]
    }),1,8)
  }
  profile(trim,[[5.61,.451,.491,0,-.046],[5.674,.462,.506,0,-.046],[5.75,.436,.481,0,-.046]],
    a=>[-.038*cos(a),0,1])
  for(let i=0;i<22;i++){
    const a=i*tau/22
    oval(trim,.419*sin(a),5.77-.033*cos(a),.455*cos(a)-.05,.052,.11,.056,i%2?.83:1,6)
  }
}
