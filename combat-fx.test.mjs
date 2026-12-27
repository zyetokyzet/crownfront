import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,toggleDraft,confirmDraft,field,selectUnit,act} from './public/engine.js';

test('guard emits a square-local presentation event',()=>{
  const s=createGame({might:0,vit:0,cmd:0,agi:0},['queen','light','bastion']);
  for(const id of s.draft.offers.slice(0,s.draft.required))toggleDraft(s,id);
  assert.ok(confirmDraft(s));s.turnSide=0;
  const unit=field(s,0)[0],{x,y}=unit;
  assert.ok(selectUnit(s,unit.id,0));assert.ok(act(s,'guard'));
  assert.ok(s.fx.some(e=>e.kind==='shield'&&e.x===x&&e.y===y&&e.label.includes('Guard')));
});
