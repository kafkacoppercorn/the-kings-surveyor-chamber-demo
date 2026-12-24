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
  // Cut several tapered panels from a common waist. All have a rolled
  // outer lip, a lit ridge and a shadowed return a few centimetres behind.
  for(const [a0,a1,fall,slant,bias] of [
    [-1.57,-.56,1.98,.24,-.26],[-.96,-.24,1.48,.61,-.18],
    [-.42,.02,2.1,-.28,-.35],[-.09,.28,2.28,.14,.12],
    [.24,.76,1.68,.37,.31],[.67,1.36,2.47,-.28,.22],
    [1.32,2.16,1.92,-.42,.35],[-1.12,-.05,.74,-.82,-.06],
    [.04,1.22,.75,.73,.02]]){
    b.grid(9,8,robe,(u,v,i,j)=>{
      const q=[0,.012,.036,.105,.35,.59,.79,.96,1][j]
      const f=[0,.01,.04,.16,.44,.68,.86,.96,.99,1][i]
      const a=a0+(a1-a0)*f+bias*(1-q)
      const y=3.12-.13*cos(a*3)-(1-q)*(fall+slant*(f-.5)+.07*sin(f*PI))
      const hem=[-.11,-.01,.021,.031,.042,.044,.035,0,-.045][j]
      const crease=[-.12,-.04,0,.03,.067,.05,.024,0,-.03,-.08][i]
      const r=1.147-y*.164+hem+crease+(fall<1?.079:0)
      const shade=[.37,.52,.78,1,1.09,1,.97,.74,.56,.27][i]*[.28,.44,.86,1,1,1,.99,.73,.38][j]
      return [r*sin(a),y,r*.9*cos(a),f,q,shade]
    })
  }
  // Fitted bodice, a scalloped waist and high collar.
  profile(robe,[[3.095,.665,.61,0,0,.24],[3.107,.764,.685,0,0,.47],[3.16,.775,.697],[3.44,.535,.44],[3.64,.52,.45],[3.93,.62,.56,0,.04],[4.18,.67,.59,0,.04],[4.46,.72,.44],[4.58,.65,.36],[4.77,.25,.24],[4.79,.16,.17]],
    (a,v,j)=>[j<3?-.147*cos(a*3)-.021*max(0,cos(a)):0,.014*sin(8*a+v*2),1])
  profile(skin,[[4.53,.28,.26],[4.83,.21,.205],[5.16,.237,.24,0,.02,.69]])
  // Mantle with a shaded underside, lifted over the bent right elbow.
  profile(robe,[[3.5,.89,.595,0,0,.18],[3.614,1.053,.714,0,0,.32],[3.718,1.09,.75],[4.21,.973,.61],[4.49,.84,.48],[4.57,.69,.42],[4.72,.35,.29],[4.8,.22,.21]],
    (a,v)=>[max(0,1.23-1.69*v)*(.456*cos(a)+.19*cos(2*a+.53)+.07*sin(3*a)),.022*sin(a*7+v),.93+.09*cos(5*a),0,.072*max(0,-sin(2*a))*(1-v)])
  // Heavy back cloth, hanging in broad folds.
  b.grid(72,10,robe,(u,v)=>{
    const a=1.02+u*(tau-2.04),wave=cos(a*10+v)
    const r=1.11-.34*v+.068*wave-.29*pow(v,5)
    return [sin(a)*r,4.52*v+(1-v)*(.49+.3*sin(6*a)+.17*wave),cos(a)*r-.083,u,v,.82+.21*wave]
  })
  // Gather the back at the shoulders instead of ending in a straight rim.
  for(let i=0;i<8;i++){
    const a=PI+(i-3.5)*.371
    stroke(robe,Array.from({length:7},(_,j)=>{
      const v=j/6,r=1.11-.38*v-.21*pow(v,4),b=a+.085*sin(v*4+i)
      return [r*sin(b),.74+.28*sin(i)+v*(3.74-.28*sin(i)),r*cos(b)-.064,.018+.16*sin(v*PI)]
    }),.86,8)
  }
  stroke(robe,[[-.82,3.54,.21,.28],[-.79,3.88,.05,.31],[-.65,4.33,0,.22]])
  stroke(robe,[[.68,4.3,.08,.23],[.81,3.94,.09,.26],[.92,3.56,.19,.25],[1.08,3.25,.41,.275],[1.24,2.98,.56,.27],[1.23,2.99,.55,.165,.165,.43]])
  // Draped sleeve falls well below the arm on the lamp side.
  for(const side of [-1,1]){
    b.grid(36,7,robe,(u,v,i,j)=>{
      const a=u*tau,fold=cos(5*a+v)
      const bottom=side<0?1.91-.33*sin(a)+.16*cos(a):1.66+.46*cos(a)
      const q=[0,.025,.08,.25,.5,.75,.95,1][j]
      const x=side<0?-.89+.22*q:.72+.333*q
      const size=(j===0?.73:1)*((side<0?.342:.29)-q*.081+.03*fold)
      return [x+sin(a)*size,bottom*(1-q)+(side<0?3.67:3.13-.135*sin(a))*q,.27+cos(a)*size*1.31+(side<0?.29:.081)*q,u,v,(j===0?.38:.93)+.12*fold]
    })
  }
  stroke(robe,[[-.86,3.53,.19,.26],[-.81,3.58,.48,.249],[-.6,3.59,.76,.202],[-.39,3.62,.88,.157]])
  stroke(trim,[[-.48,3.62,.85,.182],[-.39,3.63,.88,.176],[-.36,3.63,.89,.16]])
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
    const y=b.pos[i+1]-5.28,z=b.pos[i+2],a=.216*max(0,min(1,(y+1.02)*1.6))
    b.pos[i]*=.869
    b.pos[i+1]=5.28+cos(a)*y-sin(a)*z
    b.pos[i+2]=.04+sin(a)*y+cos(a)*z
  }
  for(let i=0;i<b.pos.length;i+=3){
    const x=b.pos[i],y=b.pos[i+1]
    if(x>1.18)b.pos[i]=1.18+.69*(x-1.18)
    if(y<3.6&&y>2.42&&x>1.18)b.pos[i+2]*=.912
  }
  const mesh=b.mesh(mat)
  carveShadows(mesh.geometry)
  return mesh
}

