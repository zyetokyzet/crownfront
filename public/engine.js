export const TYPES = {
  pyrequeen:{name:'Pyrequeen',hp:80,atk:19,def:3,spd:10,skill:'Cosmic Pyrokinesis',cost:7,cd:4,range:4,effect:'cosmicFire',desc:'Burn the target and nearby enemies with a burst of cosmic fire.'},
  tempest:{name:'Tempest',hp:58,atk:13,def:2,spd:10,skill:'Chain Shock',cost:4,cd:3,range:4,effect:'chainShock',desc:'Shock and stun an enemy. The shock spreads between adjacent enemies.'},
  flux:{name:'Flux',hp:60,atk:13,def:2,spd:11,skill:'Rose Rupture',cost:5,cd:3,range:1,effect:'rupture',desc:'Touch an enemy to burst away half their current health. Flux takes minor self damage.'},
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
  herald: {name:'Herald', hp:39, atk:10, def:2, spd:9, skill:'Rally King', cost:2, cd:2, range:5, effect:'buff', desc:'Empower the King for three activations.'},
  warqueen: {name:'War Queen', hp:84, atk:21, def:3, spd:10, skill:'Royal onslaught', cost:7, cd:4, range:4, effect:'area', desc:'A battle-hardened royal who deals heavy damage in a sweeping strike.'},
  oraclequeen: {name:'Ice Queen', hp:68, atk:16, def:2, spd:13, skill:'Frostbound decree', cost:6, cd:3, range:4, effect:'area', desc:'A poised winter sovereign whose frost burst punishes clustered foes.'},
  bulwark: {name:'Bulwark', hp:112, atk:11, def:8, spd:4, skill:'Bastion stance', cost:3, cd:2, range:0, effect:'ward', desc:'A hulking, masked Rook who absorbs punishment and protects the King.'},
  breaker: {name:'Breaker Rook', hp:78, atk:19, def:3, spd:8, skill:'Shatter line', cost:4, cd:3, range:1, effect:'pierce', desc:'A bruiser that punches through an adjacent enemy’s armor.'},
  oracle: {name:'Oracle Bishop', hp:54, atk:11, def:2, spd:11, skill:'Renewing light', cost:3, cd:2, range:4, effect:'heal', desc:'A swift support specialist who heals and cleanses an ally.'},
  ember: {name:'Ember Bishop', hp:52, atk:16, def:1, spd:9, skill:'Cinder curse', cost:4, cd:3, range:4, effect:'poison', desc:'A fire-touched hexer who poisons a nearby enemy.'},
  lancer: {name:'Royal Lancer', hp:60, atk:16, def:3, spd:13, skill:'Piercing leap', cost:3, cd:2, range:3, effect:'break', desc:'A fast diver who breaks armor and bypasses interception.'},
  trickster: {name:'Trickster Knight', hp:52, atk:18, def:1, spd:16, skill:'Vanishing blow', cost:3, cd:2, range:3, effect:'isolated', desc:'A swift duelist who excels against isolated targets.'},
  archer: {name:'Royal Archer', hp:35, atk:14, def:1, spd:12, skill:'Royal volley', cost:3, cd:2, range:1, effect:'strike', desc:'A nimble pawn who lands a focused strike on an adjacent foe.'},
  alchemist: {name:'Alchemist', hp:42, atk:9, def:2, spd:8, skill:'Bottled hex', cost:3, cd:2, range:4, effect:'poison', desc:'A utility pawn who poisons an enemy from range.'},
  solstice: {name:'Solstice', hp:84, atk:16, def:5, spd:8, skill:'Sunflare barrage', cost:5, cd:3, range:5, effect:'optic', desc:'A disciplined Rook who fires a focused prism beam or targets a 3-wide, 5-tall area with Sunflare Barrage.'},
  duskstep:{name:'Duskstep',hp:62,atk:15,def:2,spd:16,skill:'Veilstride',cost:5,cd:4,range:99,effect:'teleport',desc:'Blink in front of every deployed enemy, strike each one in sequence, then return to the starting square.'},
  mirage:{name:'Mirage',hp:70,atk:14,def:2,spd:12,skill:'Living guise',cost:4,cd:3,range:99,effect:'copy',desc:'Copy a deployed piece’s appearance and unique skill. The disguise breaks when Mirage reaches 25% health.'}
  ,valiant:{name:'Valiant',hp:72,atk:17,def:4,spd:11,skill:'Oathbreaker’s Edge',cost:4,cd:3,range:3,effect:'break',desc:'Lunge at an enemy, deal a heavy strike, and stagger them for their next activation.'}
  ,vesper:{name:'Vesper',hp:64,atk:11,def:3,spd:9,skill:'Dawnlit Benediction',cost:4,cd:3,range:4,effect:'heal',desc:'Restore an ally’s health and cleanse poison, armor break, and stun.'}
  ,citadel:{name:'Citadel',hp:104,atk:13,def:7,spd:5,skill:'Bastion Ring',cost:4,cd:3,range:0,effect:'ward',desc:'Raise a ward around the King and reinforce Citadel with a protective shield.'},
  aegis:{name:'Aegis',hp:92,atk:14,def:7,spd:6,skill:'Mirror Guard',cost:4,cd:3,range:0,effect:'ward',desc:'Raise a ward for the King and gain a shield against the next incoming strike.'},
  seraph:{name:'Seraph',hp:66,atk:16,def:3,spd:13,skill:'Skyward Lunge',cost:4,cd:3,range:3,effect:'break',desc:'Leap into a foe’s guard, deal a strong strike, and stagger them.'},
  alder:{name:'Alder',hp:66,atk:12,def:3,spd:10,skill:'Verdant Renewal',cost:4,cd:3,range:4,effect:'heal',desc:'Restore an ally and clear poison, stun, and armor break.'}
};
export const ROSTER_GROUPS={
  queen:['queen','warqueen','oraclequeen','pyrequeen'],
  rook:['bastion','siege','bulwark','breaker','solstice','citadel','aegis'],
  bishop:['light','dark','oracle','ember','tempest','flux','vesper','alder'],
  knight:['vanguard','phantom','lancer','trickster','duskstep','mirage','valiant','seraph'],
  pawn:['shield','sapper','squire','runner','medic','guard','striker','herald','archer','alchemist']
};
export const ROSTER=Object.values(ROSTER_GROUPS).flat();
const QUEENS=new Set(ROSTER_GROUPS.queen), KNIGHTS=new Set(ROSTER_GROUPS.knight), ROOKS=new Set(ROSTER_GROUPS.rook), PAWNS=new Set(ROSTER_GROUPS.pawn);
const queenPiece=t=>QUEENS.has(t), knightPiece=t=>KNIGHTS.has(t), rookPiece=t=>ROOKS.has(t);
export const distance = (a,b) => Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
export const at = (s,x,y) => s.units.find(u=>u.hp>0 && u.x===x && u.y===y);
export const field = (s,side) => s.units.filter(u=>u.side===side && u.hp>0 && u.x!==null);
export const bench = (s,side) => s.units.filter(u=>u.side===side && u.hp>0 && u.x===null);
export const king = (s,side) => s.units.find(u=>u.side===side && u.type==='king');
export const losses = (s,side) => s.units.filter(u=>u.side===side && u.type!=='king' && u.hp<=0).length;
export const kingProtected = (s,side) => losses(s,side)<8;
const pawn = t => PAWNS.has(t);
const log = (s,t,kind='info') => {s.log.unshift({text:t,kind}); if(s.log.length>150)s.log.pop();};
// Presentation events carry the square at the time of the action, even if a round ends.
function combatFx(s,u,kind,label){
  if(!u||u.x===null||u.y===null)return;
  s.fxSeq=(s.fxSeq||0)+1;s.fx??=[];
  s.fx.push({id:s.fxSeq,x:u.x,y:u.y,kind,label});
  if(s.fx.length>24)s.fx.shift();
}
// A target-centered rectangle, three files wide and five ranks tall.
// Clip at the board edge rather than wrapping onto another rank or file.
export function opticArea(origin,aim){
  const squares=[];
  for(let dy=-2;dy<=2;dy++)for(let dx=-1;dx<=1;dx++){
    const x=aim.x+dx,y=aim.y+dy;
    if(x>=0&&x<8&&y>=0&&y<8)squares.push({x,y});
  }
  return squares;
}
function opticFx(s,u,aim,wide=false){
  const end=aim;
  s.fxSeq=(s.fxSeq||0)+1;s.fx??=[];
  s.fx.push({id:s.fxSeq,x:end.x,y:end.y,fromX:u.x,fromY:u.y,kind:wide?'optic-wide':'optic',label:wide?'Optic barrage':'Optic beam',...(wide?{area:opticArea(u,aim)}:{})});
  if(s.fx.length>24)s.fx.shift();
}
const quotas={queen:1,rook:2,bishop:2,knight:2,pawn:8};
function shuffle(values,random){
  const copy=[...values];
  for(let i=copy.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
  return copy;
}
export function makeEnemyRoster(preferred=[],random=Math.random){
  return Object.entries(ROSTER_GROUPS).flatMap(([group,types])=>{
    const favored=types.filter(t=>preferred.includes(t));
    return [...shuffle(favored,random),...shuffle(types.filter(t=>!favored.includes(t)),random)].slice(0,quotas[group]);
  });
}
function draftRandom(s){
  s.draftSeed=(Math.imul(s.draftSeed??371,1664525)+1013904223)>>>0;
  return s.draftSeed/4294967296;
}
function deployEnemyDraft(s,count,preserveKing=false){
  const pool=shuffle(eligible(s,1),()=>draftRandom(s));
  const chosen=[],counts={};
  for(const u of pool){
    const group=Object.keys(ROSTER_GROUPS).find(key=>ROSTER_GROUPS[key].includes(u.type));
    if(!group||(counts[group]||0)>=quotas[group])continue;
    counts[group]=(counts[group]||0)+1;chosen.push(u.id);
    if(chosen.length===count)break;
  }
  return deployRound(s,1,chosen,preserveKing);
}
// Also upgrades drafts saved before the shared squad draw was introduced.
export function ensureDraftRules(s){
  s.turn??=1;s.cycle??=1;s.sideCycles??=[s.cycle,s.cycle];s.firstSide??=s.turnSide??0;
  const d=s.draft;if(!d)return;
  if(!Number.isInteger(d.required)){
    const cap=d.finale||s.finale||[0,1].some(side=>losses(s,side)>=8)?2:3;
    const own=d.offers.filter(id=>eligible(s,0).some(u=>u.id===id)).length;
    const enemy=eligible(s,1).length;
    const deployed=field(s,1).filter(u=>u.type!=='king').length;
    const draw=d.enemyPending===false||(!d.enemyPending&&deployed)?deployed:1+Math.floor(draftRandom(s)*cap);
    d.required=Math.min(draw,cap,own,enemy||deployed);
    d.selected=d.selected.slice(0,d.required);
  }
}
function makeUnit(type,side,id,stats) {
  const t=TYPES[type], k=type==='king';
  const hp=t.hp+(k?stats.vit*12:0);
  return {id,type,side,name:t.name,hp,maxHp:hp,atk:t.atk+(k?stats.might*3:0),def:t.def+(k?stats.vit:0),spd:t.spd+(k?stats.agi*2:0),x:null,y:null,shield:0,poison:0,break:0,stun:0,buff:0,ward:0,cd:0,xp:0,promoted:false,stance:'assault'}; 
}
export function createGame(stats, picks, enemyPicks=null) {
  picks=[...new Set(picks)].filter(t=>ROSTER.includes(t));
  if(!picks.length)throw new Error('Choose at least one companion.');
  enemyPicks=makeEnemyRoster(Array.isArray(enemyPicks)?enemyPicks:[]);
  const enemyStats={might:4,vit:4,cmd:4,agi:4};
  const s={units:[],energy:[0,0],maxEnergy:[0,0],wave:[1,1],skipUntil:[0,0],draft:null,round:1,turnSide:0,activated:[new Set(),new Set()],prepared:[new Set(),new Set()],current:null,log:[],winner:null,seed:371,stats:[{...stats},enemyStats],score:[0,0],eliminated:[0,0],resting:[new Map(),new Map()],finale:false,roundRoster:[[],[]],owned:[picks,enemyPicks]};
  s.draftSeed=Math.floor(Math.random()*4294967296)>>>0;s.turn=1;s.cycle=1;s.sideCycles=[1,1];
  for(let side=0;side<2;side++){
    const st=s.stats[side]; s.maxEnergy[side]=8+st.cmd*2; s.energy[side]=s.maxEnergy[side];
    const k=makeUnit('king',side,side+'-king',st);s.units.push(k);
    ROSTER.forEach((t,i)=>s.units.push(makeUnit(t,side,side+'-'+i,st)));
    const selected=side?enemyPicks:picks;
    selected.forEach(t=>{const u=s.units.find(v=>v.side===side && v.type===t);if(u)u.preferred=true;});
  }
  s.draft={side:0,round:1,finale:false,enemyPending:true,selected:[],offers:eligible(s,0).map(u=>u.id)};
  ensureDraftRules(s);log(s,'Round 1. Select '+s.draft.required+' pieces.','system');
  return s;
}
export function eligible(s,side){
  return s.units.filter(u=>u.side===side&&u.type!=='king'&&s.owned[side].includes(u.type)&&u.hp>0&&
    (s.resting[side].get(u.id)||0)<s.round);
}
export function rosterStatus(s,u){
  if(u.type==='king')return s.finale?'Available':'Locked';
  if(!s.owned[u.side].includes(u.type))return 'Locked';
  if(u.hp<=0)return 'Eliminated';
  if((s.resting[u.side]?.get(u.id)||0)>=s.round)return 'Resting';
  return 'Available';
}
export function toggleDraft(s,id){
  ensureDraftRules(s);
  const d=s.draft;if(!d||d.side!==0||!d.offers.includes(id))return false;
  const max=d.required,at=d.selected.indexOf(id);
  if(at>=0)d.selected.splice(at,1);else if(d.selected.length<max)d.selected.push(id);else return false;
  return true;
}
export function confirmDraft(s){
  ensureDraftRules(s);
  const d=s.draft;if(!d||d.side!==0)return false;
  if(d.selected.length!==d.required)return false;
  if(!deployRound(s,0,d.selected,!!d.redraft))return false;
  if(d.enemyPending)deployEnemyDraft(s,d.required,!!d.redraft);
  s.draft=null;log(s,'Both squads deployed for round '+s.round+'.','system');beginRound(s);return true;
}
function deployRound(s,side,ids,preserveKing=false){
  const valid=ids.map(id=>s.units.find(u=>u.id===id)).filter(u=>u&&u.side===side&&u.hp>0&&u.type!=='king'&&eligible(s,side).includes(u));
  const max=s.finale?2:3;
  if((!s.finale&&valid.length<1)||valid.length>max)return false;
  const k=king(s,side);
  const deployed=s.finale?[k,...valid]:valid;
  if(s.finale&&!preserveKing){k.hp=k.maxHp;k.x=3;k.y=side?0:7;}
  deployed.forEach(u=>{if(u.type==='king'&&preserveKing)return;u.x=null;u.y=null;place(s,u);});
  s.roundRoster[side]=deployed.map(u=>u.id);
  return true;
}
function place(s,u) {
  const y=u.side?1:6;
  for(const x of [2,4,1,5,0,6,3,7]) if(!at(s,x,y)){u.x=x;u.y=y;return true;}
  return false;
}
function beginRound(s) {
  if(s.round>1) for(let i=0;i<2;i++)s.energy[i]=Math.min(s.maxEnergy[i],s.energy[i]+4+s.stats[i].cmd);
  s.activated=[new Set(),new Set()];s.prepared=[new Set(),new Set()];s.current=null;
  s.cycle=1;s.sideCycles=[1,1];s.firstSide=Math.floor(draftRandom(s)*2);s.turnSide=s.firstSide;
  log(s,'Round '+s.round+' begins. '+(s.firstSide?'Enemy':'You')+' act first.','system');
}
function check(s) {
  if(s.finale&&(king(s,0).hp<=0||king(s,1).hp<=0)){s.winner=king(s,0).hp<=0?1:0;s.current=null;log(s,s.winner===0?'Victory! Enemy King defeated.':'Defeat. Your King fell.','system');return true;}return false;
}
export function available(s,side){return field(s,side).filter(u=>!s.activated[side].has(u.id));}
function finishActivation(s,u){
  s.activated[u.side].add(u.id);s.current=null;s.turn=(s.turn??1)+1;
  if(check(s)||resolveWaves(s))return;
  const next=1-u.side;s.turnSide=next;
  if(!available(s,next).length){
    s.activated[next]=new Set();s.prepared[next]=new Set();
    s.sideCycles??=[s.cycle??1,s.cycle??1];s.sideCycles[next]++;
    s.cycle=Math.max(...s.sideCycles);
    s.energy[next]=Math.min(s.maxEnergy[next],s.energy[next]+4+s.stats[next].cmd);
  }
}
export function selectUnit(s,id,side=s.turnSide){
  if(s.draft||s.winner!==null||side!==s.turnSide)return false;
  if(s.current===id)return true;
  const u=s.units.find(v=>v.id===id);
  if(!u||u.side!==side||u.hp<=0||u.x===null||s.activated[side].has(u.id))return false;
  if(s.current)s.current=null;
  s.current=u.id;
  if(s.prepared[side].has(u.id))return true;
  s.prepared[side].add(u.id);u.cd=Math.max(0,u.cd-1);
  if(u.poison){combatFx(s,u,'poison','Poison −5');u.hp=Math.max(0,u.hp-5);u.poison--;log(s,u.name+' takes 5 poison damage.','damage');if(u.hp<=0){fall(s,u);finishActivation(s,u);return true;}}
  if(u.stun){combatFx(s,u,'stun','Stunned');u.stun--;log(s,u.name+' is stunned; activation lost.','status');finishActivation(s,u);return true;}
  return true;
}
function restUnit(s,u){
  const until=s.round+1;
  if((s.resting[u.side].get(u.id)||0)>=until)return;
  s.resting[u.side].set(u.id,until);
  const before=u.hp;
  const half=Math.ceil(u.maxHp/2);
  u.hp=before<half?half:Math.min(u.maxHp,before+Math.ceil(u.maxHp*.1));
  if(u.hp>before)log(s,u.name+' rests and recovers '+(u.hp-before)+' HP.','status');
}
function resolveWaves(s){
  if(s.draft)return true;
  if(s.finale){
    if(s.kingsOnly)return false;
    const allied=[field(s,0).filter(u=>u.type!=='king'),field(s,1).filter(u=>u.type!=='king')];
    if(allied[0].length&&allied[1].length)return false;
    return startFinaleRedraft(s);
  }
  const alive=[field(s,0).length>0,field(s,1).length>0];
  if(alive[0]&&alive[1])return false;
  const winner=alive[0]?0:1;
  s.score[winner]++;s.roundRoster.forEach(ids=>ids.forEach(id=>{
    const u=s.units.find(v=>v.id===id);
    if(u&&u.hp>0&&u.type!=='king')restUnit(s,u);
    if(u&&u.hp<=0&&u.type!=='king')s.eliminated[u.side]++;
    if(u?.type==='king'){u.x=null;u.y=null;}
  }));
  s.units.forEach(u=>{u.x=null;u.y=null;});
  log(s,(winner?'Enemy':'You')+' win round '+s.round+'. Score '+s.score[0]+'–'+s.score[1]+'.','system');
  const threshold=s.eliminated.some(n=>n>=8);
  if(threshold&&!s.finale){s.finale=true;log(s,'King Finale. Both Kings enter the next round.','system');}
  s.round++;
  if(s.finale){
    const pools=[0,1].map(side=>eligible(s,side).sort((a,b)=>(b.atk+b.def+b.hp/6)-(a.atk+a.def+a.hp/6)));
    if(!pools[0].length||!pools[1].length){
      s.kingsOnly=true;deployRound(s,0,[]);deployRound(s,1,[]);beginRound(s);return true;
    }
    s.draft={side:0,round:s.round,finale:true,enemyPending:true,selected:[],offers:pools[0].map(u=>u.id),redraft:false};
    ensureDraftRules(s);log(s,'King Finale begins. Select '+s.draft.required+' allies beside your King.','system');
    s.current=null;return true;
  }
  const pool=eligible(s,1).sort((a,b)=>(b.atk+b.def+b.hp/6)-(a.atk+a.def+a.hp/6));
  if(!pool.length){s.winner=0;return true;}
  const offers=eligible(s,0).map(u=>u.id);
  if(!offers.length){s.winner=1;return true;}
  s.draft={side:0,round:s.round,finale:false,enemyPending:true,selected:[],offers,redraft:false};
  ensureDraftRules(s);log(s,'Round '+s.round+'. Select '+s.draft.required+' allies.','system');
  s.current=null;
  return true;
}
function startFinaleRedraft(s){
  for(let side=0;side<2;side++){
    for(const u of field(s,side))if(u.type!=='king'){
      restUnit(s,u);u.x=null;u.y=null;
    }
  }
  s.current=null;s.round++;
  const pools=[0,1].map(side=>eligible(s,side).sort((a,b)=>(b.atk+b.def+b.hp/6)-(a.atk+a.def+a.hp/6)));
  if(queueFinaleDraft(s,pools))return true;
  s.kingsOnly=true;log(s,'Finale: no shared allies available. The Kings continue alone.','system');
  beginRound(s);return true;
}
function queueFinaleDraft(s,pools){
  if(!pools[0].length||!pools[1].length)return false;
  s.draft={side:0,round:s.round,finale:true,enemyPending:true,selected:[],offers:pools[0].map(u=>u.id),redraft:true};
  ensureDraftRules(s);log(s,'King Finale re-draft. Both Kings hold their squares and keep their current state. Select '+s.draft.required+' allies.','system');
  return true;
}
export function chooseDraft(s,id){
  if(!s.draft||s.winner!==null)return false;
  if(id===null)return confirmDraft(s);
  if(!toggleDraft(s,id))return false;
  return confirmDraft(s);
}
function fall(s,u) {
  log(s,u.name+' is knocked out.','damage');u.x=null;u.y=null;
  if(s.finale&&u.type!=='king'&&!u.countedOut){s.eliminated[u.side]++;u.countedOut=true;}
}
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
  if(knightPiece(u.type))return ax*ay===2;
  const diagonal=ax===ay, straight=ax===0||ay===0;
  const valid=queenPiece(u.type)?(diagonal||straight):rookPiece(u.type)?straight:diagonal;
  return valid && clearLine(s,u,{x,y});
}
export function targets(s,u,mode) {
  if(!u || u.x===null)return [];
  if(mode==='move'){
    const out=[];for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(!at(s,x,y)&&geometry(s,u,x,y))out.push({x,y});return out;
  }
  if(mode==='attack')return field(s,1-u.side).filter(v=>distance(u,v)===1 && (v.type!=='king'||!kingProtected(s,v.side)));
  if(mode==='skill'){
    const t=u.type==='mirage'&&u.disguiseType?TYPES[u.disguiseType]:TYPES[u.type];if(u.cd||s.energy[u.side]<t.cost)return [];
    if(u.type==='mirage'&&!u.disguiseType&&u.hp<u.maxHp*.25)return [];
    if(t.effect==='copy')return s.units.filter(v=>v.hp>0&&v.x!==null&&v.id!==u.id&&(v.type!=='mirage'||v.disguiseType));
    if(t.effect==='teleport')return field(s,1-u.side).filter(v=>v.type!=='king'||!kingProtected(s,v.side));
    if(t.effect==='optic')return field(s,1-u.side).filter(v=>
      distance(u,v)<=t.range && (v.type!=='king'||!kingProtected(s,v.side)));
    if(['cosmicFire','chainShock'].includes(t.effect))return field(s,1-u.side).filter(v=>
      distance(u,v)<=t.range&&(v.type!=='king'||!kingProtected(s,v.side)));
    if(['ward','shield'].includes(t.effect))return [u];
    if(t.effect==='buff')return distance(u,king(s,u.side))<=t.range?[king(s,u.side)]:[];
    const allies=['heal','buff'].includes(t.effect);
    return field(s,allies?u.side:1-u.side).filter(v=>allies?distance(u,v)<=t.range:
      distance(u,v)===1 && (v.type!=='king'||!kingProtected(s,v.side)));
  }
  return [];
}
function damage(s,u,v,raw,opts={}) {
  if(v.type==='king'&&kingProtected(s,v.side)){combatFx(s,v,'shield','Royal ward');log(s,v.name+' is protected by the royal ward.','status');return v;}
  if(!opts.bypass && !knightPiece(u.type)){
    const guard=field(s,v.side).find(r=>r.id!==v.id && r.ward>0 && rookPiece(r.type) && distance(u,r)===1 && (v.type==='king'||distance(r,v)<=2));
    if(guard){guard.ward=0;v=guard;log(s,guard.name+' intercepts the hit.','status');}
  }
  const roll=()=>{s.seed=(s.seed*1664525+1013904223)>>>0;return s.seed/4294967296;};
  if(roll()<Math.min(.20,s.stats[v.side].agi*.018)){combatFx(s,v,'skill','Dodge');log(s,v.name+' dodges the hit.','status');return v;}
  if(roll()<Math.min(.25,s.stats[u.side].agi*.025)){raw=Math.round(raw*1.5);combatFx(s,v,'damage','Critical');log(s,u.name+' lands a critical hit.','status');}
  if(queenPiece(u.type) && u.stance==='assault')raw+=3;
  const def=opts.pierce?0:Math.max(0,v.def+(queenPiece(v.type) && v.stance==='bulwark'?4:0)-(v.break>0?4:0));
  let amount=Math.max(1,raw-def);const absorbed=Math.min(v.shield,amount);v.shield-=absorbed;amount-=absorbed;
  if(absorbed)combatFx(s,v,'shield','Shield −'+absorbed);
  if(amount)combatFx(s,v,'damage','−'+amount+' HP');
  v.hp=Math.max(0,v.hp-amount);log(s,u.name+' → '+v.name+' · '+amount+' damage'+(absorbed?' ('+absorbed+' shielded)':'' )+'.','damage');
  if(v.type==='mirage'&&v.disguiseType&&v.hp<=v.maxHp*.25){
    v.disguiseType=null;v.disguiseOutfit=null;v.disguiseSide=null;v.disguiseName=null;
    combatFx(s,v,'disguise-drop','Disguise broken');log(s,'Mirage’s disguise shatters at 25% health.','status');
  }
  if(!v.hp){fall(s,v);if(pawn(u.type) && u.hp>0 && !u.promoted){u.xp++;if(u.xp>=1){u.promoted=true;u.atk+=5;u.def+=2;u.maxHp+=15;u.hp+=15;u.spd+=1;log(s,u.name+' promoted to Veteran!','status');}}}
  return v;
}
export function act(s,mode,id=null,x=null,y=null) {
  const u=current(s);if(!u||u.side!==s.turnSide||s.winner!==null)return false;
  const v=s.units.find(a=>a.id===id);
  if(['move','attack','skill'].includes(mode) && !targets(s,u,mode).some(a=>mode==='move'?a.x===x&&a.y===y:a.id===id))return false;
  if(mode==='move'){u.x=x;u.y=y;log(s,u.name+' moves to '+String.fromCharCode(65+x)+(8-y)+'.');}
  else if(mode==='attack'){
    if(u.type==='solstice')opticFx(s,u,v);
    damage(s,u,v,u.atk+(u.buff?5:0));
  }
  else if(mode==='guard'){u.shield=Math.max(u.shield,8+Math.floor(u.def/2));combatFx(s,u,'shield','Guard · Shield');if(rookPiece(u.type))u.ward=1;log(s,u.name+' guards'+(u.ward?' with a castling ward':'')+'.','status');}
  else if(mode==='skill'){
    const t=u.type==='mirage'&&u.disguiseType?TYPES[u.disguiseType]:TYPES[u.type];s.energy[u.side]-=t.cost;u.cd=t.cd+1;combatFx(s,v||u,t.effect==='heal'?'heal':t.effect==='poison'?'poison':['ward','shield'].includes(t.effect)?'shield':t.effect==='copy'?'disguise':'skill',t.effect==='heal'?'Heal · '+t.skill:t.effect==='poison'?'Poison · '+t.skill:t.skill);
    log(s,u.name+' uses '+t.skill+'.','status');
    switch(t.effect){
      case 'cosmicFire':{
        const center={x:v.x,y:v.y};
        for(const enemy of field(s,1-u.side).filter(a=>distance(a,center)<=1&&(a.type!=='king'||!kingProtected(s,a.side)))){
          combatFx(s,enemy,'fire','Cosmic fire');damage(s,u,enemy,u.atk+5);
        }
        break;
      }
      case 'chainShock':{
        const visited=new Set(),queue=[v];
        while(queue.length){
          const enemy=queue.shift();if(visited.has(enemy.id))continue;visited.add(enemy.id);
          if(enemy.type==='king'&&kingProtected(s,enemy.side))continue;
          combatFx(s,enemy,'shock','Chain shock');damage(s,u,enemy,u.atk+2);
          if(enemy.hp>0)enemy.stun=Math.max(enemy.stun,1);
          queue.push(...field(s,1-u.side).filter(a=>!visited.has(a.id)&&distance(a,enemy)<=1));
        }
        break;
      }
      case 'rupture':{
        combatFx(s,v,'rose','Rose rupture');
        v.hp=Math.max(0,v.hp-Math.ceil(v.hp/2));
        u.hp=Math.max(1,u.hp-Math.ceil(u.maxHp*.08));
        combatFx(s,u,'skill','Kinetic recoil');break;
      }
      case 'optic':{
        const area=opticArea(u,v);
        opticFx(s,u,v,true);
        const victims=field(s,1-u.side).filter(a=>area.some(p=>p.x===a.x&&p.y===a.y));
        for(const a of victims)damage(s,u,a,u.atk+5+(u.buff?5:0),{bypass:true});
        break;
      }
      case 'teleport':{
        const origin={x:u.x,y:u.y};
        const victims=field(s,1-u.side).filter(a=>a.type!=='king'||!kingProtected(s,a.side)).sort((a,b)=>a.y-b.y||a.x-b.x);
        victims.forEach((target,index)=>{
          s.fxSeq=(s.fxSeq||0)+1;s.fx??=[];
          s.fx.push({id:s.fxSeq,x:target.x,y:target.y,fromX:origin.x,fromY:origin.y,sourceId:u.id,kind:'teleport',label:`Bamf · ${index+1}/${victims.length}`,step:index});
          if(s.fx.length>24)s.fx.shift();
          damage(s,u,target,u.atk+5+(u.buff?5:0),{bypass:true});
        });
        log(s,'Duskstep returns to his starting square.','status');
        break;
      }
      case 'copy':{
        const copied=v?.disguiseType||v?.type;
        if(!v||!copied||copied==='mirage')return false;
        u.disguiseType=copied;u.disguiseOutfit=v.type==='king'?(v.outfit||'crown-regalia'):null;
        u.disguiseSide=v.side;u.disguiseName=TYPES[copied].name;
        // The copy itself is the preparation action; the imitated skill is ready next activation.
        u.cd=0;
        combatFx(s,u,'disguise','Copied · '+TYPES[copied].name);
        log(s,'Mirage copies '+TYPES[copied].name+' and gains its unique skill.','status');
        break;
      }
    case 'ward':u.ward=1;king(s,u.side).shield+=10;break;
      case 'shield':u.shield=Math.max(u.shield,16);break;
      case 'heal':v.hp=Math.min(v.maxHp,v.hp+20);v.poison=0;v.break=0;v.stun=0;log(s,v.name+' is healed and cleansed.','status');break;
      case 'buff':king(s,u.side).buff=3;log(s,'King empowered.','status');break;
      default:{
        const extra=t.effect==='isolated' && field(s,v.side).filter(a=>distance(a,v)<=1).length===1?10:0;
        const origin={x:v.x,y:v.y};
        const hit=damage(s,u,v,u.atk+5+(u.buff?5:0)+extra,{pierce:t.effect==='pierce'});
        if(t.effect==='break' && hit.hp>0){hit.break=3;if(knightPiece(u.type))hit.stun=1;}
        if(t.effect==='poison')hit.poison=3;
        if(t.effect==='royal')u.shield+=8;
        if(t.effect==='area')for(const a of field(s,v.side).filter(a=>a.id!==v.id && distance(a,u)===1 && distance(a,origin)<=1))damage(s,u,a,10);
      }
    }
  } else if(mode==='stance'){
    if(!queenPiece(u.type)||u.cd>0||s.energy[u.side]<5)return false;
    s.energy[u.side]-=5;u.cd=4;u.stance=u.stance==='assault'?'bulwark':'assault';
    if(u.stance==='bulwark')u.shield=Math.max(u.shield,14);
    log(s,u.name+' shifts to '+u.stance+' stance.','status');
  } else return false;
  if(u.buff)u.buff--;if(u.break)u.break--;
  finishActivation(s,u);return true;
}
export function chooseAI(s,tactic='balanced') {
  const u=current(s);if(!u)return null;
  const side=u.side, enemies=field(s,1-side).filter(v=>v.type!=='king'||!kingProtected(s,v.side));
  const choices=[];
  const add=(score,mode,id=null,x=null,y=null)=>choices.push({score,mode,id,x,y});
  const value=v=>(v.type==='king'?13:0)+(v.hp<25?8:0);
  for(const v of targets(s,u,'attack'))add(25+value(v)+Math.min(u.atk-v.def,v.hp)*0.45+(tactic==='aggressive'?6:0),'attack',v.id);
  const t=u.type==='mirage'&&u.disguiseType?TYPES[u.disguiseType]:TYPES[u.type];
  if(queenPiece(u.type)&&!u.cd&&s.energy[side]>=5 && u.stance==='assault' && u.hp<u.maxHp*.4)add(32,'stance');
  for(const v of targets(s,u,'skill')){
    let score=0;
    if(['ward','shield'].includes(t.effect))score=(u.shield<5?14:2)+(tactic==='fortress'?8:0);
    else if(t.effect==='heal')score=Math.min(20,v.maxHp-v.hp)*1.5+(v.poison||v.break?7:0)+(tactic==='support'?10:0);
    else if(t.effect==='buff')score=king(s,side).buff?3:15;
    else if(t.effect==='optic')score=25+value(v)+field(s,1-side).filter(a=>opticArea(u,v).some(p=>p.x===a.x&&p.y===a.y)).length*8;
    else score=29+value(v)+(['area','poison','pierce','break'].includes(t.effect)?5:0)+(tactic==='aggressive'?6:0)+(tactic==='support'&&['poison','area'].includes(t.effect)?3:0);
    add(score,'skill',v.id);
  }
  for(const p of targets(s,u,'move')){
    const before=Math.min(...enemies.map(v=>distance(u,v)+(v.type==='king'?-1:0)));
    const after=Math.min(...enemies.map(v=>distance(p,v)+(v.type==='king'?-1:0)));
    const threat=enemies.filter(v=>distance(v,p)===1).length;
    const canHit=enemies.some(v=>distance(v,p)===1);
    add(8+(before-after)*4+(canHit?6:0)-threat*(u.type==='king'?3:1)-(tactic==='fortress'?threat*2:0)+(tactic==='aggressive'&&canHit?4:0),'move',null,p.x,p.y);
  }
  add((u.shield<5?7:1)+(tactic==='fortress'?6:0),'guard');
  choices.sort((a,b)=>b.score-a.score);
  return choices[0];
}
export function aiStep(s,tactic='balanced') {
  if(s.winner!==null||s.draft||s.turnSide!==1)return false;
  if(!s.current){
    const candidates=available(s,1);let chosen=null,best=-Infinity;
    for(const u of candidates){
      s.current=u.id;const action=chooseAI(s,tactic);s.current=null;
      const score=(action?.score??-100)-(u.stun?1000:0);
      if(score>best){best=score;chosen=u;}
    }
    if(!chosen){
      // A legacy save may have no ready enemy. Pass without advancing the round.
      s.turnSide=0;s.turn=(s.turn??1)+1;log(s,'Enemy passes.','system');return true;
    }
    if(!selectUnit(s,chosen.id,1))return false;
    if(!s.current)return true;
  }
  const a=chooseAI(s,tactic);return a ? act(s,a.mode,a.id,a.x,a.y) : act(s,'guard');
}
