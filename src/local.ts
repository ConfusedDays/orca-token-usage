import * as fs from 'node:fs/promises'
import {join,basename} from 'node:path'
import {homedir} from 'node:os'
import {pathToFileURL} from 'node:url'
import * as zlib from 'node:zlib'
import {aggregate} from './metrics.ts'

const home=homedir()
const app=process.env.APPDATA || join(home,'AppData','Roaming')
const orcaRoot=join(app,'orca')
async function children(dir:string){
  try{return await fs.readdir(dir,{withFileTypes:true})}catch{return []}
}
async function roots(){
  const list:[string,string][]=[
    ['Codex',join(home,'.codex/sessions')],['DSH',join(home,'.dsh/sessions')],
    ['Claude',join(home,'.claude/projects')],['Pi',join(home,'.pi/agent/sessions')]
  ]
  const accounts=join(orcaRoot,'codex-accounts')
  for(const e of await children(accounts)) if(e.isDirectory()) list.push(['Codex',join(accounts,e.name,'home/sessions')])
  const gemini=join(home,'.gemini')
  for(const e of await children(gemini)) if(e.isDirectory() && e.name.startsWith('antigravity'))
    list.push(['Antigravity',join(gemini,e.name,'brain')])
  const agy=join(orcaRoot,'agy-sessions')
  for(const e of await children(agy)) if(e.isDirectory()) list.push(['Antigravity',join(agy,e.name,'brain')])
  return list
}
type FileRef={path:string,source:string}
function* lines(bytes:Buffer,compressed:boolean,authorized=false){
  // DSH may append individually compressed frames with inter-frame markers.
  const magic=Buffer.from('28b52ffd','hex')
  let start=compressed?bytes.indexOf(magic):0
  let tail=''
  while(start>=0){
    const end=compressed?bytes.indexOf(magic,start+4):-1
    const block=bytes.subarray(start,end<0?undefined:end)
    const raw=compressed?zlib.zstdDecompressSync(block,{maxOutputLength:128*1024*1024}):block
    const parts=(tail+raw.toString('utf8')).split('\n')
    tail=parts.pop() || ''
    for(const line of parts) if(line.trim()) yield* decode(line,authorized)
    start=end
  }
  if(tail.trim())yield* decode(tail,authorized)
}
export async function scan({path,source}:FileRef){
  return aggregate(lines(await fs.readFile(path),path.endsWith('.zstd')),source)
}

