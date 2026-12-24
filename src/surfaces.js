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
uniform float waterTime,level,light,flow;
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
 vec2 scale=vault?vec2(1.11,.311):channel?vec2(.98,.45):vec2(.88,.365);
 if(vault)scale.x*=.93;
 vec2 cell=U/scale;
 vec4 m=texture2D(stone,U*.152);
 vec2 weather=texture2D(stone,(P.xz+P.yy)/23.).gb;
 cell+=vec2(m.b-.5,m.a-.5)*vec2(.16,.095);
 cell.x+=.5*mod(floor(cell.y),2.);
 vec2 edge=min(fract(cell),1.-fract(cell));
 float mortar=min(edge.x*2.35,edge.y);
 float chisel=smoothstep(.011,.09,mortar+(m.b-.5)*.09);
 float chip=step(.73,m.a)*.12;
 float stoneValue=.74+.4*m.r+chip+(.36-m.b)*.1;
 float wall=step(13.45,r);
 float under=1.-step(9.31,P.y);
 float rough=max(float(vault),wall*under);
 float seam=mix(1.,stoneValue*mix(1.-(.37+.52*rough),1.,chisel),relief);
 float stain=(weather.g-.5)*patina;
 float dist=length(cameraPosition-P);
 float moss=smoothstep(.27,.65,weather.r+stain*.37);
 vec3 c;
 if(vault){
   float sky=pow(sat(1.-r/15.),1.34);
   c=mix(vec3(.136,.205,.237),vec3(.47,.67,.39),sky);
   c+=vec3(.24,.125,.11)*sky*sat((level-1.)/8.);
   c*=1.06+stain*.31;
 }else{
   float reach=1.-smoothstep(9.3,12.4,r);
   float lum=reach*(.52+.37*moss)+.17*stain;
   if(id==0.){
     lum*=.56+.34*smoothstep(3.,9.,P.y);
     if(r>13.45)lum=.025+moss*.17;
     if(r>13.45&&P.y>=9.31)lum=.13+.22*moss;
   }
   if(P.y<2.1&&id==0.)lum*=.42;
   if(channel)lum=(.52+.22*moss+.2*stain)*(.54+.46*abs(normalize(N).y));
   if(id==1.&&P.y>9.2)lum=(.55+.28*moss)*(1.-.86*smoothstep(10.7,11.9,r));
   c=mix(vec3(.087,.132,.206),vec3(.325,.557,.275),sat(lum));
   c+=vec3(.04,.04,.05)*(m.g-.5);
   if(id==1.||channel)c+=vec3(.024,.033,.031);
   if(r>13.45&&P.y<9.3)c*=.81;
   c*=mix(1.,D.y,occlusion);
   if(id==0.&&r>9.2&&r<12.5&&D.y<.71)c=vec3(.159,.216,.258);
   if(wall*under>.5){
     float arch=abs(fract(atan(P.x,P.z)*1.59155+.5)-.5);
     float tunnel=length(vec2(arch*8.6,max(0.,P.y-4.32)));
     c=mix(vec3(.175,.224,.258),vec3(.06,.099,.128),step(tunnel,1.71));
     if(P.y<2.63)c*=.37;
   }
   if(id==1.&&r>11.5&&P.y<8.)c=vec3(.155,.218,.221);
   if(P.y>8.85&&P.y<9.21&&r>9.4)c*=1.24;
   if(id==0.&&r>13.45&&P.y>=9.31)c*=1.24;
   if(id==1.&&P.y>9.2)c+=vec3(.01,.058,.061);
   if(channel)c+=vec3(.023,.078,.091)+vec3(.22,.038,.007)*smoothstep(-8.,-4.4,P.z)*smoothstep(.0,7.,level)*smoothstep(-1.,1.,P.x);
   if(channel&&P.y<9.35)c=vec3(.165,.226,.261)*(.74+.31*moss);
   if(channel&&abs(r-4.92)<.02&&P.y<=9.4)c=vec3(.34,.48,.28)+vec3(.41,.211,.041)*smoothstep(1.,4.,level);
   if(r<8.&&P.y<=2.1)c*=vec3(.71,.81,1.02);
   if(channel&&P.y<9.38)c*=.93;
 }
 if(id==0.&&r>9.4&&r<10.1)c+=vec3(.035,.081,.084);
 float reach=distance(lamp,P);
 c+=vec3(.48,.135,.083)*light/(1.+sq(reach*.248))*(channel?.4:1.);
 // Water-coloured bounce near the submerged treads and a broad shadow
 // on the far drum. Both are softened with distance.
 if(r<9.&&P.y<3.){
   c+=vec3(.042,.122,.113)*light*(1.-smoothstep(.2,2.9,P.y-level));
   c+=vec3(.02,.053,.053)*light;
 }
 if(r>9.&&P.y<9.3)c*=vec3(.88,.93,.97);
 if(channel)c*=vec3(1.,1.,.98);
 if(vault||r>13.45){
   float farWall=smoothstep(5.,13.4,P.z)*smoothstep(9.4,11.,cameraPosition.y)*smoothstep(19.,25.,dist);
   c*=vec3(1.)-farWall*vec3(.73,.63,.57);
   c*=1.-.44*smoothstep(17.,29.,dist);
   if(vault)seam=mix(seam,seam*(.72+.57*step(.5,m.a)),relief);
 }
 return c*seam;
}
vec3 iron(float id){
 if(D.y<.25)return vec3(.022,.025,.048);
 float m=texture2D(stone,P.xz*.08).b;
 float lampSide=1./(1.+sq(distance(P,lamp)*.56));
 if(id==5.)lampSide*=.62;
 if(length(P.xz)<6.&&id==3.)lampSide+=.45*light*smoothstep(-3.,2.,P.z);
 return mix(vec3(.07,.105,.15),id==5.?vec3(.41,.364,.194):vec3(.148,.235,.234),m)
       +light*vec3(.48,.04,.12)*lampSide;
}
vec3 ripples(float r){
 vec2 p=P.xz;
 float a=atan(p.y,p.x);
 vec4 f=texture2D(stone,p*.24+vec2(waterTime*.03,-waterTime*.044));
 float stripe=sin(a*4.+waterTime*2.7+r*3.);
 float wave=sin(a*3.-waterTime*2.2+r*4.);
 float e=r+.15*stripe+.095*wave+.19*(f.b-.5);
 float edge=smoothstep(.46,.71,f.a+(f.b-.5)*1.65);
 float m=smoothstep(0.,6.,level);
 vec3 c=mix(vec3(.06,.21,.23),vec3(.026,.079,.119),smoothstep(1.,11.,r));
 c+=pool*vec3(.08,.27,.15)*(1.-m)*(1.-smoothstep(2.,6.,r));
 float band=1.-smoothstep(1.7,4.7,abs(P.z));
 c+=pool*vec3(.019,.059,.046)*(edge-.46)*mix(1.6,1.,m);
 c+=pool*vec3(.008,.113,.111)*band*(.43+.57*m);
 c-=pool*vec3(.048,.1,.09)*smoothstep(4.,11.,r)*m;
 c+=pool*vec3(.04,.088,.121)*(1.-m);
 c+=vec3(.024,.077,.108)*smoothstep(7.,8.9,level);
 c+=vec3(.38,.178,.04)*light/(1.+sq(distance(P,lamp)*.59));
 float ring=fract((e-waterTime*.69)*.94);
 float wake=1.-smoothstep(1.67,1.96,e);
 float crest=smoothstep(.79,.92,ring)*(1.-smoothstep(1.82,3.2,e))*smoothstep(-.4,.15,stripe+wave);
 float swirl=sat(wake+crest+step(e,1.86)*step(.76,wave)*.87);
 vec3 froth=mix(vec3(.12,.77,.58),vec3(.58,.68,1.),smoothstep(.85,1.6,2.62-e+.42*wave+.7*stripe));
 return mix(c,froth,foam*swirl*(.41+.59*flow));
}
vec3 cascade(float id){
 if(id==7.){
   vec4 rip=texture2D(stone,vec2(P.x,P.z-waterTime*1.95)*vec2(.38,.095));
   return vec3(.056,.196,.24)+fall*flow*vec3(.09,.27,.25)*smoothstep(.7,.84,rip.b);
 }
 if(flow*fall<.01)discard;
 float h=P.y+waterTime*4.25;
 vec2 uv=vec2(U.x*.88,h*.03);
 float trail=texture2D(stone,uv+vec2(.13,h*.012)).b;
 float x=uv.x+.021*sin(h*1.6+uv.x*9.)+.033*trail;
 float streak=texture2D(stone,vec2(x,h*.044)).b;
 float stream=trail*.55+streak*.6;
 if(stream<.32+(1.-flow*fall)*.54)discard;
 vec3 c=mix(vec3(.069,.2,.24),vec3(.22,.511,.44),smoothstep(.44,.62,stream));
 return mix(c,vec3(.54,.65,.82),smoothstep(.63,.75,stream));
}
vec3 carving(float id){
 vec3 face=normalize(cross(dFdx(P),dFdy(P)));
 vec3 n=normalize(mix(normalize(N),face,.62*facets));
 vec3 l=lamp-P;
 float m=length(l),d=dot(n,normalize(l));
 float top=dot(n,normalize(vec3(.25,1.,.32)));
 float oc=mix(1.,D.y,occlusion);
 if(id==11.)oc*=.78;
 if(id==12.)oc*=.44;
 if(id==14.)oc*=.24;
 if(id==15.)oc*=1.08;
 vec3 dark=mix(vec3(.023,.037,.066),vec3(.39,.58,.49),sat(.21+.74*top+.19*n.z))*oc;
 float f=(.174+.34*top+.25*d+.51/(1.+m*m*.67))*oc;
 // A trace of cool fill reaches the planes that turn away from the lamp.
 float rim=max(.0,dot(n,normalize(vec3(-.84,.23,-.46))));
 float cloth=float(id==9.);
 f+=cloth*.128*oc+rim*.052;
 float shoulder=smoothstep(.35,1.05,abs(L.x))*(1.-smoothstep(3.6,4.38,L.y));
 f-=.094*shoulder;
 float view=dot(normalize(cameraPosition-P),normalize(vec3(lamp.x,0.,lamp.z)));
 float direct=smoothstep(.48,.91,view);
 f+=.052*direct;
 f=mix(f,floor(f*7.+.5)/7.,.38*facets);
 vec3 c=mix(vec3(.14,.093,.198),vec3(.514,.15,.272),smoothstep(.0,.37,f));
 c=mix(c,vec3(1.,.705,.268),smoothstep(.29,.911,f));
 c=mix(c,vec3(1.,.904,.746),smoothstep(.89,1.51,f));
 c=mix(c,vec3(.314,.411,.27),sat(.36*rim+.46*(1.-smoothstep(.25,2.5,L.y))+.23*shoulder));
 c+=vec3(.107,.01,.003)*sat(d);
 if(id==13.)c=vec3(1.65,1.21,.47);
 else {
   c*=.916+.144*smoothstep(5.,9.,level);
   c+=vec3(.046,.062,.015)*smoothstep(.0,.63,-L.x);
 }
 return mix(dark,c,sat(light)*(.39+.61*smoothstep(-.075,.74,view)));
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
