// Distances in room units, angles in degrees. Front of the statue is local +Z.
export const views={0:'Dormant',4:'Kindling',8:'Stair',13:'Ascent',17:'Scallops',20:'Flood',21:'Threshold',25:'Spillway',27:'Meeting',31:'Ebb',34:'Profile'}
export const rad=Math.PI/180
export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b))
function track(t,keys){
  for(let i=2;i<keys.length;i+=2){
    if(t<=keys[i]) return keys[i-1]+(keys[i+1]-keys[i-1])*clamp((t-keys[i-2])/(keys[i]-keys[i-2]))
  }
  return keys.at(-1)
}
export function machine(t){
  const at=(...keys)=>track(t,keys)
  return {
    level:at(0,0,5.2,.15,9.17,.65,9.18,1.9,13,3.7,16.54,5.7,16.55,6.45,20.77,8.32,20.78,5.6,23,7.3,25,8.65,27.3,9.12,27.4,8.35,31.71,5.7,31.72,6.65,35.14,4.35),
    turn:at(0,3,5.21,6,5.22,0,9.17,0,9.18,0,13,-51,16.54,-94,16.55,-86,20.77,-139,20.78,-96,25,-159,27.3,-180,27.4,-151,31.71,-83,31.72,-129,35.14,-78),
    light:at(0,0,.55,0,4,1),
    flow:at(0,0,1.6,0,2.4,1)
  }
}
export function shot(t,{level,turn}){
  let d,y,p,a
  if(t<5.22){
    d=4.46-.02*t;y=2.49+level;p=23;a=-27+t*.55
  }else if(t<9.18){
    d=7.25-.125*(t-5.22);y=5.78;p=-19.7;a=35-.8*(t-5.22)
  }else if(t<16.55){
    d=4.5;y=level+1.73;p=26.4;a=turn+45
  }else if(t<20.78 || (t>=27.35&&t<31.72)){
    d=0;y=level+11.43;p=-90;a=t<21?0:turn+180
  }else if(t<27.35){
    d=12.56-.98*(t-20.78);y=11.05;p=track(t,[20.78,-6.5,23,3,25,11,27.35,19.5]);a=180
  }else{
    d=7.45;y=11.05;p=-7.55-(t-31.72)*4.65;a=180
  }
  return {x:d*Math.sin(a*rad),z:d*Math.cos(a*rad),y,p,a}
}
