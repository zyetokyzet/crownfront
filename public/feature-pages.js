import {TYPES,ROSTER,ROSTER_GROUPS} from './engine.js';
import {KING_OUTFITS} from './outfits.js';

export const HUB_KEY='crownfront.hub.v1';
export const DEFAULT_HUB={
  settings:{musicVolume:30,sfxVolume:65,animationSpeed:100,cameraSensitivity:100,reducedMotion:false},
  formationOrder:[],formationPresets:{},codexTab:'units',codexFocus:'pyrequeen',favoriteUnit:'king',challengeId:'standard',tutorialComplete:false,
  records:{matches:[]}
};
export function readHub(){
  try{const saved=JSON.parse(localStorage.getItem(HUB_KEY));return {...DEFAULT_HUB,...saved,settings:{...DEFAULT_HUB.settings,...saved?.settings},formationPresets:saved?.formationPresets||{},records:{matches:saved?.records?.matches||[]}};}catch{return structuredClone(DEFAULT_HUB);}
}
export function saveHub(data){try{localStorage.setItem(HUB_KEY,JSON.stringify(data));}catch{}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=t=>`<img src="./piece-icons/${t}.png" alt="" loading="lazy">`;
const groups=['queen','rook','bishop','knight','pawn'];
const groupName=k=>({queen:'Queens',rook:'Rooks',bishop:'Bishops',knight:'Knights',pawn:'Pawns'}[k]||k);
const statLine=t=>`<span>HP <b>${t.hp}</b></span><span>ATK <b>${t.atk}</b></span><span>DEF <b>${t.def}</b></span><span>SPD <b>${t.spd}</b></span>`;
const pieceGroup=t=>groups.find(k=>ROSTER_GROUPS[k].includes(t))||'royal';
function pageHead(kicker,title,description=''){
  return `<div class="hub-page-head"><div><span class="eyebrow">${kicker}</span><h1>${title}</h1>${description?`<p>${description}</p>`:''}</div><button class="quiet" data-hub="menu">← Main menu</button></div>`;
}
function unitCard(type,owned,picked,compare){
  const t=TYPES[type],selected=compare.includes(type);
  return `<article class="hub-unit-card ${picked?'is-picked':''} ${selected?'is-compared':''}" data-unit-type="${type}"><div class="hub-unit-art">${icon(type)}<span class="pill ${owned?'':'locked-pill'}">${owned?'Owned':'Locked'}</span></div><div class="hub-unit-copy"><div class="hub-unit-title"><div><span class="eyebrow">${groupName(pieceGroup(type))}</span><h3>${esc(t.name)}</h3></div>${picked?'<span class="owned-check" aria-label="In squad">&#10003;</span>':''}</div><p>${esc(t.desc)}</p><div class="hub-stats">${statLine(t)}</div><div class="hub-unit-skill"><span>UNIQUE SKILL</span><b>${esc(t.skill)}</b></div></div><button class="unit-card-select" data-compare-unit="${type}" aria-label="Compare ${esc(t.name)}" aria-pressed="${selected}" ${owned?'':'disabled'}></button></article>`;
}
function renderMenu({savedMatch,gems,rosterCount,records}){
  const primary=[['play','Campaign'],['challenges','Challenges'],['roster','Roster'],['formation','Formation'],['shop','Royal Shop'],['codex','Codex']];
  return `<section class="hub-screen hub-home royal-home">
    <aside class="royal-rail"><div class="royal-wordmark"><svg viewBox="0 0 120 70" aria-hidden="true"><g fill="#bd934b" stroke="#f3d58e" stroke-width="2"><path d="M18 27 35 42 44 17 60 38 76 17 85 42 102 27 94 55 26 55Z"/><path d="M25 58 Q60 49 95 58 L91 65 Q60 57 29 65Z"/><path d="M58 8h4v10h8v4H62v9h-4v-9h-8v-4h8Z"/></g><path d="m60 39 6 8-6 7-6-7Z" fill="#9b2631" stroke="#f5d58e" stroke-width="2"/></svg><strong>Crownfront</strong><span>◆ ━━━━━ ◆</span></div>
    <nav class="royal-nav" aria-label="Main menu">${primary.map(([id,label])=>`<button data-hub="${id}">${label}${id==='roster'?` <small>${rosterCount}</small>`:''}</button>`).join('')}${savedMatch?'<button data-hub="continue">Continue battle</button>':''}</nav>
    <div class="royal-rail-foot">TACTICAL CHESS RPG</div></aside>
    <div class="royal-home-tools"><span class="royal-wallet">◆ ${gems.toLocaleString()}</span><button data-hub="settings" aria-label="Settings">⚙</button><button data-hub="settings" aria-label="Audio settings">♫</button></div>
    <div class="royal-home-links"><button data-hub="records">Records</button><button data-hub="tutorial">Tutorial</button><button data-hub="credits">Credits</button></div>
  </section>`;
}

function renderSettings(hub,pausedGame=false){
  const s=hub.settings;const slider=(key,label,desc,min,max,step=1)=>`<label class="setting-row"><span class="setting-copy"><b>${label}</b></span><input type="range" min="${min}" max="${max}" step="${step}" value="${s[key]}" data-setting="${key}" aria-label="${label}"><output data-setting-value="${key}">${s[key]}%</output></label>`;
  return `<section class="hub-screen settings-screen"><header class="settings-modal-head"><button class="quiet" data-hub="settings-close">← Menu</button><h1>Settings</h1><span class="settings-saved">♫ &nbsp; Auto-saved</span></header><main class="settings-frame">
    <div class="settings-columns"><section class="hub-panel"><h2>♫ &nbsp; Audio</h2>${slider('musicVolume','Music','',0,100,5)}${slider('sfxVolume','Sound effects','',0,100,5)}<button class="quiet" data-hub="preview-audio">Preview sound</button></section>
    <section class="hub-panel"><h2>⚙ &nbsp; Controls &amp; comfort</h2>${slider('animationSpeed','Animation speed','',50,150,5)}${slider('cameraSensitivity','Camera sensitivity','',50,200,5)}<label class="setting-toggle"><span><b>Reduced motion</b></span><input type="checkbox" data-setting="reducedMotion" ${s.reducedMotion?'checked':''}><i aria-hidden="true"></i></label></section></div>
    <section class="settings-shortcuts"><h2>Battle shortcuts</h2><div class="settings-keybinds"></div><p>⟦ESC⟧ Always pauses battle</p></section>
    <footer class="settings-modal-foot"><button class="quiet" data-reset-settings="all">Reset all</button><button class="primary" data-hub="settings-close">Done</button></footer></main>
  </section>`;
}
function renderRoster({ownedPieces,picks,ownedOutfits,kingOutfit,hub,stats}){
  const compare=hub.compareUnits||[];const types=['king',...ROSTER];
  const focus=types.includes(hub.rosterFocus)?hub.rosterFocus:(compare.at(-1)||'king'),unit=TYPES[focus];
  const rosterView=['units','outfits','promotions'].includes(hub.rosterView)?hub.rosterView:'units';
  const compared=compare.slice(0,2).map(t=>TYPES[t]);
  const comparedLooks=(hub.compareOutfits||[]).map(id=>KING_OUTFITS.find(o=>o.id===id)).filter(Boolean).slice(0,2);
  return `<section class="hub-screen roster-screen roster-view-${rosterView}">${pageHead('ARMY & WARDROBE','Army roster','Review your company, inspect a champion, and compare field profiles.')}
    <nav class="roster-tabs" aria-label="Army roster sections"><button data-roster-view="units" class="${rosterView==='units'?'active':''}">Units <small>${types.length}</small></button><button data-roster-view="outfits" class="${rosterView==='outfits'?'active':''}">Outfits <small>${KING_OUTFITS.length}</small></button><button data-roster-view="promotions" class="${rosterView==='promotions'?'active':''}">Promotions</button></nav>
    <div class="roster-showcase"><section class="roster-catalog"><div class="roster-filters"><span class="eyebrow">UNITS · ${types.length}</span><div>${groups.map((k,i)=>`<button class="quiet" data-roster-filter="${k}" aria-label="Filter ${groupName(k)}"><span aria-hidden="true">${['♛','♜','♝','♞','♟'][i]}</span></button>`).join('')}<button class="quiet" data-roster-filter="all">All</button></div></div><div class="hub-unit-grid">${types.map(type=>unitCard(type,type==='king'||ownedPieces.includes(type),type==='king'||picks.includes(type),compare)).join('')}</div></section>
    <section class="roster-preview"><div class="roster-preview-head"><span class="eyebrow">ROYAL CHAMBER · LIVE MODEL</span><span class="roster-preview-hint">Drag to orbit</span></div><div class="roster-model-stage"><div id="previewHost" class="preview-host"></div></div><div class="roster-preview-tools"><button class="quiet icon-button" data-preview="left" aria-label="Rotate left">↶</button><button class="quiet icon-button" data-preview="right" aria-label="Rotate right">↷</button><button id="autoRotate" class="quiet" data-preview="auto">Auto rotate</button></div></section>
    <section class="roster-inspect"><div class="roster-inspect-title"><span class="eyebrow">${groupName(pieceGroup(focus))} · FIELD PROFILE</span><span class="pill">${picks.includes(focus)||focus==='king'?'DEPLOYED':ownedPieces.includes(focus)?'RESERVE':'LOCKED'}</span></div><h2>${esc(unit.name)}</h2><p class="roster-lineage">${esc(ROSTER_GROUPS[pieceGroup(focus)]?.length?groupName(pieceGroup(focus)):'Royal commander')}</p><div class="hub-stats">${statLine(unit)}</div><div class="hub-unit-skill"><span>SIGNATURE SKILL</span><b>${esc(unit.skill)}</b><p>${esc(unit.desc)}</p></div>${compared.length?`<div class="roster-compare"><div><span class="eyebrow">COMPARE</span><button class="quiet" data-hub="clear-compare">Clear</button></div>${compared.map(t=>`<article><b>${esc(t.name)}</b><small>HP ${t.hp} · ATK ${t.atk} · DEF ${t.def} · SPD ${t.spd}</small></article>`).join('')}</div>`:''}<button class="primary" data-hub="play">Edit squad →</button></section></div>
    <section class="hub-panel outfit-inventory"><div class="section-heading"><div><span class="eyebrow">ROYAL WARDROBE</span><h2>King outfits</h2></div><button class="quiet" data-hub="shop">Visit shop</button></div>${comparedLooks.length?`<div class="outfit-compare">${comparedLooks.map(o=>`<article><span class="eyebrow">${esc(o.name)}</span><div>${['color1','color2','color3','color4'].map(k=>`<i title="${k}" style="--swatch:${o.colors[k]||'#68717b'}"></i>`).join('')}</div><p>${esc(o.description)}</p></article>`).join('')}</div>`:''}<div class="outfit-list">${KING_OUTFITS.map(o=>`<div class="outfit-row ${ownedOutfits.includes(o.id)?'':'is-locked'}"><span class="outfit-swatch" style="--outfit-color:${o.colors?.color1||'#ad8144'}"></span><span><b>${esc(o.name)}</b><small>${ownedOutfits.includes(o.id)?(kingOutfit===o.id?'Equipped':'Owned'):'Unlock in Royal Shop'} · ${esc(o.description)}</small></span><label class="compare-toggle"><input type="checkbox" data-compare-outfit="${o.id}" ${hub.compareOutfits?.includes(o.id)?'checked':''} ${ownedOutfits.includes(o.id)?'':'disabled'}> Compare</label>${kingOutfit===o.id?'<span class="pill">EQUIPPED</span>':''}</div>`).join('')}</div></section>
    <section class="hub-panel"><span class="eyebrow">DEVELOPMENT</span><h2>Promotions &amp; upgrades</h2><div class="development-grid"><article><b>King attributes</b><p>Might ${stats?.might||0} · Vitality ${stats?.vit||0} · Command ${stats?.cmd||0} · Agility ${stats?.agi||0}. Your current attribute allocation is available before squad selection.</p><button class="quiet" data-hub="play">Tune King attributes</button></article><article><b>Veteran promotion</b><p>A Pawn earns a promotion after a knockout, gaining attack, defense, health and speed for the rest of that battle. Companion upgrades are match-based; no permanent per-unit upgrade track exists.</p></article></div></section>
  </section>`;
}
function renderFormation({picks,hub}){
  const order=hub.formationOrder.filter(t=>picks.includes(t));for(const t of picks)if(!order.includes(t))order.push(t);
  const presetNames=Object.keys(hub.formationPresets||{});
  return `<section class="hub-screen">${pageHead('DEPLOYMENT PLANNING','Formation','Set your preferred deployment order and keep reusable squad presets.')}
    <div class="hub-columns formation-columns"><section class="hub-panel"><div class="section-heading"><div><span class="eyebrow">WAVE PRIORITY</span><h2>Deployment order</h2></div><span class="pill">${order.length} pieces</span></div><p class="muted">Use the arrows to rank which selected companions you want to consider first when drafting a wave.</p><ol class="formation-list">${order.map((t,i)=>`<li><span class="formation-rank">${String(i+1).padStart(2,'0')}</span>${icon(t)}<span class="formation-name"><b>${esc(TYPES[t].name)}</b><small>${groupName(pieceGroup(t))} · ${TYPES[t].skill}</small></span><button class="quiet icon-button" data-order-move="${i}" data-delta="-1" aria-label="Move ${esc(TYPES[t].name)} earlier" ${i===0?'disabled':''}>↑</button><button class="quiet icon-button" data-order-move="${i}" data-delta="1" aria-label="Move ${esc(TYPES[t].name)} later" ${i===order.length-1?'disabled':''}>↓</button></li>`).join('')||'<li class="empty-state">Choose your squad to build a formation.</li>'}</ol></section>
    <section class="hub-panel"><span class="eyebrow">SQUAD PRESETS</span><h2>Save a formation</h2><p class="muted">Presets keep the selected squad and deployment order together on this device.</p><div class="preset-create"><label for="presetName">Preset name</label><input id="presetName" maxlength="28" placeholder="e.g. Winter guard"><button class="primary" data-hub="save-preset">Save current</button></div><div class="preset-list">${presetNames.map(name=>`<article><span class="formation-medallion">♜</span><span><b>${esc(name)}</b><small>${hub.formationPresets[name].picks?.length||0} pieces · saved formation</small></span><button class="quiet" data-load-preset="${esc(name)}">Load</button><button class="quiet danger-text" data-delete-preset="${esc(name)}" aria-label="Delete ${esc(name)}">×</button></article>`).join('')||'<div class="empty-state">No saved formations yet. Save your current squad above.</div>'}</div></section></div>
    <section class="hub-panel"><div class="section-heading"><div><span class="eyebrow">ACTIVE COMPANY</span><h2>Current squad</h2></div><button class="quiet" data-hub="play">Edit squad</button></div><div class="squad-portraits hub-squad">${picks.map(t=>`<span class="squad-portrait" title="${esc(TYPES[t].name)}">${icon(t)}<small>${esc(TYPES[t].name)}</small></span>`).join('')||'<span class="muted">No squad selected</span>'}</div></section>
  </section>`;
}
const challengeList=[
  {id:'standard',name:'Royal Muster',rank:'STANDARD',desc:'A balanced campaign with a rival company drawn from the full roster.',army:'A mixed royal company',tactics:'Balanced deployment · opportunistic attacks',modifiers:['Standard energy','No round limit'],reward:'120 gems'},
  {id:'iron',name:'Iron Procession',rank:'VETERAN',desc:'Face a heavier enemy company with a longer front line and stronger armor.',army:'Bulwark · Breaker · siege company',tactics:'Hold ground · protect the King',modifiers:['Tougher roster','Limited energy'],reward:'180 gems'},
  {id:'winter',name:'Winter’s Advance',rank:'VETERAN',desc:'A patient frost court that favors support, recovery and control.',army:'Ice Queen · Oracle · winter guard',tactics:'Support first · careful exchanges',modifiers:['Limited energy','Resting pressure'],reward:'180 gems'},
  {id:'laststand',name:'The Last Crown',rank:'SOVEREIGN',desc:'A short, high-pressure trial. Secure the King before the final round.',army:'Elite mixed company',tactics:'Aggressive King pressure',modifiers:['Round limit: 8','Tougher roster'],reward:'260 gems'}
];
function renderChallenges(hub){
  const marks=['♜','⚒','❄','♛'];
  return `<section class="hub-screen challenge-board-screen">${pageHead('','Challenge board')}
    <div class="challenge-grid">${challengeList.map((c,i)=>`<article class="challenge-card ${hub.challengeId===c.id?'is-selected':''}" style="--challenge-index:${i}"><div class="challenge-rank">${c.rank}</div><div class="challenge-mark" aria-hidden="true"><span class="challenge-medallion"><i>${marks[i]}</i></span></div><h2>${c.name}</h2><div class="challenge-rule"></div><div class="challenge-detail"><span>ENEMY</span><b>${c.army}</b></div><div class="challenge-detail"><span>TACTIC</span><b>${c.tactics}</b></div><div class="modifier-list">${c.modifiers.map(m=>`<span>${m}</span>`).join('')}</div><footer><b class="challenge-reward"><i>◆</i> ${c.reward}</b><button class="${hub.challengeId===c.id?'challenge-selected-button':'primary'}" data-challenge="${c.id}">${hub.challengeId===c.id?'Selected':'Select trial'}</button></footer></article>`).join('')}</div>
    <div class="challenge-launch"><div><span class="eyebrow">SELECTED: ${challengeList.find(c=>c.id===hub.challengeId)?.name||'Royal Muster'}</span><b>◆ &nbsp;+${challengeList.find(c=>c.id===hub.challengeId)?.reward||'120 gems'}</b></div><button class="primary" data-hub="start-challenge">Prepare squad</button></div>
    <p class="hub-footnote">Challenge presets are saved locally. The core campaign battle rules remain intact.</p>
  </section>`;
}
function codexContent(tab){
  if(tab==='skills')return `<div class="codex-grid">${ROSTER.map(id=>`<article><span class="eyebrow">${groupName(pieceGroup(id))}</span><h3>${esc(TYPES[id].skill)}</h3><b>${esc(TYPES[id].name)}</b><p>${esc(TYPES[id].desc)}</p><small>${TYPES[id].cost} energy · ${TYPES[id].cd} cycle cooldown</small></article>`).join('')}</div>`;
  if(tab==='enemies')return `<div class="codex-article-grid"><article><h3>Rival company</h3><p>The opposing commander drafts from the same chess categories and quota limits. Its roster is randomized each match and hidden until your first squad is deployed.</p></article><article><h3>Enemy tactics</h3><p>Enemy units use their movement, attack, guard and unique-skill rules through the same battle engine. Watch their energy, cooldowns and available activations.</p></article><article><h3>King’s ward</h3><p>The King is protected while fewer than eight companions have fallen. The King Finale removes that ward and brings both Kings onto the battlefield.</p></article></div>`;
  if(tab==='statuses')return `<div class="codex-status-grid">${[['Shield','Absorbs incoming damage before health.'],['Poison','Deals damage during an affected unit’s activation.'],['Armor break','Reduces protection until the effect expires.'],['Stunned','Consumes an activation without an action.'],['Empowered','Adds damage to the King’s next attacks.'],['Castling ward','Lets a Bastion Rook intercept a direct hit.'],['Resting','A surviving unit sits out a wave and recovers health.'],['Veteran','A promoted Pawn gains improved combat stats.']].map(([a,b])=>`<article><span class="status-glyph">✦</span><div><h3>${a}</h3><p>${b}</p></div></article>`).join('')}</div>`;
  return `<div class="codex-grid">${['king',...ROSTER].map(id=>`<article class="codex-unit">${icon(id)}<span><small>${groupName(pieceGroup(id))}</small><h3>${esc(TYPES[id].name)}</h3><p>${esc(TYPES[id].skill)} · ${TYPES[id].hp} HP · ${TYPES[id].atk} ATK</p></span></article>`).join('')}</div>`;
}
function renderCodex(hub){
  const tabs=[['units','Units'],['skills','Skills'],['enemies','Enemies'],['statuses','Status effects'],['rules','Combat rules']];
  const rules=hub.codexTab==='rules'?`<div class="codex-article-grid"><article><h3>Turns &amp; activations</h3><p>The opening side is randomized each round, then sides alternate turns. Choose any available deployed piece. Each piece acts once per activation cycle.</p></article><article><h3>Drafting &amp; waves</h3><p>Each round both commanders draft the same number of eligible companions. Normal drafts allow up to three; the King Finale uses one or two. Resting, fallen and unavailable pieces cannot be selected.</p></article><article><h3>Movement &amp; attacks</h3><p>Queens move along ranks, files and diagonals; Rooks move along ranks and files; Bishops move diagonally; Knights move in an L shape. Friendly and enemy pieces can block a sliding path.</p></article><article><h3>Victory &amp; protection</h3><p>Win waves by defeating the opposing company. After eight companions fall, the King Finale begins. Defeat the enemy King to win the match.</p></article><article><h3>Energy &amp; recovery</h3><p>Energy returns each cycle. Unique skills spend energy and use cooldowns. Survivors rest for a wave and recover at least half their maximum health or 10%, whichever is greater.</p></article></div>`:codexContent(hub.codexTab);
  const typeIds=['king',...ROSTER],focus=typeIds.includes(hub.codexFocus)?hub.codexFocus:'pyrequeen',unit=TYPES[focus];
  const center=3*8+3,offsets=pieceGroup(focus)==='knight'?[[2,1],[2,-1],[1,2],[1,-2],[-1,2],[-1,-2],[-2,1],[-2,-1]]:pieceGroup(focus)==='rook'?[[1,0],[-1,0],[0,1],[0,-1]]:pieceGroup(focus)==='bishop'?[[1,1],[1,-1],[-1,1],[-1,-1]]:pieceGroup(focus)==='pawn'?[[-1,0]]:[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  const moveSquares=new Map(offsets.map(([dr,dc])=>[(3+dr)*8+3+dc,`${dr<0?'↑':dr>0?'↓':''}${dc<0?'←':dc>0?'→':''}`]));
  const unitBrowser=hub.codexTab==='units'?`<div class="codex-unit-browser"><aside class="codex-library"><label class="codex-search"><span aria-hidden="true">⌕</span><input type="search" data-codex-search placeholder="Search entries…" aria-label="Search codex units"></label><div class="codex-piece-list">${typeIds.map(id=>`<button class="codex-unit ${focus===id?'is-active':''}" data-codex-unit="${id}" data-codex-label="${esc((TYPES[id].name+' '+groupName(pieceGroup(id))+' '+TYPES[id].skill).toLowerCase())}">${icon(id)}<span><small>${groupName(pieceGroup(id))}</small><b>${esc(TYPES[id].name)}</b></span><em>${TYPES[id].hp} HP</em></button>`).join('')}</div></aside><article class="codex-entry"><div class="codex-entry-hero"><div class="codex-entry-art">${icon(focus)}<span class="pill">${groupName(pieceGroup(focus))}</span></div><div class="codex-entry-summary"><span class="eyebrow">CROWNFRONT FIELD MANUAL</span><h2>${esc(unit.name)}</h2><p>${esc(unit.desc)}</p><div class="codex-stat-grid">${[['HP',unit.hp],['ATK',unit.atk],['DEF',unit.def],['SPD',unit.spd]].map(([label,value])=>`<div><small>${label}</small><b>${value}</b></div>`).join('')}</div></div></div><div class="codex-entry-lower"><section class="codex-movement"><span class="eyebrow">MOVEMENT &amp; RANGE</span><div class="codex-range-grid" aria-label="${groupName(pieceGroup(focus))} movement range">${Array.from({length:64},(_,i)=>`<i class="${i===center?'range-piece':moveSquares.has(i)?'range-active':''}">${i===center?'♟':moveSquares.get(i)||''}</i>`).join('')}</div><p>${groupName(pieceGroup(focus))} movement profile</p></section><section class="codex-skill"><span class="codex-skill-emblem">✦</span><span class="eyebrow">SIGNATURE SKILL</span><h3>${esc(unit.skill)}</h3><p>${esc(unit.desc)}</p><div><span>${unit.cost} ENERGY</span><span>${unit.cd} CYCLE COOLDOWN</span></div></section></div></article></div>`:'';
  return `<section class="hub-screen codex-screen">${pageHead('FIELD MANUAL','Codex','A quick reference to the company, combat language and rules of the Crownfront.')}
    <nav class="codex-tabs" aria-label="Codex categories">${tabs.map(([id,label])=>`<button data-codex-tab="${id}" class="${hub.codexTab===id?'active':''}" aria-current="${hub.codexTab===id?'page':'false'}">${label}</button>`).join('')}</nav><div class="hub-panel codex-content">${unitBrowser||rules}</div>
  </section>`;
}
function renderRecords(hub){
  const list=hub.records.matches,wins=list.filter(m=>m.result==='Victory').length,losses=list.filter(m=>m.result==='Defeat'||m.result==='Forfeit').length;
  const rounds=list.reduce((a,m)=>a+(m.rounds||0),0),favorite=hub.favoriteUnit||'king';
  return `<section class="hub-screen">${pageHead('CAMPAIGN ARCHIVE','Battle records','Review your recent commanders’ reports and the units that carried each match.')}
    <div class="record-stats"><article><span>VICTORIES</span><b>${wins}</b><small>matches won</small></article><article><span>LOSSES</span><b>${losses}</b><small>matches lost or forfeited</small></article><article><span>ROUNDS SURVIVED</span><b>${rounds}</b><small>across recorded battles</small></article><article><span>FAVORITE UNIT</span><b>${esc(TYPES[favorite]?.name||'King')}</b><small>most often selected</small></article></div>
    <section class="hub-panel"><div class="section-heading"><div><span class="eyebrow">RECENT MATCH LOGS</span><h2>Command reports</h2></div><span class="pill">${list.length} recorded</span></div><div class="battle-record-list">${list.slice(0,20).map((m,i)=>`<article class="battle-record ${m.result==='Victory'?'record-win':''}"><span class="record-index">${String(list.length-i).padStart(2,'0')}</span><span class="record-result ${m.result==='Victory'?'':'record-loss'}">${esc(m.result)}</span><span class="record-description"><b>${esc(m.challenge||'Royal campaign')} · Round ${m.rounds||1}</b><small>${new Date(m.date).toLocaleString()} · ${m.unitsLost??0} allied units lost${m.promotions?` · ${m.promotions} promotions`:''}</small><small>${m.mvp?`MVP · ${esc(TYPES[m.mvp]?.name||m.mvp)}${m.damage?` · ${m.damage} damage dealt`:''}`:'No MVP recorded'}${m.reward?` · ${m.reward} gems`:''}</small></span><span class="record-score">${m.score?.[0]??0} — ${m.score?.[1]??0}</span></article>`).join('')||'<div class="empty-state"><span>◷</span><h3>No battle records yet</h3><p>Your first match report will appear here after a battle.</p></div>'}</div></section>
  </section>`;
}
function renderCredits(){return `<section class="hub-screen">${pageHead('ACKNOWLEDGEMENTS','Credits','Made for commanders who like one more round.')}
  <div class="credits-stage"><div class="credit-seal">♛</div><span class="eyebrow">CROWNFRONT</span><h2>A royal tactical experiment.</h2><p>A local-first tactical chess RPG built around drafted waves, bespoke units and a living battlefield.</p><div class="credit-columns"><article><span>CREATION</span><b>Game concept &amp; direction</b><small>zyetokyzet · Crownfront</small></article><article><span>TECHNOLOGY</span><b>Web platform</b><small>HTML · CSS · JavaScript · Three.js</small></article><article><span>ACKNOWLEDGEMENTS</span><b>Tools &amp; open standards</b><small>Web Audio API · WebGL · local browser storage</small></article></div><button class="quiet" data-hub="codex">Return to field manual</button></div>
  </section>`;}
function renderTutorial(hub){
  const steps=[
    ['Movement','Choose a ready ally, select Move, then choose a highlighted square. The gold preview marks a legal destination.','↗'],
    ['Attacks','Select Attack to reveal adjacent enemies. Red highlights are valid targets; blocked squares and allies cannot be attacked.','⚔'],
    ['Unique skills','Select a piece’s unique skill to preview its targets. Skills spend energy and use a cooldown, so check the action panel first.','✦'],
    ['Guard','Guard spends the unit’s activation to gain a shield. Rooks also create an interception ward for a direct hit.','⬡'],
    ['Squad waves','Each round, both sides draft the same number of eligible companions. Fallen and resting allies stay unavailable; the King Finale keeps both Kings on their current squares.','♜']
  ];
  const i=Math.max(0,Math.min(steps.length-1,Number(hub.tutorialStep||0))),step=steps[i];
  return `<section class="hub-screen">${pageHead('OPTIONAL WALKTHROUGH','A quick field lesson','Five short lessons. You can return to this walkthrough at any time.')}
    <div class="tutorial-card hub-panel"><div class="tutorial-progress">${steps.map((_,n)=>`<i class="${n<=i?'complete':''}"></i>`).join('')}<span>LESSON ${String(i+1).padStart(2,'0')} / ${steps.length}</span></div><div class="tutorial-emblem" aria-hidden="true">${step[2]}</div><span class="eyebrow">${String(i+1).padStart(2,'0')} · COMMAND BASICS</span><h2>${step[0]}</h2><p>${step[1]}</p><div class="tutorial-actions"><button class="quiet" data-tutorial="previous" ${i===0?'disabled':''}>← Previous</button>${i<steps.length-1?`<button class="primary" data-tutorial="next">Next lesson →</button>`:'<button class="primary" data-tutorial="finish">Finish lesson</button>'}</div></div><button class="quiet" data-hub="menu">Skip walkthrough</button>
  </section>`;
}
export function renderHubPage(stage,context){
  const c=context;
  switch(stage){
    case 'menu':return renderMenu(c);
    case 'settings':return renderSettings(c.hub,c.pausedGame);
    case 'roster':return renderRoster(c);
    case 'formation':return renderFormation(c);
    case 'challenges':return renderChallenges(c.hub);
    case 'codex':return renderCodex(c.hub);
    case 'records':return renderRecords(c.hub);
    case 'credits':return renderCredits();
    case 'tutorial':return renderTutorial(c.hub);
    default:return '';
  }
}
