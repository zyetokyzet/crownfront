import {TYPES,ROSTER,createGame,field,bench,king,current,available,selectUnit,targets,at,act,aiStep,chooseDraft,toggleDraft,confirmDraft,eligible,rosterStatus,losses,kingProtected,ensureDraftRules} from './engine.js';
import {renderPreparation,GROUPS,GROUP_ORDER,GROUP_QUOTAS} from './preparation.js';
import {DEFAULT_APPEARANCE,ENEMY_APPEARANCE} from './appearance.js';
import {KING_OUTFITS} from './outfits.js';
import {SHOP_CATALOG,STARTER_PIECES,TEMP_GEM_GRANT,renderShop} from './shop.js';
import {entranceActive,playEntrance} from './entrance.js';
import {MATCH_KEY,encodeMatch,decodeMatch} from './match-save.js';
import {audio} from './audio.js';
import {mountColosseum,mountSelectionBackdrop} from './colosseum-home.js';
import {mountSquadronFilter} from './squadrons.js?v=card-select';
import {HUB_KEY,DEFAULT_HUB,readHub,saveHub,renderHubPage} from './feature-pages.js?v=card-select';
const app=document.querySelector('#app');
const shapes={
  king:'<path d="M27 10h10v5h5v6h-5v8l8-3 5 7-8 16H22l-8-16 5-7 8 3v-8h-5v-6h5z"/>',
  queen:'<path d="M13 23l10 9 9-15 9 15 10-9-7 25H20z"/><circle cx="13" cy="20" r="3"/><circle cx="32" cy="14" r="3"/><circle cx="51" cy="20" r="3"/>',
  knight:'<path d="M19 49c1-9 5-15 13-20l-10 4-8-5 8-12 11-5 10 7 5 15-4 16z"/><path class="cut" d="M25 20l6-3 4 3-5 3z"/>',
  rook:'<path d="M15 13h8v8h5v-8h8v8h5v-8h8v15l-6 5 2 16H19l2-16-6-5z"/>',
  bishop:'<path d="M32 10c-7 8-14 14-14 22 0 7 5 11 9 14h10c5-3 9-7 9-14 0-8-7-14-14-22z"/><path class="cut" d="M34 16l4 5-12 15-4-4z"/>',
  pawn:'<circle cx="32" cy="20" r="9"/><path d="M26 29h12l-2 6 7 14H21l7-14z"/>'
};
function isQueen(t){return GROUPS.queen[1].includes(t);}
function sharesKingPalette(t){return t==='king';}
function icon(t){return '<img class="piece-render" src="./piece-icons/'+t+'.png" alt="">';}
function visualType(u){return u.disguiseType||u.type;}
function displayName(u){return u.disguiseType?`${u.name} · ${u.disguiseName||TYPES[u.disguiseType]?.name||u.disguiseType}`:u.name;}
document.querySelector('#crest').innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true" fill="currentColor"><g>'+shapes.king+'<path d="M19 48h26l4 7H15z"/></g></svg>';
const zero=()=>({might:0,vit:0,cmd:0,agi:0});
function loadSaved(key){try{return JSON.parse(localStorage.getItem(key));}catch{return null;}}
function save(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{}}
function clearMatch(){try{localStorage.removeItem(MATCH_KEY);}catch{}}
function saveMatch(){
  if(!game)return;
  if(game.winner!==null){clearMatch();return;}
  try{localStorage.setItem(MATCH_KEY,encodeMatch(game,{picks,mode,view}));}catch{}
}
const stats=zero(),storedStats=loadSaved('crownfront.kingStats.v1');
for(const key of Object.keys(stats))if(Number.isInteger(storedStats?.[key])&&storedStats[key]>=0&&storedStats[key]<=8)stats[key]=storedStats[key];
if(Object.values(stats).reduce((a,b)=>a+b,0)>16)Object.assign(stats,zero());
let kingOutfit=KING_OUTFITS.some(item=>item.id===loadSaved('crownfront.kingOutfit.v1'))?loadSaved('crownfront.kingOutfit.v1'):'crown-regalia';
let appearance={...(KING_OUTFITS.find(item=>item.id===kingOutfit)?.colors||DEFAULT_APPEARANCE)};
let ownedPieces=loadSaved('crownfront.ownedPieces.v1');
if(!Array.isArray(ownedPieces)){ownedPieces=[...STARTER_PIECES];save('crownfront.ownedPieces.v1',ownedPieces);}
ownedPieces=ROSTER.filter(t=>ownedPieces.includes(t));
for(const type of ['valiant','vesper','citadel','aegis','seraph','alder'])if(!ownedPieces.includes(type))ownedPieces.push(type);
save('crownfront.ownedPieces.v1',ownedPieces);
let ownedOutfits=loadSaved('crownfront.ownedOutfits.v1');
if(!Array.isArray(ownedOutfits)){ownedOutfits=['crown-regalia'];save('crownfront.ownedOutfits.v1',ownedOutfits);}
let gems=loadSaved('crownfront.gems.v1');if(!Number.isFinite(gems)){gems=1200;save('crownfront.gems.v1',gems);}
let shopFocus='piece:pyrequeen';
let shopView='champions';
let shopStock='all';
function loadRoster(){try{const v=JSON.parse(localStorage.getItem('crownfront.roster.v1'));if(Array.isArray(v))return ROSTER.filter(t=>v.includes(t)&&ownedPieces.includes(t)).slice(0,15);}catch{}return STARTER_PIECES;}
let picks=loadRoster(), game=null, mode='move', swapPick=null, swapOut=null, timer=null;
let view='3d', arena=null, sceneLoading=null;
let lastBanner='';
let fxGame=null,fxSeen=0;
let blockedToastTimer=null;
function showActionNotice(message){
  let notice=app.querySelector('.action-notice');
  if(!notice){notice=document.createElement('div');notice.className='action-notice';notice.setAttribute('role','status');app.append(notice);}
  notice.textContent=message;notice.classList.remove('is-visible');requestAnimationFrame(()=>notice.classList.add('is-visible'));
  clearTimeout(blockedToastTimer);blockedToastTimer=setTimeout(()=>notice?.classList.remove('is-visible'),2200);
}
function showOpticBeam(e){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.classList.add('optic-effect');svg.setAttribute('aria-hidden','true');
  const in3d=view==='3d'&&arena&&document.querySelector('#sceneHost')?.contains(arena.canvas);
  const point=(x,y,h=.9)=>{
    if(in3d)return arena.projectSquare(x,y,h);
    const cell=document.querySelector(`.square[data-x="${x}"][data-y="${y}"]`);
    if(!cell)return null;
    const r=cell.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};
  };
  const a=point(e.fromX,e.fromY,1.28),b=point(e.x,e.y);
  if(!a||!b)return;
  const add=(tag,attrs)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);svg.append(el);};
  if(e.area)for(const tile of e.area){
    if(in3d){
      const corners=[[-.46,-.46],[.46,-.46],[.46,.46],[-.46,.46]].map(([dx,dy])=>point(tile.x+dx,tile.y+dy,.06));
      add('polygon',{points:corners.map(p=>p.x+','+p.y).join(' '),class:'optic-tile'});
    }else{
      const cell=document.querySelector(`.square[data-x="${tile.x}"][data-y="${tile.y}"]`),r=cell?.getBoundingClientRect();
      if(r)add('rect',{x:r.left,y:r.top,width:r.width,height:r.height,class:'optic-tile'});
    }
  }
  for(const cls of ['optic-halo','optic-core','optic-hot'])
    add('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,class:cls});
  document.body.append(svg);setTimeout(()=>svg.remove(),1050);
}
function showCombatFeedback(){
  if(!game)return;
  if(fxGame!==game){fxGame=game;fxSeen=game.fxSeq||0;return;}
  const events=(game.fx||[]).filter(e=>e.id>fxSeen);fxSeen=game.fxSeq||0;
  if(!events.length)return;
  const snapshot=game;
  requestAnimationFrame(()=>{
    if(game!==snapshot)return;
    const host=document.querySelector('#sceneHost');
    const teleportEvents=events.filter(e=>e.kind==='teleport').sort((a,b)=>(a.step||0)-(b.step||0));
    if(teleportEvents.length&&view==='3d'&&arena&&host?.contains(arena.canvas))
      arena.teleportSequence(teleportEvents[0].sourceId,teleportEvents.map(e=>({x:e.x,y:e.y})));
    const offsets=new Map();
    for(const e of events){
      if(e.kind==='optic'||e.kind==='optic-wide'){showOpticBeam(e);continue;}
      if(e.kind==='teleport'){
        const showStep=()=>{
          if(game!==snapshot)return;
          const point=view==='3d'&&arena&&host?.contains(arena.canvas)?arena.projectSquare(e.x,e.y):(()=>{
            const cell=document.querySelector(`.square[data-x="${e.x}"][data-y="${e.y}"]`),r=cell?.getBoundingClientRect();
            return r?{x:r.left+r.width/2,y:r.top+r.height/3}:null;
          })();
          if(!point)return;
          if(view==='3d'&&arena&&host?.contains(arena.canvas))arena.feedbackSquare(e.x,e.y,'disguise');
          const el=document.createElement('div');el.className='combat-fx fx-teleport';
          el.style.left=point.x+'px';el.style.top=point.y+'px';el.setAttribute('aria-hidden','true');
          const label=document.createElement('span');label.textContent=e.label;el.append(label);document.body.append(el);
          setTimeout(()=>el.remove(),850);
        };
        setTimeout(showStep,(e.step||0)*230);continue;
      }
      let p;
      if(view==='3d'&&arena&&host?.contains(arena.canvas)){
        p=arena.projectSquare(e.x,e.y);arena.feedbackSquare(e.x,e.y,e.kind);
      }
      else{
        const cell=document.querySelector(`.square[data-x="${e.x}"][data-y="${e.y}"]`);
        const r=(cell||document.querySelector('.board-wrap'))?.getBoundingClientRect();
        if(r)p=cell?{x:r.left+r.width/2,y:r.top+r.height/3}:{x:r.left+r.width/2,y:r.top+r.height/2};
      }
      if(!p)continue;
      const key=e.x+','+e.y,n=offsets.get(key)||0;offsets.set(key,n+1);
      const el=document.createElement('div');el.className='combat-fx fx-'+e.kind;
      el.style.left=p.x+'px';el.style.top=(p.y-n*28)+'px';el.setAttribute('aria-hidden','true');
      const label=document.createElement('span');label.textContent=e.label;el.append(label);document.body.append(el);
      setTimeout(()=>el.remove(),2700);
    }
  });
}
let stage='menu', shopReturnStage='menu', group='queen', previewType='queen', preview=null, previewLoading=null, arenaPrompt=false, arenaPromptDismissed=false;
let presentedScreenKey='', arenaPromptClosing=false,forfeitOpen=false,endRevealActive=false,paused=false,battleRecorded=false,battleReward=0,battleMvp=null,hub=readHub();
let shopReturnScroll=0;
function presentScreen(key){
  if(presentedScreenKey===key)return;
  presentedScreenKey=key;
  const screen=app.firstElementChild;
  if(!screen)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||hub.settings.reducedMotion)return;
  screen.classList.add('screen-enter');
  screen.addEventListener('animationend',event=>{
    if(event.target===screen&&event.animationName==='court-screen-enter')screen.classList.remove('screen-enter');
  });
}
function pulseSelection(attribute,value){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  requestAnimationFrame(()=>{
    const target=[...app.querySelectorAll('['+attribute+']')].find(node=>node.getAttribute(attribute)===value);
    if(!target)return;
    target.classList.remove('state-pulse');
    requestAnimationFrame(()=>target.classList.add('state-pulse'));
  });
}
function closeArenaPrompt(afterClose){
  const overlay=app.querySelector('.arena-prompt-backdrop');
  if(!overlay||matchMedia('(prefers-reduced-motion: reduce)').matches){afterClose();return;}
  if(arenaPromptClosing)return;
  arenaPromptClosing=true;
  overlay.inert=true;
  overlay.classList.add('is-leaving');
  setTimeout(()=>{arenaPromptClosing=false;afterClose();},190);
}
function openRoyalShop(){
  if(stage==='battle')return;
  audio.unlock();audio.play('click');audio.play('shop');
  shopReturnStage=stage;shopReturnScroll=window.scrollY;
  stage='shop';setup();window.scrollTo(0,0);
}
function returnFromShop(){
  if(stage!=='shop')return;
  audio.play('shop');
  stage=shopReturnStage||'menu';
  setup();
  requestAnimationFrame(()=>{
    window.scrollTo({top:shopReturnScroll,behavior:'instant'});
    document.querySelector('#openShop')?.focus({preventScroll:true});
  });
}
function confirmShopPurchase(item){
  const type=item.type==='piece'?item.piece:'king',stats=TYPES[type];
  const dialog=document.createElement('dialog');dialog.className='purchase-dialog';
  dialog.setAttribute('aria-labelledby','purchase-title');
  dialog.innerHTML=`<div class="purchase-layout"><div class="purchase-preview" aria-label="Interactive 3D preview"></div><div class="purchase-copy"><span class="eyebrow">ROYAL EXCHANGE</span><h2 id="purchase-title">Purchase ${item.name}?</h2><p>${item.description}</p><div class="purchase-stats">${item.type==='piece'?`<span>HP <b>${stats.hp}</b></span><span>Attack <b>${stats.atk}</b></span><span>Defense <b>${stats.def}</b></span><span>Speed <b>${stats.spd}</b></span>`:'<span>King attire</span>'}</div>${item.type==='piece'?`<p><b>${stats.skill}</b> · ${stats.desc}</p>`:''}<p class="shop-price">◆ ${item.price} gems · Balance ${gems}</p><div class="purchase-actions"><button class="quiet" data-cancel>Cancel</button><button class="primary" data-confirm>Confirm purchase</button></div></div></div>`;
  document.body.append(dialog);dialog.showModal();
  let character=null,closed=false;
  dialog.addEventListener('close',()=>{closed=true;character?.dispose();dialog.remove();},{once:true});
  dialog.querySelector('[data-cancel]').onclick=()=>dialog.close();
  dialog.querySelector('[data-confirm]').onclick=()=>{
    const owned=item.type==='piece'?ownedPieces.includes(item.piece):ownedOutfits.includes(item.outfit);
    if(owned||gems<item.price){dialog.close();return;}
    gems-=item.price;
    if(item.type==='piece')ownedPieces.push(item.piece);else ownedOutfits.push(item.outfit);
    save('crownfront.gems.v1',gems);save('crownfront.ownedPieces.v1',ownedPieces);save('crownfront.ownedOutfits.v1',ownedOutfits);
    audio.play('purchase');dialog.close();setup();
  };
  import('./preview.js').then(({CharacterPreview})=>{
    if(closed)return;
    try{character=new CharacterPreview();character.mount(dialog.querySelector('.purchase-preview'),type,null,item.outfit||'crown-regalia');}
    catch{character?.dispose();character=null;dialog.querySelector('.purchase-preview').textContent='3D preview unavailable';}
  }).catch(()=>{if(!closed)dialog.querySelector('.purchase-preview').textContent='3D preview unavailable';});
}
const selectedType=key=>GROUPS[key][1].find(t=>picks.includes(t))||GROUPS[key][1][0];
function mountPreview(){
  const attach=Module=>{
    const host=document.querySelector('#previewHost');if(game||!host)return;
    try{
      if(!preview){
        preview=new Module.CharacterPreview(()=>{const b=document.querySelector('#autoRotate');if(b)b.textContent='Auto rotate';});
        preview.auto=false;
      }
      const type=stage==='king'?'king':previewType;
      preview.mount(host,type,sharesKingPalette(type)?appearance:null,type==='king'?kingOutfit:'crown-regalia');
      const b=document.querySelector('#autoRotate');if(b)b.textContent=preview.auto?'Pause rotation':'Auto rotate';
    }catch(error){console.warn('3D preview unavailable',error);host.innerHTML=icon(stage==='king'?'king':previewType)+'<small>3D preview unavailable</small>';}
  };
  if(!previewLoading)previewLoading=import('./preview.js');
  previewLoading.then(attach).catch(()=>{const h=document.querySelector('#previewHost');if(h)h.textContent='3D preview unavailable';});
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const total=()=>Object.values(stats).reduce((a,b)=>a+b,0);
function clearLaterCategories(key){
  const index=GROUP_ORDER.indexOf(key),later=new Set(GROUP_ORDER.slice(index+1).flatMap(k=>GROUPS[k][1]));
  picks=picks.filter(t=>!later.has(t));
}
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
      arena.sensitivity=Math.max(.5,Math.min(2,Number(hub.settings.cameraSensitivity||100)/100));
      arena.mount(host);arena.sync(game.draft?{...game,units:game.units.filter(v=>v.side===0)}:game);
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
document.addEventListener('keydown',e=>{
  const input=e.target;
  if(input instanceof HTMLInputElement&&input.dataset.bind){
    e.preventDefault();e.stopImmediatePropagation();
    const warning=document.querySelector('#bindingWarning'),key=e.key.toLowerCase(),action=input.dataset.bind,keys=readBindings();
    if(!allowed(key)||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey){warning.textContent='Use a single letter or number without modifiers.';return;}
    const conflict=Object.keys(keys).find(a=>a!==action&&keys[a]===key);
    if(conflict){warning.textContent='That key is already assigned to '+conflict+'.';return;}
    keys[action]=key;saveBindings(keys);input.value=key.toUpperCase();warning.textContent='Key saved.';
    return;
  }
  if(e.key==='Escape')hideTip();
},true);
document.addEventListener('keydown',e=>{
  if(document.querySelector('#resumeMatch').open)return;
  if(entranceActive())return;
  if(e.key==='Escape'){
    if(forfeitOpen){forfeitOpen=false;renderBattle();schedule();e.preventDefault();return;}
    if(document.querySelector('#manual').open){document.querySelector('#manual').close();e.preventDefault();return;}
    if(stage==='shop'){returnFromShop();e.preventDefault();return;}
    if(game&&stage==='battle'){
      paused=!paused;clearTimeout(timer);renderBattle();if(!paused)schedule();e.preventDefault();return;
    }
    if(stage==='settings'&&game&&paused){stage='battle';renderBattle();e.preventDefault();return;}
    if(stage==='squad'){
      const index=GROUP_ORDER.indexOf(group);
      arenaPrompt=false;
      if(index>0){group=GROUP_ORDER[index-1];previewType=selectedType(group);}
      else stage='king';
      setup();window.scrollTo(0,0);e.preventDefault();return;
    }
    if(['settings','roster','formation','challenges','codex','records','credits','tutorial'].includes(stage)){stage='menu';setup();window.scrollTo(0,0);e.preventDefault();return;}
    if(game&&game.turnSide===0&&game.winner===null&&!game.draft&&current(game)){
      mode='move';renderBattle();e.preventDefault();
    }
    return;
  }
  const target=e.target;
  if(target instanceof HTMLElement&&(target.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(target.tagName)))return;
  if(document.querySelector('#manual').open)return;
  if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.repeat)return;
  if(!game||game.turnSide!==0||game.winner!==null||game.draft)return;
  const key=e.key.toLowerCase();
  const bindings=readBindings(),action=Object.keys(defaults).find(a=>bindings[a]===key);
  if(action==='guard'){if(current(game))perform('guard');return;}
  if(action==='skill'){e.preventDefault();activateSkillMode();return;}
  if(action==='move'||action==='attack'){mode=action;}
  else if(['arrowup','arrowdown','arrowleft','arrowright'].includes(key)){
    const cell=target.closest?.('.square');if(!cell)return;
    const x=Number(cell.dataset.x),y=Number(cell.dataset.y),d={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]}[key];
    const next=document.querySelector(`.square[data-x="${(x+d[0]+8)%8}"][data-y="${(y+d[1]+8)%8}"]`);
    next?.focus();e.preventDefault();return;
  }else return;
  e.preventDefault();swapPick=null;swapOut=null;renderBattle();
});
let homeArena=null,homeArenaEvents=new AbortController();
function mountHomeMap(){
  const home=app.querySelector('.hub-home');if(!home)return;
  const sizeMap=()=>document.documentElement.style.setProperty('--map-top',document.querySelector('.topbar').getBoundingClientRect().bottom+'px');
  sizeMap();window.addEventListener('resize',sizeMap,{signal:homeArenaEvents.signal});
  const host=document.createElement('div');host.className='home-map-scene';home.prepend(host);
  const toggle=document.createElement('button');toggle.className='quiet home-map-toggle';toggle.textContent='View map';toggle.setAttribute('aria-pressed','false');home.append(toggle);
  toggle.onclick=()=>{
    const open=home.classList.toggle('viewing-map');toggle.textContent=open?'Return to menu':'View map';toggle.setAttribute('aria-pressed',String(open));
  };
  import('./scene.js').then(({ArenaScene})=>{
    if(!host.isConnected)return;
    try{
      homeArena=new ArenaScene({select:()=>{},hover:()=>{},hide:()=>{}});
      homeArena.cameraDistance=42;homeArena.angle=.38;homeArena.elevation=.57;
      homeArena.autoOrbit=!hub.settings.reducedMotion;
      const preview=homeArena,interact=()=>{preview.lastOrbitInteraction=performance.now();};
      host.addEventListener('pointerdown',()=>{interact();preview.orbitInteracting=true;});
      const release=()=>{preview.orbitInteracting=false;interact();};
      window.addEventListener('pointerup',release,{signal:homeArenaEvents.signal});
      window.addEventListener('pointercancel',release,{signal:homeArenaEvents.signal});
      host.addEventListener('wheel',interact,{passive:true});
      home.addEventListener('pointerdown',interact);
      homeArena.mount(host);
    }catch{host.remove();toggle.hidden=true;}
  }).catch(()=>{host.remove();toggle.hidden=true;});
}
function setup(){
  document.querySelector('#selectionWallet').textContent='◆ '+gems.toLocaleString();
  homeArenaEvents.abort();homeArenaEvents=new AbortController();
  if(homeArena&&!(homeArena.selection&&['king','squad'].includes(stage))){homeArena.dispose();homeArena=null;}
  document.querySelector('.winner-reveal')?.remove();
  if(stage!=='battle')audio.stopBattle();
  clearTimeout(timer);if(!(stage==='settings'&&game&&paused))game=null;hideTip();
  document.querySelector('#openShop').hidden=stage==='shop'||stage==='battle';
  document.querySelector('#mainMenu').hidden=stage==='menu'||stage==='battle';
  document.querySelector('#help').hidden=stage==='battle';
  const squadComplete=picks.length===15&&GROUP_ORDER.every(key=>GROUPS[key][1].filter(t=>picks.includes(t)).length===GROUP_QUOTAS[key]);
  arenaPrompt=stage==='squad'&&group==='pawn'&&squadComplete&&!arenaPromptDismissed;
  if(stage==='squad'){
    const selected=selectedType(group);
    if(!GROUPS[group][1].includes(previewType)||(!picks.includes(previewType)&&picks.includes(selected)))previewType=selected;
  }
  if(stage==='roster')previewType=['king',...ROSTER].includes(hub.rosterFocus)?hub.rosterFocus:'king';
  if(arena){arena.dispose();arena=null;}
  if(stage==='shop')app.innerHTML=renderShop({gems,ownedPieces,ownedOutfits,equipped:kingOutfit,focusId:shopFocus,shopView,shopStock});
  else if(['menu','settings','roster','formation','challenges','codex','records','credits','tutorial'].includes(stage)){
    const context={hub,ownedPieces,picks,ownedOutfits,kingOutfit,gems,stats,records:hub.records.matches,savedMatch:!!decodeMatch(localStorage.getItem(MATCH_KEY)),rosterCount:ownedPieces.length+1,pausedGame:!!(game&&paused)};
    app.innerHTML=renderHubPage(stage,context);
  }
  else app.innerHTML=renderPreparation({stage,picks,group,previewType,appearance,stats,outfit:kingOutfit,ownedPieces,ownedOutfits,arenaPrompt});
  if(stage==='settings'){
    app.classList.add('settings-modal-host');
    const screen=app.querySelector('.hub-screen');
    if(screen){screen.classList.add('settings-modal');screen.setAttribute('role','dialog');screen.setAttribute('aria-modal','true');screen.setAttribute('aria-label','Crownfront settings');}
    const panels=app.querySelectorAll('.settings-columns .hub-panel');
    panels[0]?.insertAdjacentHTML('beforeend','<button class="quiet" data-reset-settings="audio">Reset audio</button>');
    panels[1]?.insertAdjacentHTML('beforeend','<button class="quiet" data-reset-settings="presentation">Reset presentation</button>');
    const panel=app.querySelector('.settings-note');
    if(panel)panel.innerHTML='<span class="eyebrow">INPUT</span><h2>Battle shortcuts</h2>'+bindingControls()+'<p>Escape always pauses the battle.</p>'+(game&&paused?'<button class="primary" data-hub="resume">Return to battle</button>':'');
  }
  else app.classList.remove('settings-modal-host');
  if(['roster','shop','squad'].includes(stage))mountSquadronFilter(app,stage);
  presentScreen(stage==='squad'?'squad:'+group:stage);
  if(stage==='menu'){
    const host=document.createElement('div');host.className='colosseum-backdrop';
    host.setAttribute('aria-label','Rotating colosseum view');app.querySelector('.royal-home').prepend(host);
    try{homeArena=mountColosseum(host);}catch{host.remove();}
  }
  if(['settings','roster','formation','challenges','codex','records','credits','tutorial','shop'].includes(stage)){
    const host=document.createElement('div');host.className='page-arena-backdrop';host.setAttribute('aria-hidden','true');app.prepend(host);
    try{homeArena=mountColosseum(host);}catch{host.remove();}
    app.querySelector(stage==='shop'?'.shop-screen':'.hub-screen')?.classList.add('royal-page');
  }
  if(stage==='king'||stage==='squad'||stage==='roster'){
    if(stage==='squad'){
      const tabs=app.querySelector('.class-tabs'),panel=app.querySelector('.customization');
      if(tabs&&panel)panel.prepend(tabs);
    }
    mountPreview();
    const panel=app.querySelector('.preview-stage');
    if(panel){
      const backdrop=document.createElement('div');backdrop.className='selection-backdrop';panel.prepend(backdrop);
      try{if(homeArena?.selection)homeArena.mount(backdrop);else homeArena=mountSelectionBackdrop(backdrop);}catch{backdrop.remove();}
    }
  }
}
function showLoadingTransition(){
  const loader=document.createElement('div');loader.className='court-loader';loader.setAttribute('role','status');loader.innerHTML='<div class="court-loader-mark" aria-hidden="true"></div><span>Returning to the royal court</span>';
  document.body.append(loader);
  const duration=hub.settings.reducedMotion||matchMedia('(prefers-reduced-motion: reduce)').matches?700:1150;
  setTimeout(()=>{loader.classList.add('is-leaving');stage='menu';setup();window.scrollTo(0,0);audio.startMusic();setTimeout(()=>loader.remove(),320);},duration);
}
function start(challengeMode=false){
  if(picks.length!==15||!GROUP_ORDER.every(key=>GROUPS[key][1].filter(t=>picks.includes(t)).length===GROUP_QUOTAS[key]))return;
  if(preview){preview.dispose();preview=null;}
  const challenge=challengeMode?hub.challengeId:'standard';
  const enemyPreferences={
    standard:[],
    iron:['warqueen','bulwark','breaker','dark','vanguard','shield','sapper','herald'],
    winter:['oraclequeen','light','oracle','duskstep','medic','guard','squire','herald'],
    laststand:['warqueen','solstice','duskstep','trickster','dark','alchemist','lancer','runner']
  }[challenge]||[];
  game=createGame(stats,picks,enemyPreferences);stage='battle';paused=false;battleRecorded=false;battleReward=0;battleMvp=null;
  game.enemyTactic=({standard:'balanced',iron:'fortress',winter:'support',laststand:'aggressive'})[challenge]||'balanced';
  hub.activeChallenge=challenge;hub.challengePending=false;saveHub(hub);
  if(['iron','winter'].includes(challenge))game.maxEnergy[0]=6;
  if(['iron','laststand'].includes(challenge))for(const unit of game.units.filter(v=>v.side===1)){
    unit.maxHp=Math.round(unit.maxHp*1.16);unit.hp=unit.maxHp;unit.atk+=2;unit.def+=1;
  }
  for(const unit of game.units)if(sharesKingPalette(unit.type))
    unit.appearance={...(unit.side?ENEMY_APPEARANCE:unit.type==='king'?appearance:DEFAULT_APPEARANCE)};
  for(const unit of game.units)if(unit.type==='king'&&unit.side===0)unit.outfit=kingOutfit;
  mode='move';swapPick=null;swapOut=null;lastBanner='';hideTip();renderBattle();window.scrollTo(0,0);schedule();
}
function continueSavedMatch(){
  const saved=decodeMatch(localStorage.getItem(MATCH_KEY));
  if(!saved){stage='king';setup();return;}
  game=saved.game;ensureDraftRules(game);
  if(Array.isArray(saved.ui?.picks))picks=saved.ui.picks.filter(t=>ROSTER.includes(t));
  mode=['move','attack','skill'].includes(saved.ui?.mode)?saved.ui.mode:'move';
  view=saved.ui?.view==='2d'?'2d':'3d';stage='battle';paused=false;forfeitOpen=false;battleRecorded=false;battleReward=0;
  if(preview){preview.dispose();preview=null;}
  lastBanner='';renderBattle();window.scrollTo(0,0);schedule();
}
function checkChallengeLimit(){
  if(!game||game.winner!==null||hub.activeChallenge!=='laststand'||game.round<=8)return false;
  game.winner=1;game.draft=null;game.current=null;
  game.log.unshift({text:'The Last Crown’s eight-round limit has expired.','kind':'system'});
  game.log.unshift({text:'The opposing company wins the trial by the round limit.','kind':'system'});
  return true;
}
function status(u){
  return [u.shield?'Shield '+u.shield:'',u.poison?'Poison '+u.poison:'',u.break?'Armor break':'',u.stun?'Stunned':'',u.buff?'Empowered':'',u.ward?'Castling ward':'',u.promoted?'Veteran':''].filter(Boolean);
}
function hpbar(u){return `<span class="hp-track"><i style="width:${Math.max(0,u.hp/u.maxHp*100)}%"></i></span>`;}
function unitRow(u,side){
  const ready=side===0&&game.turnSide===0&&available(game,0).some(v=>v.id===u.id),selected=game.current===u.id;
  return `<button class="unit-row ${side?'enemy':'ally'} ${selected?'acting':''} ${ready?'ready-to-act':''}" data-select-unit="${u.id}" ${ready||selected?'':'disabled'} ${unitAttrs(u.type)}><span class="mini-icon">${icon(visualType(u))}</span><div class="unit-info"><strong>${displayName(u)}${u.promoted?' ★':''}</strong>${hpbar(u)}<small>${u.hp} / ${u.maxHp} HP${status(u).length?' · '+status(u).join(', '):''}</small></div></button>`;
}
function board(){
  const u=current(game), human=game.turnSide===0 && game.winner===null;
  const legal=human?targets(game,u,mode):[];
  let cells='';
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){
    const occupant=at(game,x,y),v=game.draft&&occupant?.side===1?null:occupant, hit=legal.some(p=>p.x===x&&p.y===y);
    const name=String.fromCharCode(65+x)+(8-y);
    const ready=!!v&&v.side===0&&human&&available(game,0).some(a=>a.id===v.id),acted=!!v&&v.side===0&&game.activated[0].has(v.id);
    cells+=`<button class="square ${(x+y)%2?'dark':'light'} ${hit?'legal '+mode:''} ${v?.id===game.current?'active':''} ${ready?'available-unit':''} ${acted?'acted-unit':''}" data-x="${x}" data-y="${y}" ${v?unitAttrs(v.type):''} aria-label="${name}${v?' '+v.name+' '+v.hp+' HP':''}${ready?' ready to activate':''}${acted?' already acted':''}${hit?' available':''}">
      ${x===0?'<span class="rank">'+(8-y)+'</span>':''}${y===7?'<span class="file">'+String.fromCharCode(65+x)+'</span>':''}
      ${v?`<span class="token ${v.side?'red':'blue'}">${icon(visualType(v))}<span class="token-hp"><i style="width:${v.hp/v.maxHp*100}%"></i></span></span>`:hit?'<span class="move-dot"></span>':''}
    </button>`;
  }
  return `<div class="board" aria-label="Tactical battlefield">${cells}</div>`;
}
function activationTrack(){
  const readyCount=side=>available(game,side).filter(v=>game.current!==v.id).length;
  return `<section class="panel activation-track"><div class="section-heading"><div><span class="eyebrow">ROUND ${game.round} · TURN ${game.turn??1} · CYCLE ${game.cycle??1}</span><h2>Choose who acts</h2></div><span class="pill">${game.turnSide===0?'Your turn':'Enemy turn'}</span></div><p class="hint">Click a ready ally on the board to switch pieces. You can also use the portraits below.</p>
    <div class="activation-lanes">${[0,1].map(side=>`<div class="activation-lane ${game.turnSide===side?'current-side':''}"><span class="eyebrow">${side?'ENEMY':'YOUR'} PIECES · ${readyCount(side)} READY</span><div class="activation-pieces">${field(game,side).map(v=>{
      const chosen=game.current===v.id,acted=game.activated[side].has(v.id),ready=!acted&&!chosen;
      const select=side===0&&game.turnSide===0&&ready?`data-select-unit="${v.id}"`:'';
      const label=chosen?'SELECTED':acted?'ACTED':v.stun?'STUNNED · READY':'READY';
      return `<button class="activation-piece ${chosen?'selected':acted?'acted':'ready'}" ${select} ${select?'':'disabled'} title="${displayName(v)}: ${label}" ${unitAttrs(v.type)}>${icon(visualType(v))}<span>${displayName(v)}</span><b>${label}</b></button>`;
    }).join('')||'<span class="muted">No pieces on the board</span>'}</div></div>`).join('')}</div></section>`;
}
function draftPanel(){
  if(game.draft?.side!==0)return '';
  const d=game.draft;
  const required=d.required??(d.finale?1:3);
  return `<span class="eyebrow">${d.finale?'KING FINALE':'ROUND '+d.round}</span><h2>Select ${required} ${required===1?'piece':'pieces'}</h2>
    <p class="hint">${d.finale?(d.redraft?'Both Kings remain on their current squares with current HP and statuses.':'Your King enters with the squad.'):'The King remains in reserve.'} Both sides have the same squad limit.</p>
    <div class="draft-options">${game.units.filter(v=>v.side===0&&(v.type==='king'||picks.includes(v.type))).sort((a,b)=>{
      const rank=t=>t==='king'?-1:GROUP_ORDER.findIndex(k=>GROUPS[k][1].includes(t));
      return rank(a.type)-rank(b.type)||a.name.localeCompare(b.name);
    }).map(v=>{
      const status=rosterStatus(game,v),chosen=d.selected.includes(v.id);
      return `<button data-draft="${v.id}" ${status!=='Available'?'disabled':''} class="${chosen?'chosen':''}" ${unitAttrs(v.type)} title="${v.name} · ${status}">
        <span class="mini-icon">${icon(v.type)}</span><span><b>${v.name}</b><small>${v.type==='king'?'King':GROUPS[GROUP_ORDER.find(k=>GROUPS[k][1].includes(v.type))]?.[0]||''}</small><em>${status}${chosen?' · Selected':''}</em></span></button>`;
    }).join('')}</div>
    <p class="hint">${d.selected.length} / ${required} selected · Round ${game.round}</p>
    <button data-confirm-draft class="primary" ${d.selected.length!==required?'disabled':''}>Deploy squad</button>`;
}
function battleDock(u,human,canSkill){
  if(game.draft)return `<div class="battle-dock draft-dock"><span>${game.draft.selected.length} / ${game.draft.required??1} selected · Enemy concealed</span><button class="primary" data-confirm-draft ${game.draft.selected.length===(game.draft.required??1)?'':'disabled'}>Deploy squad</button></div>`;
  if(!human||!u||game.winner!==null)return '';
  const t=u.type==='mirage'&&u.disguiseType?TYPES[u.disguiseType]:TYPES[u.type];
  return `<div class="battle-dock" role="toolbar" aria-label="Battle actions">
    ${[['move','Move','1'],['attack','Attack','2'],['skill',t.skill,'3']].map(([m,label,key])=>{const reason=u.cd?'Skill cooling down for '+u.cd+' cycle(s)':game.energy[0]<t.cost?'Need '+t.cost+' energy':'No valid skill target';return `<button data-mode="${m}" class="${mode===m?'chosen':''}" aria-pressed="${mode===m}" ${m==='skill'&&!canSkill?`disabled title="${reason}" aria-label="${label}. ${reason}."`:''}>${label} <kbd>${readBindings()[m].toUpperCase()}</kbd></button>`;}).join('')}
    <button data-do="guard">Guard <kbd>4</kbd></button>
    ${isQueen(u.type)?`<button data-do="stance" ${u.cd||game.energy[0]<5?'disabled':''}>Shift stance</button>`:''}
  </div>`;
}
function squadOverview(){
  const opened=new Set([...document.querySelectorAll('.squad-overview details[open]')].map(el=>el.dataset.rosterSide));
  const portrait=(v,tag='')=>`<span class="squad-portrait ${tag}" title="${esc(v.name)}${tag?' · '+tag:''}" aria-label="${esc(v.name)}${tag?' '+tag:''}"><img src="./piece-icons/${v.type}.png" alt=""><small>${esc(v.name)}</small></span>`;
  return `<section class="panel squad-overview"><div class="section-heading"><div><span class="eyebrow">FIELD INTELLIGENCE</span><h2>Squad overview</h2></div></div><div class="squad-overview-lanes">${[0,1].map(side=>{
    const hidden=side===1&&!!game.draft;
    const roster=(game.owned[side]||[]).map(type=>game.units.find(v=>v.side===side&&v.type===type)).filter(Boolean);
    const deployed=game.draft?(!side?game.draft.selected.map(id=>game.units.find(v=>v.id===id)).filter(Boolean):[]):(game.roundRoster[side]||[]).map(id=>game.units.find(v=>v.id===id)).filter(Boolean);
    return `<div class="squad-overview-lane ${side?'enemy':'ally'}"><strong>${side?'Enemy squad':'Your squad'}</strong><span class="muted">${game.draft?'Selected this round':'Deployed this round'}</span>
      ${hidden?'<p class="hint">Enemy selection is concealed until deployment.</p>':`<div class="squad-portraits">${deployed.map(v=>portrait(v,v.hp<=0?'fallen':'')).join('')||'<span class="muted">No pieces selected</span>'}</div>
      <details data-roster-side="${side}" ${opened.has(String(side))?'open':''}><summary>Full roster · ${roster.length}</summary><div class="squad-portraits">${roster.map(v=>portrait(v,v.hp<=0?'fallen':rosterStatus(game,v)==='Resting'?'resting':'')).join('')}</div></details>`}</div>`;
  }).join('')}</div></section>`;
}
function saveBattleRecord(result){
  if(!game||battleRecorded)return;
  let damage=0,promotions=0,mvpType=null,best=0;
  const dealt=new Map();
  for(const entry of game.log){
    const hit=entry.text.match(/^(.+?) → .+ · (\d+) damage/);
    if(hit){const attacker=game.units.find(v=>v.name===hit[1]&&v.side===0);if(attacker){const amount=Number(hit[2]);damage+=amount;dealt.set(attacker.type,(dealt.get(attacker.type)||0)+amount);}}
    if(entry.text.includes('promoted to Veteran'))promotions++;
  }
  for(const [type,value] of dealt)if(value>best){best=value;mvpType=type;}
  const reward=result==='Victory'?({standard:120,iron:180,winter:180,laststand:260}[hub.activeChallenge]||120):0;
  const entry={result,date:new Date().toISOString(),rounds:game.round,score:[...game.score],unitsLost:game.eliminated[0]||0,promotions,damage,mvp:mvpType,reward,challenge:hub.challengeId==='standard'?'Royal campaign':({iron:'Iron Procession',winter:'Winter’s Advance',laststand:'The Last Crown'}[hub.challengeId]||'Royal campaign')};
  hub.records.matches.unshift(entry);hub.records.matches=hub.records.matches.slice(0,60);
  battleMvp=mvpType;if(mvpType)hub.favoriteUnit=mvpType;
  saveHub(hub);battleReward=reward;
  if(reward){gems+=reward;save('crownfront.gems.v1',gems);}
  battleRecorded=true;
}
function announceWinner(){
  if(document.querySelector('.winner-reveal'))return;
  audio.stopBattle();
  saveBattleRecord(game.winner===0?'Victory':'Defeat');audio.play(game.winner===0?'victory':'defeat');
  const overlay=document.createElement('div');overlay.className='winner-reveal '+(game.winner===0?'victory':'defeat');
  overlay.setAttribute('role','status');overlay.innerHTML=`<div><span>CROWNFRONT · MATCH COMPLETE</span><h2>${game.winner===0?'Victory':'Defeat'}</h2><p>${game.winner===0?'Your army wins the battle.':'Your King has fallen. The court awaits your return.'}</p></div>`;
  document.body.append(overlay);
  if(game.winner===1){
    endRevealActive=true;
    setTimeout(()=>overlay.classList.add('is-leaving'),matchMedia('(prefers-reduced-motion: reduce)').matches?1700:4200);
    setTimeout(()=>{overlay.remove();endRevealActive=false;clearMatch();clearTimeout(timer);game=null;paused=false;showLoadingTransition();},matchMedia('(prefers-reduced-motion: reduce)').matches||hub.settings.reducedMotion?2200:4800);
  }else {endRevealActive=true;setTimeout(()=>{overlay.classList.add('is-leaving');setTimeout(()=>{overlay.remove();endRevealActive=false;clearMatch();clearTimeout(timer);game=null;paused=false;showLoadingTransition();},450);},matchMedia('(prefers-reduced-motion: reduce)').matches||hub.settings.reducedMotion?1200:5200);}
}
function announceForfeit(){
  if(endRevealActive)return;
  audio.stopBattle();
  saveBattleRecord('Forfeit');audio.play('defeat');
  endRevealActive=true;forfeitOpen=false;app.querySelector('.forfeit-backdrop')?.remove();clearMatch();clearTimeout(timer);
  const overlay=document.createElement('div');overlay.className='winner-reveal forfeited';
  overlay.setAttribute('role','status');overlay.innerHTML='<div><span>CROWNFRONT · BATTLE ENDED</span><h2>Fight forfeited</h2><p>Your banner falls. The court is waiting.</p></div>';
  document.body.append(overlay);
  setTimeout(()=>overlay.classList.add('is-leaving'),matchMedia('(prefers-reduced-motion: reduce)').matches?1300:3300);
  setTimeout(()=>{overlay.remove();endRevealActive=false;game=null;paused=false;showLoadingTransition();},matchMedia('(prefers-reduced-motion: reduce)').matches||hub.settings.reducedMotion?1800:3900);
}
function renderBattle(){
  if(!game)return;
  stage='battle';
  if(paused||game.winner!==null)audio.stopBattle();else audio.startBattle();
  saveMatch();
  document.querySelector('#openShop').hidden=true;
  document.querySelector('#mainMenu').hidden=true;document.querySelector('#help').hidden=true;
  hideTip();
  const u=current(game), human=game.turnSide===0&&game.winner===null;
  const latestFx=game.fx?.at(-1);
  const t=u?(u.type==='mirage'&&u.disguiseType?TYPES[u.disguiseType]:TYPES[u.type]):null;
  const canSkill=human && !!u && !u.cd && game.energy[0]>=t.cost && targets(game,u,'skill').length>0;
  const bannerKey=game.winner!==null?'end':game.draft?'draft-'+game.draft.round+':'+(game.draft.finale?'finale':'normal'):game.round+':'+(game.turn??game.turnSide)+':'+game.turnSide;
  if(game.winner!==null&&lastBanner!=='end')announceWinner();
  const bannerText=game.winner!==null?(game.winner===0?'Victory':'Defeat'):game.draft?(game.draft.finale?'Finale re-draft':'Deploy squad'):human?'Your turn':'Enemy turn';
  const banner=bannerKey!==lastBanner?`<div class="turn-sweep ${game.draft||human?'your-turn':'enemy-turn'}" role="status">${bannerText}</div>`:'';
  lastBanner=bannerKey;
  const rightContent=game.winner!==null?`<div class="eyebrow">MATCH COMPLETE</div><h2 class="result">${game.winner===0?'Victory':'Defeat'}</h2><p>${game.winner===0?'The enemy King has fallen.':'Your King has fallen.'}</p><div class="result-summary"><span>FINAL SCORE <b>${game.score[0]} — ${game.score[1]}</b></span><span>ROUNDS <b>${game.round}</b></span><span>COMPANIONS LOST <b>${game.eliminated[0]}</b></span><span>MVP <b>${battleMvp?esc(TYPES[battleMvp]?.name||battleMvp):'No damage recorded'}</b></span>${battleReward?`<span>SHOP WALLET <b>◇ ${battleReward} gems added</b></span>`:''}</div><button id="newGame" class="primary">Play again →</button><button class="quiet" data-hub="records">View battle report</button>`:
    game.draft?draftPanel():!human?'<span class="eyebrow">ENEMY TURN</span><p class="hint thinking">Opponent is choosing a piece and action…</p>':!u?`<span class="eyebrow">YOUR TURN · FREE SELECTION</span><h2>Select a piece</h2><p class="hint">Choose any ready allied piece on the board or in the allied field list. It can act once this cycle.</p><span class="pill">${available(game,0).length} ready to activate</span>`:
    `<span class="eyebrow">YOUR ACTIVATION</span><div class="acting-unit ally" tabindex="0" ${unitAttrs(u.type)}><span class="mini-icon">${icon(visualType(u))}</span><div><h2>${displayName(u)}</h2><small>SPD ${u.spd} · ${u.hp} HP</small></div></div>
      <p class="hint">Use the action bar on the board. ${t.skill} · ${u.cd?'Cooldown '+u.cd:t.cost+' energy'}.</p>
      <p class="hint">${mode==='skill'?esc(t.desc)+(t.effect==='optic'?' Select an enemy to center the barrage.':t.effect==='teleport'?' Select an enemy; Duskstep strikes every deployed enemy in sequence and returns.':t.effect==='copy'?' Select any deployed piece to copy its look and unique skill. The disguise breaks at 25% HP.':''):mode==='attack'?'Select an adjacent highlighted enemy.':'Select a highlighted square to move.'} Select a highlighted companion on the board to use a support skill. In other modes, click a ready ally to switch pieces.</p>`;
  app.innerHTML=`<section class="battle">
    <div class="battle-heading"><div><span class="eyebrow">${game.finale?'KING FINALE':'TACTICAL ARENA'} · TURN ${game.turn??1}</span><h1>Round ${game.round}</h1></div><div class="battle-meta"><span class="pill">You ${game.score[0]} · ${game.score[1]} Enemy</span><button id="pauseBattle" class="quiet">Ⅱ Pause <kbd>Esc</kbd></button></div></div>
    <div class="battle-grid">
      <aside class="panel side-panel"><div class="section-heading"><div><span class="eyebrow">OPPOSITION</span><h2>Enemy field</h2></div></div>
        ${game.draft?'<p class="hint">Enemy deployment is hidden until you deploy.</p>':field(game,1).map(v=>unitRow(v,1)).join('')}
        <div class="ward-info">Fallen ${game.eliminated[1]} / 8 · Score ${game.score[1]}<br>King ${game.finale?'deployed':'locked'}</div>
        <div class="energy">Enemy energy <b>${game.energy[1]} / ${game.maxEnergy[1]}</b></div>
        <div class="divider"></div><span class="eyebrow">YOUR COMMAND</span><h2>Allied field</h2>
        ${field(game,0).map(v=>unitRow(v,0)).join('')}
        <div class="ward-info">Fallen ${game.eliminated[0]} / 8 · Score ${game.score[0]}<br>King ${game.finale?'deployed':'locked'}</div>
        <div class="energy">Squad energy <b>${game.energy[0]} / ${game.maxEnergy[0]}</b></div>
        <details><summary>Reserves · ${bench(game,0).length}</summary>${bench(game,0).map(v=>`<div class="reserve" tabindex="0" ${unitAttrs(v.type)}>${v.name} <small>${v.hp} HP</small></div>`).join('')}</details>
      </aside>
      <div class="center-column"><div class="board-wrap ${view==='3d'?'three-board':''} ${game.draft||human&&u?'has-dock':''}" data-time-of-day="${(()=>{const h=new Date().getHours();return h>=20||h<5?'night':h<7||h>=18?'dusk':'day';})()}">${banner}
        <div class="view-tools"><span>${view==='3d'?'3D arena · Drag to rotate · Scroll to zoom':'2D tactical view'}</span>
          <div><button data-view="${view==='3d'?'2d':'3d'}">${view==='3d'?'2D view':'3D view'}</button>
          ${view==='3d'?'<button id="resetCamera">Reset camera</button>':''}</div></div>
        ${view==='3d'?'<div id="sceneHost" class="scene-host"></div>':board()}
        ${battleDock(u,human,canSkill)}</div>
        <div class="combat-feedback-bar ${latestFx?'fx-'+latestFx.kind:''}" role="status" aria-live="polite"><span>COMBAT EFFECT</span><strong>${latestFx?esc(latestFx.label):'Waiting for an action'}</strong></div>
        <div class="legend"><span><i class="blue-dot"></i> Your army</span><span><i class="red-dot"></i> Enemy</span><span><i class="legal-dot"></i> ${mode==='move'?'Legal move squares':mode==='attack'?'Attack range · adjacent':'Skill range · selected unit'}</span></div>
        ${game.draft?'':activationTrack()}
        ${game.draft?'<section class="panel draft-tray">'+draftPanel()+'</section>':''}
      </div>
      <aside class="right-column battle-sidebar">${game.draft?'':`<section class="panel action-panel">${rightContent}</section>`}
        ${squadOverview()}
        <section class="panel log-panel arena-log"><div><span class="eyebrow">COMBAT FEED</span><h2>Battle log</h2></div><div class="log-list">${game.log.map(l=>`<div class="log-entry ${l.kind}">${esc(l.text)}</div>`).join('')}</div></section>
      </aside>
    </div>
  </section>${forfeitOpen?`<div class="forfeit-backdrop"><section class="forfeit-screen" role="dialog" aria-modal="true" aria-labelledby="forfeit-title"><span class="eyebrow">BATTLE PAUSED · ROUND ${game.round}</span><div class="forfeit-sigil" aria-hidden="true">⚔</div><h2 id="forfeit-title">Would you like to forfeit your fight?</h2><p>Your current battle will end and you’ll return to the Royal Chamber.</p><div class="forfeit-actions"><button id="cancelForfeit" class="quiet">Stay in the battle</button><button id="confirmForfeit" class="primary danger-action">Forfeit fight</button></div></section></div>`:''}${paused?`<div class="pause-backdrop"><section class="pause-card" role="dialog" aria-modal="true" aria-labelledby="pauseTitle"><div class="pause-mark" aria-hidden="true">Ⅱ</div><span class="eyebrow">BATTLE PAUSED · ROUND ${game.round}</span><h2 id="pauseTitle">Take your time.</h2><p>Your battle state is autosaved on this device.</p><div class="pause-actions"><button class="primary" id="resumeBattle">Resume battle</button><button class="quiet" data-hub="pause-settings">Settings</button><button class="quiet" id="pauseManual">Field manual</button><button class="quiet" id="quitToMenu">Quit to menu · Save battle</button><button class="quiet danger-action" id="pauseForfeit">Forfeit fight</button></div></section></div>`:''}`;
  presentScreen('battle');
  mountScene();
  showCombatFeedback();
}
function schedule(){
  clearTimeout(timer);
  if(!paused&&!forfeitOpen&&!endRevealActive&&game && game.winner===null && !game.draft && game.turnSide===1){
    timer=setTimeout(()=>{if(document.querySelector('#manual').open){schedule();return;}if(!game||paused)return;const before=game.log.length,score=[...game.score];aiStep(game,game.enemyTactic||'balanced');if(game.log.length>before){const latest=game.log[0]?.text||'';if(game.score.some((value,i)=>value>score[i])&&game.winner===null)audio.play('roundWin');else if(latest.includes('Veilstride'))audio.play('duskstep');else if(latest.includes('Living guise'))audio.play('mirage');else if(latest.includes('Sunflare barrage'))audio.play('solsticeBarrage');else if(latest.includes('optic beam'))audio.play('solsticeBeam');else audio.play(latest.includes('guards')?'guard':latest.includes('moves to')?'move':latest.includes('uses')?'skill':'attack');}checkChallengeLimit();mode='move';renderBattle();schedule();},650);
  }
}
function perform(m,id=null,x=null,y=null){
  if(!game||game.turnSide!==0||current(game)?.side!==0)return;
  const actor=current(game),score=[...game.score];
  if(act(game,m,id,x,y)){
    if(game.score.some((value,i)=>value>score[i])&&game.winner===null)audio.play('roundWin');
    else if(m==='skill'&&actor?.type==='mirage')audio.play('mirage');
    else if(m==='skill'&&actor?.type==='duskstep')audio.play('duskstep');
    else if(m==='skill'&&actor?.type==='solstice')audio.play('solsticeBarrage');
    else if(m==='attack'&&actor?.type==='solstice')audio.play('solsticeBeam');
    else audio.play(m==='move'?'move':m==='guard'?'guard':m==='skill'?'skill':m==='attack'?'attack':'click');
    checkChallengeLimit();mode='move';swapPick=null;swapOut=null;renderBattle();schedule();
  }
}
function chooseReadyAlly(id){
  if(!game||game.turnSide!==0||game.winner!==null||game.draft||!available(game,0).some(v=>v.id===id))return false;
  if(!selectUnit(game,id,0))return false;
  audio.play('select');
  mode='move';swapPick=null;swapOut=null;renderBattle();schedule();return true;
}
function selectSquare(x,y){
  if(!game||game.turnSide!==0||game.winner!==null||game.draft)return;
  const v=at(game,x,y);
  if(mode==='skill'&&v&&current(game)&&targets(game,current(game),'skill').some(t=>t.id===v.id)){
    perform('skill',v.id,x,y);return;
  }
  // Outside valid skill targets, clicking a ready ally switches the acting piece.
  if(v?.side===0&&v.id!==game.current&&chooseReadyAlly(v.id))return;
  if(!current(game)){
    showActionNotice('Select a ready allied piece before choosing an action.');
    return;
  }
  if(mode==='move'){
    if(targets(game,current(game),'move').some(p=>p.x===x&&p.y===y))perform('move',null,x,y);
    else showActionNotice('That square is blocked or outside this piece’s movement range.');
  }
  else if((mode==='attack'||mode==='skill')&&v){
    if(targets(game,current(game),mode).some(p=>p.id===v.id))perform(mode,v.id,x,y);
    else showActionNotice('That piece is outside range or not a valid target. Highlighted squares show valid targets.');
  }else if(mode==='attack'||mode==='skill')showActionNotice('Select a highlighted enemy target for this action.');
}
function activateSkillMode(){
  const u=current(game);if(!u)return;
  const options=targets(game,u,'skill');
  if(options.length===1&&options[0].id===u.id){perform('skill',u.id);return;}
  mode='skill';swapPick=null;swapOut=null;renderBattle();
}
app.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  audio.unlock();audio.play('click');
  if(b.dataset.rosterView){hub.rosterView=b.dataset.rosterView;saveHub(hub);setup();return;}
  if(b.dataset.shopTab){shopView=b.dataset.shopTab;shopStock='all';setup();return;}
  if(b.dataset.shopStock){shopStock=b.dataset.shopStock;setup();return;}
  if(b.dataset.shopFocus){shopFocus=b.dataset.shopFocus;setup();return;}
  if(b.dataset.codexUnit){hub.codexFocus=b.dataset.codexUnit;saveHub(hub);setup();return;}
  if(b.dataset.rosterFilter){
    const groupKey=b.dataset.rosterFilter;
    app.querySelectorAll('.hub-unit-card').forEach(card=>{const type=card.dataset.unitType;card.hidden=groupKey!=='all'&&!GROUPS[groupKey]?.[1].includes(type);});
    app.querySelectorAll('[data-roster-filter]').forEach(filter=>filter.classList.toggle('active',filter===b));return;
  }
  if(b.dataset.compareUnit){
    const type=b.dataset.compareUnit;hub.rosterFocus=type;
    let values=[...(hub.compareUnits||[])];
    if(values.includes(type))values=values.filter(t=>t!==type);
    else {if(values.length>=2)values.shift();values.push(type);}
    hub.compareUnits=values;saveHub(hub);setup();
    app.querySelector(`[data-compare-unit="${type}"]`)?.focus({preventScroll:true});return;
  }
  if(b.dataset.resetSettings){
    const fields=b.dataset.resetSettings==='audio'?['musicVolume','sfxVolume']:['animationSpeed','cameraSensitivity','reducedMotion'];
    for(const key of fields)hub.settings[key]=DEFAULT_HUB.settings[key];
    saveHub(hub);audio.applySettings(hub.settings);
    document.documentElement.dataset.reducedMotion=String(hub.settings.reducedMotion);
    document.documentElement.style.setProperty('--screen-enter-duration',`${Math.round(360*100/hub.settings.animationSpeed)}ms`);
    document.documentElement.style.setProperty('--interaction-duration',`${Math.round(150*100/hub.settings.animationSpeed)}ms`);
    setup();return;
  }
  if(b.hasAttribute('data-reset-keys')){saveBindings(defaults);setup();return;}
  if(b.dataset.hub){
    const action=b.dataset.hub;
    if(action==='play'){hub.challengePending=false;saveHub(hub);game=null;paused=false;stage='king';setup();window.scrollTo(0,0);return;}
    if(action==='continue'){continueSavedMatch();return;}
    if(action==='start-challenge'){hub.challengePending=true;saveHub(hub);group='queen';previewType=selectedType(group);stage='squad';arenaPrompt=picks.length===15;setup();window.scrollTo(0,0);return;}
    if(action==='menu'){if(game&&stage==='battle'){paused=true;clearTimeout(timer);renderBattle();}else{stage='menu';setup();window.scrollTo(0,0);}return;}
    if(action==='back'){if(game&&paused){stage='battle';renderBattle();}else{stage='menu';setup();}return;}
    if(action==='resume'){if(game){stage='battle';paused=false;renderBattle();schedule();}return;}
    if(action==='pause-settings'){paused=true;saveMatch();stage='settings';setup();return;}
    if(action==='preview-audio'){audio.play('skill');return;}
    if(action==='save-preset'){
      const input=app.querySelector('#presetName'),name=input?.value.trim();if(!name){input?.focus();return;}
      const order=(hub.formationOrder||[]).filter(t=>picks.includes(t));for(const t of picks)if(!order.includes(t))order.push(t);
      hub.formationPresets[name]={picks:[...picks],order};saveHub(hub);setup();return;
    }
    if(action==='clear-compare'){hub.compareUnits=[];saveHub(hub);setup();return;}
    if(action==='codexTab')return;
    if(['roster','formation','challenges','codex','records','settings','credits','tutorial'].includes(action)){
      if(game&&stage==='battle'){paused=true;saveMatch();}
      if(action==='tutorial')hub.tutorialStep=0;
      stage=action;setup();window.scrollTo(0,0);return;
    }
    if(action==='shop'){openRoyalShop();return;}
  }
  if(b.id==='resumeBattle'){paused=false;renderBattle();schedule();return;}
  if(b.id==='pauseBattle'){paused=true;clearTimeout(timer);renderBattle();return;}
  if(b.id==='pauseManual'){document.querySelector('#manual').showModal();return;}
  if(b.id==='quitToMenu'){saveMatch();clearTimeout(timer);paused=false;forfeitOpen=false;game=null;stage='menu';setup();window.scrollTo(0,0);return;}
  if(b.id==='pauseForfeit'){paused=false;forfeitOpen=true;renderBattle();document.querySelector('#cancelForfeit')?.focus();return;}
  if(b.dataset.codexTab){hub.codexTab=b.dataset.codexTab;saveHub(hub);setup();return;}
  if(b.dataset.challenge){hub.challengeId=b.dataset.challenge;saveHub(hub);setup();return;}
  if(b.dataset.orderMove!==undefined){
    const order=(hub.formationOrder||[]).filter(t=>picks.includes(t));for(const t of picks)if(!order.includes(t))order.push(t);
    const from=Number(b.dataset.orderMove),to=from+Number(b.dataset.delta);if(to>=0&&to<order.length){[order[from],order[to]]=[order[to],order[from]];hub.formationOrder=order;saveHub(hub);setup();}return;
  }
  if(b.dataset.loadPreset){const preset=hub.formationPresets[b.dataset.loadPreset];if(preset){picks=preset.picks.filter(t=>ownedPieces.includes(t));if(picks.length>15)picks=picks.slice(0,15);hub.formationOrder=(preset.order||picks).filter(t=>picks.includes(t));save('crownfront.roster.v1',picks);saveHub(hub);stage='squad';group='queen';previewType=selectedType(group);setup();window.scrollTo(0,0);}return;}
  if(b.dataset.deletePreset){delete hub.formationPresets[b.dataset.deletePreset];saveHub(hub);setup();return;}
  if(b.dataset.tutorial){
    const max=4,step=Number(hub.tutorialStep||0)+(b.dataset.tutorial==='previous'?-1:1);
    if(b.dataset.tutorial==='finish'){hub.tutorialComplete=true;saveHub(hub);stage='menu';setup();return;}
    hub.tutorialStep=Math.max(0,Math.min(max,step));saveHub(hub);setup();return;
  }
  if(b.id==='closeShop'){returnFromShop();return;}
  if(b.id==='freeGems'&&stage==='shop'){
    gems+=TEMP_GEM_GRANT;save('crownfront.gems.v1',gems);
    const balance=b.closest('.gem-wallet')?.querySelector('strong');
    if(balance)balance.innerHTML=gems+' <span>gems</span>';
    for(const button of app.querySelectorAll('[data-buy-item]')){
      const item=SHOP_CATALOG.find(v=>v.id===button.dataset.buyItem);
      if(item&&button.textContent==='Need gems'&&gems>=item.price){
        button.disabled=false;button.className='primary';button.textContent='Buy';
      }
    }
    return;
  }
  if(b.dataset.buyItem){const item=SHOP_CATALOG.find(v=>v.id===b.dataset.buyItem);if(item&&gems>=item.price)confirmShopPurchase(item);return;}
  if(b.dataset.sellItem){const item=SHOP_CATALOG.find(v=>v.id===b.dataset.sellItem);if(!item)return;gems+=Math.floor(item.price*.6);if(item.type==='piece'){ownedPieces=ownedPieces.filter(v=>v!==item.piece);picks=picks.filter(v=>v!==item.piece);save('crownfront.roster.v1',picks);save('crownfront.ownedPieces.v1',ownedPieces);}else{ownedOutfits=ownedOutfits.filter(v=>v!==item.outfit);save('crownfront.ownedOutfits.v1',ownedOutfits);}save('crownfront.gems.v1',gems);setup();return;}
  if(b.id==='toSquad'){stage='squad';setup();window.scrollTo(0,0);return;}
  if(b.id==='backKing'){stage='king';arenaPrompt=false;setup();window.scrollTo(0,0);return;}
  if(b.dataset.categoryTab){
    const ready=picks.length===15&&GROUP_ORDER.every(key=>GROUPS[key][1].filter(t=>picks.includes(t)).length===GROUP_QUOTAS[key]);
    const nextGroup=b.dataset.categoryTab;
    if(ready&&GROUPS[nextGroup]){
      group=nextGroup;previewType=selectedType(group);arenaPrompt=false;arenaPromptDismissed=true;setup();window.scrollTo(0,0);
    }
    return;
  }
  if(b.id==='previousCategory'){const i=GROUP_ORDER.indexOf(group);if(i>0){arenaPrompt=false;group=GROUP_ORDER[i-1];previewType=selectedType(group);setup();window.scrollTo(0,0);}return;}
  if(b.id==='reviewRoster'){
    closeArenaPrompt(()=>{arenaPrompt=false;arenaPromptDismissed=true;setup();});
    return;
  }
  if(b.id==='resetSquad'){picks=[];save('crownfront.roster.v1',picks);arenaPrompt=false;arenaPromptDismissed=false;group='queen';previewType='queen';setup();return;}
  if(b.id==='resetCategory'){clearLaterCategories(group);picks=picks.filter(v=>!GROUPS[group][1].includes(v));save('crownfront.roster.v1',picks);arenaPrompt=false;arenaPromptDismissed=false;previewType=GROUPS[group][1][0];setup();return;}
  if(b.dataset.rewindPiece){
    const t=b.dataset.rewindPiece,key=GROUP_ORDER.find(k=>GROUPS[k][1].includes(t));
    clearLaterCategories(key);picks=picks.filter(v=>v!==t);group=key;previewType=selectedType(group)===t&&!picks.includes(t)?t:selectedType(group);
    save('crownfront.roster.v1',picks);arenaPrompt=false;arenaPromptDismissed=false;setup();window.scrollTo(0,0);return;
  }
  if(b.id==='nextCategory'){
    const i=GROUP_ORDER.indexOf(group),quota=GROUP_QUOTAS[group],count=GROUPS[group][1].filter(t=>picks.includes(t)).length;
    if(count!==quota)return;
    if(group==='pawn'){arenaPrompt=true;setup();return;}
    group=GROUP_ORDER[i+1];previewType=selectedType(group);arenaPrompt=false;setup();window.scrollTo(0,0);return;
  }
  if(b.id==='confirmSquad'){
    const complete=picks.length===15&&GROUP_ORDER.every(key=>GROUPS[key][1].filter(t=>picks.includes(t)).length===GROUP_QUOTAS[key]);
    if(!complete)return;
    arenaPromptDismissed=false;arenaPrompt=true;setup();return;
  }
  if(b.dataset.outfit){
    const look=KING_OUTFITS.find(item=>item.id===b.dataset.outfit);if(!look)return;
    if(!ownedOutfits.includes(look.id)){openRoyalShop();return;}
    kingOutfit=look.id;appearance={...look.colors};
    save('crownfront.kingOutfit.v1',kingOutfit);
    preview?.setOutfit(kingOutfit,appearance);setup();pulseSelection('data-outfit',look.id);return;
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
    if(b.dataset.preview){
    if(!preview)return;
    if(b.dataset.preview==='left')preview.rotate(-Math.PI/4);
    if(b.dataset.preview==='right')preview.rotate(Math.PI/4);
    if(b.dataset.preview==='reset')preview.reset();
    if(b.dataset.preview==='auto')preview.auto=!preview.auto;
    const label=document.querySelector('#autoRotate');if(label)label.textContent=preview.auto?'Pause rotation':'Auto rotate';
    return;
  }
  if(b.dataset.togglePiece){
    const t=b.dataset.togglePiece,members=GROUPS[group][1],quota=GROUP_QUOTAS[group];
    let selected=members.filter(v=>picks.includes(v)),replaced=false;previewType=t;
    if(picks.includes(t)){clearLaterCategories(group);picks=picks.filter(v=>v!==t);}
    else if(selected.length<quota)picks.push(t);
    else if(selected.length===quota){
      const firstSelected=picks.find(v=>members.includes(v));
      picks=picks.filter(v=>v!==firstSelected);
      const lastCurrent=picks.reduce((last,v,i)=>members.includes(v)?i:last,-1);
      const groupIndex=GROUP_ORDER.indexOf(group);
      const firstLater=picks.findIndex(v=>GROUP_ORDER.indexOf(GROUP_ORDER.find(key=>GROUPS[key][1].includes(v)))>groupIndex);
      const insertAt=lastCurrent>=0?lastCurrent+1:firstLater>=0?firstLater:picks.length;
      picks.splice(insertAt,0,t);replaced=true;
    }
    save('crownfront.roster.v1',picks);selected=members.filter(v=>picks.includes(v));
    // Any changed roster, including a full-quota replacement, should reopen
    // the arena confirmation when the squad remains complete.
    arenaPromptDismissed=false;
    setup();pulseSelection('data-toggle-piece',t);
    return;
  }
  if(b.dataset.group)return;
  if(b.dataset.inspect){previewType=b.dataset.inspect;setup();return;}
  if(b.dataset.remove){picks=picks.filter(t=>t!==b.dataset.remove);save('crownfront.roster.v1',picks);setup();return;}
  if(b.dataset.draft){if(game?.draft?.side===0&&toggleDraft(game,b.dataset.draft))renderBattle();return;}
  if(b.hasAttribute('data-confirm-draft')){if(confirmDraft(game)){mode='move';renderBattle();schedule();}return;}
  if(b.dataset.pick){const t=b.dataset.pick;if(picks.includes(t))picks=picks.filter(v=>v!==t);else if(picks.length<3)picks.push(t);setup();return;}
  if(b.id==='start'){
    app.querySelector('.arena-prompt-backdrop')?.classList.add('is-leaving');
    if(!entranceActive())playEntrance().then(()=>start(!!hub.challengePending));
    return;
  }
  if(b.id==='newGame'){hub.challengePending=false;start(false);return;}
  if(b.id==='restart'){paused=true;clearTimeout(timer);renderBattle();return;}
  if(b.id==='cancelForfeit'){forfeitOpen=false;renderBattle();schedule();return;}
  if(b.id==='confirmForfeit'){announceForfeit();return;}
  if(b.dataset.view){view=b.dataset.view;renderBattle();return;}
  if(b.id==='resetCamera'){arena?.resetCamera();return;}
  if(b.dataset.selectUnit){chooseReadyAlly(b.dataset.selectUnit);return;}
  if(b.dataset.skillTarget){if(mode==='skill')perform('skill',b.dataset.skillTarget);return;}
  if(!game||game.turnSide!==0)return;
  if(b.dataset.mode){if(b.dataset.mode==='skill'){activateSkillMode();return;}mode=b.dataset.mode;swapPick=null;swapOut=null;renderBattle();return;}
  if(b.dataset.do){perform(b.dataset.do);return;}
  if(b.dataset.in){swapPick=b.dataset.in;renderBattle();return;}
  if(b.dataset.out){swapOut=b.dataset.out;renderBattle();return;}
  if(b.id==='confirmSwap'){perform('swap',swapPick,swapOut);return;}
  if(b.dataset.x!==undefined){
    selectSquare(Number(b.dataset.x),Number(b.dataset.y));
  }
});
app.addEventListener('change',e=>{
  const input=e.target;
  if(!(input instanceof HTMLInputElement))return;
  if(input.dataset.setting){
    const key=input.dataset.setting;
    hub.settings[key]=input.type==='checkbox'?input.checked:Number(input.value);
    saveHub(hub);audio.applySettings(hub.settings);
    const output=app.querySelector(`[data-setting-value="${key}"]`);
    if(output)output.textContent=input.value+'%';
    document.documentElement.dataset.reducedMotion=hub.settings.reducedMotion?'true':'false';
    document.documentElement.style.setProperty('--screen-enter-duration',`${Math.round(360*100/Math.max(50,Number(hub.settings.animationSpeed)||100))}ms`);
    document.documentElement.style.setProperty('--interaction-duration',`${Math.round(150*100/Math.max(50,Number(hub.settings.animationSpeed)||100))}ms`);
    if(arena)arena.sensitivity=Math.max(.5,Math.min(2,Number(hub.settings.cameraSensitivity||100)/100));
    return;
  }
  if(input.dataset.compare){
    let values=[...(hub.compareUnits||[])];
    if(input.checked){if(values.length>=2){input.checked=false;audio.play('blocked');return;}values.push(input.dataset.compare);}
    else values=values.filter(t=>t!==input.dataset.compare);
    hub.compareUnits=values;saveHub(hub);setup();return;
  }
  if(input.dataset.compareOutfit){
    let values=[...(hub.compareOutfits||[])];
    if(input.checked){if(values.length>=2){input.checked=false;audio.play('blocked');return;}values.push(input.dataset.compareOutfit);}
    else values=values.filter(t=>t!==input.dataset.compareOutfit);
    hub.compareOutfits=values;saveHub(hub);setup();return;
  }
});
app.addEventListener('input',e=>{
  const input=e.target.closest('[data-codex-search]');if(!input)return;
  const query=input.value.trim().toLowerCase();
  app.querySelectorAll('.codex-piece-list [data-codex-label]').forEach(item=>{item.hidden=query!==''&&!item.dataset.codexLabel.includes(query);});
});
const syncAudioFocus=()=>audio.setVisible(!document.hidden&&document.hasFocus());
document.addEventListener('visibilitychange',syncAudioFocus);
window.addEventListener('blur',()=>audio.setVisible(false));
window.addEventListener('focus',syncAudioFocus);
window.addEventListener('pagehide',()=>audio.setVisible(false));
window.addEventListener('pageshow',syncAudioFocus);
document.querySelector('#mainMenu').addEventListener('click',()=>{
  audio.unlock();audio.play('click');
  if(game&&stage==='battle'){paused=true;clearTimeout(timer);renderBattle();return;}
  stage='menu';setup();window.scrollTo(0,0);
});
document.querySelector('#help').onclick=()=>{audio.unlock();audio.play('click');document.querySelector('#manual').showModal();};
document.querySelector('#closeHelp').onclick=()=>{audio.play('click');document.querySelector('#manual').close();};
document.querySelector('#openShop').addEventListener('click',openRoyalShop);
for(const id of ['selectionSettings','selectionAudio'])document.getElementById(id).addEventListener('click',()=>{
  audio.unlock();audio.play('click');stage='settings';setup();window.scrollTo(0,0);
});
setup();
audio.applySettings(hub.settings);
const initialLoader=document.createElement('div');initialLoader.className='court-loader';initialLoader.setAttribute('role','status');initialLoader.innerHTML='<div class="court-loader-mark" aria-hidden="true"></div><span>Preparing the royal court</span>';document.body.append(initialLoader);
audio.begin();
const welcome=document.createElement('section');welcome.className='royal-welcome';welcome.hidden=true;
welcome.setAttribute('aria-labelledby','welcome-title');
welcome.innerHTML='<div class="welcome-crest" aria-hidden="true">♛</div><span class="welcome-kicker">THE ROYAL COURT</span><h1 id="welcome-title">Crownfront</h1><p>Welcome to the colosseum.</p><button class="welcome-enter">Enter the court <span aria-hidden="true">→</span></button><small>Sound begins when you enter</small>';
document.body.append(welcome);
let enterCourt=()=>{};
setTimeout(()=>{
  welcome.hidden=false;initialLoader.classList.add('is-leaving');
  setTimeout(()=>initialLoader.remove(),400);
  welcome.querySelector('button').focus();
},hub.settings.reducedMotion?400:900);
welcome.querySelector('button').addEventListener('click',()=>{
  audio.begin();audio.play('click');welcome.classList.add('is-leaving');
  setTimeout(()=>{welcome.remove();enterCourt();},hub.settings.reducedMotion?0:350);
},{once:true});
document.documentElement.dataset.reducedMotion=hub.settings.reducedMotion?'true':'false';
document.documentElement.style.setProperty('--screen-enter-duration',`${Math.round(360*100/Math.max(50,Number(hub.settings.animationSpeed)||100))}ms`);
document.documentElement.style.setProperty('--interaction-duration',`${Math.round(150*100/Math.max(50,Number(hub.settings.animationSpeed)||100))}ms`);

// Always open on the King screen. Resuming is an explicit choice.
let pendingMatch=null;
try{pendingMatch=decodeMatch(localStorage.getItem(MATCH_KEY));}catch{}
if(pendingMatch){
  const dialog=document.querySelector('#resumeMatch'),g=pendingMatch.game;
  document.querySelector('#resumeDescription').textContent=`Round ${g.round} · You ${g.score[0]} – ${g.score[1]} Enemy. Continue your saved battle?`;
  dialog.addEventListener('cancel',e=>e.preventDefault());
  document.querySelector('#forfeitMatch').onclick=()=>{audio.unlock();audio.play('click');clearMatch();pendingMatch=null;dialog.close();setup();};
  document.querySelector('#continueMatch').onclick=()=>{
    if(!pendingMatch)return;
    audio.unlock();audio.play('click');
    pendingMatch=null;dialog.close();
    continueSavedMatch();
  };
  enterCourt=()=>dialog.showModal();
}
import {defaults,allowed,readBindings,saveBindings,bindingControls} from './keybinds.js';
