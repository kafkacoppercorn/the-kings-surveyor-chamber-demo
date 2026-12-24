// Display-referred colour ramps. The art pass works in the same space as
// the measured video values. The last pass supplies the display response.
export const vertexShader=`
attribute vec2 detail;
varying vec3 P,N,L;
varying vec2 D,U;
void main(){
 P=(modelMatrix*vec4(position,1.)).xyz;
 N=mat3(modelMatrix)*normal;
 L=position;D=detail;U=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
export const fragmentShader=`
varying vec3 P,N,L;
varying vec2 D,U;
uniform float time,level,light,flow;
uniform vec3 lamp;
uniform sampler2D stone;
uniform float relief, patina, pool, foam, fall, facets, gold, occlusion, haze;
float sq(float a){return a*a;}
float sat(float a){return clamp(a,0.,1.);}
vec3 stonework(float id,float r){
 bool vault=id==2.;
 bool channel=id==4.;
 // Carry the brick bond separately from the granular stone, so the
 // dark lower edge survives mipmapping when seen across the chamber.
 vec2 scale=vault?vec2(.91,.268):channel?vec2(.98,.45):vec2(.88,.365);
 if(vault)scale.x*=.8;
 vec2 cell=U/scale;
 vec4 m=texture2D(stone,U*.152);
 vec2 weather=texture2D(stone,(P.xz+P.yy)/23.).gb;
 cell+=vec2(m.b-.5,m.a-.5)*vec2(.098,.047);
 cell.x+=.5*mod(floor(cell.y),2.);
 vec2 edge=min(fract(cell),1.-fract(cell));
 float mortar=min(edge.x*2.35,edge.y);
 float chisel=smoothstep(.011,.09,mortar+(m.b-.5)*.09);
 float chip=step(.73,m.a)*.12;
 float stoneValue=.74+.4*m.r+chip+(.36-m.b)*.1;
 float wall=step(13.45,r);
 float under=1.-step(9.4,P.y);
 float rough=max(float(vault),wall*under);
 float seam=mix(1.,stoneValue*mix(1.-(.37+.52*rough),1.,chisel),relief);
 float stain=(weather.g-.5)*patina;
 float moss=smoothstep(.27,.65,weather.r+stain*.37);
 vec3 c;
 if(vault){
   float sky=pow(sat(1.-r/15.),1.34);
   c=mix(vec3(.136,.205,.237),vec3(.47,.67,.39),sky);
   c+=vec3(.24,.125,.11)*sky*sat((level-1.)/8.);
   c*=1.15+stain*.31;
 }else{
   float reach=1.-smoothstep(9.3,12.4,r);
   float lum=reach*(.52+.37*moss)+.17*stain;
   if(id==0.){
     lum*=.56+.34*smoothstep(3.,9.,P.y);
     if(r>13.45)lum=.025+moss*.17;
     if(r>13.45&&P.y>=9.4)lum=.13+.22*moss;
   }
   if(P.y<2.1&&id==0.)lum*=.42;
   if(channel)lum=(.52+.22*moss+.2*stain)*(.54+.46*abs(normalize(N).y));
   if(id==1.&&P.y>9.2)lum=(.55+.28*moss)*(1.-.86*smoothstep(10.7,11.9,r));
   c=mix(vec3(.087,.132,.206),vec3(.325,.557,.275),sat(lum));
   c+=vec3(.04,.04,.05)*(m.g-.5);
   if(id==1.||channel)c+=vec3(.024,.033,.031);
   if(r>13.45&&P.y<9.3)c*=.81;
   c*=mix(1.,D.y,occlusion);
   if(id==0.&&r>9.2&&r<12.5&&D.y<.71)c=vec3(.137,.206,.246);
   if(id==0.&&r>13.45&&P.y>=9.4)c*=1.24;
   if(id==1.&&P.y>9.2)c+=vec3(.022,.095,.082);
   if(channel)c+=vec3(.017,.065,.09)+vec3(.32,.23,.06)*smoothstep(-6.5,-4.4,P.z)*step(2.,level);
   if(channel&&P.y<9.35)c=vec3(.143,.208,.239)*(.52+.28*moss);
   if(r<8.&&P.y<=2.1)c*=vec3(.71,.81,1.02);
   if(channel&&P.y<9.38)c*=.71;
 }
 float reach=distance(lamp,P);
 c+=vec3(.48,.135,.083)*light/(1.+sq(reach*.248));
 return c*seam;
}
vec3 iron(float id){
 if(D.y<.25)return vec3(.022,.025,.048);
 float m=texture2D(stone,P.xz*.08).b;
 float lampSide=1./(1.+sq(distance(P,lamp)*.56));
 if(id==5.)lampSide*=.62;
 return mix(vec3(.07,.105,.15),id==5.?vec3(.41,.364,.194):vec3(.15,.202,.24),m)
       +light*vec3(.48,.04,.12)*lampSide;
}
vec3 ripples(float r){
 vec2 p=P.xz;
 float a=atan(p.y,p.x);
 vec4 f=texture2D(stone,p*.24+vec2(time*.03,-time*.044));
 float stripe=sin(a*4.+time*2.7+r*3.);
 float wave=sin(a*3.-time*2.2+r*4.);
 float e=r+.15*stripe+.095*wave+.19*(f.b-.5);
 float edge=smoothstep(.46,.71,f.a+(f.b-.5)*1.65);
 float m=smoothstep(0.,6.,level);
 vec3 c=mix(vec3(.06,.21,.23),vec3(.026,.079,.119),smoothstep(1.,11.,r));
 c+=pool*vec3(.08,.27,.15)*(1.-m)*(1.-smoothstep(2.,6.,r));
 c+=pool*vec3(.019,.059,.044)*(edge-.46)*1.6;
 c+=vec3(.024,.077,.108)*smoothstep(7.,8.9,level);
 c+=vec3(.38,.178,.04)*light/(1.+sq(distance(P,lamp)*.59));
 float ring=fract((e-time*.69)*.94);
 float wake=1.-smoothstep(1.67,1.96,e);
 float crest=smoothstep(.79,.92,ring)*(1.-smoothstep(1.82,3.2,e))*smoothstep(-.4,.15,stripe+wave);
 float swirl=sat(wake+crest+step(e,1.86)*step(.76,wave)*.87);
 vec3 froth=mix(vec3(.12,.77,.58),vec3(.58,.68,1.),smoothstep(.85,1.6,2.62-e+.42*wave+.7*stripe));
 return mix(c,froth,foam*swirl*(.41+.59*flow));
}
vec3 cascade(float id){
 if(id==7.){
   vec4 rip=texture2D(stone,vec2(P.x,P.z-time*1.95)*vec2(.4,.13));
   return vec3(.046,.18,.234)+fall*flow*vec3(.09,.27,.25)*smoothstep(.72,.86,rip.b);
 }
 if(flow*fall<.01)discard;
 float h=P.y+time*5.;
 vec2 uv=vec2(U.x*.88,h*.03);
 float trail=texture2D(stone,uv+vec2(.13,h*.012)).b;
 float x=uv.x+.021*sin(h*1.6+uv.x*9.)+.033*trail;
 float streak=texture2D(stone,vec2(x,h*.044)).b;
 float stream=trail*.55+streak*.6;
 if(stream<.32+(1.-flow*fall)*.54)discard;
 vec3 c=mix(vec3(.069,.2,.24),vec3(.22,.62,.48),smoothstep(.44,.62,stream));
 return mix(c,vec3(.63,.72,.92),smoothstep(.63,.75,stream));
}
vec3 carving(float id){
 vec3 face=normalize(cross(dFdx(P),dFdy(P)));
 vec3 n=normalize(mix(normalize(N),face,.62*facets));
 vec3 l=lamp-P;
 float m=length(l),d=dot(n,normalize(l));
 float top=dot(n,normalize(vec3(.25,1.,.32)));
 float warmth=.21+.27*top+.27*max(d,0.)+.64/(1.+m*m*.67);
 float oc=mix(1.,D.y,occlusion);
 if(id==11.)oc*=.78;
 if(id==12.)oc*=.42;
 if(id==14.)oc*=.28;
 if(id==15.)oc*=1.08;
 vec3 dark=mix(vec3(.034,.06,.105),vec3(.39,.58,.49),sat(.21+.63*top+.18*n.z))*oc;
 float f=warmth*oc;
 vec3 c=mix(vec3(.13,.14,.196),vec3(.475,.184,.259),smoothstep(-.08,.41,f));
 c=mix(c,vec3(1.,.834,.49),smoothstep(.26,1.03,f));
 c+=vec3(.31,.28,.21)*pow(max(top,0.),6.)*oc;
 c=mix(c,vec3(.354,.346,.196),.48*(1.-smoothstep(.2,2.8,L.y)));
 if(id==13.)c=vec3(1.65,1.21,.47);
 float view=dot(normalize(cameraPosition-P),normalize(vec3(lamp.x,0.,lamp.z)));
 float energy=.81+.18*smoothstep(5.,9.,level);
 if(id==13.)energy=1.;
 else c*=energy;
 return mix(dark,c,sat(light*gold)*(.46+.54*smoothstep(-.46,.69,view)));
}
void main(){
 float id=floor(D.x+.5),r=length(P.xz);
 vec3 c;
 if(id<3.||id==4.)c=stonework(id,r);
 else if(id==3.||id==5.)c=iron(id);
 else if(id<8.)c=cascade(id);
 else if(id==8.)c=ripples(r);
 else c=carving(id);
 float dist=length(P-cameraPosition);
 c=mix(c,vec3(.056,.097,.155),haze*smoothstep(8.,30.,dist)*.34);
 gl_FragColor=vec4(c,1.);
}`
