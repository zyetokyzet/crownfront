import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,toggleDraft,confirmDraft,selectUnit,available,act} from './public/engine.js';
import {encodeMatch,decodeMatch} from './public/match-save.js';

test('a saved draft and active match retain engine collections and can continue',()=>{
  const game=createGame({might:0,vit:0,cmd:0,agi:0},['queen','bastion','light']);
  toggleDraft(game,game.draft.offers[0]);
  let restored=decodeMatch(encodeMatch(game,{view:'2d'}));
  assert.deepEqual(restored.game,game);
  assert.equal(restored.ui.view,'2d');
  for(const id of restored.game.draft.offers.slice(1,restored.game.draft.required))assert.ok(toggleDraft(restored.game,id));
  assert.equal(confirmDraft(restored.game),true);
  restored.game.turnSide=0;
  const active=available(restored.game,0)[0];
  assert.ok(selectUnit(restored.game,active.id,0));
  assert.ok(act(restored.game,'guard'));
  restored=decodeMatch(encodeMatch(restored.game));
  assert.ok(restored.game.activated[0].has(active.id));
  assert.ok(restored.game.resting[0] instanceof Map);
});

test('invalid and completed saves are ignored',()=>{
  assert.equal(decodeMatch('{broken'),null);
  assert.equal(decodeMatch(null),null);
  const game=createGame({might:0,vit:0,cmd:0,agi:0},['queen']);
  game.winner=0;
  assert.equal(decodeMatch(encodeMatch(game)),null);
});
