;(()=>{
 const canvas=document.querySelector('.hero canvas')
 const pause=document.querySelector('.motion-tools .pause')
 const shape=document.querySelector('.motion-tools .shape')
 const quiet=matchMedia('(prefers-reduced-motion: reduce)')
 const compact=matchMedia('(max-width:700px)')
 const TAU=2*Math.PI
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 const mix=(a,b,k)=>a+(b-a)*k
 let visible=true,paused=quiet.matches,frame,last=0,t=0,mode=0,age=0,burst=0
 let yaw=0,pitch=0,x=0,y=0,px=0,py=0,hover=0,over=false,drag,scroll=0,spin=0
 const weights=[1,0,0],from=weights.slice()
 function change(){
   from.splice(0,3,...weights)
   mode=(mode+1)%3
   age=0
   burst=paused?0:1
   if(paused){weights.fill(0);weights[mode]=1;age=1.55;refresh()}
 }
 function updateButton(){
   pause.textContent=paused?'▶':'Ⅱ'
   pause.setAttribute('aria-label',paused?'Reproduzir animação':'Pausar animação')
 }
 function setPaused(value){
   paused=value
   updateButton()
   refresh()
 }
 pause.onclick=()=>setPaused(!paused)
 shape.onclick=change
 quiet.addEventListener('change',()=>setPaused(quiet.matches))
 updateButton()
 function locate(e){
   const r=canvas.getBoundingClientRect()
   x=((e.clientX-r.left)/r.width-.5)*2
   y=1-2*(e.clientY-r.top)/r.height
   over=Math.abs(x)<1&&Math.abs(y)<1
 }
 window.addEventListener('pointermove',e=>{
   if(!visible||paused)return
   locate(e)
   if(drag&&drag.id===e.pointerId){
     const delta=e.clientX-drag.prev
     if(paused)return
     yaw+=delta*.009
     spin=clamp(delta*.12,-3,3)
     drag.prev=e.clientX
     drag.distance+=Math.abs(delta)
   }
 },{passive:true})
 canvas.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   locate(e)
   canvas.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,prev:e.clientX,distance:0,top:e.clientY}
 }
 canvas.onlostpointercapture=()=>{drag=null;over=false}
 canvas.onpointerleave=()=>{over=false}
 canvas.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return
   if(drag.distance<7&&Math.abs(e.clientY-drag.top)<7)change()
   drag=null
 }
 for(const card of document.querySelectorAll('#servicos article')){
   card.onpointermove=e=>{
     if(quiet.matches)return
     const r=card.getBoundingClientRect()
     card.style.setProperty('--spot-x',e.clientX-r.left+'px')
     card.style.setProperty('--spot-y',e.clientY-r.top+'px')
   }
 }
 // Each vertex stores its position along a strand, its strand index and a seed.
 const vertex=`
 uniform float clock, pulse, proximity, pixels, layer;
 uniform vec3 blend;
 uniform vec2 pointer;
 varying vec3 tint;
 varying float opacity;
 const float TAU=6.2831853;
 void main(){
   float t=clock, seed=position.z, f=position.y;
   float a=f*TAU;
   float u=position.x*TAU;
   if(layer>0.5)u+=t*(.42+seed*.34);
   float phase=a+u*2.+t*1.18;
   float weave=.38+.13*sin(5.*u+2.*t)+.11*sin(a*3.);
   float r=1.91+.81*cos(3.*u+.55*sin(t)) + weave*cos(phase);
   vec3 knot=vec3(r*sin(2.*u),r*cos(2.*u),1.14*sin(3.*u+.55*sin(t))+weave*sin(phase));
   float lat=(f-.5)*2.7+.12*sin(3.*u+t*1.8+a);
   float lon=u+.6*sin(t+2.*a);
   float radius=2.38+.20*cos(5.*lon+3.*a+t*1.4);
   vec3 globe=radius*vec3(cos(lat)*cos(lon),sin(lat),cos(lat)*sin(lon));
   float w=2.15+.65*sin(5.*u+t)+.34*cos(phase);
   vec3 bloom=vec3(w*cos(u),w*sin(u),1.22*cos(5.*u+t)+.6*sin(phase));
   vec3 p=knot*blend.x+globe*blend.y+bloom*blend.z;
   p+=.16*sin(p.yzx*1.7+t*1.65+sin(a)*.72);
   p*=1.+.045*sin(1.8*t)+.29*pulse*sin(a*7.+u*3.);
   if(layer>1.5){
     float spread=.64+seed*seed*1.32;
     p=p*spread+vec3(sin(a*8.),cos(a*11.),sin(a*21.))*(.4+pulse*1.6);
   }
   vec4 v=modelViewMatrix*vec4(p,1.);
   vec4 clip=projectionMatrix*v;
   vec2 d=clip.xy/clip.w-pointer;
   float nearPointer=proximity*exp(-8.*dot(d,d));
   clip.xy+=clip.w*nearPointer*(d*.61+vec2(-d.y,d.x)*.47);
   gl_Position=clip;
   float depth=smoothstep(-13.,-7.5,v.z);
   float wave=pow(.5+.5*cos(3.*u-t*2.8+a*.22),7.);
   float band=.5+.5*sin(a*6.+u*3.-t*2.);
   tint=mix(vec3(.12,.22,1.),vec3(.04,.88,1.),smoothstep(-2.6,2.6,p.y+.8*p.x+sin(u+t)));
   tint=mix(tint,vec3(.68,.40,1.),.52*smoothstep(.4,2.7,-p.x));
   tint+=vec3(.36,.34,.22)*(wave+.65*nearPointer);
   opacity=(.06+.26*band+.48*wave)*(.28+.85*depth);
   if(layer>.5){
     opacity=(.24+.76*seed)*(.3+.7*depth);
     gl_PointSize=pixels*(1.4+4.*seed*seed+3.*wave+nearPointer*4.);
   }else gl_PointSize=1.;
   if(layer>1.5)opacity*=.73*(.66+.34*sin(t*2.+seed*180.));
   opacity*=1.-smoothstep(.77,1.,max(abs(clip.x),abs(clip.y))/clip.w);
 }`
 const fragment=`
 uniform float layer;
 varying vec3 tint;
 varying float opacity;
 void main(){
   float alpha=opacity;
   if(layer>.5){
     vec2 d=gl_PointCoord-.5;
     float q=dot(d,d);
     alpha*=exp(-16.*q)+.6*exp(-75.*q);
   }
   gl_FragColor=vec4(tint,alpha);
 }`
 function threeScene(gl){
   const renderer=new THREE.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
   const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(41,1/.88,.1,40)
   camera.position.z=10.5
   const group=new THREE.Group()
   scene.add(group)
   const uniforms={clock:{value:0},pulse:{value:0},proximity:{value:0},pixels:{value:1},
     blend:{value:new THREE.Vector3()},pointer:{value:new THREE.Vector2()}}
   const mobile=compact.matches
   function layer(id,count,steps){
     const data=[],indices=[]
     for(let i=0;i<count;i++){
       for(let j=0;j<steps;j++){
         const k=data.length/3
         data.push(id?Math.random():j/steps,id?Math.random():i/count,Math.random())
         if(!id)indices.push(k,j===steps-1?k-j:k+1)
       }
     }
     const g=new THREE.BufferGeometry()
     g.setAttribute('position',new THREE.Float32BufferAttribute(data,3))
     if(!id)g.setIndex(indices)
     const mat=new THREE.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,
       uniforms:{...uniforms,layer:{value:id}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})
     const obj=id?new THREE.Points(g,mat):new THREE.LineSegments(g,mat)
     obj.frustumCulled=false
     group.add(obj)
   }
   layer(0,mobile?42:64,mobile?192:288)
   layer(1,mobile?1600:3000,1)
   layer(2,mobile?650:1200,1)
   return ()=>{
     const width=Math.min(1600,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2)))
     if(width&&canvas.width!==width)renderer.setSize(width,Math.round(width*.88),false)
     uniforms.pixels.value=width/870
     uniforms.clock.value=t
     uniforms.pulse.value=burst
     uniforms.proximity.value=hover
     uniforms.blend.value.set(...weights)
     uniforms.pointer.value.set(px,py)
     group.rotation.set(.42*Math.sin(t*.85)+pitch+scroll*.85,.68*Math.sin(t*.56)+yaw+px*.35,t*.29+.22*Math.sin(t*.67)+scroll*1.3)
     group.position.y=.12*Math.sin(t*1.38)+(compact.matches?0:.16)
   group.scale.setScalar(compact.matches?1:.92)
     renderer.render(scene,camera)
   }
 }
 function fallback(){
   const ctx=canvas.getContext('2d')
   return ()=>{
     ctx.clearRect(0,0,1200,1056)
     ctx.save()
     ctx.translate(600+px*46,528+py*46)
     ctx.rotate(t*.35+yaw+scroll)
     ctx.globalCompositeOperation='lighter'
     for(let j=0;j<40;j++){
       ctx.strokeStyle='hsla('+(185+j*1.5)+',95%,59%,.35)'
       ctx.beginPath()
       for(let i=0;i<=180;i++){
         const u=TAU*i/180,a=j*TAU/40
         const r=305+weights[0]*118*Math.cos(3*u+t)+weights[2]*114*Math.sin(5*u+t)+54*Math.cos(a+u*2+t)
         ctx.lineTo(r*Math.cos(u*(1+weights[0])),r*Math.sin(u*(1+weights[0]))*(1-weights[1]*(1-Math.cos(a+t))))
       }
       ctx.stroke()
     }
     ctx.restore()
   }
 }
 const gl=window.THREE?.Group&&canvas.getContext('webgl2',{alpha:true,antialias:true})
 const render=gl?threeScene(gl):fallback()
 function tick(now){
   if(!visible||document.hidden)return
   if(!paused&&last&&now-last<(compact.matches?30:14)){frame=requestAnimationFrame(tick);return}
   const dt=paused||!last?0:Math.min(.10,(now-last)/1000)
   last=now
   t+=dt
   age+=dt
   if(age>8&&!paused)change()
   const progress=Math.min(1,age/1.55)
   const k=progress*progress*(3-2*progress)
   if(!paused)weights.forEach((_,i)=>weights[i]=mix(from[i],Number(i===mode),k))
   const ease=1-Math.exp(-dt*6)
   px=mix(px,over?x:0,ease)
   py=mix(py,over?y:0,ease)
   hover=mix(hover,over?1:0,ease)
   pitch=mix(pitch,py*.48,ease)
   if(!drag){yaw+=spin*dt;spin*=Math.exp(-3*dt)}
   scroll=mix(scroll,clamp(window.scrollY/innerHeight,0,1),ease)
   burst*=Math.exp(-dt*2.3)
   render()
   if(!paused)frame=requestAnimationFrame(tick)
 }
 function refresh(){cancelAnimationFrame(frame);last=0;tick(performance.now())}
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas)
 document.addEventListener('visibilitychange',refresh)
 window.addEventListener('resize',refresh)
 refresh()
})()
