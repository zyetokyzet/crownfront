export const MATCH_KEY='crownfront.activeMatch.v1';

// Preserve the engine's Set and Map fields across a page reload.
export function encodeMatch(game,ui={}){
  return JSON.stringify({version:1,game,ui},(_key,value)=>{
    if(value instanceof Set)return {__crownfrontType:'Set',values:[...value]};
    if(value instanceof Map)return {__crownfrontType:'Map',values:[...value]};
    return value;
  });
}

export function decodeMatch(raw){
  try{
    const saved=JSON.parse(raw,(_key,value)=>{
      if(value?.__crownfrontType==='Set'&&Array.isArray(value.values))return new Set(value.values);
      if(value?.__crownfrontType==='Map'&&Array.isArray(value.values))return new Map(value.values);
      return value;
    });
    const g=saved?.game;
    if(saved?.version!==1||!g||g.winner!==null||!Array.isArray(g.units)||!g.units.length||
      !Array.isArray(g.score)||g.score.length!==2||!Number.isInteger(g.round)||
      !Array.isArray(g.owned)||!Array.isArray(g.energy)||!Array.isArray(g.stats)||
      ![0,1].includes(g.turnSide)||!Array.isArray(g.activated)||!g.activated.every(v=>v instanceof Set)||
      !Array.isArray(g.prepared)||!g.prepared.every(v=>v instanceof Set)||
      !Array.isArray(g.resting)||!g.resting.every(v=>v instanceof Map))return null;
    return saved;
  }catch{return null;}
}
