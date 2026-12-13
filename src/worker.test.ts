import {test,assert} from 'orca/testing'
import {scan} from './local.ts'
import {aggregate} from './metrics.ts'
import {mkdtemp,writeFile,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
const fixtures={
  "a": "{\"payload\":{\"type\":\"token_count\",\"info\":{\"model_context_window\":1000,\"total_token_usage\":{\"input_tokens\":200,\"output_tokens\":20,\"cached_input_tokens\":150},\"last_token_usage\":{\"input_tokens\":200,\"output_tokens\":20,\"cached_input_tokens\":150}}}}\n{\"payload\":{\"type\":\"token_count\",\"info\":{\"model_context_window\":1000,\"total_token_usage\":{\"input_tokens\":200,\"output_tokens\":20,\"cached_input_tokens\":150},\"last_token_usage\":{\"input_tokens\":200,\"output_tokens\":20,\"cached_input_tokens\":150}}}}",
  "b": "{\"payload\":{\"type\":\"token_count\",\"info\":{\"model_context_window\":1000,\"total_token_usage\":{\"input_tokens\":80,\"output_tokens\":10,\"cached_input_tokens\":40},\"last_token_usage\":{\"input_tokens\":80,\"output_tokens\":10,\"cached_input_tokens\":40}}}}"
}
async function load(name:keyof typeof fixtures){
  const dir=await mkdtemp(join(tmpdir(),'usage-test-'))
  try{
    const path=join(dir,name+'.jsonl')
    await writeFile(path,fixtures[name])
    return await scan({source:'Codex',path})
  }finally{await rm(dir,{recursive:true,force:true})}
}
test('repeat scan and duplicate snapshots',async()=>{
  const a=await load('a')
  assert.deepEqual([a.input,a.output,a.size,a.hit,a.context],[200,20,1,75,20])
  assert.deepEqual(await load('a'),a)
})
test('session A to B to A',async()=>{
  const a=await load('a'), b=await load('b')
  assert.deepEqual([a.input,b.input,b.output,(await load('a')).input],[200,80,10,200])
})
test('refresh rebuilds the same totals without checkpoint addition',async()=>{
  for(let i=0;i<3;i++){
    const a=await load('a')
    assert.deepEqual([a.input,a.output,a.read,a.write],[200,20,150,null])
  }
})
test('missing is distinct from zero',()=>{
  const a=aggregate([{type:'PLANNER_RESPONSE',step_index:0,input_tokens:10,cache_read_tokens:90,output_tokens:0}],'Antigravity')
  assert.deepEqual([a.input,a.hit,a.output,a.context,a.write],[100,90,0,null,null])
})
test('DSH groups steps and deduplicates by turn and step',()=>{
  const step={type:'assistant/message',data:{turn:1,step:1,usage:{inputTokens:10,cacheReadTokens:40,outputTokens:3}}}
  const a=aggregate([step,step,{...step,data:{...step.data,step:2}}],'DSH')
  assert.deepEqual([a.input,a.output,a.hit,a.size],[100,6,80,1])
})
import {report,span,rolling,cost} from './report.ts'
import {authorized} from './local.ts'
test('calendar ranges including leap year',()=>{
  const now=new Date(2024,2,1,18)
  assert.deepEqual(['1','7','30'].map(range=>span({range},now)[0]),['2024-03-01','2024-02-24','2024-02-01'])
})
test('inclusive custom dates intersect with all filters and paginate',()=>{
  const at=new Date(2025,0,1,23,59).getTime()
  const records=Array.from({length:14},(_,input)=>({at,input,output:0,model:'x'}))
  const f={range:'custom',from:'2025-01-01',to:'2025-01-01',source:'Pi',session:'a',model:'x',sort:'input',page:1}
  const r=report([{key:'a',source:'Pi',requests:[...records,{at,model:'y'},{at:at+60000,model:'x'}]},{key:'b',source:'Pi',requests:records},{key:'a',source:'Claude',requests:records}],f)
  assert.deepEqual([r.n,r.rows.map(x=>x.input),r.input],[14,[1,0],91])
})
test('USD per million excludes cache double charging, FX and unknown',()=>{
  const r={input:100,output:10,read:40,write:10}
  assert.deepEqual([cost(r,[2,4,1,3],7),cost(r,undefined),cost({...r,read:null},[2,4,1,3])],[210*7/1e6,null,null])
})
test('rolling comparison needs thirteen valid requests',()=>{
  const a=Array.from({length:13},(_,i)=>({input:10,read:i<10?8:4}))
  assert.deepEqual([rolling(a),rolling(a.slice(1))],[50,null])
})
test('no text reader before full consent and validated selection',async()=>{
  let reads=0,errors=0
  const files:any=[{key:'a'},{key:'b'}],reader=async()=>{reads++;return []}
  for(const payload of [{},{keys:['a']},{keys:[],consent:true},{keys:['a','unknown'],consent:true},{keys:['a'],consent:'true'}]){
    try{await authorized(payload,files,reader)}catch{errors++}
  }
  assert.deepEqual([reads,errors],[0,5])
  await authorized({keys:['a','b'],consent:true},files,reader)
  assert.deepEqual(reads,2)
})
test('compaction, quota and explicit timing',()=>{
  const u={input_tokens:100,output_tokens:5,generation_ms:500,ttft_ms:140}
  const r=aggregate([{type:'compacted'},{timestamp:123,payload:{type:'token_count',rate_limits:{primary:{used_percent:12,resets_at:500,window_minutes:300}},info:{total_token_usage:u,last_token_usage:u}}}],'Codex')
  assert.deepEqual([r.compressions,r.requests[0].speed,r.requests[0].ttft,r.quota[0][0].used],[1,10,140,12])
})
