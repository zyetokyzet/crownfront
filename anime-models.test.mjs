import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaScene} from './public/scene.js';
import {animeModel,idleAnime} from './public/anime-models.js';
import {ROSTER} from './public/engine.js';
test('all character models build and animate',()=>{
  const builder=Object.create(ArenaScene.prototype);
  builder.materials=new Map();builder.geometries=new Map();
  for(const type of ['king',...ROSTER]){
    const root=animeModel(builder,{type,side:0});
    assert.equal(root.userData.type,type);
    assert.ok(root.children.length);
    for(const t of [0,500,3000])idleAnime(root,t);
    root.traverse(o=>assert.ok(Number.isFinite(o.rotation.x)));
  }
  assert.equal(builder.animeRamp.image.data.length,16);
});
