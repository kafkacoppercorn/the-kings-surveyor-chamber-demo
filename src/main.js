import * as T from '../vendor/three.module.min.js'
import {machine,shot,dissolve,rad,clamp,views} from './motion.js'
import {createRender} from './render.js'
import {room} from './room.js'
import {statue} from './statue.js'
import {panel} from './panel.js'

const canvas=document.querySelector('canvas')
const {scene,camera,mat,wet,renderer,draw,settings,resize}=createRender(canvas)
const {walls,lift,water,curtain,obstacles}=room(mat,wet)
lift.add(statue(mat))
scene.add(walls,lift,water,curtain)
const lantern=new T.Vector3(),keys=new Set()
let t=0,time=0,waterTime=0,state=machine(0),eye=shot(0,state)
let tour=true,frozen=false,drive=0,ride=false,inspecting=false,view=null,saved=null
let preview=false
function snapshot(){
  return {t,time,waterTime,state:{...state},eye:{...eye},drive,ride,tour,frozen,view}
}
function restore(s){
  ;({t,time,waterTime,state,eye,drive,ride,tour,frozen,view}=s)
}
function seek(at){
  t=time=waterTime=at
  state=machine(t);eye=shot(t,state)
  drive=0;tour=false;ride=false;view=at
}
function free(){tour=false;view=null}
function follow(restart=false){
  if(restart||t>=35.14)seek(0)
  drive=0;ride=false;tour=true;frozen=false;view=null
}
function toggle(){
  keys.clear()
  preview=false
  inspecting=!inspecting
  ui.show(inspecting)
  if(!inspecting)canvas.focus()
}
const ui=panel({
  frozen:()=>frozen,view:()=>view,saved:()=>saved!==null,
  running:()=>preview,
  preview(){
    if(!preview){
      saved??=snapshot()
      follow()
    }
    preview=!preview
  },
  pause(){frozen=!frozen},
  jump(at){saved??=snapshot();preview=false;seek(at)},
  close:toggle,
  back(){restore(saved);saved=null;toggle()},
  here(){free();saved=null;toggle()}
},settings,resize)

addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
  const k=e.code
  if(k==='KeyB'||(inspecting&&k==='Escape')){toggle();return}
  if(k==='KeyP'){frozen=!frozen;ui.update();return}
  if(k==='KeyR'||k==='KeyC'){
    if(inspecting)toggle()
    follow(k==='KeyR');saved=null
    return
  }
  if(inspecting)return
  if(k==='KeyE'){
    free()
    drive=drive?-drive:(state.level>8||t>=27.69&&state.level>0)?-1:1
  }
  if(k==='Space'){
    e.preventDefault()
    if(tour&&!ride)drive=t>=27.69?-1:1
    free();ride=!ride
  }
  if(/^(Key[WASDQF]|Arrow)/.test(k))free()
  keys.add(k)
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>keys.clear())
canvas.onpointerdown=e=>{
  if(inspecting)return
  free();canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
  if(canvas.hasPointerCapture(e.pointerId)&&!inspecting){
    eye.a-=e.movementX*.18
    eye.p=clamp(eye.p-e.movementY*.18,-90,89)
  }
}

