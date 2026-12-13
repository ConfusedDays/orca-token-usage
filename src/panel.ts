// @ts-nocheck
import {placement,heatLevel,aligned,nextIndex} from './report.ts'
import {prices,day} from './report.ts'
const $=id=>document.getElementById(id)
const style=document.createElement('style')
style.textContent=`

:root{color-scheme:light;--bg:#fff;--fg:#19202d;--muted:#606979;--accent:#485cdf;--gap:16px}
.dark{color-scheme:dark;--bg:#191b20;--fg:#eef0f6;--muted:#a4aaba;--accent:#91a2ff}
*{box-sizing:border-box;font-variant-numeric:tabular-nums;accent-color:var(--accent)}
body{--line:color-mix(in srgb,var(--fg) 11%,transparent);--soft:color-mix(in srgb,var(--fg) 6%,var(--bg));--tint:color-mix(in srgb,var(--accent) 15%,var(--bg));margin:auto;max-width:1160px;padding:var(--gap);font:13px/1.5 var(--orca-font-sans,system-ui),"Microsoft YaHei",sans-serif;background:var(--bg);color:var(--fg);overflow-wrap:anywhere}
body.dense{--gap:8px;font-size:12px}
h1,h2,p{margin:0}h1{font-size:17px}h2{font-size:14px;font-weight:600}small,.sub{color:var(--muted);font-size:12px}
header,.line,.box,.inline>label{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
header,.spread,.box,.inline>label{justify-content:space-between}
input,select,button,textarea{min-width:0;max-width:100%;border:1px solid transparent;border-radius:8px;padding:4px 8px;color:inherit;background:var(--soft);font:inherit}
button,select{cursor:pointer}button:disabled{opacity:.42;cursor:default}
button:hover:enabled,select:hover,#pick label:hover,tr:hover{background:var(--tint)}
button:active:enabled{transform:translateY(1px)}:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.primary,.on,#refresh,.active{color:var(--accent);font-weight:600}.primary{background:var(--tint);padding:6px 12px}
#refresh,nav button{background:none}.active:after{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;background:currentColor;margin-left:4px;vertical-align:middle}
nav{display:grid;grid-template-columns:repeat(5,1fr);margin:12px 0 16px;background:var(--soft);border-radius:11px;padding:4px;position:relative}
nav button{position:relative;font-size:clamp(11px,3.2vw,13px);padding:5px 0;letter-spacing:-.25px}
nav i{position:absolute;inset:4px auto 4px 4px;width:calc((100% - 8px)/5);background:var(--bg);border-radius:8px;box-shadow:0 1px 5px #0002}
section{padding:var(--gap) 0;border-top:1px solid var(--line)}
.grid,.metrics,.charts{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:8px}
.grid>*{grid-column:span 6;min-width:0}.charts>*{grid-column:span 12;min-width:0}.charts{row-gap:0}
.metrics{row-gap:12px;margin:var(--gap) 0}.metrics>div{grid-column:span 6;display:block;margin:0}
.metrics b{display:block;font-size:clamp(21px,6.6vw,29px);line-height:1.35;font-weight:600;letter-spacing:-.04em;white-space:nowrap;overflow:hidden}
.metrics small{font-weight:500}.box b[data-roll]{overflow:hidden}.box b span{display:inline-block;position:relative}
b i[data-glyph]{position:absolute;left:0;font-style:normal}b i[data-glyph]:before{content:attr(data-glyph)}
hr{border:none;border-top:1px solid var(--line);margin:var(--gap) 0}
.choice{display:inline-flex;gap:10px;justify-content:space-between;align-items:center;text-align:left}
.choice span,.options span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.choice:after{content:'';width:6px;height:6px;flex:none;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:translateY(-2px) rotate(45deg);margin:0 3px}
.choice[aria-expanded=true]{background:var(--tint);color:var(--accent)}
.choice[aria-expanded=true]:after{transform:translateY(2px) rotate(225deg)}
@media(prefers-reduced-motion:no-preference){html:not(.paused) .choice:after{transition:transform 170ms cubic-bezier(.2,0,0,1)}}
.popup,.tip{position:fixed;z-index:20;padding:5px;border:1px solid var(--line);border-radius:11px;background:var(--bg);box-shadow:0 5px 24px #0002,0 1px 5px #0001}
.popup{display:flex;flex-direction:column;max-width:calc(100vw - 16px);min-width:min(160px,100vw - 16px);overflow:hidden}
.popup input{flex:none;margin-bottom:4px}
.options{overflow:auto;overscroll-behavior:contain;max-height:264px;scrollbar-width:thin}
.options button{display:flex;width:100%;min-height:31px;align-items:center;justify-content:space-between;gap:10px;background:none}
.options [aria-selected=true]{color:var(--accent);font-weight:600;background:var(--soft)}
.options [aria-selected=true]:after{content:'✓'}
.options button:focus{outline:2px solid var(--accent);outline-offset:-2px}
html.locked{overflow:hidden;scrollbar-gutter:stable;overscroll-behavior:none}
.tip{width:max-content;pointer-events:none;max-width:calc(100vw - 16px);padding:6px 10px;font-size:12px}
.heat{overflow-x:auto;margin:12px 0 8px;display:grid;grid-auto-columns:28px;grid-template-columns:38px;grid-auto-rows:28px;align-items:center;scrollbar-width:thin;overscroll-behavior-x:contain}
.heat small{font-size:11px;text-align:center;white-space:nowrap}
.heat .weekday{position:sticky;left:0;background:var(--bg);z-index:1;line-height:28px;text-align:left}
.heat.short{grid-template-columns:repeat(var(--count),minmax(0,1fr));max-width:calc(var(--count)*60px)}
.heat button{scroll-margin-left:38px;background:none;padding:0;display:grid;place-items:center;height:28px}
.heat i,.legend i{border-radius:50%;display:inline-block;width:var(--d,10px);height:var(--d,10px);background:color-mix(in srgb,var(--accent) var(--ink,0%),var(--bg))}
i[data-level="0"]{border:1.5px solid var(--muted)}
i[data-level="-1"]{border:1px dashed var(--muted);opacity:.72}
.legend{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.dot{display:inline-block;width:10px;height:10px;border-radius:3px}
.track{display:flex;height:5px;border-radius:4px;background:var(--soft);margin:6px 0 12px;overflow:hidden;transform-origin:left}
.track i{height:100%;background:var(--accent)}.stack{height:12px;gap:2px}
.mix{display:grid;grid-template-columns:minmax(0,1fr) 92px;align-items:center;gap:4px}
.mix span,td.model{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mix strong{text-align:right;white-space:nowrap;font-weight:500}
h2+ .mix,h2+.line,.box,.row{margin-top:8px}
.warn,#error{color:var(--accent)}
label{display:block;margin:8px 0}label .choice,label input:not([type=checkbox]),textarea,.full,#pin{width:100%}
.inline>label>*:not([type=checkbox]){width:52%}#drop{width:85px}#compact{order:2;appearance:none;width:32px;height:18px;border-radius:12px;padding:2px;background:var(--muted);cursor:pointer}
#compact:checked{background:var(--accent)}#compact:before{display:block;content:'';background:var(--bg);width:12px;height:12px;border-radius:50%}#compact:checked:before{transform:translateX(14px)}
.scroll{overflow:auto;max-height:62vh;margin:12px 0}table{border-collapse:separate;border-spacing:0;white-space:nowrap;font-size:12px;width:100%;text-align:right}
td,th{padding:7px 6px;border-bottom:1px solid var(--line)}th{position:sticky;top:0;background:var(--soft);color:var(--muted)}th button{border:none;background:none;padding:0}
td:first-child,th:first-child,td.model,th:nth-child(2){text-align:left}td.model{max-width:clamp(80px,24vw,260px)}
#pick{max-height:264px;overflow:auto;margin:8px 0}#pick label{display:flex;gap:8px;padding:8px 4px;margin:0;border-bottom:1px solid var(--line)}#pick label:has(:checked){color:var(--accent);background:var(--tint)}
#find,#filter{margin:8px 0;padding:8px}#read{width:100%;margin-top:8px}
pre{white-space:pre-wrap;font:inherit;max-height:230px;overflow:auto}
svg{display:block;width:100%;height:72px;color:var(--accent);transform-origin:bottom}
.trend{height:108px;margin:8px 0 4px}.fold{transform-origin:top;padding-top:8px}.sub:empty{display:none}
#range{max-width:40%}.dates{font-size:11px}.row{line-height:1.9}
[hidden]{display:none!important}
@media(min-width:680px){.metrics>div,.grid>*{grid-column:span 3}.charts>*{grid-column:span 6}.charts{column-gap:4px}.charts section:first-child{padding-right:16px}.trend{height:164px}#pick{max-height:360px}.inline>label>*:not([type=checkbox]){max-width:320px}}
@media(prefers-reduced-motion:no-preference){html:not(.paused) :is(button,select,#compact){transition:transform .1s}}
`
document.head.append(style)
document.body.innerHTML='<header><h1></h1><button id="refresh"></button></header><nav></nav><div id="error" role="alert"></div><main></main>'
const main=document.querySelector('main'),nav=document.querySelector('nav')
const defaults={range:'7',from:day(new Date()),to:day(new Date()),model:'',source:'',currency:'USD',fx:7,prices:{},heat:'tokens',language:'auto',compact:false,drop:30}
let knownModels=[]
let c={...defaults},page=0,sort='at',asc=false,tab=0,session='',pin='',files=[],data={},seq=0,docs=[],chosen=new Set(),busy=false,model=''
const en=()=>c.language==='en'||(c.language==='auto'&&!/^zh/i.test(orca.locale||'zh'))
const t=(a,b)=>en()?b:a
const labels=()=>[t('总览','Overview'),t('请求','Requests'),t('实时','Live'),t('会话','Sessions'),t('设置','Settings')]
const escapeHTML=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const e=escapeHTML
const exact=v=>v==null?'—':typeof v==='string'?v:v.toLocaleString('en-US',{maximumFractionDigits:12})
function num(v){
  if(typeof v!=='number'||v<10000)return exact(v)
  const units=en()?[[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K']]:[[1e12,' 万亿'],[1e8,' 亿'],[1e4,' 万']]
  const [scale,unit]=units.find(([n])=>v>=n)
  return +((v/scale).toFixed(2))+unit
}
const value=v=>'<span title="'+exact(v)+'">'+num(v)+'</span>'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let previous=-1,enter=false,expanded=false
const seen=new Map(),digits=new Map()
function stop(){
  dismiss(false,true)
  for(const a of document.getAnimations())a.cancel()
  if($('filters'))$('filters').hidden=!expanded
}
function animate(el,frames,duration,delay=0){
  if(document.visibilityState==='hidden'||reduced.matches||(data.left&&el.closest('#view')&&!el.matches('#view')))return
  return el.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.2,0,0,1)'})
}
function visibility(){
  document.documentElement.classList.toggle('paused',document.hidden)
  stop()

}
document.addEventListener('visibilitychange',visibility)
reduced.addEventListener('change',stop)
function delay(){
  return new Promise(resolve=>{
    let timer
    function pause(){clearTimeout(timer);if(!document.hidden)finish()}
    function finish(){document.removeEventListener('visibilitychange',pause);resolve()}
    document.addEventListener('visibilitychange',pause)
    if(!document.hidden)timer=setTimeout(finish,35)
  })
}
function reveal(){
  if(tab===2)main.querySelectorAll('.box b').forEach((el,i)=>el.dataset.roll='live'+i)
  if(enter)animate(main,{opacity:[0,1]},150)
  enter=false
  for(const el of main.querySelectorAll('.metrics b,[data-roll]')){
    const id=el.dataset.roll||el.parentElement.querySelector('small').textContent
    const next=el.textContent,prior=digits.get(id),old=prior?.text||''
    const parts=[]
    parts.length=next.length
    digits.set(id,{text:next,parts})
    if((next===old&&!prior?.parts.some(x=>x?.motion?.playState==='running'))||document.hidden||data.left||reduced.matches)continue
    el.textContent=''
    Array.from(next).forEach((ch,i)=>{
      const before=aligned(old,next,i)
      const prev=aligned(prior?.parts||[],next,i)
      const progress=prev?.motion?.effect.getComputedTiming().progress??1
      if(!/\d/.test(ch)||(before===ch&&progress===1)||(!before&&ch==='0')){el.append(ch);return}
      const span=document.createElement('span')
      span.textContent=ch
      el.append(span)
      let offset=1,glyphs=[/\d/.test(before)?before:'0']
      if(progress<1){
        // Recreate just the two glyphs crossing the clipping boundary.
        const position=prev.offset*(1-progress)
        const lower=Math.floor(position)
        const visible=[before,...prev.glyphs].slice(lower,lower+2)
        offset=position-lower
        if(visible[0]===ch)glyphs=visible.slice(1)
        else {glyphs=visible;offset++}
      }
      glyphs.forEach((v,j)=>{
        const layer=document.createElement('i')
        layer.dataset.glyph=v
        layer.style.bottom=(j+1)*100+'%'
        span.append(layer)
      })
      parts[i]={glyphs,offset,motion:animate(span,{transform:['translateY('+offset*100+'%)','translateY(0)']},400)}
    })
  }
  main.querySelectorAll('svg,.track,.heat').forEach((el,i)=>{
    const key=tab+':'+i,signature=el.outerHTML
    if(seen.get(key)===signature)return
    seen.set(key,signature)
    animate(el,{opacity:[0,1],transform:[el.matches('.heat')?'translateY(6px)':el.matches('svg')?'scaleY(.25)':'scaleX(0)','scale(1)']},300,Math.min(i,10)*10)
  })
}
const pct=v=>v==null?'—':v+'%'
const date=v=>v?new Date(v).toLocaleString(en()?'en-GB':'zh-CN',{hour12:false}):'—'
const money=v=>v==null?'—':(c.currency==='USD'?'$':'¥')+v.toFixed(v<1?5:2)
const short=k=>k.split('/')[0]+' · '+k.slice(-10)
const btn=(id,text,cls='')=>`<button id="${id}" class="${cls}">${text}</button>`
const choices=new Map()
function select(id,values,sel,caption){
  choices.set(id,values)
  const item=values.find(([v])=>v===sel)||values[0]
  return '<button class="choice" aria-haspopup="listbox" aria-expanded="false" title="'+e(caption)+'" aria-label="'+e(caption+' · '+item[1])+'" id="'+id+'" value="'+e(item[0])+'"><span>'+e(item[1])+'</span></button>'
}
let activeMenu,closing
function clearClosing(){
  closing?.getAnimations().forEach(a=>a.cancel())
  closing?.remove();closing=null
}
function dismiss(restore=true,instant=false){
  clearClosing()
  if(!activeMenu)return
  const {trigger,popup,frames}=activeMenu
  activeMenu=null
  popup.dispatchEvent(new Event('closed'))
  document.documentElement.classList.remove('locked')
  trigger.setAttribute('aria-expanded','false')
  trigger.removeAttribute('aria-controls')
  if(restore)trigger.focus({preventScroll:true})
  popup.inert=true
  popup.querySelector('.options').removeAttribute('id')
  closing=popup
  const current={opacity:getComputedStyle(popup).opacity,transform:getComputedStyle(popup).transform}
  popup.getAnimations().forEach(a=>a.cancel())
  const motion=!instant&&animate(popup,[current,frames[0]],130)
  if(motion)motion.onfinish=()=>{popup.remove();if(closing===popup)closing=null}
  else clearClosing()
}
function openChoice(trigger){
  dismiss(false,true)
  const values=choices.get(trigger.id)
  if(!values)return
  const popup=document.createElement('div')
  popup.className='popup'
  const search=t('搜索','Search')
  popup.innerHTML=(values.length>8?'<input type="search" aria-label="'+search+'" placeholder="'+search+'">':'')+'<div class="options" id="choices" role="listbox"></div>'
  document.body.append(popup)
  const list=popup.lastChild,input=popup.querySelector('input')
  list.setAttribute('aria-label',trigger.title)
  trigger.setAttribute('aria-controls','choices')
  trigger.setAttribute('aria-expanded','true')
  document.documentElement.classList.add('locked')
  let rows,index
  function move(i){
    index=i
    const row=list.children[i]
    if(row&&i>=0){
      row.focus({preventScroll:true})
      row.scrollIntoView({block:'nearest'})
    }
  }
  function draw(){
    const q=input?.value.trim().toLowerCase()||''
    rows=values.filter(([v,name])=>!q||String(name).toLowerCase().includes(q)||String(v).toLowerCase().includes(q))
    index=Math.max(0,rows.findIndex(([v])=>String(v)===trigger.value))
    list.innerHTML=rows.map(([v,name],i)=>'<button role="option" tabindex="-1" data-index="'+i+'" title="'+e(name)+'" aria-selected="'+(String(v)===trigger.value)+'"><span>'+e(name)+'</span></button>').join('')||'<small>'+t('没有匹配项','No matches')+'</small>'
    list.scrollTop=0
  }
  draw()
  function place(){
    const rect=trigger.getBoundingClientRect()
    popup.style.height=popup.style.width=''
    const pos=placement(rect,popup.offsetWidth,popup.offsetHeight,innerWidth,innerHeight)
    for(const k of ['width','height','top','left'])popup.style[k]=pos[k]+'px'
    return pos.up
  }
  const up=place()
  const frames=[{opacity:0,transform:'translateY('+(up?6:-6)+'px)'},{opacity:1,transform:'translateY(0)'}]
  activeMenu={trigger,popup,frames,place}
  animate(popup,frames,150)
  function pick(i){
    if(!rows[i])return
    const [v,name]=rows[i]
    dismiss()
    trigger.firstChild.textContent=name
    trigger.value=v
    trigger.setAttribute('aria-label',trigger.title+' · '+name)
    trigger.dispatchEvent(new Event('change'))
  }
  list.onclick=ev=>{const b=ev.target.closest('button');if(b)pick(+b.dataset.index)}
  popup.onkeydown=ev=>{
    const k=ev.key,typing=ev.target===input
    if(k==='Tab'){dismiss();return}
    if(k==='Escape'){ev.preventDefault();ev.stopPropagation();dismiss();return}
    if(['ArrowDown','ArrowUp','Home','End'].includes(k)){
      ev.preventDefault()
      move(nextIndex(typing?(k==='ArrowDown'?-1:0):index,k,rows.length))
    }else if(k==='Enter'||(k===' '&&!typing)){
      ev.preventDefault();pick(index)
    }else if(input&&!typing&&k.length===1&&!ev.ctrlKey&&!ev.metaKey){
      ev.preventDefault();input.focus();input.value+=k;draw()
    }
  }
  if(input){
    input.oninput=draw
    input.focus({preventScroll:true})
    list.children[index]?.scrollIntoView({block:'nearest'})
  }else move(index)
}
document.addEventListener('click',ev=>{
  const b=ev.target.closest('.choice')
  if(b&&!b.disabled)activeMenu?.trigger===b?dismiss():openChoice(b)
})
document.addEventListener('pointerdown',ev=>{
  if(activeMenu&&!activeMenu.popup.contains(ev.target)&&!activeMenu.trigger.contains(ev.target))dismiss(false)
},true)
window.addEventListener('resize',()=>activeMenu?.place())
new MutationObserver(()=>{
  if(activeMenu&&!activeMenu.trigger.isConnected)dismiss(false,true)
  if(tipAnchor&&!main.contains(tipAnchor))hideTip()
}).observe(main,{childList:true,subtree:true})
function bead(n){
  return '<i data-level="'+n+'" style="--d:'+(n>0?8+2*n:10)+'px;--ink:'+(n>0?20+n*16:0)+'%"></i>'
}
function matrix(days,vals,max,detail){
  const short=days.length<=7
  const offset=(new Date(days[0]+'T12:00').getDay()+6)%7
  const names=en()?['Mon','Tue','Wed','Thu','Fri','Sat','Sun']:Array.from('一二三四五六日')
  const label=(x,y,text,cls='')=>'<small class="'+cls+'" style="grid-area:'+y+'/'+x+'">'+text+'</small>'
  let html='<div class="heat'+(short?' short':'')+'" style="--count:'+days.length+'">'
  if(!short)names.forEach((s,i)=>html+=label(1,i+2,s,'weekday'))
  let last=-2,month=''
  days.forEach((d,i)=>{
    const x=short?i+1:2+Math.floor((i+offset)/7),weekday=(i+offset)%7
    if(short)html+=label(x,1,names[weekday])+label(x,3,d.slice(5))
    else if(month!==d.slice(0,7)&&x>last){
      month=d.slice(0,7)
      html+=label(x,1,en()?new Date(d+'T12:00').toLocaleString('en',{month:'short'}):Number(d.slice(5,7))+'月')
      last=x
    }
    html+='<button style="grid-area:'+(short?2:weekday+2)+'/'+x+'" data-day="'+d+'" aria-label="'+e(detail(i))+'">'+bead(heatLevel(vals[i],max))+'</button>'
  })
  return html+'</div><small class="legend">'+bead(0)+t('零','Zero')+'　'+bead(-1)+t('缺失','Missing')+'</small>'
}
let tipAnchor
const tip=document.createElement('div')
tip.className='tip'
function hideTip(){tip.remove();tipAnchor=null}
function showTip(b){
  tipAnchor=b
  tip.textContent=b.getAttribute('aria-label')
  document.body.append(tip)
  const r=b.getBoundingClientRect()
  tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,r.left+(r.width-tip.offsetWidth)/2))+'px'
  tip.style.top=(r.top>tip.offsetHeight+12?r.top-tip.offsetHeight-6:r.bottom+6)+'px'
}
document.addEventListener('scroll',()=>{
  if(!tipAnchor)return
  const r=tipAnchor.getBoundingClientRect(),box=tipAnchor.parentNode.getBoundingClientRect()
  if(tipAnchor===document.activeElement&&r.right>box.left&&r.left<box.right&&r.bottom>0&&r.top<innerHeight)showTip(tipAnchor)
  else hideTip()
},true)
const box=(label,v,title='')=>`<div class="box" title="${e(title)}"><small>${label}</small><b>${e(v)}</b></div>`
const bar=n=>`<div class="track"><i style="width:${Math.min(100,n||0)}%"></i></div>`
const click=(id,fn)=>$(id).onclick=fn
const change=(id,fn)=>$(id).onchange=ev=>fn(ev.target.value)
const err=()=>$('error').textContent=t('操作失败，请检查选择或配置后重试。','Action failed. Check your selection or settings.')
const feeHint=()=>t('离线参考价 × 各档用量，缺写入按 0，未定价项不计。','Offline estimates, missing writes count as zero. Unpriced requests excluded.')
const sourceList=['Codex','DSH','Antigravity','Claude','Pi','OpenCode']
function clean(v){
  const next={...defaults,prices:{}}
  for(const [k,allowed] of Object.entries({range:['1','7','30','custom'],currency:['USD','CNY'],heat:['tokens','n'],language:['auto','en','zh'],source:['',...sourceList]})){
    if(allowed.includes(v[k]))next[k]=v[k]
  }
  for(const k of ['from','to'])if(/^\d{4}-\d\d-\d\d$/.test(v[k])&&day(new Date(v[k]+'T12:00'))===v[k])next[k]=v[k]
  if(Number.isInteger(v.drop)&&v.drop>=1&&v.drop<=100)next.drop=v.drop
  if(Number.isFinite(v.fx)&&v.fx>0&&v.fx<=10000)next.fx=v.fx
  next.compact=v.compact===true
  const safe=k=>typeof k==='string'&&/^[\w./:+ -]{1,100}$/.test(k)&&!(k in Object.prototype)
  if(safe(v.model))next.model=v.model
  for(const [k,p] of Object.entries(v.prices||{}).slice(0,300))if(safe(k)&&Array.isArray(p)&&p.length===4&&p.every(n=>Number.isFinite(n)&&n>=0&&n<=1e6))next.prices[k]=p
  return next
}
function persist(){return orca.storage.set('view110',clean(c)).catch(err)}
function shell(){
  const start=nav.firstChild&&getComputedStyle(nav.firstChild).transform
  stop()
  document.body.className=c.compact?'dense':''
  document.documentElement.lang=en()?'en':'zh'
  document.querySelector('h1').textContent=t('会话用量','Session usage')
  $('refresh').textContent=t('↻ 刷新','↻ Refresh')
  nav.innerHTML='<i></i>'+labels().map((s,i)=>btn('tab'+i,s,i===tab?'on':'')).join('')
  const pill=nav.firstChild,pos=i=>'translateX('+i*100+'%)'
  pill.style.transform=pos(tab)
  enter=previous!==tab
  if(enter&&previous>=0)animate(pill,{transform:[start,pos(tab)]},170)
  previous=tab
  labels().forEach((_,i)=>click('tab'+i,()=>{if(tab!==i){expanded=false;tab=i;go()}}))
}
function go(force=false){
  busy=false
  seq++;docs=[];choices.clear();chosen.clear();$('error').textContent=''
  shell()
  if(tab===4){settings();return reveal()}
  main.innerHTML='<section>'+t('读取本地索引…','Reading local index…')+'</section>'
  load(force,true)
}
async function load(refresh=false,catalog=false){
  const focusId=document.activeElement?.closest('.choice')?.id
  const token =++seq
  busy=true
  try{
    do{
      const payload=tab<2?{...c,page,sort,asc,session}:{pin}
      const res=await orca.plugin.request('usage',{...payload,refresh,catalog})
      if(token!==seq)return
      refresh=catalog=false
      if(res.files)files=res.files
      if(res.report?.models.length)knownModels=[...new Set([...knownModels,...res.report.models])]
      data=res
      if(activeMenu&&tab<3)await new Promise(resolve=>activeMenu.popup.addEventListener('closed',resolve,{once:true}))
      if(token!==seq)return
      if(tab<2)overview()
      if(tab===2)live()
      if(tab===3)tools()
      reveal()
      if(focusId&&document.activeElement===document.body)$(focusId)?.focus({preventScroll:true})
      if(!res.left)break
      await delay()
    }while(token ===seq)
  }catch{if(token ===seq){main.innerHTML='';err()}}
  finally{if(token ===seq)busy=false}
}
function overview(){
  const r=data.report
  const all=(id,title,items,sel,fn)=>select(id,[['',title],...items.map(v=>[v,fn?fn(v):v])],sel,title)
  const custom=c.range==='custom'
  main.innerHTML=`<div class="line spread">${select('range',[['1',t('今天','Today')],['7',t('最近 7 天','Last 7 days')],['30',t('最近 30 天','Last 30 days')],['custom',t('自定义','Custom')]],c.range,t('范围','Range'))}
  <small class="dates">${r.start.slice(5)} → ${r.end.slice(5)}</small>
  ${btn('toggle',t('筛选','Filters'),session||c.source||c.model?'active':'')}</div>
  <div id="filters" class="grid fold" ${expanded?'':'hidden'}>
  ${all('source',t('全部来源','All sources'),sourceList,c.source)}
  ${all('model',t('全部模型','All models'),[...new Set([...r.models,c.model].filter(Boolean))],c.model)}
  ${all('session',t('全部会话','All sessions'),files,session,short)}
  </div>${custom?'<div class="grid fold">'+['from','to'].map(k=>'<input type="date" id="'+k+'" value="'+c[k]+'">').join('')+'</div>':''}
  <p class="sub" style="margin:9px 0">${data.left?t('正在索引，剩余 ','Indexing · ')+data.left:''}
  ${data.failed?t(' 读取失败 ',' Failed ')+data.failed:''} ${r.unknown?t(' 未标日期 ',' Undated ')+r.unknown:''}</p><div id="view"></div>`
  $('toggle').setAttribute('aria-expanded',String(expanded))
  click('toggle',()=>{
    stop()
    const el=$('filters')
    expanded=!expanded
    $('toggle').setAttribute('aria-expanded',String(expanded))
    el.hidden=false
    const frames=[{opacity:0,transform:'scaleY(0)'},{opacity:1,transform:'scaleY(1)'}]
    const motion=animate(el,expanded?frames:frames.reverse(),180)
    if(motion){
      // Measure once at toggle time. The content follows the fold on the compositor.
      const offset='translateY(-'+el.offsetHeight+'px)'
      for(let node=el.nextElementSibling;node;node=node.nextElementSibling)
        animate(node,{transform:expanded?[offset,'translateY(0)']:['translateY(0)',offset]},180)
    }
    if(!expanded){
      if(motion)motion.onfinish=()=>{if(!expanded)el.hidden=true}
      else el.hidden=true
    }
  })
  for(const k of ['range','model','source','session','from','to'])if($(k))change(k,v=>{
    if(k==='session')session=v
    else if(v||!['from','to'].includes(k))c[k]=v
    page=0;persist();load()
  })
  if(r.start>r.end){$('view').textContent=t('起始日期不能晚于结束日期','Start must precede end');return}
  if(tab===1)return table(r)
  const heat=c.heat,days=[]
  for(let d=new Date(r.start+'T12:00');day(d)<=r.end&&days.length<366;d.setDate(d.getDate()+1))days.push(day(d))
  const partial=new Set(data.partial)
  const vals=days.map(d=>heat==='tokens'&&partial.has(d)?null:r.days[d]?.[heat]??null)
  const peak=Math.max(0,...vals),max=peak||1
  const coords=vals.map((v,i)=>[days.length===1?150:4+292*i/(days.length-1),101-v/max*94])
  let path='',area=''
  coords.forEach(([x,y],i)=>{
    if(vals[i]==null)return
    path+=(vals[i-1]==null?'M':'L')+x+','+y
    area+=(vals[i-1]==null?'M'+x+' 108':'')+'L'+x+','+y+(vals[i+1]==null?'L'+x+' 108Z':'')
  })
  const detail=i=>{
    const d=days[i],v=r.days[d]
    if(!v)return d+' · '+t('缺失','Missing')
    return d+' · '+(partial.has(d)?t('缺失','Missing'):exact(v.tokens))+' tokens · '+exact(v.n)+' '+labels()[1]
  }
  const unpriced=r.mix.find(([name])=>name&&!c.prices[name]&&!prices[name])
  $('view').innerHTML=`<div class="metrics">
    ${box(t('输入','Input'),r.hasInput?num(r.input):'—',r.hasInput?exact(r.input):'—')}
    ${box(t('输出','Output'),r.hasOutput?num(r.output):'—',r.hasOutput?exact(r.output):'—')}
    ${box(t('缓存命中','Cache hit'),pct(r.hit),t('缓存读取合计 ÷ 对应输入合计','Read / matching inputs'))}
    ${box(t('请求','Requests'),num(r.n),exact(r.n))}</div>
    <div class="charts"><section>
    <div class="line spread"><h2>${t('用量趋势','Usage trend')}</h2>${select('heat',[['tokens','Tokens'],['n',labels()[1]]],heat,'Metric')}</div>
    <svg class="trend" viewBox="0 0 300 108" preserveAspectRatio="none">
    <defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".32"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
    <path d="M0 7H300M0 54H300M0 101H300" stroke="var(--line)" stroke-dasharray="3 3"/>
    <path d="${area}" fill="url(#wash)"/>
    <path d="${path}" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="2" vector-effect="non-scaling-stroke"/>
    ${coords.map(([x,y],i)=>vals[i]==null?'':'<circle cx="'+x+'" cy="'+y+'" r="'+(days.length<=14?3:1)+'" fill="currentColor"><title>'+detail(i)+'</title></circle>').join('')}</svg>
    <div class="line spread"><small>${days[0].slice(5)}</small><small>${t('峰值','Peak')} ${value(vals.every(v=>v==null)?null:peak)}</small><small>${days.at(-1).slice(5)}</small></div>
    <hr><div class="line spread"><h2>${t('每日热力图','Daily activity')}</h2>
    <small class="legend">${t('少','Low')}${[1,2,3,4,5].map(bead).join('')}${t('多','High')}</small></div>
    ${matrix(days,vals,max,detail)}
    <small>${t('点击日期查看请求','Select a day for requests')}${days.at(-1)!==r.end?t(' · 前 366 天',' · First 366 days'):''}</small>
    </section><section><h2>${t('模型分布','Model mix')} <small> · Tokens</small></h2>
    ${r.mix.map(([name,total,fee])=>'<div class="mix"><span title="'+e(name)+'">'+e(name||'—')+'</span><strong title="'+exact(total)+' · '+money(fee)+'">'+num(total)+'</strong></div>'+bar(100*total/(r.input+r.output))).join('')||t('暂无数据','No data')}
    </section></div>
    <section class="line spread" title="${feeHint()}"><small>${r.priced?t('参考费用','Estimated cost')+' · '+value(r.priced)+' / '+value(r.n):unpriced?t('未设置模型单价','Missing model rates'):t('暂无可计价记录','No billable data')}</small>
    ${r.priced?'<strong>'+money(r.fee)+'</strong>':''}${unpriced?btn('rates',t('填入单价','Set rates'),'primary'):''}</section>
    ${r.missing?'<small>'+t('部分记录缺失，按已知量合计。','Partial counts.')+'</small>':''}`
  for(const b of main.querySelectorAll('[data-day]')){
    b.onmouseenter=b.onfocus=()=>showTip(b)
    b.onmouseleave=b.onblur=hideTip
  }
  if(unpriced)click('rates',()=>{model=unpriced[0];tab=4;go();$('p0').focus()})
  change('heat',v=>{c.heat=v;persist();overview();reveal()})
  for(const b of main.querySelectorAll('[data-day]'))b.onclick=()=>{c.range='custom';c.from=c.to=b.dataset.day;page=0;expanded=false;tab=1;persist();go()}
}
function table(r){
  const cols={at:t('时间','Time'),model:t('模型','Model'),input:t('输入','Input'),output:t('输出','Output'),read:t('读','Read'),write:t('写','Write'),source:t('来源','Source'),ms:'ms',ttft:'TTFT ms',speed:'tok/s',charge:c.currency}
  page=r.page
  $('view').innerHTML=`<div class="line spread">${btn('prev','←')}<span>${page+1} / ${Math.max(1,Math.ceil(r.n/12))} · ${value(r.n)} ${labels()[1]}</span>${btn('next','→')}</div>
  <div class="scroll"><table><thead><tr>${Object.entries(cols).map(([k,v])=>'<th>'+btn('s'+k,v+(k===sort?(asc?' ↑':' ↓'):''))+'</th>').join('')}</tr></thead><tbody>
  ${r.rows.map(a=>'<tr title="'+e(short(a.key))+'">'+Object.keys(cols).map(k=>'<td class="'+k+'" title="'+e(k==='at'?date(a.at)+' · '+short(a.key):exact(a[k]))+'">'+e(k==='at'?date(a.at).slice(-8):k==='charge'?money(a[k]):num(a[k]??null))+'</td>').join('')+'</tr>').join('')}</tbody></table></div><small>${r.n?t('横向滚动查看更多列','Scroll sideways for more columns'):t('无匹配请求','No requests')} · ${feeHint()}</small>`
  $('prev').disabled=!page;$('next').disabled=(page+1)*12>=r.n
  click('prev',()=>{page--;load()});click('next',()=>{page++;load()})
  for(const k of Object.keys(cols))click('s'+k,()=>{asc=k===sort?!asc:false;sort=k;page=0;load()})
}
function live(){
  const v=data.live,a=v.latest||{}
  const parts=Object.entries({system:t('系统','System'),tools:t('工具','Tools'),history:t('历史','History'),current:t('当前轮','Current turn')})
  const sum=parts.reduce((s,[key])=>s+(v.breakdown[key]||0),0)
  const shade=i=>'color-mix(in srgb,var(--accent) '+(100-i*20)+'%,var(--bg))'
  const states={working:t('运行中','Working'),blocked:t('阻塞','Blocked'),waiting:t('等待','Waiting'),done:t('完成','Done')}
  main.innerHTML=select('pin',[['',t('跟随工作区','Follow workspace')+' · '+(data.active.slice(-10)||'—')],...files.map(k=>[k,short(k)])],pin,labels()[2])+`
  <section><small>${e(v.source)} · ${e(v.model||'—')} · ${value(v.n)} ${labels()[1]}</small>
  <div class="line spread"><h2>${t('上下文','Context')}</h2><b>${pct(v.context)}</b></div>${sum?'<div class="track stack">'+parts.map(([k,l],i)=>'<i title="'+l+' · '+exact(v.breakdown[k])+'" style="background:'+shade(i)+';flex:'+(v.breakdown[k]||0)+'"></i>').join('')+'</div>':bar(v.context)}
  <small>${t('上次输入 / 窗口','Last input / window')} · ${value(v.last)} / ${value(v.window)}</small>
  ${sum?parts.map(([k,l],i)=>'<div class="line spread row"><span><i class="dot" style="background:'+shade(i)+'"></i> '+l+'</span>'+value(v.breakdown[k])+'</div>').join(''):'<p class="sub">'+t('无上下文分类数据','No context breakdown')+'</p>'}
  <hr><div class="line spread">${t('可见压缩事件','Compaction events')}<span>${v.source?v.compressions:'—'}</span></div></section>
  <section>${box(t('缓存命中','Cache hit'),pct(v.hit))}${box('TTFT · ms',num(a.ttft),exact(a.ttft))}${box('tok/s',num(a.speed),exact(a.speed))}${box(t('缓存相对降幅','Relative hit drop'),pct(v.drop==null?null:Math.max(0,v.drop)))}</section>
  ${v.drop>=c.drop?'<b class="warn">'+t('缓存突降','Cache hit dropped')+' ↓ '+pct(v.drop)+'</b>':''}
  <section><h2>${t('额度 · 日志快照','Quota · snapshots')}</h2>${v.quota.map(q=>{
    const z=q.at(-1),start=q[0].at
    const points=q.map(x=>Math.max(0,Math.min(300,(x.at-start)/Math.max(1,z.at-start)*300))+','+(100-x.used)).join(' ')
    return '<div>'+z.mins/60+' h · '+pct(z.used)+' · '+t('重置 ','Reset ')+date(z.reset*1000)+'</div>'+(q.length>1?'<small>'+date(start)+' → '+date(z.at)+'</small>'+'<svg viewBox="0 0 300 100" preserveAspectRatio="none"><polyline points="'+points+'" fill="none" stroke="currentColor" stroke-width="3"/></svg>':bar(z.used))
  }).join('')||t('宿主未提供','Not provided by host')}</section>
  <section><h2>${t('回合与工作区代理','Turns & workspace agents')}</h2>
  ${v.started?t('已完成 / 已开始 ','Completed / started ')+v.completed+' / '+v.started+bar(v.completed/v.started*100):t('已记录回合 ','Recorded turns ')+num(v.source?v.size:null)}
  ${v.turns.map((r,i)=>'<div class="line spread"><small>#'+(v.size-i)+'</small> ↑ '+value(r.input)+' ↓ '+value(r.output)+' <small>'+value(r.ms)+' ms</small></div>').join('')}
  <hr>${data.agents.map(x=>'<div class="line spread">'+(x.task?t('派发 · ','Task · '):'')+e(x.agent||'—')+' · '+e(x.id?.slice(-8)||'—')+'<span>'+states[x.state]+'</span></div>').join('')||'—'}</section>`
  $('pin').classList.add('full')
  change('pin',v=>{pin=v;load()})
}
function save(name,data){
  return orca.files.saveAs({suggestedName:name,data}).catch(err)
}
function tools(){
  main.innerHTML=`<section><h2>${t('选择会话','Choose sessions')} · <span id="count">0</span>/12</h2>
  <input class="full" id="find" placeholder="${t('按来源或 ID 筛选','Filter by source or ID')}">
  <div id="pick"></div><hr>
  <label><input id="agree" type="checkbox"> ${t('允许本次在本机读取所选会话的用户与助手正文','Allow local access to selected user and assistant messages this time')}</label>
  ${btn('read',t('读取所选会话','Load selected'),'primary')}</section><div id="results"></div>`
  function clear(){
    seq++
    dismiss(false,true);choices.clear()
    docs=[];$('results').innerHTML='';$('agree').checked=false;$('read').disabled=true;$('count').textContent=chosen.size
  }
  function pick(){
    $('pick').innerHTML=files.filter(k=>k.toLowerCase().includes($('find').value.toLowerCase())).map(k=>`<label title="${e(k)}"><input type="checkbox" value="${e(k)}" ${chosen.has(k)?'checked':''}> ${e(short(k))}</label>`).join('')
    if(!$('pick').children.length){
      $('pick').innerHTML=t('没有匹配的会话。','No matching sessions. ')+btn('reset',files.length?t('清空搜索','Clear search'):t('刷新','Refresh'))
      click('reset',()=>{if(!files.length)return go(true);$('find').value='';pick()})
    }
    for(const input of $('pick').querySelectorAll('input'))input.onchange=()=>{
      if(input.checked&&chosen.size===12){input.checked=false;return}
      if(input.checked)chosen.add(input.value);else chosen.delete(input.value)
      clear()
    }
  }
  clear();pick();$('find').oninput=pick
  change('agree',()=>{if(!$('agree').checked)clear();else $('read').disabled=!chosen.size})
  click('read',async()=>{
    if(!chosen.size||!$('agree').checked)return
    const guard=$('agree'),keys=[...chosen],stamp=seq
    $('read').disabled=true
    try{
      const answer=await orca.plugin.request('messages',{keys,consent:true})
      if(stamp!==seq||!guard.checked||keys.join()!==[...chosen].join())return
      docs=answer
      $('results').innerHTML=`<input class="full" id="query" placeholder="${t('全文搜索','Search messages')}"><p id="matches"></p><div id="hits"></div>`
      $('query').oninput=hits;hits()
    }catch{err()}
    finally{if(stamp===seq)$('read').disabled=!guard.checked}
  })
}
function hits(){
  dismiss(false,true);choices.clear()
  const query=$('query').value.toLowerCase()
  let n=0
  $('hits').innerHTML=docs.map(({key,messages},i)=>{
    const matches=messages.map((m,j)=>({...m,j})).filter(m=>m.text.toLowerCase().includes(query))
    n+=matches.length
    if(!messages.length)return '<p>'+e(short(key))+' · —</p>'
    const reply=matches.filter(m=>m.role==='assistant')
    return `<section><div class="line spread"><strong>${e(short(key))}</strong>${btn('md'+i,t('导出全文 .md','Export all .md'))}</div>
    <div class="scroll">${matches.map(m=>'<details><summary>#'+(m.j+1)+' · '+m.role+' · '+e(m.text.slice(0,55))+'</summary><pre>'+e(m.text)+'</pre></details>').join('')}</div>
    ${reply.length?'<hr>'+select('reply'+i,reply.map(m=>[m.j,'#'+(m.j+1)+' · '+m.text.slice(0,24)]),reply.at(-1).j,'Reply')+btn('branch'+i,t('生成分支片段','Prepare branch'))+'<div id="frag'+i+'"></div>':''}</section>`
  }).join('')
  $('matches').textContent=n+' '+t('条匹配','matches')
  docs.forEach(({messages},i)=>{
    const md=ms=>ms.map(m=>'## '+m.role+'\n\n'+m.text).join('\n\n')
    if($('md'+i))click('md'+i,()=>save('session-'+(i+1)+'.md',md(messages)))
    if($('branch'+i))click('branch'+i,()=>{
      const text=md(messages.slice(0,Number($('reply'+i).value)+1))
      $('frag'+i).innerHTML='<textarea rows="7" readonly></textarea><small>Ctrl / ⌘ + C</small> '+btn('snippet'+i,t('导出片段','Save excerpt'))
      const area=$('frag'+i).firstChild;area.value=text;area.select()
      click('snippet'+i,()=>save('branch.md',text))
    })
  })
}
async function apply(next){
  c=clean(next)
  try{for(const k of ['language','compact','drop'])await orca.settings.set(k,c[k])
    await persist();model='';go()
  }catch{err()}
}
function settings(){
  const models=[...new Set([...knownModels,...Object.keys(c.prices),...Object.keys(prices)])]
  if(!models.includes(model))model=models[0]
  const p=c.prices[model]||prices[model]||[]
  main.innerHTML=`<input class="full" id="filter" placeholder="${t('搜索设置','Search settings')}">
  <section class="inline"><h2>${t('外观 · 跟随 Orca 主题','Appearance · Orca theme')}</h2>
  <label>${t('语言','Language')}${select('language',[['auto',t('自动','Auto')],['zh','中文'],['en','English']],c.language,'Language')}</label>
  <label><input type="checkbox" id="compact" ${c.compact?'checked':''}> ${t('紧凑布局','Compact layout')}</label></section>
  <section class="inline"><h2>${t('缓存提醒','Cache alert')}</h2><label>${t('相对降幅阈值','Relative drop threshold')} %${select('drop',Array.from({length:100},(_,i)=>[i+1,String(i+1)]),c.drop,t('缓存阈值','Cache threshold'))}</label></section>
  <section class="inline"><h2>${t('离线计价','Offline pricing')}</h2>
  <div class="grid"><label>${t('显示币种','Currency')}${select('currency',[['USD','USD'],['CNY','CNY']],c.currency,'Currency')}</label>
  <label>1 USD → CNY<input type="number" id="fx" step="any" min="0.001" max="10000" value="${c.fx}"></label></div>
  <label>${t('模型','Model')} · USD / 1M${select('priceModel',models.map(k=>[k,k]),model,'Model')}</label>
  <div class="grid">${[t('输入','Input'),t('输出','Output'),t('缓存读','Read'),t('缓存写','Write')].map((s,i)=>'<label>'+s+'<input type="number" min="0" max="1000000" step="any" placeholder="—" id="p'+i+'" value="'+(p[i]??'')+'"></label>').join('')}</div>
  ${btn('update',t('保存单价','Save rates'),'primary')} <span id="saved"></span></section>
  <section><h2>${t('配置迁移','Preferences')}</h2>${btn('export',t('导出 JSON','Export JSON'))}
  <label>${t('导入 JSON','Import JSON')}<input type="file" id="import" accept=".json"></label></section>`
  $('filter').oninput=()=>{
    const q=$('filter').value.toLowerCase()
    for(const s of main.querySelectorAll('section')){
      const matches=[...s.querySelectorAll('.choice')].some(b=>choices.get(b.id).some(([,name])=>name.toLowerCase().includes(q)))
      s.hidden=!matches&&!s.textContent.toLowerCase().includes(q)
    }
  }
  change('language',v=>apply({...c,language:v}))
  change('compact',()=>apply({...c,compact:$('compact').checked}))
  change('drop',v=>{if(v)apply({...c,drop:+v})})
  change('currency',v=>{c.currency=v;persist()})
  change('fx',v=>{if(v&&$('fx').reportValidity()){c.fx=+v;persist()}})
  change('priceModel',v=>{
    model=v
    const rates=c.prices[v]||prices[v]||[]
    for(let i=0;i<4;i++)$('p'+i).value=rates[i]??''
    $('saved').textContent=''
  })
  click('update',async()=>{
    const fields=[0,1,2,3].map(i=>$('p'+i))
    if(fields.some(x=>!x.value||!x.reportValidity()))return err()
    c.prices[model]=fields.map(x=>+x.value);await persist();$('saved').textContent=t('已保存','Saved')
  })
  click('export',()=>save('session-usage.json',JSON.stringify({version:1,theme:'orca',settings:clean(c)},null,2)))
  change('import',async()=>{
    try{
      const file=$('import').files[0]
      if(file.size>100000)throw Error()
      const v=JSON.parse(await file.text())
      if(v.version!==1||!v.settings||typeof v.settings!=='object'||Array.isArray(v.settings))throw Error()
      await apply(v.settings)
    }catch{err()}
  })
}
click('refresh',()=>go(true))
orca.plugin.on('changed',()=>{if(tab===2&&!document.hidden&&!busy&&!activeMenu)load(false,true)})
orca.settings.onDidChange(async()=>{const v=await orca.settings.get();if(Object.keys(v).some(k=>v[k]!==c[k])){Object.assign(c,v);go()}})
Promise.all([orca.storage.get('view110'),orca.settings.get()]).then(([saved,settings])=>{c=clean({...saved,...settings});go()}).catch(err)
