const get = s => document.querySelector(s)
const menu = get('#menu')
function toggle(open){
  menu.setAttribute('aria-expanded',String(open))
  get('nav').classList.toggle('open',open)
}
document.addEventListener('click',e=>{if(!e.target.closest('header'))toggle(false)})
menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')==='false')
get('nav').onclick=()=>toggle(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})

get('form').onsubmit=async e=>{
  e.preventDefault()
  const field=get('textarea')
  if(!field.value.trim())return field.focus()
  const pedido='Olá, Ivern Code! Gostaria de um orçamento.\n'+get('form select').value+'\n'+field.value.trim()
  window.open("https://wa.me/5511992162667?text="+encodeURIComponent(pedido),"_blank","noopener")
}
// Superfície tubular de um nó de trevo, desenhada com partículas.
const canvas=get('canvas')
canvas.width=innerWidth<701?900:1500
canvas.height=canvas.width*.88

const {sin,cos,PI}=Math
const tau=2*PI
function curve(t){
  const a=2*t+.24, r=2+.86*cos(3*t)
  return [r*sin(a),-r*cos(a),1.23*sin(3*t)]
}
const points=[]
for(let k=0;k<860;k++){
  const t=tau*k/860
  const [x,y,z]=curve(t)
  const [dx,dy,dz]=curve(t+.001).map((v,i)=>1000*(v-[x,y,z][i]))
  const l=Math.hypot(dx,dy), m=Math.hypot(l,dz)
  for(let j=0;j<76;j++){
    const a=tau*j/76+t*2
    const u=cos(a),v=sin(a)
    const r=.66+.12*cos(3*t+1)
    const X=x+r*(u*dy/l+v*dx*dz/l/m)
    const Y=y+r*(-u*dx/l+v*dy*dz/l/m)
    const Z=z-r*v*l/m
    points.push([X,Y,Z,v,j])
  }
}

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){
    entry.target.classList.add('shown')
    observer.unobserve(entry.target)
  }
}),{rootMargin:'0px 0px 60px'})
document.querySelectorAll('section h2,article,details,form').forEach(el=>{
  el.classList.add('reveal')
  observer.observe(el)
})

function renderKnot(){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!gl){
   const ctx=canvas.getContext('2d')
   ctx.scale(canvas.width/1500,canvas.width/1500)
   for(const [x,y,z] of points){
     ctx.fillStyle='hsla('+(207+7*x)+' 100% '+(60+z*14)+'% / .55)'
     ctx.fillRect(750+x*190,708+y*190,2.8,2.8)
   }
   return
 }
 const renderer=new THREE.WebGLRenderer({canvas,context:gl,alpha:true})
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(39,1500/1320,.1,30)
 camera.position.z=10.8
 const geometry=new THREE.BufferGeometry(),xyz=[],rgb=[]
 for(const [x,y,z,v,j] of points){
   xyz.push(x,-y,z)
   const k=.56+.38*cos(j*.58)
   rgb.push(.08*k,(.42-.095*x+.08*z)*k,k)
 }
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3))
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
 const knot=new THREE.Points(geometry,new THREE.PointsMaterial({
   vertexColors:true,size:.105,transparent:true,opacity:.46,depthWrite:false,blending:THREE.AdditiveBlending
 }))
 knot.scale.setScalar(innerWidth < 700 ? .86 : .81)
 scene.add(knot)
 let x=0,y=0,active=true,frame,last=-100
 window.addEventListener("resize",()=>{knot.scale.setScalar(innerWidth < 700 ? .86 : .81);refresh()})
 window.addEventListener('pointermove',e=>{
   x=e.clientX/innerWidth-.5
   y=e.clientY/innerHeight-.5
 })
 function draw(time){
   if(innerWidth<901 && !reduced.matches && time-last<32){frame=requestAnimationFrame(draw);return}
   last=time
   const t=reduced.matches?0:time*.001
   knot.rotation.z=.15*sin(t*.5)
   knot.rotation.y+=(.45*sin(t*.64)+x*.7-knot.rotation.y)*.05
   knot.rotation.x+=(.28*cos(t*.61)+y*.5-knot.rotation.x)*.05
   knot.position.y=-.23+.09*sin(t)
   renderer.render(scene,camera)
   if(active&&!reduced.matches)frame=requestAnimationFrame(draw)
 }
 function refresh(){cancelAnimationFrame(frame);if(active)draw(performance.now())}
 new IntersectionObserver(([e])=>{active=e.isIntersecting;refresh()}).observe(canvas)
 reduced.addEventListener('change',refresh)
 refresh()
}
renderKnot()