// Free play keeps mechanical travel continuous across the film's edits.
// Interpolate remaining travel, so manual takeover never snaps the lift.
function runLift(dt){
  const y=state.level,a=state.turn,up=drive>0
  // In the footage the spill is still running throughout the descent.
  // Fade only as the shrine settles into the lowest part of its travel.
  const wake=up||y>1.3?1:-1
  state.light=clamp(state.light+wake*dt*.35)
  state.flow=clamp(state.flow+wake*dt*.77)
  state.level=clamp(y+drive*.61*dt,0,9.12)
  const target=up?-180:0
  state.turn+=(target-a)*clamp(.61*dt/Math.max(.06,up?9.12-y:y))
  if(ride){
    const d=(state.turn-a)*rad
    eye.y+=state.level-y;eye.a+=state.turn-a
    const {x,z}=eye
    eye.x=x*Math.cos(d)+z*Math.sin(d)
    eye.z=z*Math.cos(d)-x*Math.sin(d)
  }
}
function navigate(dt){
  const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
  eye.a+=axis('ArrowLeft','ArrowRight')*75*dt
  eye.p=clamp(eye.p+axis('ArrowUp','ArrowDown')*75*dt,-90,89)
  const a=eye.a*rad,speed=keys.has('ShiftLeft')||keys.has('ShiftRight')?5.8:2.55
  const step=dt*speed
  const f=axis('KeyW','KeyS'),s=axis('KeyD','KeyA'),rise=axis('KeyF','KeyQ')
  const h=step/Math.max(1,Math.hypot(f,s))
  const old={...eye}
  eye.x+=h*(s*Math.cos(a)-f*Math.sin(a))
  eye.z-=h*(f*Math.cos(a)+s*Math.sin(a))
  eye.y+=step*rise
  const surface=state.level+.23
  // Under the channel, the last bit of air eventually disappears.
  // Slide out past the nearer side before the rising pool meets it.
  if(old.y<8.76&&eye.z< -4.1){
    const side=2.46*clamp((surface-6.5)/1.2)
    if(Math.abs(eye.x)<side){
      if(old.z>=-4.1)eye.z=-4.1
      else {
        eye.x=old.x<0?-side:side
        eye.z=Math.max(eye.z,-Math.sqrt(9.17**2-side**2))
      }
    }
  }
  // A flying first-person observer, with limits on the shell and figure.
  // Keep the eye on the correct side of the solid upper gallery.
  const r=Math.hypot(eye.x,eye.z)
  const inside=eye.y<9.58&&old.y<9.58
  const far=inside?9.17:13.33
  const near=old.y-state.level<6.2?1.98:0
  const bound=clamp(r,near,far)
  if(bound!==r){
    eye.x=bound*(r?eye.x/r:Math.sin(a));eye.z=bound*(r?eye.z/r:Math.cos(a))
  }
  const ceiling=13.15+7.53*Math.sqrt(1-(bound/14)**2)-.35
  const inDeck=eye.z< -4.19&&bound>=4.69&&Math.abs(eye.x)<2.36
  const stair=clamp(Math.ceil((bound-4.33)/.445),0,7)*.30
  let floor=Math.max(stair+.23,surface)
  // Stop a straight descent above the crown. The radial guard only
  // applies once the observer has already passed outside its silhouette.
  if(bound<1.98)floor=state.level+6.38
  // Rise smoothly enough to cross the thin rail without a bar filling
  // the lens. Avoid snapping the observer to the deck while underneath.
  function clearance(radius,height){
    const u=clamp((1.1-Math.abs(bound-radius))/.82)
    floor=Math.max(floor,height*u+(1-u)*floor)
  }
  clearance(4.05,state.level+1.42)
  clearance(5.58,2.88)
  clearance(7.45,3.8)
  if(bound>9.17)floor=Math.max(floor,9.65)
  if(inDeck&&old.y<8.76)eye.y=Math.min(eye.y,8.52)
  if(old.y>=8.76){
    const x=Math.abs(eye.x)
    const wall=clamp((.98-Math.abs(x-2))/.72)*clamp((3.3-Math.abs(eye.z+6.75))/.81)
    if(inDeck)floor=Math.max(floor,9.66)
    if(wall)floor=Math.max(floor,9.66+.84*wall)
    // At a steep edge, clear its top before moving forward.
    const limit=old.y+Math.max(3.2,speed)*dt
    if(floor>limit&&floor>surface+.01){
      eye.x=old.x;eye.z=old.z
      eye.y=limit
      return
    }
  }
  eye.y=clamp(eye.y,floor,ceiling)
  // Slide along the posts and lintels in their local box coordinates.
  for(const b of obstacles){
    const dx=eye.x-b.x,dz=eye.z-b.z
    const u=b.c*dx-b.s*dz,v=eye.y-b.y,t=b.s*dx+b.c*dz
    const du=b.u-Math.abs(u),dv=b.v-Math.abs(v),depth=b.t-Math.abs(t)
    if(Math.min(du,dv,depth)<=0)continue
    const side=v<0?-1:1
    if(dv<=Math.min(du,depth)&&eye.y+side*dv>=floor)eye.y+=side*dv
    else if(du<=depth){
      eye.x+=b.c*(u<0?-du:du);eye.z-=b.s*(u<0?-du:du)
    }else{
      eye.x+=b.s*(t<0?-depth:depth);eye.z+=b.c*(t<0?-depth:depth)
    }
  }
}
function update(dt){
  if(!frozen){
    time+=dt;waterTime+=dt*settings.speed
    if(tour&&(!inspecting||preview)){
      t=Math.min(t+dt,35.14);state=machine(t);eye=shot(t,state)
      if(t>=35.14){
        free();preview=false
        if(inspecting)ui.update()
      }
    }else if(drive&&!inspecting)runLift(dt)
  }
  if(!tour&&!inspecting&&(keys.size||drive&&!frozen))navigate(dt)
}
function render(){
  const mix=tour&&dissolve(t)
  if(mix){
    renderView(mix.to.state,mix.to.eye,true,0)
    renderView(mix.from.state,mix.from.eye,false,mix.weight)
  }else renderView(state,eye,false,0)
}
function renderView({level,turn,light,flow},pose,second,weight){
  lift.rotation.y=turn*rad;lift.position.y=water.position.y=level
  lift.localToWorld(lantern.set(-.05,3.94,1))
  camera.position.set(pose.x,pose.y,pose.z)
  camera.rotation.set(pose.p*rad,pose.a*rad,0,'YXZ')
  draw({level,light:light*settings.gold,flow,lamp:lantern,time,waterTime,weight},second)
}
// A gallery link starts on the exact frozen comparison frame.
const requested=new URLSearchParams(location.hash.slice(1)).get('shot')
if(Object.hasOwn(views,requested)){seek(+requested);frozen=true}

let last=performance.now()
function frame(now){
  update(clamp((now-last)/1000,0,.1));render();last=now
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
// Deterministic capture and inspection for the paired images.
window.study={seek(at){seek(at);frozen=true;render()},renderer,snapshot}
