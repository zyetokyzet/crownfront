import test from 'node:test';
import assert from 'node:assert/strict';
import {GROUPS,renderPreparation} from './public/preparation.js';
import {ROSTER} from './public/engine.js';
import {COLOR_FIELDS,DEFAULT_APPEARANCE,normalizeAppearance,validHex} from './public/appearance.js';
test('squad classes cover every companion once',()=>{
  const members=Object.values(GROUPS).flatMap(([,units])=>units);
  assert.deepEqual([...members].sort(),[...ROSTER].sort());
  assert.equal(new Set(members).size,15);
});
test('preparation separates King and squad screens',()=>{
  const options={stats:{might:0,vit:0,cmd:0,agi:0},appearance:DEFAULT_APPEARANCE,picks:['queen','bastion','light'],group:'rook',previewType:'siege'};
  const first=renderPreparation({...options,stage:'king'});
  const second=renderPreparation({...options,stage:'squad'});
  assert.match(first,/King selection/);
  assert.match(first,/data-stat/);
  for(const [key,label] of COLOR_FIELDS){
    assert.ok(first.includes('data-color="'+key+'"'));
    assert.ok(first.includes(label));
  }
  assert.match(first,/data-preview-view="top"/);
  assert.match(first,/data-preview-view="bottom"/);
  assert.doesNotMatch(first,/CLASS ROSTER/);
  assert.match(second,/Siege Rook/);
  assert.match(second,/class-tabs/);
});
test('royal colors validate and fall back independently',()=>{
  assert.equal(COLOR_FIELDS.length,4);
  assert.equal(validHex('#ff00aa'),true);
  assert.equal(validHex('red'),false);
  assert.deepEqual(normalizeAppearance({skin:'invalid'}),DEFAULT_APPEARANCE);
  assert.equal(normalizeAppearance({color1:'#ABCDEF'}).color1,'#abcdef');
});
