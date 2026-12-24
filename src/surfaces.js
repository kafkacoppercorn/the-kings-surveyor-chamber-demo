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
uniform float relief, patina, pool, foam, fall, facets, occlusion, haze;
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
 vec2 wallUV=(id==0.&&r>13.45)?U:vec2(P.x+P.y,P.z);
 vec2 weather=texture2D(stone,wallUV/21.).gb;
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
   c=mix(vec3(.141,.221,.265),vec3(.303,.558,.311),sky);
   c+=vec3(.18,.116,.093)*sky*sat((level-1.)/8.);
   c*=1.07+stain*.29;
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
   if(channel)c+=vec3(.016,.099,.085)+vec3(.092,.017,.007)*smoothstep(-8.,-4.4,P.z)*smoothstep(.0,7.,level)*smoothstep(-1.,1.,P.x);
   if(channel&&P.y<9.35)c=vec3(.165,.226,.261)*(.74+.31*moss);
   if(channel&&abs(r-4.92)<.02&&P.y<=9.4)c=vec3(.34,.48,.28)+vec3(.26,.165,.041)*smoothstep(1.,4.,level);
   if(r<8.&&P.y<2.15)c*=vec3(.56,.71,.86);
   if(channel&&P.y<9.38)c*=.93;
 }
 if(id==0.&&r>9.4&&r<10.1)c+=vec3(.035,.081,.084);
 float reach=distance(lamp,P);
 c+=vec3(.48,.135,.083)*light/(1.+sq(reach*.248))*(channel?.4:1.);
 if(id==0.&&r>8.&&r<12.){
   // Warm pools on the upper courses near the two lintels.
   float along=1.-smoothstep(.15,.83,abs(P.z/r+.27));
   float across=smoothstep(3.,7.3,P.y);
   c+=vec3(.198,.071,.061)*light*across*along*D.y*(1.-smoothstep(8.,11.,cameraPosition.y));
 }
 if(id==0.&&r>13.45&&P.y>=9.31){
   float damp=smoothstep(.22,.34,weather.r);
   c*=vec3(.96,1.05,1.11)*(.48+.52*damp);
   seam=mix(seam,1.,.47);
 }
 if(channel&&P.y>9.37){
   float wallFace=1.-abs(normalize(N).y);
   c*=mix(vec3(.89,1.,.98),vec3(.96,.91,.85),wallFace);
   c*=vec3(1.)-vec3(.55,.28,.16)*wallFace*(1.-smoothstep(-2.,-.3,P.x));
   c+=vec3(.037,.045,.009)*light*wallFace*smoothstep(1.,2.,P.x);
   seam=mix(seam,pow(max(.001,seam),1.8),wallFace);
 }
 // Water-coloured bounce near the submerged treads and a broad shadow
 // on the far drum. Both are softened with distance.
 if(r<9.&&P.y<3.){
   c+=vec3(.025,.079,.068)*light*(1.-smoothstep(.2,2.9,P.y-level));
   c+=vec3(.014,.042,.043)*light;
 }
 if(r>9.&&P.y<9.3)c*=vec3(.88,.93,.97);
 if(id==1.&&P.y>9.3)c*=vec3(.84,.966,1.);
 if(vault||r>13.45){
   float farWall=smoothstep(5.,13.4,P.z)*smoothstep(9.4,11.,cameraPosition.y)*smoothstep(19.,25.,dist);
   c*=vec3(1.)-farWall*vec3(.73,.63,.57);
   c*=1.-.44*smoothstep(17.,29.,dist);
   if(vault){
     float crown=1.-smoothstep(1.1,7.,r);
     seam=mix(seam,seam*(.84+.3*step(.5,m.a)),relief);
     seam=mix(seam,.86+.18*(m.b-.5),crown*.7);
   }
 }
 return c*seam;
}
vec3 iron(float id){
 if(D.y<.25)return vec3(.022,.025,.048);
 float m=texture2D(stone,P.xz*.08).b;
 float lampSide=1./(1.+sq(distance(P,lamp)*.56));
 if(id==5.)lampSide*=.62;
 if(length(P.xz)<6.&&id==3.)lampSide+=.46*light*smoothstep(.0,3.8,P.z)*(1.-smoothstep(1.15,3.54,P.x));
 return mix(vec3(.07,.105,.15),id==5.?vec3(.41,.364,.194):vec3(.148,.235,.234),m)
       +light*vec3(.48,.04,.12)*lampSide;
}
vec3 ripples(float r){
 vec2 p=P.xz;
 float a=atan(p.y,p.x),clock=waterTime;
 vec4 f=texture2D(stone,p*.24+vec2(clock*.013,-clock*.029));
 float m=smoothstep(.35,5.,level);
 // A soft strip of reflected green crosses the well. As the water
 // rises above the spring line, it opens out over the whole floor.
 float upper=smoothstep(6.6,8.35,level);
 float band=1.-smoothstep(1.9+upper*2.,5.8+upper*2.,abs(P.z));
 float flecks=smoothstep(.44,.67,f.a+(f.b-.5)*1.46);
 float farBank=smoothstep(4.,11.,r);
 vec3 c=mix(vec3(.114,.205,.226),vec3(.027,.071,.104),farBank);
 c+=pool*vec3(.019,.121,.11)*band*farBank;
 c+=pool*vec3(.056,.179,.119)*(1.-m)*(1.-smoothstep(2.6,6.,r));
 c+=pool*vec3(.044,.144,.114)*(flecks-.47)*(.06+farBank*(1.-.78*band)+.38*(1.-m));
 c+=pool*vec3(.021,.12,.105)*(1.-m);
 c+=pool*vec3(.026,.078,.115)*upper*smoothstep(2.5,6.,r);
 c+=vec3(.191,.126,.024)*light/(1.+sq(distance(P,lamp)*.54));
 c+=vec3(.034,.083,.05)*light*(1.-smoothstep(0.,2.8,length(p-lamp.xz*2.7)));
 // Keep the churning inner band separate from a single expanding crest.
 float swirl=sin(3.*a+5.8*r-clock*3.1)+.57*cos(5.*a-3.*r+clock*4.);
 float fine=texture2D(stone,p*.71+clock*.12).b-.5;
 float e=length(p*vec2(.86,1.))+.14*swirl+fine*.63;
 float wake=1.-smoothstep(1.63,1.78,e);
 // Let the water show through the wash in the trough between two curls.
 float chop=cos(r*14.+a*3.-clock*4.)+.71*swirl;
 wake*=.57+.43*smoothstep(-1.06,-.6,chop);
 wake=max(wake,step(e,2.13)*smoothstep(.99,1.33,chop));
 float phase=fract((clock-7.36)/1.986);
 float wavefront=1.59+1.57*phase+.046*sin(a*6.+clock)+.033*swirl;
 float split=sin(5.*a+clock*.62)+.55*cos(8.*a+3.*clock);
 float width=(.134-.074*phase)*sat(.49+split);
 float crest=(1.-smoothstep(width,width+.026,abs(r-wavefront)))*sat(width*52.);
 crest*=1.-smoothstep(.82,1.,phase);
 float below=1.-smoothstep(.67,.92,normalize(cameraPosition-P).y);
 float clear=1.-smoothstep(1.08,1.72,e);
 float white=smoothstep(.22,.6,below*(clear*.81+.21*swirl+.05*chop));
 vec3 froth=mix(vec3(.167,.655,.51),vec3(.596,.695,.94),white);
 return mix(c,froth,sat(foam*max(wake,crest)*(.21+.79*flow)));
}
vec3 cascade(float id){
 if(id==7.){
   vec4 rip=texture2D(stone,vec2(P.x,P.z-waterTime*1.95)*vec2(.38,.095));
   return vec3(.091,.273,.302)+fall*flow*vec3(.09,.27,.25)*smoothstep(.69,.82,rip.b);
 }
 if(flow*fall<.01)discard;
 float h=P.y+waterTime*4.25;
 vec2 uv=vec2(U.x*.88,h*.03);
 float trail=texture2D(stone,uv+vec2(.13,h*.012)).b;
 float x=uv.x+.021*sin(h*1.6+uv.x*9.)+.033*trail;
 float streak=texture2D(stone,vec2(x,h*.044)).b;
 float stream=trail*.55+streak*.6;
 if(stream<.32)discard;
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
 if(id==11.)oc*=.836;
 if(id==12.)oc*=.44;
 if(id==14.)oc*=.24;
 if(id==15.)oc*=1.08;
 float cold=sat(.21+.74*top+.19*n.z);
 cold=mix(cold,floor(cold*3.+.5)/3.,.74*facets);
 vec3 dark=mix(vec3(.017,.041,.087),vec3(.329,.557,.473),cold)*oc;
 float f=(.18+.32*top+.25*d+.484/(1.+m*m*.73))*oc;
 // A trace of cool fill reaches the planes that turn away from the lamp.
 float rim=max(.0,dot(n,normalize(vec3(-.84,.23,-.46))));
 float cloth=float(id==9.);
 f+=cloth*.116*oc+rim*.055;
 if(id==10.)f+=.078;
 if(id==11.)f+=.04;
 if(id==9.)f-=.08*smoothstep(3.92,4.32,L.y);
 float shoulder=smoothstep(.35,1.05,abs(L.x))*(1.-smoothstep(3.6,4.38,L.y));
 f-=.094*shoulder;
 float view=dot(normalize(cameraPosition-P),normalize(vec3(lamp.x,0.,lamp.z)));
 float direct=smoothstep(.48,.91,view);
 f+=.048*direct;
 float high=smoothstep(5.1,8.85,level);
 // Colour the areas facing the lamp as it nears the high gallery.
 float nearLight=smoothstep(.04,.71,d)*high*(1.-smoothstep(4.54,5.055,L.y));
 f+=.24*nearLight;
 f=mix(f,floor(f*7.+.5)/7.,.38*facets);
 vec3 c=mix(vec3(.14,.093,.198),vec3(.514,.15,.272),smoothstep(.0,.37,f));
 c=mix(c,vec3(1.,.705,.268),smoothstep(.29,.911,f));
 c=mix(c,vec3(1.,.904,.746),smoothstep(.89,1.51,f));
 c=mix(c,vec3(.314,.411,.27),sat(.36*rim+.46*(1.-smoothstep(.25,2.5,L.y))+.23*shoulder));
 c+=vec3(.107,.01,.003)*sat(d);
 if(id==13.)c=vec3(1.65,1.21,.47);
 else {
   c*=.875+.145*high;
   c+=vec3(.17,.14,.151)*nearLight;
   if(id==9.&&L.y<3.1)c*=vec3(1.,.945,.97);
   c+=vec3(.046,.062,.015)*smoothstep(.0,.63,-L.x);
 }
 float overhead=smoothstep(.57,.98,normalize(cameraPosition-P).y);
 float broadside=1.-smoothstep(.2,.72,view);
 float fromAbove=smoothstep(.06,.41,normalize(cameraPosition-vec3(0.,level+3.,0.)).y);
 float warmth=1.-.39*fromAbove*(1.-overhead);
 vec3 shade=mix(dark,c,sat(light)*(.38+.62*smoothstep(-.12,.7,view))*warmth);
 shade+=vec3(.132,.156,.101)*light*broadside*sat(top+.39);
 shade+=vec3(.041,.045,.02)*light*sat(top);
 if(id==11.||id==15.)shade+=vec3(.063,.107,.041)*broadside*light;
 if(id==13.)shade=mix(vec3(.017,.024,.036),vec3(1.23,.788,.19),pow(light,1.43));
 if(id==9.)shade+=vec3(.034,-.039,.016)*smoothstep(.19,.62,abs(n.x))*light;
 if(id==9.)shade+=vec3(.02,.104,.052)*sat(-n.x)*light*(1.-overhead);
 if(id==9.)shade+=vec3(-.046,.061,.039)*light*(1.-overhead)*smoothstep(.19,.62,-L.x);
 if(id==11.||id==15.)shade*=1.-overhead*vec3(.27,.18,.27);
 else shade+=vec3(.134,.021,-.08)*overhead*light*sat(top);
 return shade;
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
 gl_FragColor=vec4(c,id==6.?flow*fall:1.);
}`
