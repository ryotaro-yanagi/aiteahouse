let z=1,tx=0,ty=0,anim=0,overview=true
const points=new Map(),clamp=v=>Math.max(Math.min(innerWidth/2500,(innerHeight-150)/1450)*.65,Math.min(32,v))
function paint(){
 board.style.transform='translate('+tx+'px,'+ty+'px) scale('+z+')'
 let size=24*z
 while(size<14)size*=2
 while(size>28)size/=2
 canvas.style.backgroundSize=size+'px '+size+'px'
 canvas.style.backgroundPosition=(tx-size/2)+'px '+(ty-size/2)+'px'
 $('pct').textContent=Math.round(z*100)+'%'
}
function go(a,b,s,smooth){
 cancelAnimationFrame(anim)
 if(!smooth||matchMedia('(prefers-reduced-motion: reduce)').matches){tx=a;ty=b;z=s;paint();return}
 let start=performance.now(),x=tx,y=ty,old=z
 function tick(t){
 let u=1-(1-Math.min(1,(t-start)/330))**3
 tx=x+(a-x)*u;ty=y+(b-y)*u;z=old+(s-old)*u;paint()
 if(u<1)anim=requestAnimationFrame(tick)
 }
 anim=requestAnimationFrame(tick)
}
function focusBox(x,y,w,h,smooth=true){
 overview=w===2400&&y===0
 let s=clamp(Math.min((innerWidth-40)/w,(innerHeight-155)/h)*(overview?1:.92))
 go(innerWidth/2-(x+w/2)*s,innerHeight/2-9-(y+h/2)*s,s,smooth)
}
function fit(smooth=true){focusBox(0,0,2400,1400,smooth)}
function zoom(f,x=innerWidth/2,y=innerHeight/2,smooth=true){
 overview=false;let s=clamp(z*f)
 go(x-(x-tx)*s/z,y-(y-ty)*s/z,s,smooth)
}
$('fit').onclick=()=>fit();$('pct').onclick=()=>zoom(1/z)
$('plus').onclick=()=>zoom(1.6);$('minus').onclick=()=>zoom(1/1.6)
canvas.onwheel=e=>{
 e.preventDefault()
 if(!e.ctrlKey&&Math.abs(e.deltaX)>0){overview=false;go(tx-e.deltaX,ty-e.deltaY,z,false);return}
 zoom(Math.exp(-e.deltaY*(e.ctrlKey?.012:e.deltaMode?.06:.002)),e.clientX,e.clientY,false)
}
let origin,moved=false
function gesture(){
 let [a,b=a]=points.values()
 return [(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2,Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))]
}
canvas.onpointerdown=e=>{
 if(e.button!==0)return
 cancelAnimationFrame(anim)
 if(!points.size){origin=e;moved=false}else moved=true
 points.set(e.pointerId,e);e.target.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
 if(!points.has(e.pointerId))return
 if(!moved&&Math.hypot(e.clientX-origin.clientX,e.clientY-origin.clientY)<4)return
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
 if(delta){overview=false;go(tx+delta[0],ty+delta[1],z,false)}
}
window.onresize=()=>{if(overview)fit(false);else paint()}
fit(false)
document.querySelectorAll('.jump').forEach((btn,i)=>btn.onclick=()=>{
 if(i===2)focusBox(0,1022,innerWidth<720?785:2400,378)
 else focusBox(i*1240,0,1160,1000)
})
