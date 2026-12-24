export const TYPES = {
  king: {name:'King', hp:110, atk:19, def:4, spd:10, skill:'Royal decree', cost:4, cd:3, range:2, effect:'royal', desc:'Strike a nearby enemy and shield the King.'},
  queen: {name:'Queen', hp:76, atk:19, def:2, spd:11, skill:'Crown tempest', cost:7, cd:4, range:4, effect:'area', desc:'Heavy strike and splash damage to adjacent enemies.'},
  vanguard: {name:'Vanguard Knight', hp:64, atk:15, def:3, spd:12, skill:'Rending charge', cost:3, cd:2, range:3, effect:'break', desc:'Strike and break armor. Knights bypass interception.'},
  phantom: {name:'Phantom Knight', hp:56, atk:17, def:1, spd:15, skill:'Ghost strike', cost:3, cd:2, range:3, effect:'isolated', desc:'Extra damage against isolated targets. Bypasses interception.'},
  bastion: {name:'Bastion Rook', hp:95, atk:12, def:6, spd:6, skill:'Castling ward', cost:3, cd:2, range:0, effect:'ward', desc:'Shield the King and intercept the next direct hit.'},
  siege: {name:'Siege Rook', hp:82, atk:17, def:4, spd:7, skill:'Piercing strike', cost:4, cd:3, range:1, effect:'pierce', desc:'Strike an adjacent enemy, ignoring armor.'},
  light: {name:'Light Bishop', hp:58, atk:12, def:2, spd:9, skill:'Sanctuary', cost:3, cd:2, range:4, effect:'heal', desc:'Heal an ally and cleanse harmful effects.'},
  dark: {name:'Dark Bishop', hp:56, atk:14, def:2, spd:10, skill:'Hex plague', cost:3, cd:2, range:4, effect:'poison', desc:'Damage and poison an enemy for three activations.'},
  shield: {name:'Shieldbearer', hp:46, atk:9, def:4, spd:6, skill:'Brace', cost:2, cd:2, range:0, effect:'shield', desc:'Gain a substantial shield.'},
  sapper: {name:'Sapper', hp:36, atk:12, def:1, spd:9, skill:'Crack armor', cost:2, cd:2, range:2, effect:'break', desc:'Strike and reduce armor.'},
  squire: {name:'Squire', hp:40, atk:10, def:2, spd:8, skill:'Royal aid', cost:2, cd:2, range:4, effect:'buff', desc:'Empower the King for three activations.'},
  runner: {name:'Runner', hp:34, atk:11, def:1, spd:13, skill:'Quick strike', cost:2, cd:2, range:1, effect:'strike', desc:'A fast strike against an adjacent enemy.'},
  medic: {name:'Field Medic', hp:38, atk:9, def:2, spd:8, skill:'First aid', cost:2, cd:2, range:3, effect:'heal', desc:'Heal and cleanse an ally.'},
  guard: {name:'Oath Guard', hp:48, atk:10, def:4, spd:7, skill:'Oath ward', cost:2, cd:2, range:0, effect:'shield', desc:'Gain a substantial shield.'},
  striker: {name:'Pathfinder', hp:38, atk:12, def:1, spd:11, skill:'Focused strike', cost:2, cd:2, range:1, effect:'strike', desc:'A powerful strike against an adjacent enemy.'},
  herald: {name:'Herald', hp:39, atk:10, def:2, spd:9, skill:'Rally King', cost:2, cd:2, range:5, effect:'buff', desc:'Empower the King for three activations.'}
};
export const ROSTER = ['queen','vanguard','phantom','bastion','siege','light','dark','shield','sapper','squire','runner','medic','guard','striker','herald'];
export const distance = (a,b) => Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
export const at = (s,x,y) => s.units.find(u=>u.hp>0 && u.x===x && u.y===y);
export const field = (s,side) => s.units.filter(u=>u.side===side && u.hp>0 && u.x!==null);
export const bench = (s,side) => s.units.filter(u=>u.side===side && u.hp>0 && u.x===null);
export const king = (s,side) => s.units.find(u=>u.side===side && u.type==='king');
export const losses = (s,side) => s.units.filter(u=>u.side===side && u.type!=='king' && u.hp<=0).length;
export const kingProtected = (s,side) => losses(s,side)<8;
const pawn = t => ROSTER.slice(7).includes(t);
const log = (s,t,kind='info') => {s.log.unshift({text:t,kind}); if(s.log.length>150)s.log.pop();};
function makeUnit(type,side,id,stats) {
  const t=TYPES[type], k=type==='king';
  const hp=t.hp+(k?stats.vit*12:0);
  return {id,type,side,name:t.name,hp,maxHp:hp,atk:t.atk+(k?stats.might*3:0),def:t.def+(k?stats.vit:0),spd:t.spd+(k?stats.agi*2:0),x:null,y:null,shield:0,poison:0,break:0,stun:0,buff:0,ward:0,cd:0,xp:0,promoted:false,stance:'assault'}; 
}
export function createGame(stats, picks, enemyPicks=null) {
  picks=[...new Set(picks)].filter(t=>ROSTER.includes(t)).slice(0,3);
  if(!picks.length)throw new Error('Choose at least one companion.');
  if(!enemyPicks) enemyPicks=(picks.includes('queen')?['bastion','phantom','dark']:['queen','vanguard','light']).slice(0,picks.length);
  const enemyStats=picks.includes('phantom')?{might:5,vit:5,cmd:3,agi:3}:{might:4,vit:4,cmd:4,agi:4};
  const s={units:[],energy:[0,0],maxEnergy:[0,0],wave:[1,1],skipUntil:[0,0],draft:null,round:1,queue:[],current:null,log:[],winner:null,seed:371,stats:[{...stats},enemyStats]};
  for(let side=0;side<2;side++){
    const st=s.stats[side]; s.maxEnergy[side]=8+st.cmd*2; s.energy[side]=s.maxEnergy[side];
    const k=makeUnit('king',side,side+'-king',st); k.x=3;k.y=side?0:7;s.units.push(k);
    ROSTER.forEach((t,i)=>s.units.push(makeUnit(t,side,side+'-'+i,st)));
    const selected=side?[...new Set(enemyPicks)].filter(t=>ROSTER.includes(t)).slice(0,3):picks;
    selected.forEach(t=>{const u=s.units.find(v=>v.side===side && v.type===t); if(u) place(s,u);});
  }
  log(s,'Battle begins. Kings are protected until eight allies fall.','system'); beginRound(s); return s;
}
function place(s,u) {
  const y=u.side?1:6;
  for(const x of [2,4,1,5,0,6,3,7]) if(!at(s,x,y)){u.x=x;u.y=y;return true;}
  return false;
}
function beginRound(s) {
  if(s.round>1) for(let i=0;i<2;i++)s.energy[i]=Math.min(s.maxEnergy[i],s.energy[i]+4+s.stats[i].cmd);
  s.queue= s.units.filter(u=>u.hp>0 && u.x!==null).sort((a,b)=>b.spd-a.spd || ((a.side===s.round%2?0:1)-(b.side===s.round%2?0:1)) || a.id.localeCompare(b.id)).map(u=>u.id);
  log(s,'Initiative cycle '+s.round,'system'); next(s);
}
function check(s) {
  if(king(s,0).hp<=0 || king(s,1).hp<=0){s.winner=king(s,0).hp<=0?1:0; s.current=null;log(s,s.winner===0?'Victory! Enemy King defeated.':'Defeat. Your King fell.','system');return true;}return false;
}
function next(s) {
  if(check(s))return;
  if(resolveWaves(s))return;
  while(s.queue.length){
    const id=s.queue.shift(), u=s.units.find(v=>v.id===id); if(!u || u.hp<=0 || u.x===null)continue;
    s.current=u.id; u.cd=Math.max(0,u.cd-1);
    if(u.poison){u.hp=Math.max(0,u.hp-5);u.poison--;log(s,u.name+' takes 5 poison damage.','damage');if(u.hp<=0){fall(s,u);if(check(s)||resolveWaves(s))return;continue;}}
    if(u.stun){u.stun--;log(s,u.name+' is stunned.','status');continue;}
    return;
  }
  s.round++;beginRound(s);
}
function resolveWaves(s){
  if(s.draft)return true;
  for(let side=0;side<2;side++){
    if(s.round<s.skipUntil[side])continue;
    if(field(s,side).some(u=>u.type!=='king'))continue;
    const reserves=bench(s,side);if(!reserves.length)continue;
    // A seeded shuffle offers up to three surviving reserves.
    const pool=[...reserves];
    for(let i=pool.length-1;i>0;i--){s.seed=(s.seed*1664525+1013904223)>>>0;const j=Math.floor(s.seed/4294967296*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
    s.draft={side,offers:pool.slice(0,3).map(u=>u.id)};s.current=null;
    log(s,(side?'Enemy':'Your')+' squad has fallen. Choose the next challenger.','system');
    if(side===1){
      const ranked=pool.slice(0,3).sort((a,b)=>(b.atk+b.def+b.hp/6)-(a.atk+a.def+a.hp/6));
      chooseDraft(s,ranked[0].id);
    }
    return true;
  }
  return false;
}
export function chooseDraft(s,id){
  if(!s.draft||s.winner!==null)return false;
  if(id===null){
    if(s.draft.side!==0)return false;
    s.draft=null;s.skipUntil[0]=s.round+1;s.wave[0]++;
    log(s,'Your King fights alone for the rest of this cycle.','system');next(s);return true;
  }
  if(!s.draft.offers.includes(id))return false;
  const side=s.draft.side,u=s.units.find(v=>v.id===id);
  if(!u||u.hp<=0||u.x!==null||u.side!==side||!place(s,u))return false;
  s.draft=null;s.wave[side]++;
  log(s,(side?'Enemy':'Your')+' wave '+s.wave[side]+' · '+u.name+' enters.','system');
  s.queue.push(u.id);
  next(s);return true;
}
function fall(s,u) {log(s,u.name+' is knocked out.','damage');u.x=null;u.y=null;}
export function current(s){return s.units.find(u=>u.id===s.current);}
function clearLine(s,a,b) {
  const dx=b.x-a.x,dy=b.y-a.y;
  if(dx && dy && Math.abs(dx)!==Math.abs(dy))return false;
  const n=distance(a,b);for(let i=1;i<n;i++)if(at(s,a.x+Math.sign(dx)*i,a.y+Math.sign(dy)*i))return false;
  return n>0;
}
export function geometry(s,u,x,y,attack=false) {
  if(x<0||x>7||y<0||y>7)return false;
  const dx=x-u.x,dy=y-u.y,ax=Math.abs(dx),ay=Math.abs(dy);
  if(!ax&&!ay)return false;
  if(pawn(u.type))return attack ? Math.max(ax,ay)===1 : Math.max(ax,ay)===1;
  if(u.type==='king')return Math.max(ax,ay)===1;
  if(u.type==='vanguard'||u.type==='phantom')return ax*ay===2;
  const diagonal=ax===ay, straight=ax===0||ay===0;
  const valid=u.type==='queen'?(diagonal||straight):['bastion','siege'].includes(u.type)?straight:diagonal;
  return valid && clearLine(s,u,{x,y});
}
export function targets(s,u,mode) {
  if(!u || u.x===null)return [];
  if(mode==='move'){
    const out=[];for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(!at(s,x,y)&&geometry(s,u,x,y))out.push({x,y});return out;
  }
  if(mode==='attack')return field(s,1-u.side).filter(v=>distance(u,v)===1 && (v.type!=='king'||!kingProtected(s,v.side)));
  if(mode==='skill'){
    const t=TYPES[u.type];if(u.cd||s.energy[u.side]<t.cost)return [];
    if(['ward','shield'].includes(t.effect))return [u];
    if(t.effect==='buff')return distance(u,king(s,u.side))<=t.range?[king(s,u.side)]:[];
    const allies=['heal','buff'].includes(t.effect);
    return field(s,allies?u.side:1-u.side).filter(v=>allies?distance(u,v)<=t.range:
      distance(u,v)===1 && (v.type!=='king'||!kingProtected(s,v.side)));
  }
  return [];
}
function damage(s,u,v,raw,opts={}) {
  if(v.type==='king'&&kingProtected(s,v.side)){log(s,v.name+' is protected by the royal ward.','status');return v;}
  if(!opts.bypass && !['vanguard','phantom'].includes(u.type)){
    const guard=field(s,v.side).find(r=>r.id!==v.id && r.ward>0 && ['bastion','siege'].includes(r.type) && distance(u,r)===1 && (v.type==='king'||distance(r,v)<=2));
    if(guard){guard.ward=0;v=guard;log(s,guard.name+' intercepts the hit.','status');}
  }
  const roll=()=>{s.seed=(s.seed*1664525+1013904223)>>>0;return s.seed/4294967296;};
  if(roll()<Math.min(.20,s.stats[v.side].agi*.018)){log(s,v.name+' dodges the hit.','status');return v;}
  if(roll()<Math.min(.25,s.stats[u.side].agi*.025)){raw=Math.round(raw*1.5);log(s,u.name+' lands a critical hit.','status');}
  if(u.type==='queen' && u.stance==='assault')raw+=3;
  const def=opts.pierce?0:Math.max(0,v.def+(v.type==='queen' && v.stance==='bulwark'?4:0)-(v.break>0?4:0));
  let amount=Math.max(1,raw-def);const absorbed=Math.min(v.shield,amount);v.shield-=absorbed;amount-=absorbed;
  v.hp=Math.max(0,v.hp-amount);log(s,u.name+' → '+v.name+' · '+amount+' damage'+(absorbed?' ('+absorbed+' shielded)':'' )+'.','damage');
  if(!v.hp){fall(s,v);if(pawn(u.type) && u.hp>0 && !u.promoted){u.xp++;if(u.xp>=1){u.promoted=true;u.atk+=5;u.def+=2;u.maxHp+=15;u.hp+=15;u.spd+=1;log(s,u.name+' promoted to Veteran!','status');}}}
  return v;
}
export function act(s,mode,id=null,x=null,y=null) {
  const u=current(s);if(!u||s.winner!==null)return false;
  const v=s.units.find(a=>a.id===id);
  if(['move','attack','skill'].includes(mode) && !targets(s,u,mode).some(a=>mode==='move'?a.x===x&&a.y===y:a.id===id))return false;
  if(mode==='move'){u.x=x;u.y=y;log(s,u.name+' moves to '+String.fromCharCode(65+x)+(8-y)+'.');}
  else if(mode==='attack')damage(s,u,v,u.atk+(u.buff?5:0));
  else if(mode==='guard'){u.shield=Math.max(u.shield,8+Math.floor(u.def/2));if(['bastion','siege'].includes(u.type))u.ward=1;log(s,u.name+' guards'+(u.ward?' with a castling ward':'')+'.','status');}
  else if(mode==='skill'){
    const t=TYPES[u.type];s.energy[u.side]-=t.cost;u.cd=t.cd+1;
    log(s,u.name+' uses '+t.skill+'.','status');
    switch(t.effect){
    case 'ward':u.ward=1;king(s,u.side).shield+=10;break;
      case 'shield':u.shield=Math.max(u.shield,16);break;
      case 'heal':v.hp=Math.min(v.maxHp,v.hp+20);v.poison=0;v.break=0;v.stun=0;log(s,v.name+' is healed and cleansed.','status');break;
      case 'buff':king(s,u.side).buff=3;log(s,'King empowered.','status');break;
      default:{
        const extra=t.effect==='isolated' && field(s,v.side).filter(a=>distance(a,v)<=1).length===1?10:0;
        const origin={x:v.x,y:v.y};
        const hit=damage(s,u,v,u.atk+5+(u.buff?5:0)+extra,{pierce:t.effect==='pierce'});
        if(t.effect==='break' && hit.hp>0){hit.break=3;if(u.type==='vanguard')hit.stun=1;}
        if(t.effect==='poison')hit.poison=3;
        if(t.effect==='royal')u.shield+=8;
        if(t.effect==='area')for(const a of field(s,v.side).filter(a=>a.id!==v.id && distance(a,u)===1 && distance(a,origin)<=1))damage(s,u,a,10);
      }
    }
  } else if(mode==='stance'){
    if(u.type!=='queen'||u.cd>0||s.energy[u.side]<5)return false;
    s.energy[u.side]-=5;u.cd=4;u.stance=u.stance==='assault'?'bulwark':'assault';
    if(u.stance==='bulwark')u.shield=Math.max(u.shield,14);
    log(s,u.name+' shifts to '+u.stance+' stance.','status');
  } else return false;
  if(u.buff)u.buff--;if(u.break)u.break--;
  next(s);return true;
}
export function chooseAI(s) {
  const u=current(s);if(!u)return null;
  const side=u.side, enemies=field(s,1-side).filter(v=>v.type!=='king'||!kingProtected(s,v.side));
  const choices=[];
  const add=(score,mode,id=null,x=null,y=null)=>choices.push({score,mode,id,x,y});
  const value=v=>(v.type==='king'?13:0)+(v.hp<25?8:0);
  for(const v of targets(s,u,'attack'))add(25+value(v)+Math.min(u.atk-v.def,v.hp)*0.45,'attack',v.id);
  const t=TYPES[u.type];
  if(u.type==='queen'&&!u.cd&&s.energy[side]>=5 && u.stance==='assault' && u.hp<u.maxHp*.4)add(32,'stance');
  for(const v of targets(s,u,'skill')){
    let score=0;
    if(['ward','shield'].includes(t.effect))score=u.shield<5?14:2;
    else if(t.effect==='heal')score=Math.min(20,v.maxHp-v.hp)*1.5+(v.poison||v.break?7:0);
    else if(t.effect==='buff')score=king(s,side).buff?3:15;
    else score=29+value(v)+(['area','poison','pierce','break'].includes(t.effect)?5:0);
    add(score,'skill',v.id);
  }
  for(const p of targets(s,u,'move')){
    const before=Math.min(...enemies.map(v=>distance(u,v)+(v.type==='king'?-1:0)));
    const after=Math.min(...enemies.map(v=>distance(p,v)+(v.type==='king'?-1:0)));
    const threat=enemies.filter(v=>distance(v,p)===1).length;
    const canHit=enemies.some(v=>distance(v,p)===1);
    add(8+(before-after)*4+(canHit?6:0)-threat*(u.type==='king'?3:1),'move',null,p.x,p.y);
  }
  add(u.shield<5?7:1,'guard');
  choices.sort((a,b)=>b.score-a.score);
  return choices[0];
}
export function aiStep(s) {
  const a=chooseAI(s);return a ? act(s,a.mode,a.id,a.x,a.y) : false;
}