const track=get('.track'), allSlides=[...track.children], modal=get('#projetos dialog')
const sectors=allSlides.map(el=>el.querySelector('small').textContent)
const picker=get('#project')
const sector=get('#sector')
for(const name of [...new Set(sectors)].sort((a,b)=>a.localeCompare(b,'pt-BR'))){
 sector.add(new Option(name,name))
}
let slides=allSlides
function filterProjects(){
 slides=allSlides.filter((slide,i)=>{
   slide.hidden=!!sector.value && sectors[i]!==sector.value
   slide.classList.remove('current')
   return !slide.hidden
 })
 picker.replaceChildren(...slides.map((el,i)=>new Option(el.querySelector('h3').textContent,i)))
 slides.forEach((el,i)=>el.setAttribute('aria-label',(i+1)+' de '+slides.length))
 get('.meter').style.setProperty('--count',slides.length)
 get('.controls').hidden=slides.length===1
 get('#total').textContent=slides.length+(slides.length===1?' projeto':' projetos')
 track.scrollTo({left:0,behavior:'instant'})
 showProject()
}
sector.onchange=filterProjects
picker.onchange=()=>goToProject(+picker.value,true)
let selected=0
function goToProject(index,instant=false){
  selected=(index+slides.length)%slides.length
  track.scrollTo({left:selected*track.clientWidth,behavior:instant?'instant':'auto'})
}
function showProject(){
  selected=Math.max(0,Math.min(slides.length-1,Math.round(track.scrollLeft/track.clientWidth)))
  picker.selectedIndex=selected
 slides.forEach((slide,i)=>{
  slide.classList.toggle('current',i===selected)
  slide.inert=i!==selected
 })
  get('.meter').style.setProperty('--step',selected*100+'%')
  get('.controls output').textContent=String(selected+1).padStart(2,'0')+' / '+slides.length
  get('.controls output').setAttribute('aria-label',slides[selected].querySelector('h3').textContent)
}
filterProjects()
track.addEventListener('scrollend',showProject)
let settling
track.addEventListener('scroll',()=>{
 clearTimeout(settling)
 settling=setTimeout(showProject,160)
})
get('.controls button').onclick=()=>goToProject(selected-1)
get('.controls button:last-child').onclick=()=>goToProject(selected+1)
get('#projetos').addEventListener('keydown',event=>{
 if(!event.target.closest('.track,.controls')||modal.open||!['ArrowLeft','ArrowRight'].includes(event.key))return
 event.preventDefault()
 goToProject(selected+(event.key==='ArrowRight'?1:-1))
 track.focus({preventScroll:true})
})
let activeDemo
const modalViews=[...modal.querySelectorAll('.views button')]
function setView(slide,index){
 const buttons=[...slide.querySelectorAll('.views button')]
 const img=slide.querySelector('img')
 buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===index))
 img.alt=buttons[index].textContent+' · '+slide.querySelector('h3').textContent+' · dados fictícios'
 img.src=buttons[index].dataset.src
 slide.querySelector('.origin').textContent=buttons[index].dataset.kind
 if(slide===activeDemo)modal.querySelector('.origin').textContent=buttons[index].dataset.kind
 if(slide===activeDemo){
  modalViews.forEach((btn,i)=>{
   btn.hidden=!buttons[i]
   if(btn.hidden){
    btn.removeAttribute('aria-pressed')
    return
   }
   btn.textContent=buttons[i].textContent
   btn.setAttribute('aria-pressed',i===index)
  })
  modal.querySelector('img').src=img.src
  modal.querySelector('img').alt=img.alt
 }
}
allSlides.forEach(slide=>{
 const buttons=[...slide.querySelectorAll('.views button')]
 buttons.forEach((button,i)=>button.onclick=()=>setView(slide,i))
 slide.querySelector('.zoom').onclick=()=>{
  activeDemo=slide
  setView(slide,buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true'))
  modal.showModal()
 }
 slide.querySelector('a').onclick=()=>{
  const field=get('textarea')
  if(!field.value.trim()||field.value===field.dataset.suggestion){
   field.value='Gostaria de uma solução semelhante a '+slide.querySelector('h3').textContent+' para minha empresa.'
   field.dataset.suggestion=field.value
  }
 }
})
modalViews.forEach((button,i)=>button.onclick=()=>setView(activeDemo,i))
modal.onclick=e=>{if(e.target===modal||e.target===modal.firstElementChild)modal.close()}
modal.onclose=()=>{activeDemo=null}
document.querySelectorAll('[data-slide]').forEach(button=>{
 button.onclick=()=>{
  const index=Number(button.dataset.slide)
  sector.value=sectors[index]
  filterProjects()
  goToProject(slides.indexOf(allSlides[index]),true)
  track.focus({preventScroll:true})
  get('.filter').scrollIntoView({block:'start'})
 }
})
