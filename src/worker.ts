import type {OrcaWorkerApi} from 'orca/worker'
import {catalog,summary,authorized,type Ref} from './local.ts'
import {report,rolling} from './report.ts'
import {aggregate} from './metrics.ts'
let timer:ReturnType<typeof setInterval>
export function deactivate(){clearInterval(timer)}
export default function activate(orca:OrcaWorkerApi){
  let files:Ref[]=[],agents:any[]=[],recent='',workspace='',active='',last=0
  const cache=new Map<string,any>()
  async function load(f:Ref){
    if(cache.get(f.key)?.stamp!==f.stamp){
      const value=await summary(f).catch(()=>null)
      cache.set(f.key,{stamp:f.stamp,value})
    }
    return cache.get(f.key).value
  }
  let pending=Promise.resolve()
  function refresh(force=false){
    pending=pending.catch(()=>{}).then(async()=>{
      const ctx=await orca.host.call('workspace.readContext')
      if(workspace!==(ctx?.workspaceId||'')){workspace=ctx?.workspaceId||'';recent=''}
      agents=ctx?(await orca.host.call('agents.list',workspace?{workspaceId:workspace}:{})).agents.map(a=>({agent:a.agent,state:a.state,id:a.sessionId,task:!!a.task,since:a.stateStartedAt})):[]
      agents.sort((a,b)=>Number(b.state==='working')-Number(a.state==='working')||b.since-a.since)
      if(force||Date.now()-last>8000){
        files=await catalog();last=Date.now()
        const keys=new Set(files.map(x=>x.key))
        for(const k of cache.keys())if(!keys.has(k))cache.delete(k)
      }
      active=recent&&(agents.some(a=>a.id===recent)||files.some(f=>f.id===recent))?recent:agents.find(a=>a.id)?.id||''
      const file=files.find(x=>x.id===active)
      const v=file?await load(file):null
      const n=(v:number)=>v==null?'—':Intl.NumberFormat('en',{notation:'compact'}).format(v)
      await orca.host.call('statusBar.update',{id:'tokens',text:'↑ '+n(v?.input)+'  ↓ '+n(v?.output)+'  · '+(v?.context==null?'—':v.context+'%'),tooltip:'Session · Input / Output / Context ≈'})
    })
    return pending
  }
  orca.panels.handle('usage',async(f:any={})=>{
    f ||= {}; if(!last||f.refresh)await refresh(true)
    else await pending
    const list=files
    const file=list.find(x=>f.pin?x.key===f.pin:x.id===active)
    const v=(file&&await load(file))||aggregate([],file?.source||'')
    const {requests,rows,...rest}=v
    const result:any={active,id:file?.id||active,live:{...rest,drop:rolling(requests),latest:requests.at(-1)??null,turns:rows.slice(0,8),n:requests.length},agents}
    if(f.catalog)result.files=list.map(x=>x.key)
    if(f.range){
      const eligible=list.filter(x=>!f.session||x.key===f.session)
      let count=0
      const before=Date.now()
      for(const x of eligible){
        if(cache.get(x.key)?.stamp===x.stamp)continue
        await load(x)
        if(++count>=60||Date.now()-before>420)break
      }
      const data=eligible.filter(x=>cache.get(x.key)?.stamp===x.stamp)
      result.left=eligible.length-data.length
      result.failed=data.filter(x=>!cache.get(x.key).value).length
      const partial=new Set<string>()
      result.report=report(data.map(x=>({key:x.key,source:x.source,requests:cache.get(x.key).value?.requests||[]})),f,new Date(),partial)
      result.partial=[...partial]
    }
    return result
  })
  orca.panels.handle('messages',async(input:any)=>authorized(input,files))
  const tick=()=>{void refresh().then(()=>orca.panels.post('changed',{})).catch(()=>{})}
  orca.events.on('agent.status.changed',e=>{
    if(e.sessionId&&(e.workspaceId===null||e.workspaceId===workspace||e.workspaceListId===workspace))recent=e.sessionId
    tick()
  })
  orca.events.on('workspace.changed',tick)
  timer=setInterval(tick,10000)
  tick()
}
