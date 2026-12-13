type Count = number | null
export type Usage = { input: Count; output: Count; read: Count; write: Count }
type Row = Usage & { ms: Count }
const count = (v: unknown): Count => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 ? v : null
const plus = (a: Count,b: Count) => a === null || b === null ? null : count(a+b)
const combine = (a: Usage,b: Usage): Usage => ({
  input: plus(a.input,b.input), output: plus(a.output,b.output),
  read: plus(a.read,b.read), write: plus(a.write,b.write)
})
function parse(u:any, exclusive=false): Usage {
  const read=count(u.cache_read_input_tokens ?? u.cached_input_tokens ?? u.cache_read_tokens ?? u.cacheReadTokens ?? u.cacheRead ?? u.cache?.read)
  const write=count(u.cache_creation_input_tokens ?? u.cache_write_input_tokens ?? u.cache_write_tokens ?? u.cacheWriteTokens ?? u.cacheWrite ?? u.cache?.write)
  const base=count(u.inputTokens ?? u.input_tokens ?? u.input)
  return {input:exclusive ? plus(plus(base,read),write) : base,
    output:count(u.outputTokens ?? u.output_tokens ?? u.output),read,write}
}
function ratio(a:Count,b:Count){
  return a !== null && b ? Math.round(a/b*1000)/10 : null
}

export function aggregate(records:Iterable<any>, source:string) {
  let model='', window:Count=null, turn='', total:Usage|null=null, latest:Usage|null=null
  const details=new Map<string,any>(), quota=new Map<string,any[]>()
  let compressions=0, started=0, completed=0, breakdown:any={}
  const requests=new Map<string,{key:string,usage:Usage}>()
  const durations=new Map<string,Count>()
  const starts=new Map<string,number>()
  const seen=new Set<string>()
  for(const a of records){
    if(!a || typeof a!=='object') continue
    const p=a.payload, d=a.data
﻿    const raw=a.timestamp??a.time??a.created_at??a.message?.timestamp
    const time=typeof raw==='number' ? raw : Date.parse(raw)
    const at=Number.isFinite(time)&&time>0&&time<8640000000000000 ? time:null
    if(a.type==='compacted'||a.type==='compaction'||a.subtype==='compact_boundary'||a.type==='context/compact')compressions++
    if(p?.type==='task_started'||a.type==='turn/start')started++
    if(p?.type==='task_complete'||a.type==='turn/end')completed++
    for(const k of ['primary','secondary']){
      const q=p?.rate_limits?.[k]
      if(at && Number.isFinite(q?.used_percent)&&q.used_percent>=0&&q.used_percent<=100&&count(q.window_minutes)&&Number.isFinite(q.resets_at)){
        const key=[...quota.keys()].find(id=>id.startsWith(k+'-')&&Math.abs(quota.get(id)![0].reset-q.resets_at)<30)??k+'-'+q.resets_at
        const seq=quota.get(key)||[]
        if(seq.at(-1)?.used!==q.used_percent)seq.push({at,used:q.used_percent,mins:q.window_minutes,reset:q.resets_at})
        quota.set(key,seq)
      }
    }
    function detail(id:string,u:any){
      const ms=count(a.ms??a.duration_ms??u.duration_ms),ttft=count(a.ttft_ms??u.ttft_ms)
      const gen=count(u.generation_ms)
      const out=count(u.output_tokens??u.outputTokens??u.output)
      const b=u.context_breakdown
      breakdown={system:count(b?.system),tools:count(b?.tools),history:count(b?.history),current:count(b?.current)}
      details.set(id,{at,model,ms,ttft,speed:gen&&out!=null?Math.round(out*10000/gen)/10:null})
    }

    if(a.type==='turn_context') turn=p?.turn_id || ''
    if(p?.type==='task_started') turn=p.turn_id || ''
    if(p?.type==='task_complete') durations.set(p.turn_id,count(p.duration_ms))
    if(a.type==='turn/start' && count(a.time)!==null) starts.set(String(d?.turn),a.time)
    if(a.type==='turn/end'){
      const key=String(d?.turn), start=starts.get(key)
      if(start!=null) durations.set(key,count(a.time-start))
    }
    const m=(source==='Claude'||source==='Pi') ? a.message : undefined
    const name=(a.type==='turn_context'?p?.model:null) ?? m?.model ?? a.model ?? d?.model
    if(typeof name==='string' && /^[\w./:+ -]{1,100}$/.test(name)) model=name
    if(a.type==='request/context') window=count(d?.contextWindow)
    if(p?.type==='token_count' && p.info?.total_token_usage){
      const t=parse(p.info.total_token_usage)
      window=count(p.info.model_context_window)
      const id=JSON.stringify(t)
      if(seen.has(id)) continue
      seen.add(id)
      total=t
      latest=p.info.last_token_usage ? parse(p.info.last_token_usage) : null
      if(latest) detail(id,p.info.last_token_usage)
      if(latest) requests.set(id,{key:turn||id,usage:latest})
      continue
    }
    const u=m?.role==='assistant' ? m.usage :
      source==='Antigravity' && a.type==='PLANNER_RESPONSE' ? a :
      source==='DSH' && a.type==='assistant/message' ? d?.usage :
      source==='OpenCode' ? a.usage : undefined
    const id=source==='DSH' && d?.step!=null ? d.turn+'/'+d.step : m?.id ?? a.requestId ?? a.id ?? a.uuid ?? a.step_index ?? a.seq
    if(!u || id==null) continue
    if(source==='Antigravity' && u.input_tokens==null && u.output_tokens==null)continue
    latest=parse(u,['Claude','Pi','OpenCode'].includes(source))
    if(source==='Antigravity'||source==='DSH')latest.input=plus(latest.input,latest.read)
    window=count(u.context_window ?? a.contextWindow ?? window)
    detail(String(id),u)
    requests.set(String(id),{key:String(a.turnId ?? d?.turn ?? id),usage:latest})
    if(a.ms!=null) durations.set(String(id),count(a.ms))
  }
  const groups=new Map<string,Usage>()
  let sum:Usage|null=null
  for(const {key,usage} of requests.values()){
    const prev=groups.get(key)
    groups.set(key,prev?combine(prev,usage):usage)
    sum=sum?combine(sum,usage):usage
  }
  const values=total ?? sum ?? parse({})
  const rows:Row[]=Array.from(groups,([key,v])=>({...v,ms:durations.get(key)??null}))
  return {source,model,started,completed,compressions,breakdown,quota:Array.from(quota.values()).slice(-6).map(q=>q.slice(-80)),requests:Array.from(requests,([id,r])=>({...r.usage,...details.get(id)})),...values,window,last:latest?.input??null,
    context:ratio(latest?.input??null,window),
    hit:values.read!=null && values.input!=null && values.read<=values.input ? ratio(values.read,values.input) : null,
    size:rows.length,rows:rows.slice(-40).reverse()}
}
export type Snapshot=ReturnType<typeof aggregate>
