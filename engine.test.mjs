import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,ROSTER,field,bench,king,current,targets,act,aiStep,chooseDraft,losses,kingProtected} from './public/engine.js';
const stats={might:4,vit:4,cmd:4,agi:4};
const picks=['queen','bastion','light'];
test('opening waves accept one to three companions',()=>{
  for(let n=1;n<=3;n++){
    const s=createGame(stats,picks.slice(0,n));
    for(let side=0;side<2;side++){
      assert.equal(field(s,side).length,n+1);
      assert.equal(bench(s,side).length,15-n);
      assert.equal(kingProtected(s,side),true);
    }
  }
  assert.throws(()=>createGame(stats,[]));
});
test('attacks and offensive skills require adjacency and respect the royal ward',()=>{
  const s=createGame(stats,picks), u=field(s,0).find(v=>v.type==='queen');
  const v=field(s,1).find(v=>v.type!=='king'), k=king(s,1);
  u.x=3;u.y=3;v.x=3;v.y=5;k.x=4;k.y=3;
  assert.ok(!targets(s,u,'attack').includes(v));
  assert.ok(!targets(s,u,'skill').includes(v));
  assert.ok(!targets(s,u,'attack').includes(k));
  const reserves=s.units.filter(a=>a.side===1&&a.type!=='king'&&a.id!==v.id);
  reserves.slice(0,8).forEach(a=>{a.hp=0;a.x=null;a.y=null;});
  assert.equal(losses(s,1),8);
  assert.equal(kingProtected(s,1),false);
  assert.ok(targets(s,u,'attack').includes(k));
  assert.ok(targets(s,u,'skill').includes(k));
});
test('a fallen squad offers one of up to three reserves',()=>{
  const s=createGame(stats,picks);
  field(s,0).filter(v=>v.type!=='king').forEach(v=>{v.hp=0;v.x=null;v.y=null;});
  s.current=king(s,1).id;
  assert.equal(act(s,'guard'),true);
  assert.equal(s.draft.side,0);
  assert.equal(s.draft.offers.length,3);
  assert.equal(current(s),undefined);
  assert.equal(chooseDraft(s,'invalid'),false);
  const id=s.draft.offers[0];
  assert.equal(chooseDraft(s,id),true);
  assert.equal(s.wave[0],2);
  assert.equal(field(s,0).length,2);
});
test('invalid actions do not consume a turn',()=>{
  const s=createGame(stats,picks), id=s.current;
  assert.equal(act(s,'move',null,99,99),false);
  assert.equal(s.current,id);
  assert.equal(act(s,'swap','0-1'),false);
});
test('the King can fight alone until the next cycle',()=>{
  const s=createGame(stats,picks);
  field(s,0).filter(v=>v.type!=='king').forEach(v=>{v.hp=0;v.x=null;v.y=null;});
  s.current=king(s,1).id;
  act(s,'guard');
  assert.equal(s.draft.side,0);
  s.queue=[king(s,0).id];
  const cycle=s.round;
  assert.equal(chooseDraft(s,null),true);
  assert.equal(s.draft,null);
  assert.equal(s.skipUntil[0],cycle+1);
  assert.equal(current(s).type,'king');
  assert.equal(field(s,0).length,1);
});
test('automated wave matches reach a result with valid field positions',()=>{
  for(const squad of [picks,['phantom'],['shield','squire','runner']]){
    const s=createGame(stats,squad);let steps=0;
    while(s.winner===null && steps++<10000){
      if(s.draft){assert.equal(chooseDraft(s,s.draft.offers[0]),true);continue;}
      assert.ok(current(s));
      assert.equal(aiStep(s),true);
      for(let side=0;side<2;side++)assert.ok(field(s,side).length<=4);
      const occupied=s.units.filter(u=>u.hp>0&&u.x!==null).map(u=>u.x+','+u.y);
      assert.equal(new Set(occupied).size,occupied.length);
    }
    assert.notEqual(s.winner,null,'match must finish');
  }
});
