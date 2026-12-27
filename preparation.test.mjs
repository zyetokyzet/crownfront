import test from 'node:test';
import assert from 'node:assert/strict';
import {GROUPS,GROUP_QUOTAS,renderPreparation} from './public/preparation.js';
import {ROSTER} from './public/engine.js';
import {COLOR_FIELDS,DEFAULT_APPEARANCE,normalizeAppearance,validHex} from './public/appearance.js';
test('squad classes cover every companion once',()=>{
  const members=Object.values(GROUPS).flatMap(([,units])=>units);
  assert.deepEqual([...members].sort(),[...ROSTER].sort());
  assert.equal(new Set(members).size,members.length);
  assert.equal(Object.values(GROUP_QUOTAS).reduce((a,b)=>a+b,0),15);
  for(const [group,[,units]] of Object.entries(GROUPS))assert.ok(units.length>=GROUP_QUOTAS[group]);
});
test('preparation separates King and squad screens',()=>{
  const options={stats:{might:0,vit:0,cmd:0,agi:0},appearance:DEFAULT_APPEARANCE,picks:['queen','bastion','light'],ownedPieces:ROSTER,group:'rook',previewType:'siege'};
  const first=renderPreparation({...options,stage:'king'});
  const second=renderPreparation({...options,stage:'squad'});
  assert.match(first,/King selection/);
  assert.match(first,/data-stat/);
  for(const [key,label] of COLOR_FIELDS.filter(([key])=>key!=='color4')){
    assert.ok(first.includes('data-color="'+key+'"'));
    assert.ok(first.includes(label));
  }
  assert.doesNotMatch(first,/data-color="color4"/);
  const emerald=renderPreparation({...options,stage:'king',outfit:'emerald-marshal'});
  assert.match(emerald,/data-color="color4"/);
  assert.doesNotMatch(emerald,/data-color="hair"/);
  assert.doesNotMatch(first,/data-preview-view/);
  assert.doesNotMatch(first,/CLASS ROSTER/);
  assert.match(second,/Siege Rook/);
  assert.match(second,/class-tabs/);
});
test('royal colors validate and fall back independently',()=>{
  assert.deepEqual(COLOR_FIELDS.map(([key])=>key).sort(),Object.keys(DEFAULT_APPEARANCE).sort());
  assert.equal(validHex('#ff00aa'),true);
  assert.equal(validHex('red'),false);
  assert.deepEqual(normalizeAppearance({skin:'invalid'}),DEFAULT_APPEARANCE);
  assert.equal(normalizeAppearance({color1:'#ABCDEF'}).color1,'#abcdef');
});
