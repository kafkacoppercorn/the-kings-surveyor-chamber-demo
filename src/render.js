import * as T from '../vendor/three.module.min.js'
const vertexShader=`
attribute vec2 detail;
varying vec3 P,N,L;
varying vec2 D,U;
void main(){
 P=(modelMatrix*vec4(position,1.)).xyz;
 N=mat3(modelMatrix)*normal;
 L=position;D=detail;U=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const fragmentShader=`
varying vec3 P,N,L;
varying vec2 D,U;
uniform float time,level,light,flow;
uniform vec3 lamp;
void main(){
 float id=floor(D.x+.5),r=length(P.xz);
 vec3 c=vec3(.18,.28,.27)*D.y;
 if(id==1.||id==4.) c=vec3(.34,.44,.32)*D.y;
 if(id==2.) c=vec3(.11,.15,.19);
 if(id==3.||id==5.) c=vec3(.21,.21,.23);
 if(id==6.) {if(flow<.01)discard;c=vec3(.27,.53,.53);}
 if(id==7.||id==8.)c=vec3(.05,.18,.23);
 if(id==8.&&r<1.6)c=vec3(.3,.72,.72);
 if(id>=9.)c=vec3(.54,.29,.26)*(.8+.4*normalize(N).y);
 c+=vec3(.8,.40,.09)*light/(1.+distance(P,lamp)*distance(P,lamp)*.36);
 if(id>=9.){
  vec3 n=normalize(N), l=lamp-P;
  float m=length(l),d=dot(n,normalize(l));
  float top=dot(n,normalize(vec3(.25,1.,.32)));
  float warmth=.17+.3*top+.27*max(d,0.)+.61/(1.+m*m*.67);
  float oc=D.y;
  if(id==11.)oc*=.78;
  if(id==12.)oc*=.49;
  if(id==14.)oc*=.28;
  if(id==15.)oc*=1.08;
  vec3 dark=mix(vec3(.03,.066,.094),vec3(.39,.58,.49),clamp(.24+.63*top+.18*n.z,0.,1.))*oc;
  c=mix(vec3(.17,.085,.20),vec3(.75,.24,.25),smoothstep(.0,.54,warmth*oc));
  c=mix(c,vec3(1.,.83,.43),smoothstep(.47,1.14,warmth*oc));
  c+=vec3(.22,.2,.17)*pow(max(top,0.),6.)*oc;
  if(id==13.)c=vec3(1.7,1.18,.44);
  c=mix(dark,c,light);
 }
 gl_FragColor=vec4(c,1.);
}`
export function createRender(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:false})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(66.5,16/9,.035,65)
  const uniforms={}
  for(const key of ['level','time','flow','light','lamp'])uniforms[key]={value:0}
  const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,side:T.DoubleSide})
  function resize(){
    camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
    renderer.setSize(innerWidth,innerHeight,false)
  }
  resize();addEventListener('resize',resize)
  return {scene,camera,mat,renderer,draw(args){
    for(const key in args)uniforms[key].value=args[key]
    renderer.render(scene,camera)
  }}
}