function head(profile,stroke,oval){
  profile(skin,[[4.945,.08,.095,0,.215],[5.02,.207,.19,0,.125],[5.17,.303,.268,0,.081],[5.32,.338,.312,0,.04],[5.46,.349,.32,0,.034],[5.65,.315,.302],[5.79,.267,.218],[5.87,.02,.02]],
    (a,v,j)=>[0,0,j===3?.67:1.04,0,.065*max(0,cos(a))*(1-v)])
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
        path.push([s*(.215+.188*sin(PI*v)+.048*sin(17*v+t)+.257*v),
          5.79-v*(1.32-.171*sin(i*2)),.24-i*.135-.19*sin(PI*v)+.432*v*v+.07*sin(15*v+i),j===16?.018:r])
      }
      stroke(locks,path,.93+.06*i,8)
    }
  }
  stroke(skin,[[-.097,5.154,.371,.008],[0,5.15,.393,.032],[.097,5.154,.371,.008]])
  stroke(cut,[[-.101,5.166,.379,.005],[0,5.169,.409,.01],[.101,5.166,.379,.005]])
  // Concentric twists are mostly seen as a silhouette from above.
  for(let side of [-1,1]){
    stroke(locks,Array.from({length:72},(_,i)=>{
      const v=i/71,r=.042+.359*v,t=side*PI+7.61*v
      return [r*cos(t),5.97-.209*v*v+.016*sin(14*t),-.071+1.052*r*sin(t),.047+.019*v]
    }),1.06,8)
    for(let i=0;i<3;i++){
      stroke(locks,Array.from({length:14},(_,j)=>{
        const v=j/13
        return [side*(.064+.133*i+.085*sin(v*PI)+.019*sin(v*10+i)),5.84-1.42*v,-.24-.196*sin(v*PI)-.116*v,(1.-v*.86)*.144]
      }),.89+.065*i,8)
    }
  }
  profile(trim,[[5.615,.451,.491,0,-.046],[5.674,.462,.506,0,-.046],[5.75,.436,.481,0,-.046]],
    a=>[-.054*cos(a),0,1])
  for(let i=0;i<22;i++){
    const a=i*tau/22
    oval(trim,.419*sin(a),5.767-.056*cos(a),.455*cos(a)-.05,.052,.11,.056,i%2?.83:1,6)
  }
}
