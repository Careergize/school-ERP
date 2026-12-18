import test from 'node:test';
import assert from 'node:assert/strict';
import {adminDemo as demo,demoDays,demoMonths} from '../src/features/dashboard/admin-demo-data.js';

test('sample dashboard student breakdowns reconcile with total enrollment',()=>{
  assert.equal(demo.distribution.reduce((sum,[,count])=>sum+count,0),demo.students);
  assert.equal(demo.risk.reduce((sum,[,count])=>sum+count,0),demo.students);
  assert.equal(Object.values(demo.attendance).reduce((sum,count)=>sum+count,0),demo.students);
  assert.equal(demo.categories.reduce((sum,[,percent])=>sum+percent,0),100);
});
test('sample chart series and heatmaps have complete nonnegative data',()=>{
  for(const [series,labels] of [[demo.communication,demoDays],[demo.enrollment,demoMonths],[demo.books,demoMonths]])for(const row of series){assert.equal(row.values.length,labels.length);assert.ok(row.values.every(value=>Number.isFinite(value)&&value>=0));}
  assert.equal(demo.heatmap.length,7);
  assert.ok(demo.heatmap.every(row=>row.length===6&&row.every(value=>value>=0&&value<=100)));
  assert.ok(demo.delivery.every(([,value])=>value>=0&&value<=100));
  assert.ok(demo.routes.every(row=>row.x>=0&&row.x<=100&&row.y>=0&&row.y<=100));
});
