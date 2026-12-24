import * as T from '../vendor/three.module.min.js'
import {stone} from './stone.js'
import {vertexShader,fragmentShader} from './surfaces.js'

export const defaults={
  relief:1,patina:1,occlusion:1,facets:1,gold:1,pool:1,foam:1,fall:1,
  haze:1,speed:1,glare:1,mask:1,scan:1,coarse:1,bleed:1,grain:1
}
const display=`
uniform sampler2D frame;
uniform vec2 size;
uniform vec3 source;
uniform float time,light,glare,mask,scan,bleed,grain,level;
varying vec2 v;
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
 float lit=smoothstep(.35,.8,texture2D(frame,source.xy).r)*step(0.,source.z);
 float glow=light*glare*lit;
 c+=glow*(vec3(.256,.098,.005)*exp(-radius*428.)+vec3(.063,.028,.027)*exp(-radius*13.));
 c+=glow*vec3(.055,.014,.006)*exp(-radius*760.);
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
  const settings={...defaults}
  const uniforms={}
  for(const [key,value] of Object.entries({...defaults,level:0,time:0,waterTime:0,flow:0,light:0,lamp:0,stone:stone(),
    frame:target.texture,size:new T.Vector2(),source:new T.Vector3()}))uniforms[key]={value}
  const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,side:T.DoubleSide})
  const screen=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:display
  }))
  screen.frustumCulled=false
  const orthographic=new T.OrthographicCamera()
  function resize(){
    camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
    renderer.setSize(innerWidth,innerHeight,false)
    const h=settings.coarse?450:innerHeight,w=Math.round(camera.aspect*h)
    target.setSize(w,h)
    uniforms.size.value.set(w,h)
  }
  resize();addEventListener('resize',resize)
  return {scene,camera,mat,renderer,settings,resize,draw(args){
    for(const key in settings)uniforms[key].value=settings[key]
    for(const key in args)uniforms[key].value=args[key]
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    const p=uniforms.source.value.copy(args.lamp).project(camera)
    p.set(p.x*.5+.5,p.y*.5+.5,1.-Math.abs(p.z))
    renderer.setRenderTarget(null)
    renderer.render(screen,orthographic)
  }}
}