// For mixed JSONL files, skip message strings and arrays before JSON decoding.
// Only descend into known metadata containers, never stringify a transcript.
const containers=new Set('payload data info total_token_usage last_token_usage message usage cache rate_limits primary secondary context_breakdown'.split(' '))
const scalar=new Set('type subtype timestamp time created_at model role id uuid requestId step_index seq step turn turnId turn_id duration_ms generation_ms ttft_ms contextWindow context_window model_context_window input output inputTokens outputTokens input_tokens output_tokens cache_read_input_tokens cached_input_tokens cache_read_tokens cacheReadTokens cacheRead read cache_creation_input_tokens cache_write_input_tokens cache_write_tokens cacheWriteTokens cacheWrite write used_percent window_minutes resets_at system tools history current'.split(' '))
function metadata(s:string){
  const stack:any[]=[]
  let obj:any=null,key='',root:any
  for(let i=0;i<s.length;i++){
    const c=s[i]
    if(c==='"'){
      const start=i
      while(++i<s.length && s[i]!=='"')if(s[i]==='\\')i++
      if(!obj)continue
      let j=i+1
      while(s[j]===' ')j++
      if(s[j]===':')key=i-start<60?s.slice(start+1,i):''
      else if(scalar.has(key)&&i-start<160)obj[key]=JSON.parse(s.slice(start,i+1))
    }else if(c==='{'||c==='['){
      stack.push(obj)
      if(stack.length===1)root=obj=Object.create(null)
      else if(obj && c==='{' && containers.has(key))obj=obj[key]=Object.create(null)
      else obj=null
      key=''
    }else if(c==='}'||c===']'){obj=stack.pop();key=''}
    else if(obj && scalar.has(key)&&/[\d-]/.test(c)){
      const start=i
      while(i+1<s.length&&/[\d.eE+-]/.test(s[i+1]))i++
      obj[key]=Number(s.slice(start,i+1))
    }
  }
  if(!stack.length)return root
}
function* decode(line:string,authorized:boolean){
  if(authorized){try{yield JSON.parse(line)}catch{}}
  else if(/token_count|turn_context|task_started|task_complete|compacted|compact_boundary|compaction|PLANNER_RESPONSE|"usage"|turn\/|context\/|request\/context/.test(line))yield metadata(line)
}
export type Ref=FileRef & {id:string,key:string,stamp:string,mtime:number}
export async function catalog(){
  const files=new Map<string,Ref>()
  for(const [source,base] of await roots()){
    async function walk(dir:string,depth:number,brain=''){
      const entries=await children(dir)
      for(const e of entries){
        const path=join(dir,e.name)
        if(e.isDirectory()&&depth<7){
          if(source==='Antigravity'&&depth>0&&!['.system_generated','logs'].includes(e.name))continue
          await walk(path,depth+1,brain||e.name)
        }
        if(!e.isFile()||! /\.jsonl(?:\.zstd)?$/.test(e.name))continue
        const stem=e.name.split('.jsonl')[0]
        if(source==='Antigravity'&&!/^transcript(_full)?$/.test(stem))continue
        const id=source==='Antigravity'?brain:/^session(\.v\d+)?$/.test(stem)?basename(dir).replace(/^session-/,''):stem.match(/[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i)?.[0]||stem
        if(!/^[\w-]{4,150}$/.test(id))continue
        const key=source+'/'+id
        if(files.has(key)&&stem==='transcript_full')continue
        const stat=await fs.stat(path).catch(()=>null)
        if(stat&&stat.size<=134217728)files.set(key,{path,id,key,source,mtime:stat.mtimeMs,stamp:path+stat.size+'-'+stat.mtimeMs})
      }
    }
    await walk(base,0)
  }
  for(const base of [app,process.env.LOCALAPPDATA,join(home,'.local','share')]){
    if(!base)continue
    const path=join(base,'opencode','opencode.db')
    try{
      const stat=await fs.stat(path)
      await sql(path,db=>{
        for(const row of db.prepare("SELECT session_id,MAX(time_created) t FROM message GROUP BY session_id").all()){
          const id=String(row.session_id),key='OpenCode/'+id
          if(/^ses_[\w-]+$/.test(id))files.set(key,{path,id,key,source:'OpenCode',mtime:Number(row.t),stamp:path+stat.mtimeMs})
        }
      })
    }catch{}
  }
  return [...files.values()].sort((a,b)=>b.mtime-a.mtime)
}
async function sql<T>(path:string,fn:(db:any)=>T){
  const {DatabaseSync}=await import('node:sqlite')
  const db=new DatabaseSync(pathToFileURL(path).href+'?immutable=1',{readOnly:true})
  try{return fn(db)}finally{db.close()}
}
export async function summary(f:Ref){
  if(f.source!=='OpenCode')return scan(f)
  return sql(f.path,db=>aggregate(db.prepare("SELECT id,time_created timestamp,json_extract(data,'$.modelID') model,json_extract(data,'$.tokens') counts,json_extract(data,'$.time.completed')-json_extract(data,'$.time.created') ms FROM message WHERE session_id=? AND json_extract(data,'$.role')='assistant' ORDER BY time_created,id").all(f.id).map((r:any)=>({...r,usage:JSON.parse(r.counts)})),f.source))
}
function scrub(text:string){
  return text.replace(/-----BEGIN [^-]+PRIVATE KEY-----[\s\S]*?-----END [^-]+PRIVATE KEY-----/g,'[redacted]').replace(/^.*(?:authorization|cookie|password|api[_-]?key|secret|token\s*[:=]|密码|密钥|BEGIN .*PRIVATE KEY).*$/gim,'[redacted]').replace(/(?:sk\x2d|ghp\x5f|github_pat_|Bearer\s+)[\w.-]+/gi,'[redacted]')
}
async function transcript(f:Ref){
  if(f.source==='OpenCode')return sql(f.path,db=>db.prepare("SELECT json_extract(m.data,'$.role') role,json_extract(p.data,'$.text') body FROM part p JOIN message m ON m.id=p.message_id WHERE m.session_id=? AND json_extract(p.data,'$.type')='text' AND json_extract(m.data,'$.role') IN ('user','assistant') ORDER BY p.time_created,p.id").all(f.id).map((r:any)=>({role:r.role,text:scrub(String(r.body))})))
  const out=[]
  for(const a of lines(await fs.readFile(f.path),f.path.endsWith('.zstd'),true)){
    const msg=typeof a?.message==='object'&&a.message?a.message:a?.data??a
    const role=a?.payload?.type==='user_message'?'user':a?.payload?.type==='agent_message'?'assistant':a?.type==='PLANNER_RESPONSE'||a?.type==='assistant/message'?'assistant':a?.type==='USER_INPUT'||a?.type==='user/message'?'user':msg?.role
    if(!['assistant','user'].includes(role))continue
    const content=a?.payload?.message??msg.content??msg.text??msg.message
    const text=Array.isArray(content)?content.filter(x=>x?.type==='text').map(x=>x.text).join('\n'):content
    if(typeof text==='string'&&text.trim())out.push({role,text:scrub(text)})
  }
  return out
}
export async function authorized(input:any,files:Ref[],read=transcript){
  if(input?.consent!==true||!Array.isArray(input.keys)||!input.keys.length||input.keys.length>12)throw Error('consent')
  const selected=input.keys.map((k:unknown)=>files.find(f=>f.key===k))
  if(selected.some((f:any)=>!f))throw Error('selection')
  const out=[]
  for(const f of selected)out.push({key:f.key,messages:await read(f)})
  return out
}
