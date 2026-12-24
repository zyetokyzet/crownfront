import {royalModel,idleRoyal} from './royal-models.js';

// Shared sculpted anatomy, with a separate costume and equipment palette per role.
export function animeModel(builder,unit){
  return royalModel(builder,unit);
}
export function idleAnime(root,time,weight=1){
  if(root.userData.parts?.sculpted)idleRoyal(root,time,weight);
}
