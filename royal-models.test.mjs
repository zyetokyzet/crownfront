import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaScene} from './public/scene.js';
import {animeModel,idleAnime} from './public/anime-models.js';
import {applyRoyalAppearance} from './public/royal-models.js';
import {DEFAULT_APPEARANCE} from './public/appearance.js';

test('royals are articulated 3D meshes with finite geometry',()=>{
  const builder=Object.create(ArenaScene.prototype);
  builder.materials=new Map();builder.geometries=new Map();
  for(const type of ['king','queen']){
    const root=animeModel(builder,{type,side:0});
    assert.equal(root.userData.parts.royal,true);
    assert.equal(root.userData.parts.arms.length,2);
    let meshes=0;
    root.traverse(o=>{
      if(o.isMesh){
        meshes++;
        assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
      }
    });
    assert.ok(meshes>20);
    for(const t of [0,500,3000])idleAnime(root,t);
    builder.releaseModel(root);
  }
});

test('royal palettes match across models and remain independent',()=>{
  const b=Object.create(ArenaScene.prototype);
  b.materials=new Map();b.geometries=new Map();
  const custom={skin:'#855533',color1:'#aa2244',color2:'#55cc88',color3:'#ffaa11'};
  const king=animeModel(b,{type:'king',side:0,appearance:custom});
  const queen=animeModel(b,{type:'queen',side:0,appearance:custom});
  for(const channel of Object.keys(DEFAULT_APPEARANCE).filter(k=>k!=='color4')){
    const k=king.royalColorBindings.filter(v=>v.channel===channel);
    const q=queen.royalColorBindings.filter(v=>v.channel===channel);
    assert.ok(k.length&&q.length);
    assert.ok(k.every(v=>!q.some(w=>w.mat===v.mat)));
    const common=k.filter(v=>q.some(w=>w.hex===v.hex));
    assert.ok(common.length);
    for(const v of common)assert.equal(v.mat.color.getHex(),q.find(w=>w.hex===v.hex).mat.color.getHex());
  }
  const emerald=animeModel(b,{type:'king',side:0,outfit:'emerald-marshal',appearance:{...custom,color4:'#334455'}});
  const armor=emerald.royalColorBindings.filter(v=>v.channel==='color4');
  assert.ok(armor.length);assert.ok(armor.some(v=>v.mat.color.getHex()===0x334455));
  assert.ok(!king.royalColorBindings.some(v=>v.channel==='color4'));
  applyRoyalAppearance(king,DEFAULT_APPEARANCE);
  assert.ok(queen.royalColorBindings.some(v=>v.channel==='skin'&&v.mat.color.getHex()===0x855533));
  b.releaseModel(king);b.releaseModel(queen);b.releaseModel(emerald);
});
