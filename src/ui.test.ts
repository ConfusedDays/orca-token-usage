import {test,assert} from 'orca/testing'
import {placement,heatLevel,aligned,nextIndex} from './report.ts'
import {report} from './report.ts'
test('menu flips above and inwards',()=>{
  assert.deepEqual(placement({top:300,bottom:330,left:210,right:310,width:100},180,150,320,380),{top:144,left:130,width:180,height:150,up:true})
})
test('keyboard wraps and jumps',()=>{
  assert.deepEqual(['ArrowUp','ArrowDown','Home','End'].map(k=>nextIndex(0,k,9)),[8,1,0,8])
})
test('missing, zero, five levels',()=>{
  assert.deepEqual([undefined,null,0,1,2,3,4,5].map(x=>heatLevel(x,5)),[-1,-1,0,1,2,3,4,5])
})
test('partial days do not change totals',()=>{
  const partial=new Set<string>(),data=[{requests:[{at:Date.now(),input:0}]}]
  const now=new Date(),f={range:'7'}
  assert.deepEqual(report(data,f,now,partial),report(data,f,now))
  assert.deepEqual(partial.size,1)
})
test('digits align from right',()=>{
  assert.deepEqual([0,1,2].map(i=>aligned('89','189',i)??''),['','8','9'])
})
