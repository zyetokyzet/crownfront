import test from 'node:test';
import assert from 'node:assert/strict';
import {boardPosition} from './public/battlworld.js';

test('all 64 logical squares have distinct, finite positions inside the circular board',()=>{
  const centers=[];
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){
    const p=boardPosition(x,y);
    assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.z));
    assert.ok(Math.hypot(p.x,p.z)<5.15);
    for(const other of centers)assert.ok(p.distanceTo(other)>.5);
    centers.push(p);
  }
});

test('board mapping is symmetric and its corners meet the circular rim',()=>{
  const corner=boardPosition(-.5,-.5);
  assert.ok(Math.abs(Math.hypot(corner.x,corner.z)-5.15)<1e-9);
  const a=boardPosition(2,5),b=boardPosition(5,2);
  assert.ok(Math.abs(a.x+b.x)<1e-9&&Math.abs(a.z+b.z)<1e-9);
});
