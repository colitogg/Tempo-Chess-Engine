;(()=>{
const allowed=()=>/^https:\/\/(www\.chess\.com\/(play\/computer|analysis)|lichess\.org\/analysis)([/?#]|$)/.test(location.href)
if(!allowed())return
const host=document.createElement('div')
host.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2147483600'
document.documentElement.append(host)
const root=host.attachShadow({mode:'open'})
root.innerHTML=`<style>
section,aside{position:fixed;box-sizing:border-box;background:#17271ff5;border:1px solid #649b82;color:#effaf4;font:13px/1.4 system-ui,sans-serif;box-shadow:0 2px 8px #0003}
section{right:14px;top:8px;width:min(328px,94vw);padding:12px;border-radius:8px;pointer-events:auto}
header{display:flex;align-items:center;justify-content:space-between;cursor:move;touch-action:none;font-weight:bold}
button,input{border:0;background:#555c58;color:white;padding:4px 8px;border-radius:2px;font:inherit;cursor:pointer}button:hover{background:#647d70}
p{margin:8px 0 0}input{background:#0d1914;width:100%;box-sizing:border-box;cursor:text;margin:7px 0}
aside{padding:3px 7px;font-weight:600;font-size:11px;border-radius:4px}
svg{position:fixed;pointer-events:none;overflow:visible}
[hidden]{display:none!important}
</style><svg viewBox="0 0 8 8"></svg><aside hidden></aside><section>
<header>Tempo Next<button id="close" aria-label="Close">×</button></header>
<button id="fen">Use FEN</button> <button id="retry" hidden>Retry</button>
<form hidden><input aria-label="FEN" placeholder="Paste all six FEN fields"><button>Apply</button> <button type="button" id="reset">Reset tracking</button></form>
<p role="status">Finding board…</p></section>`
const $=s=>root.querySelector(s),panel=$('section'),badge=$('aside'),svg=$('svg'),msg=$('p')
const lichess=location.hostname==='lichess.org',files='abcdefgh',game=new Chess(),initial=game.fen()
let start=initial,history=[],positions=[start.split(' ')[0]],sig='',rev=0,arrow='',orientation=false,closed=false,timer
const coord=m=>m.from+m.to+(m.promotion||'')
const placement=()=>game.fen().split(' ')[0]
function board(){
 const boards=[...document.querySelectorAll(lichess?'cg-board':'wc-chess-board,chess-board')]
 return boards.sort((a,b)=>b.clientWidth-a.clientWidth)[0]
}
function read(b,r,flip){
 const rows=Array.from({length:8},()=>Array(8).fill('1'))
 const pieces=b.querySelectorAll(lichess?'piece:not(.ghost)':'.piece')
 for(const p of pieces){
  let x,y,v
  if(lichess){
   const a=p.getBoundingClientRect(),type={pawn:'p',bishop:'b',knight:'n',rook:'r',queen:'q',king:'k'}
   x=Math.floor(8*(a.left+a.width/2-r.left)/r.width);y=Math.floor(8*(a.top+a.height/2-r.top)/r.height)
   if(flip){x=7-x;y=7-y}
   v=type[[...p.classList].find(t=>type[t])]
   if(v&&p.classList.contains('white'))v=v.toUpperCase()
  }else{
   const s=p.className.match(/\bsquare-([1-8])([1-8])\b/),m=p.className.match(/\b([wb])([kqrbnp])\b/)
   if(!s||!m)return ''
   x=s[1]-1;y=8-s[2];v=m[1]==='w'?m[2].toUpperCase():m[2]
  }
  if(!v||rows[y]?.[x]!=='1')return ''
  rows[y][x]=v
 }
 return rows.map(row=>row.join('').replace(/1+/g,n=>n.length)).join('/')
}
function record(m){history.push(coord(m));positions.push(placement())}
function sync(target){
 if(placement()===target)return true
 const legal=game.moves({verbose:true})
 for(const m of legal){
  game.move(m)
  if(placement()===target){record(m);return true}
  game.undo()
 }
 const i=positions.lastIndexOf(target)
 if(i>=0){while(history.length>i){game.undo();positions.pop();history.pop()}return true}
 if(target===initial.split(' ')[0]){reset(initial);return true}
 // A bot can answer between two screen updates. Search legal two-ply paths.
 const grid=target.replace(/[1-8]/g,n=>'.'.repeat(+n)).replaceAll('/','')
 const at=s=>grid[8*(8-Number(s[1]))+files.indexOf(s[0])]
 for(const m of legal){
  if(at(m.from)!=='.'&&at(m.from).toLowerCase()===m.piece)continue
  game.move(m)
  const mid=placement()
  for(const n of game.moves({verbose:true})){
   if(at(n.to)?.toLowerCase()!==(n.promotion||n.piece))continue
   game.move(n)
   if(placement()===target){history.push(coord(m),coord(n));positions.push(mid,target);return true}
   game.undo()
  }
  game.undo()
 }
 return false
}
function reset(fen){game.load(fen);start=game.fen();history=[];positions=[placement()]}
function clear(){
 rev++;clearTimeout(timer);arrow='';svg.replaceChildren();badge.hidden=true;$('#retry').hidden=true
}
function paint(){
 if(!arrow)return
 const xy=s=>{let x=files.indexOf(s[0])+.5,y=8.5-Number(s[1]);return orientation?[8-x,8-y]:[x,y]}
 const [x,y]=xy(arrow),[a,b]=xy(arrow.slice(2)),d=Math.hypot(a-x,b-y)
 svg.innerHTML='<path transform="translate('+x+' '+y+') rotate('+Math.atan2(b-y,a-x)*180/Math.PI+')" fill="#44ee94" stroke="#164d34" stroke-width=".035" opacity=".9" d="M0 -.082 H'+(d-.36)+' v-.145 L'+d+' 0 l-.36 .227 v-.145 H0Z"/>'
}
function fail(s){msg.textContent=s;$('#retry').hidden=false}
async function hint(id){
 if(id!==rev||closed||!allowed())return
 if(game.game_over()){msg.textContent=game.in_checkmate()?'Checkmate':'Draw';return}
 msg.textContent='Thinking…'
 try{
  const r=await chrome.runtime.sendMessage({type:'hint',fen:start,moves:[...history]})
  if(id!==rev||closed||!allowed())return
  if(r?.Error)return fail(r.Error)
  const m=game.moves({verbose:true}).find(m=>coord(m)===r?.Move)
  if(!m)return fail('Check the position with Use FEN.')
  arrow=coord(m);paint()
  msg.textContent=badge.textContent='Best move · '+m.from+' → '+m.to+(m.promotion?' = '+m.promotion.toUpperCase():'')
  badge.hidden=false
 }catch{fail('Reload this page and check Connect.cmd.')}
}
function tick(){
 if(!chrome.runtime.id){host.remove();clearInterval(loop);return}
 if(closed||!allowed()){host.style.display='none';if(sig){sig='';clear()}return}
 host.style.display='block'
 const b=board(),r=b?.getBoundingClientRect()
 if(!r||r.width<100){sig='';clear();msg.textContent='Waiting for a board…';return}
 Object.assign(svg.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})
 Object.assign(badge.style,{left:r.left+5+'px',top:r.bottom-28+'px'})
 const f=!!(b.closest('.orientation-black,.flipped')||b.getAttribute('orientation')==='black'||b.hasAttribute('flipped')&&b.getAttribute('flipped')!=='false')
 if(f!==orientation){orientation=f;paint()}
 const s=read(b,r,f)
 if(s===sig)return
 sig=s;clear();msg.textContent='Reading position…'
 const id=rev
 timer=setTimeout(()=>{
  if(id!==rev||!s)return
  if(!sync(s)){fail('Use FEN to sync this position, or start a new game.');return}
  hint(id)
 },160)
}
function retry(){sig='';tick()}
$('#retry').onclick=retry
$('#close').onclick=()=>{closed=true;clear();host.style.display='none'}
chrome.runtime.onMessage.addListener((m,s,reply)=>{if(m==='show'){closed=false;retry();reply(true)}})
$('#fen').onclick=()=>{$('form').hidden=!$('form').hidden;if(!$('form').hidden)$('input').focus()}
$('#reset').onclick=()=>{reset(initial);$('form').hidden=true;retry()}
$('form').onsubmit=e=>{
 e.preventDefault()
 const f=$('input').value.trim(),tmp=new Chess(),p=f.split(' ')[0]
 if(!tmp.load(f)||!['k','K'].every(k=>p.split(k).length===2)||/[Pp]/.test(p.split('/')[0]+p.split('/').at(-1))){fail('Enter a legal six-field chess FEN.');return}
 if(p!==sig){fail('The FEN must match the pieces on this board.');return}
 reset(f);$('form').hidden=true;retry()
}
const h=$('header')
h.onpointerdown=e=>{
 if(e.target!==h)return
 const r=panel.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top
 h.setPointerCapture(e.pointerId)
 h.onpointermove=m=>Object.assign(panel.style,{right:'auto',left:Math.max(0,Math.min(innerWidth-panel.offsetWidth,m.clientX-dx))+'px',top:Math.max(0,Math.min(innerHeight-panel.offsetHeight,m.clientY-dy))+'px'})
 h.onlostpointercapture=()=>h.onpointermove=null
}
const loop=setInterval(tick,100);tick()
})()
