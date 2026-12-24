import * as T from '../vendor/three.module.min.js'
import {machine,shot,rad,clamp} from './motion.js'
import {createRender} from './render.js'
import {room} from './room.js'
import {statue} from './statue.js'
const canvas=document.querySelector('canvas')
const {scene,camera,mat,renderer,draw}=createRender(canvas)
const [walls,lift,water]=room(mat)
lift.add(statue(mat))
scene.add(walls,lift,water)
const lantern=new T.Vector3()
let t=0,time=0,state=machine(0),eye=shot(0,state),tour=true,frozen=false,drive=0,ride=false
function seek(at){
  t=time=at;state=machine(t);eye=shot(t,state)
  drive=0;tour=false;ride=false
}
const keys=new Set()
function free(){tour=false}
addEventListener('keydown',e=>{
  if(e.repeat)return
  keys.add(e.code)
  if(e.code==='KeyR'){seek(0);tour=true;frozen=false}
  if(e.code==='KeyE'){free();drive=drive?-drive:state.level>8?-1:1}
  if(e.code==='Space'){free();ride=!ride}
  if(e.code==='KeyP')frozen=!frozen
  if(/^(Key[WASDQF]|Arrow)/.test(e.code))free()
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>keys.clear())
canvas.onpointerdown=e=>{free();canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{
  if(e.buttons){eye.a-=e.movementX*.18;eye.p=clamp(eye.p-e.movementY*.18,-90,89)}
}
function update(dt){
  if(!frozen){
    time+=dt
    if(tour){
      t=Math.min(t+dt,35.14);state=machine(t);eye=shot(t,state)
      if(t>=35.14)free()
    }else if(drive){
      const y=state.level,a=state.turn
      state.light=clamp(state.light+drive*dt*.3)
      state.flow=clamp(state.flow+drive*dt*.7)
      state.level=clamp(y+drive*.61*dt,0,9.12)
      state.turn=-5-175*state.level/9.12
      if(ride){
        const d=(state.turn-a)*rad
        eye.y+=state.level-y;eye.a+=state.turn-a
        ;[eye.x,eye.z]=[eye.x*Math.cos(d)+eye.z*Math.sin(d),eye.z*Math.cos(d)-eye.x*Math.sin(d)]
      }
    }
  }
  if(tour)return
  const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
  eye.a+=axis('ArrowLeft','ArrowRight')*75*dt
  eye.p=clamp(eye.p+axis('ArrowUp','ArrowDown')*75*dt,-90,89)
  const a=eye.a*rad,step=dt*(keys.has('ShiftLeft')?6:2.6)
  const f=step*axis('KeyW','KeyS'),s=step*axis('KeyD','KeyA')
  eye.x+=s*Math.cos(a)-f*Math.sin(a)
  eye.z-=f*Math.cos(a)+s*Math.sin(a)
  eye.y+=step*axis('KeyF','KeyQ')
}
function render(){
  const {level,turn,light,flow}=state
  lift.rotation.y=turn*rad;lift.position.y=water.position.y=level
  lift.localToWorld(lantern.set(-.05,3.94,1))
  camera.position.set(eye.x,eye.y,eye.z)
  camera.rotation.set(eye.p*rad,eye.a*rad,0,'YXZ')
  draw({level,light,flow,lamp:lantern,time})
}
let last=performance.now()
function frame(now){
  update(clamp((now-last)/1000,0,.1));render();last=now
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
window.study={seek(at){seek(at);frozen=true;render()},renderer}
