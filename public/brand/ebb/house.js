const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const rooms=[
 ['suite','The Water Room','Lagoon view','A king bed facing the water, an indigo throw and a desk by the shutters. Two cane chairs on the west veranda catch the last of the sun.','West veranda · King bed · Two guests'],
 ['court','Courtyard Room','Private garden','Open the shutters onto a little garden. The leafy canopy over the courtyard dapples the writing table with light, and the garden wall keeps the path outside out of view.','Walled garden · King bed · Two guests'],
 ['bath','Pool Suite','Open-air bath','A shaded passage leads from the bedroom to a stone soaking tub beneath the sky. Beyond the tub is a plunge pool edged in clay.','Private pool · Outdoor bath · Two guests']
]
const notes={
 cane:['cane','The workshop','Woven by hand','The first strand wraps the frame. The second passes under it. Pull too hard and the cane snaps. Leave a little give and the seat follows the person who sits in it.','That slight spring under your weight is the work of dozens of crossings. Look at the back of a chair on the veranda and you can trace the whole pattern.'],
 indigo:['indigo','The dye yard','A length of adire','The pale lines in the indigo cloth are the places the dye could not reach. Folds, tight knots and small stitches can each leave a different mark.','Look for the blue along the foot of the bed in the Water Room. In the courtyard workshop, you can try binding a pattern of your own.'],
 jetty:['canoe','The shoreline','The last few metres','The jetty begins on dry land and runs out past the reeds. It is the first part of the house you see from a canoe and the last you leave behind.','At breakfast, the water sounds close enough to touch. By evening, the landing becomes the far end of the supper table.'],
 menu:['table','From the kitchen','House menu','Morning · Akara, warm ginger pap, pineapple and a pot of black tea.','Evening · Grilled croaker with pepper sauce, roast plantain and lime. Chilled zobo with ginger, then coconut ice cream.']
}
const notebook=$('#notebook'), planner=$('#planner'), nav=$('#navigation')
let chosen=0
rooms.forEach(([key,name,detail],i)=>{
 const id='room-'+i
 $('.roomindex').insertAdjacentHTML('beforeend','<button aria-haspopup="dialog">0'+(i+1)+' &nbsp; '+name+' <span>↗</span></button>')
 $('.rooms').insertAdjacentHTML('beforeend','<button id="'+id+'" data-rise aria-haspopup="dialog"><div class="photo '+key+'"></div><small>0'+(i+1)+' &nbsp; / &nbsp; '+detail+'</small><h3>'+name+'<span>↗</span></h3></button>')
 $('.roomindex').lastElementChild.onclick=()=>$('#'+id).click()
 $('#'+id).onclick=()=>{chosen=i;showNote([key,detail,name,...rooms[i].slice(3)],true)}
 $('select[name=suite]').add(new Option(name,i))
})
function showNote([key,type,title,first,second],room=false){
 $('#cover').className='photo '+key
 $('#noteType').textContent=type
 $('#noteTitle').textContent=title
 $('#noteCopy').replaceChildren(...[first,second].map(copy=>{let p=document.createElement('p');p.textContent=copy;return p}))
 $('#noteAction').textContent=room?'Plan a stay here ↗':'Close story ×'
 $('#noteAction').onclick=()=>{notebook.close();if(room)openPlan()}
 notebook.showModal()
 notebook.scrollTop=0
}
all('[data-note]').forEach(el=>el.onclick=()=>showNote(notes[el.dataset.note]))
$('#menu').onclick=()=>nav.showModal()
all('nav a,.close').forEach(el=>el.onclick=()=>el.closest('dialog').close())
all('dialog').forEach(el=>el.addEventListener('click',e=>{
 const r=el.getBoundingClientRect()
 if(e.target===el&&(e.clientX<r.left||e.clientX>r.right))el.close()
}))
const form=$('form')
function edit(){form.hidden=false;$('#itinerary').hidden=true;planner.scrollTop=0}
function openPlan(){edit();form.elements.suite.value=chosen;planner.showModal()}
all('[data-plan]').forEach(b=>b.onclick=openPlan)
$('#itinerary .under').onclick=edit
form.onsubmit=e=>{
 e.preventDefault()
 chosen=Number(form.elements.suite.value)
 const [id,name]=rooms[chosen],{length,activity}=Object.fromEntries(new FormData(form))
 $('#itinerary .photo').className='photo '+id
 $('.summary').textContent=name+' · '+length+'\n\nArrival at the house\n18.05 · Sunset on the west veranda\n19.30 · Supper on the jetty\n\nYour first morning\n'+activity
 form.hidden=true;$('#itinerary').hidden=false;planner.scrollTop=0
}
$('#save').onclick=()=>{
 const text='Ebb & Reed · Lagos Lagoon\n\n'+$('.summary').textContent+'\n\nFictional stay plan by J22 Studios. No reservation has been made.'
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
 a.download='Ebb-and-Reed-itinerary.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function swap(el,key){
 el.className='photo '+key
 void el.offsetWidth
 el.classList.add('switch')
}
const meal=$('#meal'),supper=meal.innerHTML
all('.foodtabs button').forEach((button,i)=>button.onclick=()=>{
 all('.foodtabs button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
 swap($('.food .photo'),i?'supper':'table')
 meal.innerHTML=i?supper:'<p>We fry the akara in small batches. Take your tea down to the jetty and we’ll bring the fritters, a bowl of warm pap with ginger and a plate of pineapple.</p><small>07.00 – 10.30 &nbsp; / &nbsp; The jetty</small>'
})
all('details').forEach(el=>el.addEventListener('toggle',()=>{
 if(!el.open)return
 all('details').forEach(other=>{if(other!==el)other.open=false})
 swap($('.schedule .photo'),el.dataset.view)
}))
const slider=$('.compare input')
function lighting(){
 $('.compare').style.setProperty('--cut',slider.value+'%')
 slider.setAttribute('aria-valuetext',slider.value+' percent daylight')
}
// The first scroll moves from full day to a balanced comparison.
const terrace=$('.compare')
let hasAdjusted=false
function takeControl(){hasAdjusted=true}
slider.addEventListener('pointerdown',takeControl)
slider.addEventListener('focus',takeControl)
slider.addEventListener('input',()=>{takeControl();lighting()})
function followLight(h){
 if(hasAdjusted)return
 const top=terrace.getBoundingClientRect().top
 const progress=reduced.matches?1:Math.max(0,Math.min(1,(h-top)/(h*.78)))
 const cut=Math.round(100-52*progress*progress*(3-2*progress))
 if(cut!==slider.valueAsNumber){slider.value=cut;lighting()}
}
lighting()
const hero=$('#arrival'),slides=all('.frame'),track=$('.track b'),control=$('#play')
let pos=0, elapsed=0,playing=!reduced.matches,previous=0,raf=0,visible=true
function scene(n){
 pos=(n+slides.length)%slides.length
 elapsed=0;track.style.transform='scaleX(0)'
 slides.forEach((slide,i)=>{
   slide.classList.toggle('current',pos===i)
   if(pos===i)slide.getAnimations().filter(a=>a.animationName==='drift').forEach(a=>a.currentTime=0)
 })
 $('#num').textContent='0'+(pos+1)
}
function tick(time){
 elapsed+=previous?Math.min(100,time-previous):0
 previous=time
 if(elapsed>=8500)scene(pos+1)
 track.style.transform='scaleX('+elapsed/8500+')'
 raf=requestAnimationFrame(tick)
}
function sync(){
 cancelAnimationFrame(raf);previous=0
 const active=visible&&playing&&!document.hidden&&!$('dialog[open]')
 slides.forEach(s=>s.classList.toggle('stopped',!active))
 control.classList.toggle('paused',!playing)
 control.setAttribute('aria-label',playing?'Pause slideshow':'Play slideshow')
 if(active)raf=requestAnimationFrame(tick)
}
control.onclick=()=>{playing=!playing;sync()}
for(const [button,dir] of [['#next',1],['#prev',-1]])$(button).onclick=()=>{scene(pos+dir);sync()}
document.addEventListener('visibilitychange',sync)
const modalWatch=new MutationObserver(sync)
all('dialog').forEach(d=>modalWatch.observe(d,{attributeFilter:['open']}))
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(hero)
const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(!e.isIntersecting)return
 e.target.classList.add('in')
 reveal.unobserve(e.target)
}),{threshold:0.04})
all('[data-rise],[data-reveal]').forEach(el=>reveal.observe(el))
const photos=all('[data-drift]'),roomButtons=all('.rooms button'),links=all('.roomindex button')
let pending=false
function measure(){
 pending=false
 const h=innerHeight,y=scrollY,header=$('header')
 header.classList.toggle('compact',y>72)
 followLight(h)
 if(y<hero.offsetHeight+100){
  const progress=reduced.matches?0:Math.max(0,y/hero.offsetHeight)
  $('.frames').style.transform='translateY('+progress*13+'%)'
  $('.identity').style.opacity=String(Math.max(0,1-progress*2.3))
 }
 photos.forEach(el=>{
  const rect=el.parentNode.getBoundingClientRect()
  if(rect.bottom>0&&rect.top<h)el.style.translate='0 '+(reduced.matches?0:((rect.top+rect.height/2-h/2)/(h+rect.height))*12)+'%'
 })
 let distance=Infinity
 const distances=roomButtons.map(btn=>{
   const r=btn.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-h*.5)
   distance=Math.min(distance,d)
   return d
 })
 links.forEach((b,i)=>b.classList.toggle('active',distances[i]<distance+1))
}
function requestMeasure(){if(!pending){pending=true;requestAnimationFrame(measure)}}
addEventListener('scroll',requestMeasure,{passive:true})
addEventListener('resize',requestMeasure)
reduced.addEventListener('change',()=>{if(reduced.matches)playing=false;sync();measure()})
document.documentElement.classList.add('js')
document.fonts.ready.then(measure)
sync()
