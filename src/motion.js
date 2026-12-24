// Distances in room units, angles in degrees. Front of the statue is local +Z.
export const views={0:'Dormant',4:'Kindling',8:'Stair',13:'Ascent',17:'Scallops',20:'Flood',21:'Threshold',25:'Spillway',27:'Meeting',31:'Ebb',34:'Profile'}
export const rad=Math.PI/180
export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b))
function track(t,...keys){
  for(let i=2;i<keys.length;i+=2){
    if(t<=keys[i])return keys[i-1]+(keys[i+1]-keys[i-1])*clamp((t-keys[i-2])/(keys[i]-keys[i-2]))
  }
  return keys.at(-1)
}
// First frame after each hard cut in the 60 Hz reference. Allow for
// accumulated floating-point error when the clock lands on a boundary.
const [stair,ascent,scallops,threshold,profile]=[313,551,993,1247,1903].map(n=>n/60-1e-7)
// The edit revisits the mechanism from different sight lines. Evaluate the
// cuts separately so no single frame interpolates through a wall.
export function machine(t){
  const at=(...keys)=>track(t,...keys)
  let level,turn
  if(t<stair){
    level=at(0,0,5.22,.15)
    turn=at(0,3,5.22,6)
  }else if(t<ascent){
    level=at(5.22,.18,8,.35,9.18,.61)
    turn=0
  }else if(t<scallops){
    level=at(9.18,1.48,11,2.38,13,3.37,16.55,5.62)
    turn=at(9.18,-5,11,-18,13,-56,16.55,-111)
  }else if(t<threshold){
    level=at(16.55,5.9,17,6.12,20.78,8.35)
    // At 17 s the fingers point down-left. The rail opening sweeps
    // another 47 degrees towards the channel before the 20 s view.
    turn=at(16.55,-106,20.78,-172)
  }else if(t<27.69){
    return approach(t).state
  }else if(t<profile){
    return ebb(t).state
  }else{
    level=at(31.72,7.24,33,6.19,35.14,3.85)
    turn=at(31.72,-136,33,-115,35.14,-76)
  }
  const light=at(0,0,.55,0,4,1)
  return {level,turn,light,flow:light}
}
const pose=(d,y,p,a)=>({x:d*Math.sin(a*rad),z:d*Math.cos(a*rad),y,p,a})
export function shot(t,{level,turn}){
  if(t<stair)return pose(4.46-.02*t,2.49+level,23,-27+t*.55)
  if(t<ascent)return pose(7.25-.125*(t-5.22),5.78,-19.7,35-.8*(t-5.22))
  if(t<scallops)return pose(4.5,level+1.73,26.4,turn+45)
  if(t<threshold)return pose(0,level+11.43,-90,0)
  if(t<27.69)return approach(t).eye
  if(t<profile)return ebb(t).eye
  return pose(7.53,11.05,track(t,31.72,-.3,33,-10,35.14,-24),180)
}
function approach(t){
  const level=track(t,20.78,5.6,23,7.53,25,8.8,27.69,9.12)
  const turn=track(t,20.78,-98,22.5,-129,25,-164,27.69,-180)
  const pitch=track(t,20.78,-6.5,23,3,25,11,27.69,20,28.24,21)
  return {state:{level,turn,light:1,flow:1},eye:pose(12.56-.98*(t-20.78),11.05,pitch,180)}
}
function ebb(t){
  const level=track(t,27.14,8.22,29,6.87,31.72,5.18)
  const a=track(t,27.14,19,29,53,31.72,98)
  return {state:{level,turn:a-180,light:1,flow:1},eye:pose(0,level+11.45,-90,a)}
}
// Keep both cameras moving throughout the dissolve. The player inherits
// the dominant view at takeover, independently of the compositing order.
export function dissolve(t){
  if(t<=27.14||t>=28.24)return null
  return {from:approach(t),to:ebb(t),weight:(t-27.14)/1.1}
}
