import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,toggleDraft,confirmDraft,selectUnit,targets,act,opticArea,ROSTER_GROUPS} from './public/engine.js';
import {SHOP_CATALOG,STARTER_PIECES} from './public/shop.js';

test('Solstice is a purchasable Rook and his barrage covers three files by five ranks',()=>{
  assert.ok(ROSTER_GROUPS.rook.includes('solstice'));
  assert.ok(!STARTER_PIECES.includes('solstice'));
  assert.ok(SHOP_CATALOG.some(i=>i.piece==='solstice'&&i.price===1100));
  const area=opticArea({x:0,y:0},{x:4,y:4});
  assert.equal(area.length,15);
  assert.deepEqual([...new Set(area.map(p=>p.x))],[3,4,5]);
  assert.deepEqual([...new Set(area.map(p=>p.y))],[2,3,4,5,6]);
  assert.equal(opticArea({x:3,y:3},{x:0,y:0}).length,6);
});

test('Solstice barrage damages enemies in the rectangle only',()=>{
  const s=createGame({might:0,vit:0,cmd:0,agi:0},['solstice']);
  s.draft.required=1;toggleDraft(s,s.draft.offers[0]);confirmDraft(s);
  const u=s.units.find(v=>v.side===0&&v.type==='solstice');
  const enemies=s.units.filter(v=>v.side===1&&v.type!=='king').slice(0,3);
  for(const v of s.units){v.x=null;v.y=null;}
  u.x=3;u.y=3;
  const [a,b,c]=enemies;
  Object.assign(a,{x:4,y:3,def:0,shield:0});
  Object.assign(b,{x:4,y:4,def:0,shield:0});
  Object.assign(c,{x:7,y:7,def:0,shield:0});
  s.stats[1].agi=0;s.turnSide=0;s.current=null;
  assert.ok(selectUnit(s,u.id,0));
  assert.ok(targets(s,u,'attack').includes(a));
  assert.ok(!targets(s,u,'attack').includes(c));
  assert.ok(act(s,'skill',a.id));
  assert.ok(a.hp<a.maxHp&&b.hp<b.maxHp);
  assert.equal(c.hp,c.maxHp);
  assert.ok(s.fx.some(e=>e.kind==='optic-wide'&&e.area.length===15));
});

test('Solstice basic attack emits a beam and only damages the adjacent target',()=>{
  const s=createGame({might:0,vit:0,cmd:0,agi:0},['solstice']);
  s.draft.required=1;toggleDraft(s,s.draft.offers[0]);confirmDraft(s);
  const u=s.units.find(v=>v.side===0&&v.type==='solstice');
  const [a,b]=s.units.filter(v=>v.side===1&&v.type!=='king');
  for(const v of s.units){v.x=null;v.y=null;}
  Object.assign(u,{x:3,y:3});Object.assign(a,{x:4,y:3,shield:0,def:0});
  Object.assign(b,{x:4,y:4,shield:0,def:0});
  s.stats[1].agi=0;s.turnSide=0;s.current=null;
  assert.ok(selectUnit(s,u.id,0));assert.ok(act(s,'attack',a.id));
  assert.ok(a.hp<a.maxHp);assert.equal(b.hp,b.maxHp);
  assert.ok(s.fx.some(e=>e.kind==='optic'&&e.fromX===3&&e.x===4&&e.y===3));
});
