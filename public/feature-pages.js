import {TYPES,ROSTER,ROSTER_GROUPS} from './engine.js';
import {KING_OUTFITS} from './outfits.js';

export const HUB_KEY='crownfront.hub.v1';
export const DEFAULT_HUB={
  settings:{musicVolume:30,sfxVolume:65,animationSpeed:100,cameraSensitivity:100,reducedMotion:false},
  formationOrder:[],formationPresets:{},codexTab:'units',favoriteUnit:'king',challengeId:'standard',tutorialComplete:false,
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
  const entries=[
    ['roster','Army roster','Inspect units, outfits and squad choices','♜'],['formation','Formation','Set deployment order and squad presets','⌘'],
    ['challenges','Challenge board','Choose a themed tactical trial','⚑'],['shop','Royal shop','Browse pieces, outfits and upgrades','◇'],
    ['codex','Codex / field manual','Units, skills, statuses and combat rules','▤'],['records','Battle records','Review results and command history','◷'],
    ['settings','Settings','Tune sound, camera and motion','⚙'],['credits','Credits','Creators, acknowledgements and tools','✦'],['tutorial','Quick tutorial','Practice the basics in five short lessons','➤']
  ];
  const wins=(records||[]).filter(m=>m.result==='Victory').length;
  return `<section class="hub-screen hub-home">
    <div class="home-atmosphere" aria-hidden="true"><div class="home-sun"></div><div class="home-orbit orbit-one"></div><div class="home-orbit orbit-two"></div></div>
    <div class="home-copy"><span class="eyebrow">THE ROYAL TACTICAL ARCHIVE</span><h1>Every move<br><em>leaves a mark.</em></h1><p>Prepare your company, study the field, and lead the Crown through the next campaign.</p>
      <div class="home-actions"><button class="primary home-play" data-hub="play">Begin campaign <span>→</span></button>${savedMatch?'<button class="quiet home-continue" data-hub="continue">Continue saved battle</button>':''}</div>
      <div class="home-summary"><span><b>${rosterCount}</b> companions in roster</span><span><b>${wins}</b> victories recorded</span><span><b>${gems}</b> royal gems</span></div>
    </div>
    <div class="home-menu-wrap"><div class="home-menu-heading"><span class="eyebrow">ROYAL CHAMBER</span><span>LOCAL PROFILE · COMMANDER</span></div><nav class="home-menu" aria-label="Main menu">${entries.map(([id,title,desc,sigil],i)=>`<button class="home-menu-item" data-hub="${id}" style="--menu-index:${i}"><span class="menu-sigil" aria-hidden="true">${sigil}</span><span><b>${title}</b><small>${desc}</small></span><i aria-hidden="true">↗</i></button>`).join('')}</nav><div class="home-footer"><span>TACTICAL CHESS RPG</span><span>LOCAL SAVE · AUTOSAVED</span></div></div>
  </section>`;
}
function renderSettings(hub,pausedGame=false){
  const s=hub.settings;const slider=(key,label,desc,min,max,step=1)=>`<label class="setting-row"><span class="setting-icon" aria-hidden="true">${key==='musicVolume'?'♫':key==='sfxVolume'?'◖':key==='animationSpeed'?'◌':'◉'}</span><span class="setting-copy"><b>${label}</b><small>${desc}</small></span><input type="range" min="${min}" max="${max}" step="${step}" value="${s[key]}" data-setting="${key}" aria-label="${label}"><output data-setting-value="${key}">${s[key]}${key==='musicVolume'||key==='sfxVolume'?'%':key==='animationSpeed'?'%':'%'}</output></label>`;
  return `<section class="hub-screen">${pageHead('PREFERENCES','Settings','Tune Crownfront to your room, your hands, and your pace.')}
    <div class="hub-columns settings-columns"><div class="hub-panel"><span class="eyebrow">AUDIO</span><h2>Soundscape</h2><p class="muted">Original synthesized court music and combat cues play locally in your browser.</p>${slider('musicVolume','Music','Procedural ambient music',0,100,5)}${slider('sfxVolume','Sound effects','Clicks, movement, strikes and results',0,100,5)}<button class="quiet" data-hub="preview-audio">Preview sound</button></div>
    <div class="hub-panel"><span class="eyebrow">PRESENTATION</span><h2>Comfort &amp; control</h2><p class="muted">Changes apply immediately and are saved on this device.</p>${slider('animationSpeed','Animation speed','Higher values use quicker transitions',50,150,5)}${slider('cameraSensitivity','Camera sensitivity','Drag response in the 3D arena',50,200,5)}<label class="setting-toggle"><span><b>Reduced motion</b><small>Use shorter transitions and disable ambient movement.</small></span><input type="checkbox" data-setting="reducedMotion" ${s.reducedMotion?'checked':''}><i aria-hidden="true"></i></label></div></div>
    <div class="hub-panel settings-note"><span class="eyebrow">INPUT</span><h2>Battle shortcuts</h2><p><kbd>1</kbd> Move · <kbd>2</kbd> Attack · <kbd>3</kbd> Unique skill · <kbd>4</kbd> Guard · <kbd>Esc</kbd> Pause the battle.</p>${pausedGame?'<button class="primary" data-hub="resume">Return to battle</button>':''}</div>
  </section>`;
}
function renderRoster({ownedPieces,picks,ownedOutfits,kingOutfit,hub,stats}){
  const compare=hub.compareUnits||[];const types=['king',...ROSTER];
  const compared=compare.slice(0,2).map(t=>TYPES[t]);
  const comparedLooks=(hub.compareOutfits||[]).map(id=>KING_OUTFITS.find(o=>o.id===id)).filter(Boolean).slice(0,2);
  return `<section class="hub-screen">${pageHead('ARMY & WARDROBE','Army roster','Review the pieces you own, compare their field profiles, and inspect your current squad.')}
    <div class="roster-summary"><span><b>${ownedPieces.length+1}</b><small>owned units</small></span><span><b>${picks.length} / 15</b><small>selected squad</small></span><span><b>${ownedOutfits.length}</b><small>royal outfits</small></span><span><b>${TYPES[hub.favoriteUnit]?.name||'King'}</b><small>favorite unit</small></span></div>
    ${compared.length?`<section class="hub-panel compare-panel"><div class="section-heading"><div><span class="eyebrow">FIELD COMPARISON</span><h2>Compare selections</h2></div><button class="quiet" data-hub="clear-compare">Clear</button></div><div class="comparison-grid">${compared.map(t=>`<article><div class="compare-title">${icon(t.name==='King'?'king':ROSTER.find(id=>TYPES[id]===t)||'king')}<h3>${esc(t.name)}</h3></div><div class="hub-stats">${statLine(t)}</div><p>${esc(t.skill)}</p></article>`).join('')}</div></section>`:''}
    <div class="hub-section-title"><div><span class="eyebrow">YOUR COMPANY</span><h2>Units &amp; companions</h2></div><span class="muted">Select up to two owned unit cards to compare</span></div><div class="hub-unit-grid">${types.map(type=>unitCard(type,type==='king'||ownedPieces.includes(type),type==='king'||picks.includes(type),compare)).join('')}</div>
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
  return `<section class="hub-screen">${pageHead('TRIALS & MODIFIERS','Challenge board','Choose a themed rival and review the rules before committing your company.')}
    <div class="challenge-intro hub-panel"><div><span class="eyebrow">CURRENT COMPANY</span><h2>Ready for a harder field?</h2><p>Challenge cards preview enemy tactics and optional rule modifiers. Standard campaign remains unchanged.</p></div><span class="challenge-badge">⚑</span></div>
    <div class="challenge-grid">${challengeList.map((c,i)=>`<article class="challenge-card ${hub.challengeId===c.id?'is-selected':''}" style="--challenge-index:${i}"><div class="challenge-card-top"><span class="eyebrow">${c.rank}</span><span class="challenge-mark">${['♜','⚒','❄','♛'][i]}</span></div><h2>${c.name}</h2><p>${c.desc}</p><div class="challenge-detail"><span>ENEMY COMPANY</span><b>${c.army}</b></div><div class="challenge-detail"><span>TACTIC PROFILE</span><b>${c.tactics}</b></div><div class="modifier-list">${c.modifiers.map(m=>`<span>${m}</span>`).join('')}</div><footer><span><small>REWARD PREVIEW</small><b>◇ ${c.reward}</b></span><button class="${hub.challengeId===c.id?'quiet':'primary'}" data-challenge="${c.id}">${hub.challengeId===c.id?'Selected':'Select trial'}</button></footer></article>`).join('')}</div>
    <div class="challenge-launch"><div><span class="eyebrow">SELECTED TRIAL</span><b>${challengeList.find(c=>c.id===hub.challengeId)?.name||'Royal Muster'}</b><small>Start with your saved squad. Challenge modifiers apply to this match only.</small></div><button class="primary" data-hub="start-challenge">Choose squad &amp; prepare →</button></div>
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
  return `<section class="hub-screen">${pageHead('FIELD MANUAL','Codex','A quick reference to the company, combat language and rules of the Crownfront.')}
    <nav class="codex-tabs" aria-label="Codex categories">${tabs.map(([id,label])=>`<button data-codex-tab="${id}" class="${hub.codexTab===id?'active':''}" aria-current="${hub.codexTab===id?'page':'false'}">${label}</button>`).join('')}</nav><div class="hub-panel codex-content">${rules}</div>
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
