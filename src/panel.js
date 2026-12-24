import {views} from './motion.js'
import {defaults} from './render.js'

// Label, viewing cue, and maximum. A switch remembers the last nonzero
// slider setting, so repeated A/B comparisons don't lose the adjustment.
const groups=[
  ['Carving & light',[
    ['gold','Lantern light','Warm light on the bearer and the stone. Also feeds the halo.',1.4],
    ['glare','Lamp halo','A soft spill around the bright glass. Needs a lit lamp.',2],
    ['facets','Cut planes','Follow the shoulders as the lift turns.',1.5],
    ['occlusion','Contact shade','Look beneath the cape and inside the arcade.',1.35],
    ['haze','Depth haze','Compare the arch across the pool with the near rail.',2]
  ]],
  ['Masonry & water',[
    ['relief','Mortar & chips','Read the courses of the vault in Ascent.',1],
    ['patina','Stone variation','Uneven staining across the walkway.',2],
    ['pool','Pool colour','Watch the teal band in Scallops.',1.6],
    ['foam','Broken rings','Pale arcs moving around the hem.',1],
    ['fall','Spillway flow','Streaks in the channel and fall. Needs running water.',1],
    ['speed','Water motion','Adjust surface movement without changing lift speed.',2]
  ]],
  ['Display',[
    ['coarse','Low resolution','Render at 360 lines instead of the window height.'],
    ['bleed','Soft edges','Colour spreads into adjacent display samples.',1.7],
    ['mask','Phosphor stripes','Vertical stripes on the bright face and chest.',1.8],
    ['scan','Scan lines','Horizontal bands across the stone.',1.8],
    ['grain','Fine grain','A faint moving grain over the display.',2.5]
  ]]
]
export function panel(controls,settings,resize){
  const el=document.querySelector('aside')
  el.setAttribute('aria-label','Rendering breakdown')
  el.innerHTML=`
    <header>
      <div class="top"><small>Rendering breakdown</small><button id="close" title="Close (B)">Close <kbd>B</kbd></button></div>
      <h1>The chamber</h1>
      <div class="toolbar"><button id="freeze"></button><button id="preview"></button><button id="reset">Reset look</button></div>
    </header>
    <div class="scroll">
      <h2>Reference views</h2>
      <div class="shots">${Object.entries(views).map(([time,name])=>`<button data-at="${time}"><span>${time.padStart(2,'0')}s</span> ${name}</button>`).join('')}</div>
      <div class="toolbar"><button id="back" disabled>Return to play</button><button id="here">Play here</button></div>
      <p>Run sequence follows the camera with this panel open. Press C to follow with it closed. Return to play restores your saved position.</p>
      ${groups.map(([label,rows])=>`<section><h2>${label}</h2>${rows.map(([key,title,note,max])=>`
        <div class="control">
          <label><input id="${key}" type="checkbox" checked>${title}</label>
          ${max?`<input type="range" min="0" max="${max}" step="0.05" value="1" aria-label="${title} amount" data-key="${key}"><output></output>`:''}
          <p>${note}</p>
        </div>`).join('')}</section>`).join('')}
      <footer>Drag or arrows to look · WASD to move · Q / F down / up · Shift for speed · E to run or reverse the lift · Space to ride · P to freeze · R to replay</footer>
    </div>`
  const by=id=>el.querySelector('#'+id)
  const refresh=[]
  for(const [,rows] of groups)for(const [key] of rows){
    const box=by(key),slider=el.querySelector('[data-key="'+key+'"]')
    let amount=defaults[key]
    function sync(){
      settings[key]=box.checked?amount:0
      if(slider){
        slider.value=amount
        slider.nextElementSibling.value=settings[key].toFixed(2)
        slider.classList.toggle('inactive',!box.checked)
      }
      if(key==='coarse')resize()
    }
    box.onchange=sync
    if(slider)slider.oninput=()=>{
      box.checked=+slider.value>0
      amount=+slider.value||defaults[key]
      sync()
      if(!box.checked)slider.value=0
    }
    refresh.push(()=>{box.checked=true;amount=defaults[key];sync()})
    sync()
  }
  by('reset').onclick=()=>refresh.forEach(fn=>fn())
  function update(){
    by('freeze').innerHTML=(controls.frozen()?'Resume':'Freeze')+' <kbd>P</kbd>'
    by('preview').textContent=controls.running()?'Hold view':'Run sequence'
    by('preview').setAttribute('aria-pressed',String(controls.running()))
    by('back').disabled=!controls.saved()
    for(const b of el.querySelectorAll('[data-at]'))b.setAttribute('aria-pressed',String(+b.dataset.at===controls.view()))
  }
  for(const b of el.querySelectorAll('[data-at]'))b.onclick=()=>{controls.jump(+b.dataset.at);update()}
  by('freeze').onclick=()=>{controls.pause();update()}
  by('preview').onclick=()=>{controls.preview();update()}
  by('close').onclick=()=>controls.close()
  by('back').onclick=()=>controls.back()
  by('here').onclick=()=>controls.here()
  return {update,show(open){
    el.hidden=!open
    if(open){update();by('close').focus({preventScroll:true})}
  }}
}
