import test from 'node:test';
import assert from 'node:assert/strict';
import {averageBy,monthlyCounts,countBy,riskBand,loadRecords} from '../src/features/dashboard/analytics.js';
import {dashboardViews,dashboardRole,canOpenDashboard} from '../src/features/dashboard/views.js';

test('dashboard aggregates rank averages rather than totals and ignore missing percentages',()=>{
  const ranked=averageBy([{student_id:1,percentage:100},{student_id:1,percentage:40},{student_id:2,percentage:80},{student_id:3,percentage:null},{student_id:4,percentage:'bad'}],'student_id','percentage');
  assert.deepEqual(ranked.map(row=>[row.id,row.average]),[[2,80],[1,70]]);
  assert.deepEqual(countBy([{gender:'Female'},{gender:'Male'},{gender:'Female'},{gender:null}],'gender'),{Female:2,Male:1});
  assert.deepEqual([39,40,59,60].map(riskBand),['High','Medium','Medium','Low']);
});
test('monthly charts separate years and retain months with no records',()=>{
  const counts=monthlyCounts([{issued:'2026-01-12'},{issued:'2026-01-31'},{issued:'2026-12-01'},{issued:'2025-01-01'},{issued:null},{issued:'2026-13-01'}],'issued',2026);
  assert.equal(counts.length,12);assert.equal(counts[0],2);assert.equal(counts[11],1);assert.equal(counts.reduce((sum,n)=>sum+n,0),3);
});
test('dashboard analytics load all API pages and propagate request cancellation',async()=>{
  const controller=new AbortController(),calls=[];
  const rows=await loadRecords(async(path,method,body,options)=>{calls.push(path);assert.equal(options.signal,controller.signal);return calls.length===1?{results:[{id:1}],next:2}:{results:[{id:2}],next:null};},'v1/students/',controller.signal);
  assert.deepEqual(rows.map(row=>row.id),[1,2]);assert.deepEqual(calls,['v1/students/?page_size=100&page=1','v1/students/?page_size=100&page=2']);
  await assert.rejects(loadRecords(async()=>{throw new DOMException('Aborted','AbortError');},'v1/students/',controller.signal),{name:'AbortError'});
});
test('dashboard routes default to the signed-in role and restrict other role views',()=>{
  for(const role of ['admin','teacher','student','parent']){
    assert.equal(dashboardRole('dashboard',{role}),role);
    for(const [page,,target] of dashboardViews){assert.equal(dashboardRole(page,{role}),target);assert.equal(canOpenDashboard({role},target),role==='admin'||role===target);}
  }
  assert.equal(dashboardRole('students',{role:'admin'}),undefined);
});
