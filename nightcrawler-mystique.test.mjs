import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,selectUnit,act,targets} from './public/engine.js';
import {SHOP_CATALOG,renderShop} from './public/shop.js';
import {renderPreparation} from './public/preparation.js';

function scenario(){
  const s=createGame({might:0,vit:0,cmd:0,agi:0},['nightcrawler','mystique'],['bastion']);
  s.draft=null;s.turnSide=0;s.energy=[20,20];
  const night=s.units.find(u=>u.side===0&&u.type==='nightcrawler');
  const mystique=s.units.find(u=>u.side===0&&u.type==='mystique');
  const enemy=['bastion','siege','vanguard'].map(type=>s.units.find(u=>u.side===1&&u.type===type));
  night.x=1;night.y=6;mystique.x=0;mystique.y=6;
  enemy.slice(0,3).forEach((u,i)=>{u.x=3+i;u.y=1;});
  return {s,night,mystique,enemy:enemy.slice(0,3)};
}

test('Nightcrawler hits every deployed enemy and remains on his starting square',()=>{
  const {s,night,enemy}=scenario();
  assert.equal(selectUnit(s,night.id,0),true);
  const start={x:night.x,y:night.y};
  assert.equal(targets(s,night,'skill').length,enemy.length);
  assert.equal(act(s,'skill',enemy[0].id),true);
  assert.deepEqual({x:night.x,y:night.y},start);
  assert.ok(enemy.every(u=>u.hp< u.maxHp));
  assert.equal(s.fx.filter(f=>f.kind==='teleport').length,enemy.length);
});

test('Mystique copies a deployed piece and loses the disguise at 25% HP',()=>{
  const {s,mystique,enemy}=scenario();
  assert.equal(selectUnit(s,mystique.id,0),true);
  assert.ok(targets(s,mystique,'skill').some(u=>u.id===enemy[0].id));
  assert.equal(act(s,'skill',enemy[0].id),true);
  assert.equal(mystique.disguiseType,'bastion');
  assert.equal(mystique.cd,0,'copied skill should be available on Mystique’s next activation');
  mystique.cd=0;
  mystique.x=enemy[0].x;mystique.y=enemy[0].y+1;
  assert.ok(targets(s,mystique,'skill').length>0,'copied ward should become available as Mystique’s skill');

  const attacker=enemy[0];attacker.atk=1;attacker.x=1;attacker.y=5;
  mystique.x=1;mystique.y=6;mystique.hp=Math.ceil(mystique.maxHp*.25);
  s.turnSide=1;s.current=null;
  assert.equal(selectUnit(s,attacker.id,1),true);
  assert.equal(act(s,'attack',mystique.id),true);
  assert.equal(mystique.disguiseType,null);
  mystique.hp=Math.floor(mystique.maxHp*.25)-1;
  mystique.cd=0;s.energy[0]=20;
  assert.deepEqual(targets(s,mystique,'skill'),[]);
});

test('Nightcrawler and Mystique are purchasable Knight pieces',()=>{
  for(const piece of ['nightcrawler','mystique']){
    const entry=SHOP_CATALOG.find(v=>v.type==='piece'&&v.piece===piece);
    assert.ok(entry,`${piece} should be listed in the shop`);
    assert.ok(entry.price>1000,`${piece} should be priced as a premium piece`);
  }
});

test('complete pawn quota exposes a dedicated confirm button and arena prompt',()=>{
  const picks=['queen','bastion','siege','light','dark','vanguard','phantom','shield','sapper','squire','runner','medic','guard','striker','herald'];
  const html=renderPreparation({stage:'squad',picks,ownedPieces:picks,group:'pawn',previewType:'shield',arenaPrompt:true});
  assert.match(html,/id="confirmSquad"/);
  assert.match(html,/Would you like to enter the arena\?/);
});

test('shop exposes its top close control',()=>{
  const html=renderShop({gems:0,ownedPieces:[],ownedOutfits:['crown-regalia'],equipped:'crown-regalia'});
  assert.match(html,/class="shop-close"[^>]*aria-label="Close shop"/);
  assert.doesNotMatch(html,/class="shop-footer"[^]*id="closeShop"/);
});
