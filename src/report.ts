export const prices:Record<string,number[]>={
  'gpt-4o':[2.5,10,1.25,2.5],'gpt-4o-mini':[.15,.6,.075,.15],
  'gpt-5':[1.25,10,.125,1.25],'gpt-5-codex':[1.25,10,.125,1.25],
  'claude-sonnet-4-5':[3,15,.3,3.75],'claude-opus-4-5':[5,25,.5,6.25],
  'gemini-2.5-pro':[1.25,10,.125,1.25],'deepseek-chat':[.28,.42,.028,.28]
}
export function cost(r:any,p:number[]|undefined,fx=1){
  if(!p||r.input==null||r.output==null||r.read==null)return null
  const w=r.write??0,base=r.input-r.read-w
  if(base<0)return null
  return (base*p[0]+r.output*p[1]+r.read*p[2]+w*p[3])*fx/1e6
}
export function day(d:Date){
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
export function span(f:any,now=new Date()){
  if(f.range==='custom')return [f.from,f.to]
  const end=day(now),start=new Date(now)
  start.setDate(start.getDate()-Number(f.range)+1)
  return [day(start),end]
}
export function rolling(rows:any[]){
  const rate=(rs:any[])=>rs.length&&rs.every(r=>r.input>0&&r.read!=null&&r.read<=r.input)?rs.reduce((s,r)=>s+r.read,0)/rs.reduce((s,r)=>s+r.input,0):null
  const b=rate(rows.slice(-13,-3)),v=rate(rows.slice(-3))
  return rows.length>=13&&b&&v!=null?Math.round((1-v/b)*1000)/10:null
}
export function report(data:any[],f:any,now=new Date(),missingDays?:Set<string>){
  const [start,end]=span(f,now),days:Record<string,any>={},rows:any[]=[],models=new Set<string>()
  const mix=new Map<string,any>()
  let hasInput=false,hasOutput=false
  let input=0,output=0,read=0,den=0,fee=0,priced=0,unknown=0,missing=0
  for(const {key,source,requests} of data){
    for(const r of requests){
      if(r.model)models.add(r.model)
      if(f.session&&key!==f.session||f.source&&source!==f.source||f.model&&r.model!==f.model)continue
      if(!r.at){unknown++;continue}
      const d=day(new Date(r.at))
      if(d<start||d>end)continue
      const charge=cost(r,f.prices?.[r.model]??prices[r.model],f.currency==='CNY'?f.fx:1)
      hasInput ||= r.input!=null;hasOutput ||= r.output!=null
      const m=mix.get(r.model)||[r.model,0,null]
      m[1]+=(r.input??0)+(r.output??0)
      if(charge!=null)m[2]=(m[2]??0)+charge
      mix.set(r.model,m)
      if(charge!=null){priced++;fee+=charge}
      if(r.input==null||r.output==null){missing++;missingDays?.add(d)}
      if(r.read!=null&&r.input>=r.read){read+=r.read;den+=r.input}
      input+=r.input??0;output+=r.output??0
      const bucket=days[d]??={tokens:0,n:0}
      bucket.tokens+=(r.input??0)+(r.output??0);bucket.n++
      rows.push({...r,key,source,charge})
    }
  }
  const k=f.sort||'at'
  rows.sort((a,b)=>a[k]==null?Number(b[k]!=null):b[k]==null?-1:(f.asc?1:-1)*(typeof a[k]==='string'?a[k].localeCompare(b[k]):a[k]-b[k]))
  const page=Math.min(f.page||0,Math.max(0,Math.ceil(rows.length/12)-1))
  return {start,end,days,hasInput,hasOutput,mix:[...mix.values()].sort((a,b)=>b[1]-a[1]).slice(0,10),models:[...models].sort(),input,output,hit:den?Math.round(read/den*1000)/10:null,fee:priced?fee:null,priced,unknown,missing,n:rows.length,page,rows:rows.slice(page*12,page*12+12)}
}

export function placement(rect,width,height,vw,vh){
  const above=rect.top-14,below=vh-rect.bottom-14
  const up=below<height&&above>below
  width=Math.min(vw-16,Math.max(rect.width,width))
  height=Math.min(height,Math.max(0,up?above:below))
  return {width,height,left:Math.max(8,Math.min(vw-width-8,rect.left+width>vw-8?rect.right-width:rect.left)),top:up?rect.top-6-height:rect.bottom+6,up}
}
export function heatLevel(n,max){
  return n==null?-1:n===0?0:Math.ceil(n/max*5)
}
export function aligned(old,next,i){
  return old.at(i-next.length)
}
export function nextIndex(i,key,n){
  if(!n)return -1
  if(key==='Home')return 0
  if(key==='End')return n-1
  return (i+(key==='ArrowDown'?1:-1)+n)%n
}
