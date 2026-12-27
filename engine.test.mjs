import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,ROSTER_GROUPS,field,king,current,available,selectUnit,targets,act,
  aiStep,chooseAI,toggleDraft,confirmDraft,rosterStatus,losses,kingProtected,ensureDraftRules} from './public/engine.js';

const stats={might:4,vit:4,cmd:4,agi:4};
const picks=Object.values(ROSTER_GROUPS).flatMap((types,i)=>types.slice(0,[1,2,2,2,8][i]));
function draft(s,preferred=[]){
  const d=s.draft;assert.ok(d);
  const offers=[...preferred.map(t=>d.offers.find(id=>s.units.find(u=>u.id===id)?.type===t)).filter(Boolean),...d.offers];
  for(const id of new Set(offers)){
    if(d.selected.length===(d.required??1))break;
    assert.equal(toggleDraft(s,id),true);
  }
  assert.equal(confirmDraft(s),true);
}
function guardTurn(s){
  const side=s.turnSide,u=available(s,side)[0];assert.ok(u);
  assert.equal(selectUnit(s,u.id,side),true);
  if(s.current)assert.equal(act(s,'guard'),true);
}

test('opening draft keeps Kings in reserve and requires the shared random count',()=>{
  const sizes=new Set();
  for(let i=0;i<60;i++){
    const s=createGame(stats,picks),n=s.draft.required;
    assert.ok(n>=1&&n<=3);sizes.add(n);
    assert.equal(field(s,0).length,0);assert.equal(field(s,1).length,0);
    assert.equal(king(s,0).x,null);assert.equal(king(s,1).x,null);
    if(n>1){toggleDraft(s,s.draft.offers[0]);assert.equal(confirmDraft(s),false);s.draft.selected=[];}
    draft(s);
    assert.equal(field(s,0).length,n);assert.equal(field(s,1).length,n);
  }
  assert.ok(sizes.size>1);
  assert.throws(()=>createGame(stats,[]));
});

test('attacks require adjacency and the royal ward protects Kings',()=>{
  const s=createGame(stats,picks);draft(s,['queen']);
  const u=field(s,0).find(v=>v.type==='queen'),v=field(s,1)[0],k=king(s,1);
  u.x=3;u.y=3;v.x=3;v.y=5;k.x=4;k.y=3;
  assert.ok(!targets(s,u,'attack').includes(v));assert.ok(!targets(s,u,'skill').includes(v));
  assert.ok(!targets(s,u,'attack').includes(k));
  const reserves=s.units.filter(a=>a.side===1&&a.type!=='king'&&a.id!==v.id);
  reserves.slice(0,8).forEach(a=>{a.hp=0;a.x=null;a.y=null;});
  assert.equal(losses(s,1),8);assert.equal(kingProtected(s,1),false);
  assert.ok(targets(s,u,'attack').includes(k));assert.ok(targets(s,u,'skill').includes(k));
});

test('turns alternate while both sides have ready pieces and do not advance the round',()=>{
  const s=createGame(stats,picks);
  // A two-piece draft makes four consecutive alternating activations observable.
  s.draft.required=2;draft(s);
  const first=s.turnSide,round=s.round,turn=s.turn;
  guardTurn(s);assert.equal(s.turnSide,1-first);assert.equal(s.round,round);
  guardTurn(s);assert.equal(s.turnSide,first);assert.equal(s.round,round);
  guardTurn(s);assert.equal(s.turnSide,1-first);assert.equal(s.round,round);
  assert.equal(s.turn,turn+3);
});

test('a round ends on squad elimination; survivors rest and recover once',()=>{
  const s=createGame(stats,picks);s.draft.required=2;draft(s);
  const survivors=field(s,0),enemy=field(s,1);
  survivors[0].hp=1;survivors[1].hp=Math.ceil(survivors[1].maxHp*.7);
  const above=survivors[1].hp;
  enemy.forEach(u=>{u.hp=0;u.x=null;u.y=null;});
  s.turnSide=0;guardTurn(s);
  assert.equal(s.score[0],1);assert.equal(s.round,2);assert.equal(field(s,0).length,0);
  assert.equal(rosterStatus(s,survivors[0]),'Resting');
  assert.equal(survivors[0].hp,Math.ceil(survivors[0].maxHp/2));
  assert.equal(survivors[1].hp,Math.min(survivors[1].maxHp,above+Math.ceil(survivors[1].maxHp*.1)));
  assert.equal(s.eliminated[1],enemy.length);assert.ok(s.draft);
});

test('eight losses trigger a King finale with a shared one-to-two ally limit',()=>{
  const s=createGame(stats,picks);draft(s);
  const enemy=field(s,1);enemy.forEach(u=>{u.hp=0;u.x=null;u.y=null;});
  s.eliminated[1]=8;s.turnSide=0;guardTurn(s);
  assert.equal(s.finale,true);assert.equal(s.draft.finale,true);
  assert.ok(s.draft.required>=1&&s.draft.required<=2);
  const n=s.draft.required;draft(s);
  assert.equal(field(s,0).length,n+1);assert.equal(field(s,1).length,n+1);
  assert.ok(king(s,0).x!==null);assert.ok(king(s,1).x!==null);
});

test('invalid actions leave the current activation intact',()=>{
  const s=createGame(stats,picks);draft(s);
  const u=available(s,s.turnSide)[0];selectUnit(s,u.id,s.turnSide);
  assert.equal(act(s,'move',null,99,99),false);assert.equal(current(s).id,u.id);
  assert.equal(act(s,'swap','0-1'),false);
});

test('draft count respects the smaller eligible pool and first side can vary',()=>{
  const first=new Set();
  for(let i=0;i<50;i++){
    const s=createGame(stats,picks);draft(s);first.add(s.firstSide);
  }
  assert.equal(first.size,2);
  const s=createGame(stats,picks);
  for(const u of s.units.filter(u=>u.side===0&&u.type!=='king').slice(1))u.hp=0;
  s.draft.offers=s.draft.offers.filter(id=>s.units.find(u=>u.id===id)?.hp>0);
  delete s.draft.required;ensureDraftRules(s);
  assert.equal(s.draft.required,1);draft(s);assert.equal(field(s,0).length,1);
});

test('automated matches progress with the new turn and draft rules',()=>{
  for(let match=0;match<3;match++){
    const s=createGame(stats,picks);let steps=0;
    while(s.winner===null&&steps++<10000){
      if(s.draft){draft(s);continue;}
      if(s.turnSide===1){assert.ok(aiStep(s));continue;}
      if(!current(s)){
        const u=available(s,0)[0];assert.ok(u);assert.ok(selectUnit(s,u.id,0));
      }
      if(!current(s))continue;
      const a=chooseAI(s);assert.ok(act(s,a.mode,a.id,a.x,a.y));
      const occupied=s.units.filter(u=>u.hp>0&&u.x!==null).map(u=>u.x+','+u.y);
      assert.equal(new Set(occupied).size,occupied.length);
    }
    assert.notEqual(s.winner,null,'match must finish');
  }
});
