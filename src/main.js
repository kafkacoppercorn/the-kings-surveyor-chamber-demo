import * as T from '../vendor/three.module.min.js'
import {machine,shot,dissolve,rad,clamp} from './motion.js'
import {createRender} from './render.js'
import {room} from './room.js'
import {statue} from './statue.js'
import {panel} from './panel.js'

const canvas=document.querySelector('canvas')
const {scene,camera,mat,wet,renderer,draw,settings,resize}=createRender(canvas)
const [walls,lift,water,curtain]=room(mat,wet)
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
  const a=eye.a*rad,step=dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?5.8:2.55)
  const f=axis('KeyW','KeyS'),s=axis('KeyD','KeyA'),rise=axis('KeyF','KeyQ')
  const h=step/Math.max(1,Math.hypot(f,s))
  const old={...eye}
  eye.x+=h*(s*Math.cos(a)-f*Math.sin(a))
  eye.z-=h*(f*Math.cos(a)+s*Math.sin(a))
  eye.y+=step*rise
  // A flying first-person observer, with limits on the shell and figure.
  // Keep the eye on the correct side of the solid upper gallery.
  const r=Math.hypot(eye.x,eye.z)
  const inside=eye.y<9.58&&old.y<9.58
  const far=inside?9.17:13.33
  const near=eye.y-state.level<6.2?1.98:0
  const bound=clamp(r,near,far)
  if(bound!==r){
    eye.x=bound*(r?eye.x/r:Math.sin(a));eye.z=bound*(r?eye.z/r:Math.cos(a))
  }
  const ceiling=13.15+7.53*Math.sqrt(1-(bound/14)**2)-.35
  const inDeck=eye.z< -4.19&&bound>=4.69&&Math.abs(eye.x)<2.36
  const stair=clamp(Math.ceil((bound-4.33)/.445),0,7)*.30
  const surface=state.level+.23
  let floor=Math.max(stair+.23,surface)
  // Rise smoothly enough to cross the thin rail without a bar filling
  // the lens. Avoid snapping the observer to the deck while underneath.
  function clearance(radius,height){
    const u=clamp((1.1-Math.abs(bound-radius))/.82)
    floor=Math.max(floor,height*u+(1-u)*floor)
  }
  clearance(4.05,state.level+1.42)
  clearance(5.72,2.88)
  clearance(7.45,3.8)
  if(bound>9.17)floor=Math.max(floor,9.65)
  if(inDeck){
    if(old.y<8.76&&surface<8.51)eye.y=Math.min(eye.y,8.52)
    else floor=Math.max(floor,Math.abs(eye.x)>1.65?10.5:9.66)
  }
  eye.y=clamp(eye.y,floor,ceiling)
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
let last=performance.now()
function frame(now){
  update(clamp((now-last)/1000,0,.1));render();last=now
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
// Deterministic capture and inspection for the paired images.
window.study={seek(at){seek(at);frozen=true;render()},renderer,snapshot}
