import * as T from '../vendor/three.module.min.js'
import {stone} from './stone.js'
import {vertexShader,fragmentShader} from './surfaces.js'

export const defaults={
  relief:1,patina:1,occlusion:1,facets:1,gold:1,pool:1,foam:1,fall:1,
  haze:1,speed:1,glare:1,mask:1,scan:1,coarse:1,bleed:1,grain:1
}
// Evaluate visibility once per screen corner. The cage and fingers sit
// within 0.3 units of the flame. More distant occluders should hide it.
const projection=`
uniform sampler2D depths;
uniform vec3 source;
varying vec2 v;
varying float lit;
void main(){
 v=uv;
 float z=texture2D(depths,source.xy).r;
 float distanceToStone=.035*65./(65.-z*(65.-.035));
 float margin=min(min(source.x,source.y),min(1.-source.x,1.-source.y));
 lit=step(0.,source.z)*smoothstep(-.46,-.26,distanceToStone-source.z)*smoothstep(-.02,.12,margin);
 gl_Position=vec4(position.xy,0.,1.);
}`
const display=`
uniform sampler2D frame,alternate;
uniform float weight;
uniform vec2 size;
uniform vec3 source;
uniform float time,light,glare,mask,scan,bleed,grain,aperture;
varying vec2 v;
varying float lit;
void main(){
 vec2 d=1./size;
 vec3 c=texture2D(frame,v).rgb;
 vec3 b=texture2D(frame,v+d*vec2(.91,.42)).rgb+
        texture2D(frame,v+d*vec2(-.91,-.42)).rgb+
        texture2D(frame,v+d*vec2(-.42,.91)).rgb+
        texture2D(frame,v+d*vec2(.42,-.91)).rgb;
 c=mix(c,b*.25,.31*bleed);
 vec2 delta=(v-source.xy)*vec2(size.x/size.y,1.);
 float radius=dot(delta,delta);

 float glow=light*glare*lit*aperture;
 radius*=max(.86,source.z*.165);
 c+=glow*(vec3(.34,.126,.012)*exp(-radius*585.)+vec3(.073,.021,.036)*exp(-radius*8.));
 c+=glow*vec3(.12,.078,.003)*exp(-radius*1000.);
 if(weight>0.)c=mix(c,texture2D(alternate,v).rgb,weight);
 vec2 cell=v*vec2(180.*size.x/size.y,135.);
 vec3 phosphor=cos(6.283185*cell.x+vec3(-.84,0.,.84));
 c*=1.+mask*.148*phosphor;
 c*=1.+scan*.199*cos(6.283185*cell.y);
 float noise=fract(52.982*fract(dot(gl_FragCoord.xy+floor(time*18.),vec2(.06711,.005837))));
 c+=(noise-.5)*grain*.024;
 gl_FragColor=vec4(c,1.);
}`
export function createRender(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:false})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(66.5,16/9,.035,65)
  const target=new T.WebGLRenderTarget(800,450)
  target.depthTexture=new T.DepthTexture(800,450)
  const alternate=new T.WebGLRenderTarget(1,1)
  const settings={...defaults}
  const uniforms={}
  for(const [key,value] of Object.entries({...defaults,level:0,time:0,waterTime:0,flow:0,light:0,lamp:0,stone:stone(),
    alternate:alternate.texture,weight:0,aperture:1,depths:target.depthTexture,frame:target.texture,size:new T.Vector2(),source:new T.Vector3()}))uniforms[key]={value}
  const surface={vertexShader,fragmentShader,uniforms,side:T.DoubleSide}
  const mat=new T.ShaderMaterial(surface)
  const wet=new T.ShaderMaterial({...surface,transparent:true,depthWrite:false,forceSinglePass:true})
  const screen=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:projection,
    fragmentShader:display
  }))
  screen.frustumCulled=false
  const orthographic=new T.OrthographicCamera()
  function resize(){
    camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
    renderer.setSize(innerWidth,innerHeight,false)
    const h=settings.coarse?360:innerHeight,w=Math.round(camera.aspect*h)
    target.setSize(w,h)
    uniforms.size.value.set(w,h)
  }
  resize();addEventListener('resize',resize)
  return {scene,camera,mat,wet,renderer,settings,resize,draw(args,second){
    for(const key in settings)uniforms[key].value=settings[key]
    for(const key in args)uniforms[key].value=args[key]
    if(second){
      alternate.setSize(target.width,target.height)
      renderer.setRenderTarget(alternate)
      renderer.render(scene,camera)
      return
    }
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    // The top of the lantern is bronze. The bright panes face outwards.
    const p=uniforms.source.value.copy(camera.position).sub(args.lamp).normalize()
    uniforms.aperture.value=1-.92*Math.max(0,p.y)**2
    p.copy(args.lamp).applyMatrix4(camera.matrixWorldInverse)
    const z=-p.z
    p.applyMatrix4(camera.projectionMatrix)
    p.set(p.x*.5+.5,p.y*.5+.5,z)
    renderer.setRenderTarget(null)
    renderer.render(screen,orthographic)
  }}
}
