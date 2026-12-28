;(()=>{
 const canvas=document.querySelector('.hero canvas')
 const pause=document.querySelector('.motion-tools .pause')
 const quiet=matchMedia('(prefers-reduced-motion: reduce)')
 const compact=matchMedia('(max-width:700px)')
 const TAU=Math.PI*2
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
 // Contornos centrais das espirais no sistema de coordenadas da marca.
 const paths=[
 'M230 160 C257 153 268 130 254 107 C241 85 208 92 204 115 C200 134 224 146 234 130 C241 118 230 112 225 118',
 'M230 160 C215 160 196 146 177 166 C156 188 177 222 201 211 C221 202 213 176 197 180 C185 183 191 197 196 193',
 'M235 159 C222 184 236 213 262 214 C289 216 304 183 282 168 C265 156 247 174 258 187 C265 195 275 188 272 182'
 ]
 const svgNS='http://www.w3.org/2000/svg'
 const center=[230,160]
 const nodes=[-64,30,162,213]
 const pointOnRing=angle=>[230+94*Math.cos(angle),160+94*Math.sin(angle)]
 const rings=nodes.map((deg,i)=>{
   const next=nodes[i+1]??nodes[0]+360
   const a=deg*Math.PI/180,b=next*Math.PI/180
   return 'M'+pointOnRing(a+.12)+' A94 94 0 0 1 '+pointOnRing(b-.06)
 })
 const dots=nodes.map(d=>{
   const [x,y]=pointOnRing(d*Math.PI/180)
   return 'M'+(x-4.4)+','+y+' a4.4 4.4 0 1 0 8.8 0 a4.4 4.4 0 1 0 -8.8 0'
 })
 const curves=[...paths,...rings,...dots].map((d,i)=>{
   const path=document.createElementNS(svgNS,'path')
   path.setAttribute('d',d)
   const len=path.getTotalLength(),n=Math.ceil(len*(compact.matches ? .75 : 1.18))
   const points=[]
   for(let j=0;j<=n;j++){
     const dist=len*j/n,p=path.getPointAtLength(dist)
     const a=path.getPointAtLength(Math.max(0,dist-.35)),b=path.getPointAtLength(dist+.35)
     points.push([(p.x-center[0])*.033,(center[1]-p.y)*.033,Math.atan2(b.x-a.x,b.y-a.y),j/n])
   }
   return {d,points,kind:i<3?0:i<7?1:2}
 })
 let paused=quiet.matches,active=true,frame,last=0,time=0,x=0,y=0,px=0,py=0,hover=false,drag=null
 let ripple=10,twist=0,scroll=0,light=0
 function aim(e){
   const r=canvas.getBoundingClientRect()
   x=clamp(2*(e.clientX-r.left)/r.width-1,-1,1)
   y=clamp(1-2*(e.clientY-r.top)/r.height,-1,1)
   hover=true
 }
 canvas.onpointerdown=e=>{
   if(!e.isPrimary||paused)return
   canvas.setPointerCapture(e.pointerId)
   aim(e)
   drag=e.clientX
   ripple=0
 }
 canvas.onpointermove=e=>{
   if(!e.isPrimary||paused)return
   aim(e)
   if(drag!==null)twist=clamp((e.clientX-drag)/canvas.clientWidth*2,-.85,.85)
 }
 canvas.onpointerleave=()=>{hover=false}
 canvas.onlostpointercapture=()=>{drag=null;hover=false}
 const vertex=`
 attribute vec4 strand;
 uniform float clock, pulse, proximity, density;
 uniform vec2 pointer;
 varying vec3 tint;
 varying float intensity;
 void main(){
   float u=strand.x, phase=strand.y, kind=strand.z, seed=strand.w;
   float t=clock;
   vec2 normal=vec2(cos(position.z),sin(position.z));
   float head=fract(u*.83-t*.39+kind*.26);
   float flash=pow(.5+.5*cos(head*6.2831853),12.);
   float ring=step(.5,kind);
   float radius=mix(.175,.046,ring)*(1.+.15*sin(14.*u-3.*t));
   float a=phase+u*9.-t*2.;
   vec3 p=vec3(position.xy,.11*sin(9.*u-t*2.));
   p.xy+=normal*(cos(a)*radius*(.5+.5*seed)+.024*sin(12.*u+t*2.));
   p.z+=sin(a)*radius;
   if(kind==3.){
     p.z+=sin(phase+t*.5)*.68;
     p.xy+=normal*sin(t*.68+phase)*.18;
   }
   float wave=exp(-pow(abs(length(p.xy)-pulse*4.5)*2.,2.));
   p.xy*=1.+.045*wave;
   vec4 clip=projectionMatrix*modelViewMatrix*vec4(p,1.);
   vec2 delta=clip.xy/clip.w-pointer;
   float local=proximity*exp(-12.*dot(delta,delta));
   clip.xy+=delta*.22*local*clip.w;
   gl_Position=clip;
   float stripe=.5+.5*cos(phase*4.+u*14.-t*3.);
   tint=mix(vec3(.09,.27,1.),vec3(.05,.87,1.),.5+.48*sin(p.y*.82+p.x*.67+t*.65));
   tint+=vec3(.38,.24,.10)*(flash+.65*wave+local);
   if(kind>1.5)tint+=vec3(.28,.18,.04);
   float shine=.16+stripe*.45+.46*flash+.5*local+.4*wave;
   intensity=shine*(.48+.52*seed);
   gl_PointSize=density*(1.8+seed*3.8+flash*4.+wave*4.);
   if(kind==3.) intensity*=.64*(.6+.4*sin(t*2.+phase*7.));
   if(kind==4.){
     gl_PointSize=density*(36.+18.*flash);
     intensity=.036+.048*flash;
   }
 }`
 const fragment=`
 uniform float particles;
 varying vec3 tint;
 varying float intensity;
 void main(){
   float a=intensity;
   if(particles>.5){
     vec2 d=gl_PointCoord-.5;
     a*=exp(-18.*dot(d,d));
   }
   gl_FragColor=vec4(tint,a);
 }`
 function initThree(gl){
   const renderer=new THREE.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
   const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(41,1/.88,.1,40)
   camera.position.z=10.6
   const group=new THREE.Group()
   scene.add(group)
   const common={clock:{value:0},pulse:{value:10},proximity:{value:0},density:{value:1},pointer:{value:new THREE.Vector2()}}
   function layer(particles){
     const xyz=[],data=[],index=[]
     function add(p,phase,kind,seed){
       xyz.push(p[0],p[1],p[2])
       data.push(p[3],phase,kind,seed)
     }
     for(const {points,kind} of curves){
       const count=particles?(kind?2:6):kind?5:compact.matches?24:34
       for(let j=0;j<count;j++){
         const seed=Math.random()
         points.forEach((p,i)=>{
           if(particles&&Math.random()>.37)return
           const k=xyz.length/3
           add(p,TAU*j/count,kind,particles?Math.random():seed)
           if(!particles&&i)index.push(k-1,k)
         })
       }
       if(particles)points.forEach((p,i)=>{if(i%3===0)add(p,0,4,0)})
     }
     if(particles)for(let i=0;i<(compact.matches?620:1100);i++){
       const a=Math.random()*TAU,r=Math.sqrt(Math.random())*3.65
       add([Math.cos(a)*r,Math.sin(a)*r,a,Math.random()],Math.random()*TAU,3,Math.random())
     }
     const g=new THREE.BufferGeometry()
     g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3))
     g.setAttribute('strand',new THREE.Float32BufferAttribute(data,4))
     if(!particles)g.setIndex(index)
     const m=new THREE.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,transparent:true,
       blending:THREE.AdditiveBlending,depthWrite:false,uniforms:{...common,particles:{value:+particles}}})
     group.add(particles?new THREE.Points(g,m):new THREE.LineSegments(g,m))
   }
   layer(false);layer(true)
   return ()=>{
     const width=Math.min(1600,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2)))
     if(width&&canvas.width!==width)renderer.setSize(width,Math.round(width*.88),false)
     common.clock.value=time
     common.pulse.value=ripple
     common.pointer.value.set(px,py)
     common.proximity.value=light
     common.density.value=width/820
     group.rotation.set(Math.sin(time*.96)*.15+py*.26+.36*scroll,Math.sin(time*.85)*.24+px*.38,.085*Math.sin(time*1.2)+twist+scroll*.65)
     group.scale.setScalar((compact.matches ? .99 : .93)+.028*Math.sin(time*1.8))
     group.position.y=.12*Math.sin(time*1.6)+(compact.matches?0:.21)
     renderer.render(scene,camera)
   }
 }
 function fallback(){
   const ctx=canvas.getContext('2d')
   const strokes=curves.map(c=>new Path2D(c.d))
   return ()=>{
     ctx.clearRect(0,0,1200,1056)
     ctx.save()
     ctx.translate(600+px*34,500-py*34)
     ctx.rotate(.08*Math.sin(time)+twist+.6*scroll)
     ctx.scale(4,4);ctx.translate(-230,-160)
     ctx.lineCap='round'
     strokes.forEach((path,i)=>{
       ctx.strokeStyle='#1f81ed';ctx.shadowColor='#32aaff';ctx.shadowBlur=18
       ctx.lineWidth=i<3?10:2.5;ctx.stroke(path)
       ctx.setLineDash([14,75]);ctx.lineDashOffset=-time*43
       ctx.strokeStyle='#96f4ff';ctx.lineWidth=i<3?4:1.5;ctx.stroke(path);ctx.setLineDash([])
     })
     ctx.restore()
   }
 }
 const gl=window.THREE?.Group&&canvas.getContext('webgl2',{alpha:true,antialias:true})
 const render=gl?initThree(gl):fallback()
 function tick(now){
   if(!active||document.hidden)return
   if(last&&now-last<(compact.matches?30:14)){frame=requestAnimationFrame(tick);return}
   const dt=last?Math.min(.1,(now-last)/1000):0
   last=now
   time+=dt;ripple+=dt
   const k=1-Math.exp(-dt*6)
   px+=((hover?x:0)-px)*k
   py+=((hover?y:0)-py)*k
   light+=((hover?1:0)-light)*k
   if(drag===null)twist*=Math.exp(-dt*3)
   scroll+=(clamp(-canvas.getBoundingClientRect().top/canvas.clientHeight,0,1)-scroll)*k
   render()
   if(!paused)frame=requestAnimationFrame(tick)
 }
 function refresh(){cancelAnimationFrame(frame);last=0;tick(performance.now())}
 function setPaused(value){
   paused=value
   pause.textContent=paused?'▶':'Ⅱ'
   pause.setAttribute('aria-label',paused?'Reproduzir animação':'Pausar animação')
   refresh()
 }
 pause.onclick=()=>setPaused(!paused)
 quiet.addEventListener('change',()=>setPaused(quiet.matches))
 new IntersectionObserver(([entry])=>{active=entry.isIntersecting;refresh()}).observe(canvas)
 document.addEventListener('visibilitychange',refresh)
 window.addEventListener('resize',refresh)
 setPaused(paused)
 startScrollEffects()
 function startScrollEffects(){
   const all=s=>[...document.querySelectorAll(s)]
   const services=all('#servicos article')
   const select=document.querySelector('#contato select')
   // Actions use the same order as the service options in the contact form.
   services.forEach((card,i)=>{
     card.style.setProperty('--delay',i%3*75+'ms')
     if(i<5){
       const link=document.createElement('a')
       link.href='#contato'
       link.textContent='Pedir orçamento ↗'
       link.setAttribute('aria-label','Pedir orçamento para '+card.querySelector('h3').textContent)
       link.onclick=()=>{select.selectedIndex=i;select.dispatchEvent(new Event('change'))}
       card.append(link)
     }
     card.onpointermove=e=>{
       if(quiet.matches)return
       const r=card.getBoundingClientRect()
       card.style.setProperty('--spot-x',e.clientX-r.left+'px')
       card.style.setProperty('--spot-y',e.clientY-r.top+'px')
     }
   })
   // Fios de luz atravessam as divisórias conforme o visitante rola a página.
   for(const section of all('#projetos,#faq')){
     const ribbon=document.createElementNS(svgNS,'svg')
     ribbon.setAttribute('aria-hidden','true')
     ribbon.setAttribute('viewBox','0 0 1200 148')
     ribbon.setAttribute('preserveAspectRatio','none')
     ribbon.classList.add('ribbon')
     for(let i=0;i<18;i++){
       const thread=document.createElementNS(svgNS,'path')
       const u=i/17
       thread.setAttribute('d','M0 '+(80+18*u)+' C230 '+(-22+125*u)+' 410 '+(188-92*u)+' 635 74 S950 '+(-5+185*u)+' 1200 '+(82-42*u))
       thread.setAttribute('stroke',i%4===0?'#66eaff':'#347dff')
       thread.setAttribute('stroke-opacity',String(.18+.25*u))
       thread.setAttribute('vector-effect','non-scaling-stroke')
       if(i===10)thread.classList.add('spark')
       ribbon.append(thread)
     }
     section.prepend(ribbon)
   }
   const steps=all('#processo article')
   steps.forEach(step=>{
     const number=document.createElement('span')
     number.className='step-number'
     number.textContent=step.firstChild.textContent
     step.firstChild.replaceWith(number)
   })
   const balance=document.querySelector('.balance')
   const total=balance.querySelector('strong')
   const value=document.createElement('span')
   value.setAttribute('aria-hidden','true')
   total.setAttribute('aria-label',total.textContent)
   total.replaceChildren(value)
   value.textContent='R$ 250 mil'
   let countFrame
   function count(){
     const start=performance.now()
     function show(now){
       const p=quiet.matches?1:Math.min(1,(now-start)/1300)
       value.textContent='R$ '+Math.round(250*(1-(1-p)**3))+' mil'
       if(p<1)countFrame=requestAnimationFrame(show)
     }
     countFrame=requestAnimationFrame(show)
   }
   // Reuse the same curves as a signature at the end of the page.
   const mark=document.createElementNS(svgNS,'svg')
   mark.setAttribute('viewBox','120 50 220 220')
   mark.setAttribute('aria-hidden','true')
   mark.classList.add('signature')
   curves.forEach(({d,kind})=>{
     const path=document.createElementNS(svgNS,'path')
     path.setAttribute('d',d)
     path.setAttribute('pathLength','1')
     path.setAttribute('stroke-width',kind?'1.8':'9')
     mark.append(path)
   })
   document.querySelector('#contato .wrap').append(mark)
   const reveal=new IntersectionObserver(entries=>{
     for(const entry of entries){
       if(!entry.isIntersecting)continue
       const el=entry.target
       reveal.unobserve(el)
       el.classList.add('arrived')
       if(el===balance&&!quiet.matches)count()
     }
   },{rootMargin:'0px 0px -6% 0px'})
   all('.balance,.impact>div:first-child,.track,#setores>h3,#processo article,.signature,section .wrap>small').forEach(el=>reveal.observe(el))
   // Keep scrolling native. Only calculate card lighting while cards are in view.
   const nearby=new Set()
   let scheduled=0
   const progress=document.createElement('div')
   progress.className='page-progress'
   progress.setAttribute('aria-hidden','true')
   document.body.append(progress)
   function paint(){
     scheduled=0
     const h=innerHeight
     const ratio=clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-h),0,1)
     const positions=[]
     if(!quiet.matches)for(const el of nearby){
       const r=el.getBoundingClientRect()
       const progress=el.classList.contains("ribbon")?(h-r.top)/(h+r.height):(h*.9-r.top)/(h*.45+r.height*.4)
       positions.push([el,clamp(progress,0,1)])
     }
     progress.style.transform='scaleX('+ratio+')'
     for(const [el,p] of positions)el.style.setProperty('--progress',p.toFixed(3))
   }
   function schedule(){if(!scheduled)scheduled=requestAnimationFrame(paint)}
   const watcher=new IntersectionObserver(entries=>{
     for(const e of entries){
       if(e.isIntersecting)nearby.add(e.target)
       else nearby.delete(e.target)
     }
     schedule()
   })
   all('.ribbon,#servicos article,#processo .grid,#equipe article,#contato').forEach(el=>watcher.observe(el))
   window.addEventListener('scroll',schedule,{passive:true})
   window.addEventListener('resize',schedule)
   quiet.addEventListener('change',()=>{
     cancelAnimationFrame(countFrame)
     value.textContent='R$ 250 mil'
     schedule()
   })
   schedule()
 }
})()
