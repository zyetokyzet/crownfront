import {TYPES,ROSTER,createGame,field,bench,king,current,targets,at,act,aiStep,chooseDraft,losses,kingProtected} from './engine.js';
import {character} from './characters.js';
import {renderPreparation,GROUPS} from './preparation.js';
import {DEFAULT_APPEARANCE,ENEMY_APPEARANCE,COLOR_FIELDS,normalizeAppearance,validHex} from './appearance.js';
const app=document.querySelector('#app');
const shapes={
  king:'<path d="M27 10h10v5h5v6h-5v8l8-3 5 7-8 16H22l-8-16 5-7 8 3v-8h-5v-6h5z"/>',
  queen:'<path d="M13 23l10 9 9-15 9 15 10-9-7 25H20z"/><circle cx="13" cy="20" r="3"/><circle cx="32" cy="14" r="3"/><circle cx="51" cy="20" r="3"/>',
  knight:'<path d="M19 49c1-9 5-15 13-20l-10 4-8-5 8-12 11-5 10 7 5 15-4 16z"/><path class="cut" d="M25 20l6-3 4 3-5 3z"/>',
  rook:'<path d="M15 13h8v8h5v-8h8v8h5v-8h8v15l-6 5 2 16H19l2-16-6-5z"/>',
  bishop:'<path d="M32 10c-7 8-14 14-14 22 0 7 5 11 9 14h10c5-3 9-7 9-14 0-8-7-14-14-22z"/><path class="cut" d="M34 16l4 5-12 15-4-4z"/>',
  pawn:'<circle cx="32" cy="20" r="9"/><path d="M26 29h12l-2 6 7 14H21l7-14z"/>'
};
function family(t){return t==='king'||t==='queen'?t:['vanguard','phantom'].includes(t)?'knight':['bastion','siege'].includes(t)?'rook':['light','dark'].includes(t)?'bishop':'pawn';}
function icon(t){return character(t);}
document.querySelector('#crest').innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true" fill="currentColor"><g>'+shapes.king+'<path d="M19 48h26l4 7H15z"/></g></svg>';
const zero=()=>({might:0,vit:0,cmd:0,agi:0});
function loadSaved(key){try{return JSON.parse(localStorage.getItem(key));}catch{return null;}}
function save(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{}}
const stats=zero(),storedStats=loadSaved('crownfront.kingStats.v1');
for(const key of Object.keys(stats))if(Number.isInteger(storedStats?.[key])&&storedStats[key]>=0&&storedStats[key]<=8)stats[key]=storedStats[key];
if(Object.values(stats).reduce((a,b)=>a+b,0)>16)Object.assign(stats,zero());
let appearance=normalizeAppearance(loadSaved('crownfront.royalPalette.v2'));
let picks=['queen','bastion','light'], game=null, mode='move', swapPick=null, swapOut=null, timer=null;
let view='3d', arena=null, sceneLoading=null;
let lastBanner='';
let stage='king', group='queen', previewType='queen', preview=null, previewLoading=null;
function mountPreview(){
  const attach=Module=>{
    const host=document.querySelector('#previewHost');if(game||!host)return;
    try{
      if(!preview)preview=new Module.CharacterPreview(()=>{const b=document.querySelector('#autoRotate');if(b)b.textContent='Auto rotate';});
      const type=stage==='king'?'king':previewType;
      preview.mount(host,type,['king','queen'].includes(type)?appearance:null);
      const b=document.querySelector('#autoRotate');if(b)b.textContent=preview.auto?'Pause rotation':'Auto rotate';
    }catch(error){console.warn('3D preview unavailable',error);host.innerHTML=icon(stage==='king'?'king':previewType)+'<small>3D preview unavailable</small>';}
  };
  if(!previewLoading)previewLoading=import('./preview.js');
  previewLoading.then(attach).catch(()=>{const h=document.querySelector('#previewHost');if(h)h.textContent='3D preview unavailable';});
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const total=()=>Object.values(stats).reduce((a,b)=>a+b,0);
function unitAttrs(type){return 'data-unit="'+type+'"';}
function describe(type){
  const t=TYPES[type];
  return '<strong>'+esc(t.name)+'</strong><span class="tip-skill">'+esc(t.skill)+'</span><p>'+esc(t.desc)+'</p><small>'+t.hp+' base HP · '+t.atk+' ATK · '+t.spd+' SPD</small>';
}
const tooltip=document.createElement('div');
tooltip.className='unit-tooltip';tooltip.id='unit-tooltip';tooltip.setAttribute('role','tooltip');tooltip.hidden=true;document.body.append(tooltip);
let tipTarget=null;
function hideTip(){if(tipTarget)tipTarget.removeAttribute('aria-describedby');tipTarget=null;tooltip.hidden=true;}
function showTip(el){
  if(!el||!TYPES[el.dataset.unit])return;
  hideTip();tipTarget=el;el.setAttribute('aria-describedby','unit-tooltip');
  tooltip.innerHTML=describe(el.dataset.unit);tooltip.hidden=false;
  const r=el.getBoundingClientRect(), box=tooltip.getBoundingClientRect();
  tooltip.style.left=Math.max(8,Math.min(innerWidth-box.width-8,r.left+r.width/2-box.width/2))+'px';
  tooltip.style.top=(r.top>=box.height+12?r.top-box.height-8:Math.min(innerHeight-box.height-8,r.bottom+8))+'px';
}
function sceneTip(type,x,y){
  hideTip();if(!TYPES[type])return;
  tooltip.innerHTML=describe(type);tooltip.hidden=false;
  const box=tooltip.getBoundingClientRect();
  tooltip.style.left=Math.max(8,Math.min(innerWidth-box.width-8,x+14))+'px';
  tooltip.style.top=Math.max(8,Math.min(innerHeight-box.height-8,y+14))+'px';
}
function mountScene(){
  if(!game||view!=='3d'){arena?.pause();return;}
  const attach=Module=>{
    if(!game||view!=='3d')return;
    const host=document.querySelector('#sceneHost');if(!host)return;
    try{
      if(!arena)arena=new Module.ArenaScene({select:selectSquare,hover:sceneTip,hide:hideTip});
      arena.mount(host);arena.sync(game);
      const u=current(game);
      arena.legal(u?.side===0&&game.winner===null?targets(game,u,mode):[],mode);
    }catch(error){
      console.warn('3D arena unavailable',error);arena?.dispose();arena=null;view='2d';renderBattle();
    }
  };
  if(sceneLoading)sceneLoading.then(attach).catch(()=>{if(game&&view==='3d'){view='2d';renderBattle();}});
  else{sceneLoading=import('./scene.js');sceneLoading.then(attach).catch(()=>{if(game&&view==='3d'){view='2d';renderBattle();}});}
}
document.addEventListener('pointerover',e=>{const el=e.target.closest('[data-unit]');if(el&&el!==tipTarget)showTip(el);});
document.addEventListener('pointerout',e=>{if(tipTarget && !tipTarget.contains(e.relatedTarget))hideTip();});
document.addEventListener('focusin',e=>{const el=e.target.closest('[data-unit]');if(el)showTip(el);});
document.addEventListener('focusout',hideTip);
document.addEventListener('scroll',hideTip,true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideTip();});
function setup(){
  clearTimeout(timer);game=null;hideTip();
  if(arena){arena.dispose();arena=null;}
  app.innerHTML=renderPreparation({stage,picks,group,previewType,appearance,stats});
  mountPreview();
}
function start(){
  if(picks.length<1||picks.length>3)return;
  if(preview){preview.dispose();preview=null;}
  game=createGame(stats,picks);
  for(const unit of game.units)if(['king','queen'].includes(unit.type))
    unit.appearance={...(unit.side?ENEMY_APPEARANCE:appearance)};
  mode='move';swapPick=null;swapOut=null;lastBanner='';hideTip();renderBattle();window.scrollTo(0,0);schedule();
}
function status(u){
  return [u.shield?'Shield '+u.shield:'',u.poison?'Poison '+u.poison:'',u.break?'Armor break':'',u.stun?'Stunned':'',u.buff?'Empowered':'',u.ward?'Castling ward':'',u.promoted?'Veteran':''].filter(Boolean);
}
function hpbar(u){return `<span class="hp-track"><i style="width:${Math.max(0,u.hp/u.maxHp*100)}%"></i></span>`;}
function unitRow(u,side){
  return `<div class="unit-row ${side?'enemy':'ally'} ${game.current===u.id?'acting':''}" tabindex="0" ${unitAttrs(u.type)}><span class="mini-icon">${icon(u.type)}</span><div class="unit-info"><strong>${u.name}${u.promoted?' ★':''}</strong>${hpbar(u)}<small>${u.hp} / ${u.maxHp} HP${status(u).length?' · '+status(u).join(', '):''}</small></div></div>`;
}
function board(){
  const u=current(game), human=u?.side===0 && game.winner===null;
  const legal=human?targets(game,u,mode):[];
  let cells='';
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){
    const v=at(game,x,y), hit=legal.some(p=>p.x===x&&p.y===y);
    const name=String.fromCharCode(65+x)+(8-y);
    cells+=`<button class="square ${(x+y)%2?'dark':'light'} ${hit?'legal '+mode:''} ${v?.id===game.current?'active':''}" data-x="${x}" data-y="${y}" ${v?unitAttrs(v.type):''} aria-label="${name}${v?' '+v.name+' '+v.hp+' HP':''}${hit?' available':''}">
      ${x===0?'<span class="rank">'+(8-y)+'</span>':''}${y===7?'<span class="file">'+String.fromCharCode(65+x)+'</span>':''}
      ${v?`<span class="token ${v.side?'red':'blue'}">${icon(v.type)}<span class="token-hp"><i style="width:${v.hp/v.maxHp*100}%"></i></span></span>`:hit?'<span class="move-dot"></span>':''}
    </button>`;
  }
  return `<div class="board" aria-label="Tactical battlefield">${cells}</div>`;
}
function draftPanel(){
  if(game.draft?.side!==0)return '';
  return `<span class="eyebrow">NEXT WAVE</span><h2>Choose one challenger</h2>
    <p class="hint">Your squad has fallen. Select one reserve to enter the next wave.</p>
    <div class="draft-options">${game.draft.offers.map(id=>{const v=game.units.find(u=>u.id===id);return `<button data-draft="${id}" ${unitAttrs(v.type)}><span class="mini-icon">${icon(v.type)}</span><span><b>${v.name}</b><small>${TYPES[v.type].skill} · ${v.hp} HP</small></span></button>`;}).join('')}
    <button data-solo>Fight alone this cycle</button></div>`;
}
function renderBattle(){
  if(!game)return;
  hideTip();
  const u=current(game), human=u?.side===0&&game.winner===null;
  const t=u?TYPES[u.type]:null;
  const canSkill=human && !u.cd && game.energy[0]>=t.cost && targets(game,u,'skill').length>0;
  const bannerKey=game.winner!==null?'end':game.draft?'draft-'+game.draft.side+'-'+game.wave[game.draft.side]:game.round+':'+game.current;
  const bannerText=game.winner!==null?(game.winner===0?'Victory':'Defeat'):game.draft?'Next wave':human?'Your turn':'Enemy turn';
  const banner=bannerKey!==lastBanner?`<div class="turn-sweep ${human?'your-turn':'enemy-turn'}" role="status">${bannerText}</div>`:'';
  lastBanner=bannerKey;
  const order=[...(u?[u]:[]),...game.queue.map(id=>game.units.find(v=>v.id===id)).filter(v=>v&&v.hp>0&&v.x!==null)].slice(0,8);
  app.innerHTML=`<section class="battle">
    <div class="battle-heading"><div><span class="eyebrow">TACTICAL ARENA</span><h1>Battlefield</h1></div><div class="battle-meta"><span class="pill">Cycle ${game.round}</span><button id="restart" class="quiet">End match</button></div></div>
    <div class="battle-grid">
      <aside class="panel side-panel"><div class="section-heading"><div><span class="eyebrow">OPPOSITION</span><h2>Enemy field</h2></div></div>
        ${field(game,1).map(v=>unitRow(v,1)).join('')}
        <div class="ward-info">Wave ${game.wave[1]} · ${losses(game,1)} / 8 fallen<br>King ${kingProtected(game,1)?'protected':'vulnerable'}</div>
        <div class="energy">Enemy energy <b>${game.energy[1]} / ${game.maxEnergy[1]}</b></div>
        <div class="divider"></div><span class="eyebrow">YOUR COMMAND</span><h2>Allied field</h2>
        ${field(game,0).map(v=>unitRow(v,0)).join('')}
        <div class="ward-info">Wave ${game.wave[0]} · ${losses(game,0)} / 8 fallen<br>King ${kingProtected(game,0)?'protected':'vulnerable'}</div>
        <div class="energy">Squad energy <b>${game.energy[0]} / ${game.maxEnergy[0]}</b></div>
        <details><summary>Reserves · ${bench(game,0).length}</summary>${bench(game,0).map(v=>`<div class="reserve" tabindex="0" ${unitAttrs(v.type)}>${v.name} <small>${v.hp} HP</small></div>`).join('')}</details>
      </aside>
      <div class="center-column"><div class="board-wrap ${view==='3d'?'three-board':''}">${banner}
        <div class="view-tools"><span>${view==='3d'?'3D arena · Drag to rotate · Scroll to zoom':'2D tactical view'}</span>
          <div><button data-view="${view==='3d'?'2d':'3d'}">${view==='3d'?'2D view':'3D view'}</button>
          ${view==='3d'?'<button id="resetCamera">Reset camera</button>':''}</div></div>
        ${view==='3d'?'<div id="sceneHost" class="scene-host"></div>':board()}</div>
        <div class="legend"><span><i class="blue-dot"></i> Your army</span><span><i class="red-dot"></i> Enemy</span><span><i class="legal-dot"></i> Legal target</span></div>
        <div class="panel initiative"><span class="eyebrow">INITIATIVE</span><div class="queue">${order.map((v,i)=>`<div class="queue-unit ${v.side?'enemy':'ally'} ${i===0?'now':''}" tabindex="0" ${unitAttrs(v.type)}>${icon(v.type)}<small>${i===0?'NOW':v.spd+' SPD'}</small></div>`).join('')||'Match ended'}</div></div>
      </div>
      <aside class="right-column"><section class="panel action-panel">
        ${game.winner!==null?`<div class="eyebrow">MATCH COMPLETE</div><h2 class="result">${game.winner===0?'Victory':'Defeat'}</h2><p>${game.winner===0?'The enemy King has fallen.':'Your King has fallen.'}</p><button id="newGame" class="primary">New match</button>`:game.draft?draftPanel():
        `<span class="eyebrow">${human?'YOUR ACTIVATION':'ENEMY ACTIVATION'}</span><div class="acting-unit ${u.side?'enemy':'ally'}" tabindex="0" ${unitAttrs(u.type)}><span class="mini-icon">${icon(u.type)}</span><div><h2>${u.name}</h2><small>SPD ${u.spd} · ${u.hp} HP</small></div></div>
        ${human?`<div class="action-list">
          <button data-mode="move" class="${mode==='move'?'chosen':''}"><b>Move</b><small>Reposition</small></button>
          <button data-mode="attack" class="${mode==='attack'?'chosen':''}"><b>Attack</b><small>${u.atk} base damage</small></button>
          <button data-mode="skill" class="${mode==='skill'?'chosen':''}" ${canSkill?'':'disabled'}><b>${t.skill}</b><small>${u.cd?'Cooldown '+u.cd:t.cost+' energy'}</small></button>
          <button data-do="guard"><b>Guard</b><small>Gain shield</small></button>
          ${u.type==='queen'?`<button data-do="stance" ${u.cd||game.energy[0]<5?'disabled':''}><b>Shift stance</b><small>${u.stance} · 5 energy</small></button>`:''}
        </div><p class="hint">${mode==='skill'?esc(t.desc):mode==='attack'?'Select an adjacent highlighted enemy.':'Select a highlighted square to move.'}</p>
        `:'<p class="hint thinking">Opponent is choosing an action…</p>'}`}</section>
        <section class="panel log-panel"><span class="eyebrow">COMBAT FEED</span><h2>Battle log</h2><div class="log-list">${game.log.map(l=>`<div class="log-entry ${l.kind}">${esc(l.text)}</div>`).join('')}</div></section>
      </aside>
    </div>
  </section>`;
  mountScene();
}
function schedule(){
  clearTimeout(timer);
  if(game && game.winner===null && current(game)?.side===1){
    timer=setTimeout(()=>{if(document.querySelector('#manual').open){schedule();return;}if(!game)return;aiStep(game);mode='move';renderBattle();schedule();},650);
  }
}
function perform(m,id=null,x=null,y=null){
  if(!game||current(game)?.side!==0)return;
  if(act(game,m,id,x,y)){mode='move';swapPick=null;swapOut=null;renderBattle();schedule();}
}
function selectSquare(x,y){
  if(!game||current(game)?.side!==0||game.winner!==null)return;
  const v=at(game,x,y);
  if(mode==='move')perform('move',null,x,y);
  else if((mode==='attack'||mode==='skill')&&v)perform(mode,v.id,x,y);
}
function updateColor(key,value){
  if(!COLOR_FIELDS.some(([k])=>k===key))return false;
  const hex=value.startsWith('#')?value:'#'+value;
  if(!validHex(hex))return false;
  appearance[key]=hex.toLowerCase();
  save('crownfront.royalPalette.v2',appearance);
  preview?.setAppearance(appearance);
  return true;
}
app.addEventListener('input',e=>{
  const el=e.target,key=el.dataset.color||el.dataset.hex;
  if(!key||!updateColor(key,el.value))return;
  const other=app.querySelector(el.dataset.color?'[data-hex="'+key+'"]':'[data-color="'+key+'"]');
  if(other)other.value=appearance[key];
});
app.addEventListener('change',e=>{
  const key=e.target.dataset.hex;
  if(key){updateColor(key,e.target.value);e.target.value=appearance[key];}
});
app.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.id==='toSquad'){stage='squad';setup();window.scrollTo(0,0);return;}
  if(b.id==='backKing'){stage='king';setup();window.scrollTo(0,0);return;}
  if(b.id==='resetColors'){
    appearance={...DEFAULT_APPEARANCE};save('crownfront.royalPalette.v2',appearance);setup();return;
  }
  if(b.dataset.stat){
    const key=b.dataset.stat,d=Number(b.dataset.d);
    if(Object.hasOwn(stats,key)&&stats[key]+d>=0&&stats[key]+d<=8&&total()+d<=16){
      stats[key]+=d;save('crownfront.kingStats.v1',stats);setup();
      app.querySelector('[data-stat="'+key+'"][data-d="'+d+'"]:not(:disabled)')?.focus({preventScroll:true});
    }
    return;
  }
  if(b.id==='resetStats'){
    Object.assign(stats,zero());save('crownfront.kingStats.v1',stats);setup();return;
  }
    if(b.dataset.previewView){preview?.setView(b.dataset.previewView);const label=document.querySelector('#autoRotate');if(label)label.textContent='Auto rotate';return;}
    if(b.dataset.preview){
    if(!preview)return;
    if(b.dataset.preview==='left')preview.rotate(-Math.PI/4);
    if(b.dataset.preview==='right')preview.rotate(Math.PI/4);
    if(b.dataset.preview==='reset')preview.reset();
    if(b.dataset.preview==='auto')preview.auto=!preview.auto;
    const label=document.querySelector('#autoRotate');if(label)label.textContent=preview.auto?'Pause rotation':'Auto rotate';
    return;
  }
  if(b.dataset.group){group=b.dataset.group;previewType=GROUPS[group][1][0];setup();return;}
  if(b.dataset.inspect){previewType=b.dataset.inspect;setup();return;}
  if(b.dataset.remove){picks=picks.filter(t=>t!==b.dataset.remove);setup();return;}
  if(b.id==='togglePick'){
    if(picks.includes(previewType))picks=picks.filter(t=>t!==previewType);
    else if(picks.length<3)picks.push(previewType);
    setup();return;
  }
  if(b.hasAttribute('data-solo')){if(game?.draft?.side===0&&chooseDraft(game,null)){mode='move';renderBattle();schedule();}return;}
  if(b.dataset.draft){if(game?.draft?.side===0&&chooseDraft(game,b.dataset.draft)){mode='move';renderBattle();schedule();}return;}
  if(b.dataset.pick){const t=b.dataset.pick;if(picks.includes(t))picks=picks.filter(v=>v!==t);else if(picks.length<3)picks.push(t);setup();return;}
  if(b.id==='start'){start();return;}
  if(b.id==='newGame'){stage='king';setup();window.scrollTo(0,0);return;}
  if(b.id==='restart'){if(confirm('End this match and return to preparation?')){stage='king';setup();window.scrollTo(0,0);}return;}
  if(b.dataset.view){view=b.dataset.view;renderBattle();return;}
  if(b.id==='resetCamera'){arena?.resetCamera();return;}
  if(!game||current(game)?.side!==0)return;
  if(b.dataset.mode){mode=b.dataset.mode;swapPick=null;swapOut=null;renderBattle();if(mode!=='swap'&&window.innerWidth<=700)document.querySelector('.board-wrap').scrollIntoView({block:'center',behavior:'smooth'});return;}
  if(b.dataset.do){perform(b.dataset.do);return;}
  if(b.dataset.in){swapPick=b.dataset.in;renderBattle();return;}
  if(b.dataset.out){swapOut=b.dataset.out;renderBattle();return;}
  if(b.id==='confirmSwap'){perform('swap',swapPick,swapOut);return;}
  if(b.dataset.x!==undefined){
    selectSquare(Number(b.dataset.x),Number(b.dataset.y));
  }
});
document.querySelector('#help').onclick=()=>document.querySelector('#manual').showModal();
document.querySelector('#closeHelp').onclick=()=>document.querySelector('#manual').close();
setup();
