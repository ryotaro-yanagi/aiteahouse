let stack=[]
let z=1,tx=0,ty=0,anim=0,overview=true
const points=new Map(),clamp=v=>Math.max(Math.min(innerWidth/extent[2],(Math.max(60,innerHeight-110))/extent[3])*.65,Math.min(32,v))
function paint(){
 board.style.transform='translate('+tx+'px,'+ty+'px) scale('+z+')'
 $('undo').disabled=!stack.length
 const fitButton=$('fit')
 if(fitButton.getAttribute('aria-pressed')!==String(overview)){
  fitButton.setAttribute('aria-pressed',String(overview))
  fitButton.title=overview?'Restore previous view':'Fit diagram'
 }
 canvas.style.setProperty('--dots',Math.min(.14,.045+.038*z))
 let size=32*z
 while(size>0&&size<21)size*=2
 while(size>42)size/=2
 canvas.style.backgroundSize=size+'px '+size+'px'
 canvas.style.backgroundPosition=(tx-size/2)+'px '+(ty-size/2)+'px'
 board.style.setProperty('--detail',z>.94?1:0)
 board.style.setProperty('--ink',Math.min(4.8,Math.max(1,2.4/z)))
 let cx=(innerWidth/2-tx)/z,cy=(innerHeight/2-10-ty)/z,txt=''
 for(const g of groups){
 const col=Math.floor((cx-g.x+g.w/2)/32),row=Math.floor((cy-g.y+g.w/2)/32)
 if(col>=0&&row>=0&&col<g.n&&row<g.n&&g.w*z>Math.min(innerWidth,innerHeight-120)*.45){
   txt=g.label+' · '+(g.n===10?'AI selection':'Our selection')
   if(z*32>Math.min(innerWidth,innerHeight-96)*.23)txt=g.label+' · '+(row*g.n+col+1)+' / '+g.n*g.n
 }
 }
 $('detail').textContent=txt
}
function go(a,b,s,smooth){
 cancelAnimationFrame(anim)
 if(!smooth||matchMedia('(prefers-reduced-motion: reduce)').matches){tx=a;ty=b;z=s;paint();return}
 let start=performance.now(),x=tx,y=ty,old=z
 const duration=450+Math.min(100,Math.abs(Math.log2(s/old))*35)
 function tick(t){
 let r=Math.max(0,Math.min(1,(t-start)/duration)),u=r*r*(3-2*r)
 tx=x+(a-x)*u;ty=y+(b-y)*u;z=old+(s-old)*u;paint()
 if(u<1)anim=requestAnimationFrame(tick)
 }
 anim=requestAnimationFrame(tick)
}
function remember(key=null){
 stack.push({key,tx,ty,z,overview})
 if(stack.length>24)stack.shift()
}
function previous(){
 const state=stack.pop()
 if(!state)return
 overview=state.overview
 if(overview)fit()
 else go(state.tx,state.ty,state.z,true)
}
$('undo').onclick=previous
function choose(key,fn){
 if(stack.at(-1)?.key===key)return previous()
 remember(key);fn()
}
function focusBox(x,y,w,h,fraction){
 overview=false
 const s=clamp(Math.min((innerWidth-22)/w,Math.max(64,innerHeight-96)/h)*fraction)
 go(innerWidth/2-x*s,innerHeight/2-10-y*s,s,true)
}
function fit(smooth=true){
 if(!overview)remember()
 overview=true
 const [x,y,w,h]=extent
 const s=Math.min((innerWidth-28)/w,Math.max(64,innerHeight-134)/h)
 go(innerWidth/2-x*s,innerHeight/2-34-y*s,s,smooth)
}
function zoom(f,x=innerWidth/2,y=innerHeight/2,smooth=true){
 if(smooth)remember()
 overview=false;let s=clamp(z*f)
 go(x-(x-tx)*s/z,y-(y-ty)*s/z,s,smooth)
}
$('fit').onclick=()=>overview&&stack.length?previous():fit()
let lastWheel=-Infinity
canvas.onwheel=e=>{
 e.preventDefault()
 if(performance.now()-lastWheel>250)remember()
 lastWheel=performance.now()
 if(!e.ctrlKey&&Math.abs(e.deltaX)>0){overview=false;go(tx-e.deltaX,ty-e.deltaY,z,false);return}
 zoom(Math.exp(-e.deltaY*(e.ctrlKey?.012:e.deltaMode?.06:.002)),e.clientX,e.clientY,false)
}
let origin,moved=false,recorded=false
function gesture(){
 let [a,b=a]=points.values()
 return [(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2,Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))]
}
canvas.onpointerdown=e=>{
 if(e.button!==0)return
 cancelAnimationFrame(anim)
 if(!points.size){origin=e;moved=false;recorded=false}else moved=true
 points.set(e.pointerId,e);e.target.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
 if(!points.has(e.pointerId))return
 if(!moved&&Math.hypot(e.clientX-origin.clientX,e.clientY-origin.clientY)<4)return
 if(!recorded){remember();recorded=true}
 moved=true;overview=false
 let [x,y,d]=gesture();points.set(e.pointerId,e)
 let [a,b,l]=gesture(),s=clamp(z*l/d)
 go(a-(x-tx)*s/z,b-(y-ty)*s/z,s,false)
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>points.delete(e.pointerId)
canvas.addEventListener('click',e=>{if(moved&&e.detail){e.stopPropagation();e.preventDefault()}},true)
canvas.ondblclick=e=>{if(!e.target.closest('button'))zoom(2,e.clientX,e.clientY)}
window.onkeydown=e=>{
 if(e.ctrlKey||e.metaKey)return
 if(e.key==='Escape'||e.key==='0')fit()
 if(['+','='].includes(e.key))zoom(1.6)
 if(e.key==='-')zoom(1/1.6)
 let delta={ArrowLeft:[80,0],ArrowRight:[-80,0],ArrowUp:[0,80],ArrowDown:[0,-80]}[e.key]
 if(delta){if(!e.repeat)remember();overview=false;go(tx+delta[0],ty+delta[1],z,false)}
}

function entry(){
 const side=Math.min(innerWidth,innerHeight)
 const scale=Math.min(.84,Math.max(.28,side/(innerWidth<680?1210:1580)))
 const center=innerWidth<680?0:335
 overview=false; stack=[]
 go(innerWidth/2-center*scale,innerHeight/2-22-(innerWidth<680?126:250)*scale,scale,false)
}
let W=innerWidth,H=innerHeight
window.onresize=()=>{
 const dx=(innerWidth-W)/2,dy=(innerHeight-H)/2
 W=innerWidth;H=innerHeight
 for(const state of stack){state.tx+=dx;state.ty+=dy}
 if(overview)fit(false)
 else go(tx+dx,ty+dy,z,false)
}
// Keep the viewport local to this tab, including when the diagram was opened directly.
const viewKey='tea-house-study34'
function snapshot({tx,ty,z,overview}){
 return {x:(W/2-tx)/z,y:(H/2-ty)/z,z,overview}
}
function unpack({x,y,z,overview}){
 if(![x,y,z].every(Number.isFinite)||z<=0)throw Error('Invalid view')
 return {tx:W/2-x*z,ty:H/2-y*z,z,overview}
}
window.addEventListener('pagehide',()=>{
 try{sessionStorage.setItem(viewKey,JSON.stringify({current:snapshot({tx,ty,z,overview}),history:stack.map(snapshot)}))}catch{}
})
try{
 const saved=JSON.parse(sessionStorage.getItem(viewKey))
 if(saved){
  const current=unpack(saved.current)
  stack=saved.history.map(unpack)
  overview=current.overview
  if(overview)fit(false)
  else go(current.tx,current.ty,current.z,false)
 }else entry()
}catch{entry()}
