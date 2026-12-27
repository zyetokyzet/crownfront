import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,makeEnemyRoster,ROSTER_GROUPS,field,toggleDraft,confirmDraft} from './public/engine.js';

const quotas={queen:1,rook:2,bishop:2,knight:2,pawn:8};
const stats={might:4,vit:4,cmd:4,agi:4};
const picks=['queen','bastion','siege','light','dark','vanguard','phantom','shield','sapper','squire','runner','medic','guard','striker','herald'];

test('random enemy rosters obey the same category quotas',()=>{
  const rosters=new Set();let seed=42;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<100;i++){
    const roster=makeEnemyRoster(['queen','warqueen','oraclequeen'],random);
    assert.equal(roster.length,15);assert.equal(new Set(roster).size,15);
    for(const [group,types] of Object.entries(ROSTER_GROUPS))assert.equal(roster.filter(t=>types.includes(t)).length,quotas[group]);
    rosters.add(roster.join(','));
  }
  assert.ok(rosters.size>1);
});

test('enemy deployment happens only after confirmation and varies across drafts',()=>{
  const squads=new Set(),sizes=new Set();
  for(let seed=0;seed<30;seed++){
    const game=createGame(stats,picks);game.draftSeed=seed*1234567;
    assert.equal(game.owned[1].length,15);assert.equal(field(game,1).length,0);
    assert.equal(confirmDraft(game),false);assert.equal(field(game,1).length,0);
    const required=game.draft.required;
    for(const id of game.draft.offers.slice(0,required))assert.ok(toggleDraft(game,id));
    assert.equal(field(game,1).length,0);
    assert.equal(confirmDraft(game),true);
    const enemy=field(game,1);assert.equal(enemy.length,required);
    assert.ok(enemy.every(u=>u.type!=='king'&&game.owned[1].includes(u.type)));
    squads.add(enemy.map(u=>u.type).sort().join(','));sizes.add(enemy.length);
  }
  assert.ok(squads.size>1);assert.ok(sizes.size>1);
});
