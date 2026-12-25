import {TYPES,ROSTER_GROUPS} from './engine.js';
import {COLOR_FIELDS,DEFAULT_APPEARANCE} from './appearance.js';
import {KING_OUTFITS} from './outfits.js';
export const GROUPS={queen:['Queen',ROSTER_GROUPS.queen],rook:['Rooks',ROSTER_GROUPS.rook],bishop:['Bishops',ROSTER_GROUPS.bishop],knight:['Knights',ROSTER_GROUPS.knight],pawn:['Pawns',ROSTER_GROUPS.pawn]};
export const GROUP_ORDER=Object.keys(GROUPS);
export const GROUP_QUOTAS={queen:1,rook:2,bishop:2,knight:2,pawn:8};
function preview(){
  return `<div class="preview-stage"><div class="preview-glow"></div><div id="previewHost" class="preview-host"></div></div>
    <div class="preview-tools"><span>Drag to orbit in 3D</span><div>
    <button data-preview="left" aria-label="Rotate left">↶</button><button data-preview="right" aria-label="Rotate right">↷</button>
    <button data-preview="auto" id="autoRotate">Auto rotate</button></div></div>
    `;
}
const statLabels={might:['Might','ATK','+3 attack'],vit:['Vitality','HP / DEF','+12 HP · +1 armor'],
  cmd:['Command','AP','+2 energy'],agi:['Agility','SPD','+2 speed · crit / dodge']};
export function renderPreparation({stage,picks,group,previewType,appearance=DEFAULT_APPEARANCE,stats={might:0,vit:0,cmd:0,agi:0},outfit='crown-regalia',ownedPieces=[],ownedOutfits=['crown-regalia'],arenaPrompt=false}){
  const total=Object.values(stats).reduce((a,b)=>a+b,0);
  const step=`<div class="prep-steps"><span class="${stage==='king'?'current':''}">01 · King</span><i></i><span class="${stage==='squad'?'current':''}">02 · Squad</span></div>`;
  if(stage==='king')return `<section class="preparation">
    ${step}<span class="eyebrow">ROYAL CHAMBER</span><h1>King selection.</h1>
    <p class="intro">Customize your King’s royal colors and attributes before choosing your companions.</p>
    <div class="prep-layout">
      <section class="panel preview-panel">${preview()}<div class="preview-caption"><span class="eyebrow">YOUR HERO</span><h2>The King</h2></div></section>
      <section class="panel customization">
        <span class="eyebrow">SELECTED HERO</span><h2>The King</h2>
        <p class="intro">Your royal commander. The King remains on the battlefield throughout each wave.</p>
        <div class="summary">HP <b>${110+stats.vit*12}</b> · ATK <b>${19+stats.might*3}</b> · DEF <b>${4+stats.vit}</b> · SPD <b>${10+stats.agi*2}</b></div>
        <div class="divider"></div><span class="eyebrow">WARDROBE · SELECT A LOOK</span><h2>King’s clothing</h2>
        <p class="muted prep-label">Choose a uniform, mantle, or court style. Every color stays editable below.</p>
        <div class="outfit-gallery" aria-label="King clothing styles">${KING_OUTFITS.map(item=>`<button type="button" class="outfit-card ${outfit===item.id?'selected':''}" data-outfit="${item.id}" aria-pressed="${outfit===item.id}"><span class="outfit-art"><img class="outfit-image" src="./piece-icons/outfit-${item.id}.png" alt="${item.name} outfit preview"></span><strong>${item.name}</strong><small>${item.description}</small><em>${ownedOutfits.includes(item.id)?'Owned':'◆ Shop'}</em></button>`).join('')}</div>
        <div class="section-heading outfit-colors-heading"><div><span class="eyebrow">PERSONALIZE THIS LOOK</span><h2>Clothing colors</h2></div><span class="pill">${KING_OUTFITS.find(item=>item.id===outfit)?.name||'Custom look'}</span></div>
        <p class="muted prep-label">The King and base Queen share this palette. Other Queen outfits keep their own colors.</p>
        <div class="color-fields">${COLOR_FIELDS.filter(([key])=>outfit==='emerald-marshal'?key!=='hair':key!=='color4').map(([key,label,desc])=>`<div class="color-row">
          <label for="color-${key}"><strong>${label}</strong><small>${desc}</small></label>
          <div class="color-inputs"><label class="swatch-trigger" style="--swatch:${appearance[key]}" for="color-${key}" title="Change ${label}">
          <input id="color-${key}" type="color" data-color="${key}" value="${appearance[key]}" aria-label="${label} color picker"></label>
          <output data-hex-label="${key}">${appearance[key]}</output></div>
        </div>`).join('')}</div>
        <button id="resetColors" class="quiet reset-stats">Reset colors</button>
        <div class="divider"></div><div class="section-heading"><div><span class="eyebrow">ATTRIBUTES</span><h2>King stats</h2></div><span class="pill">${16-total} points left</span></div>
        <div class="stats">${Object.entries(statLabels).map(([key,[name,abbr,desc]])=>`<div class="stat-row">
          <div><strong>${name} <em>${abbr}</em></strong><small>${desc}</small></div>
          <div class="stepper"><button data-stat="${key}" data-d="-1" ${stats[key]===0?'disabled':''} aria-label="Decrease ${name}">−</button>
          <b>${stats[key]}</b><button data-stat="${key}" data-d="1" ${stats[key]>=8||total>=16?'disabled':''} aria-label="Increase ${name}">+</button></div>
        </div>`).join('')}</div>
        <button id="resetStats" class="quiet reset-stats" ${total===0?'disabled':''}>Reset stats</button>
      </section>
    </div><div class="setup-footer"><span class="muted">Colors and stats are saved locally.</span><button id="toSquad" class="primary">Choose squad →</button></div>
  </section>`;
  const type=TYPES[previewType],stepIndex=GROUP_ORDER.indexOf(group),currentMembers=GROUPS[group][1].filter(t=>ownedPieces.includes(t)),quota=GROUP_QUOTAS[group];
  const categoryCount=currentMembers.filter(t=>picks.includes(t)).length;
  const allCategoriesComplete=GROUP_ORDER.every(key=>GROUPS[key][1].filter(t=>picks.includes(t)).length===GROUP_QUOTAS[key]);
  const finalReady=picks.length===15&&allCategoriesComplete;
  return `<section class="preparation">${step}<span class="eyebrow">SQUAD HALL · STEP ${stepIndex+1} OF 5</span><h1>Choose your companions.</h1>
    <p class="intro">Choose exactly 1 Queen, 2 Rooks, 2 Bishops, 2 Knights, and 8 Pawns. Each category’s Next button unlocks when its quota is filled.</p>
    <div class="class-tabs" aria-label="Selection order">${GROUP_ORDER.map((key,i)=>`<span class="${key===group?'chosen':''} ${i<stepIndex?'complete':''}">${String(i+1).padStart(2,'0')} · ${GROUPS[key][0]} <small>${GROUPS[key][1].filter(t=>picks.includes(t)).length}/${GROUP_QUOTAS[key]}</small></span>`).join('')}</div>
    <section class="roster-strip" aria-label="Selected roster"><div><span class="eyebrow">SELECTED: ${picks.length} / 15 · CLICK A PORTRAIT TO REVISE THAT CATEGORY</span><div class="roster-chips">${picks.map(t=>`<button data-rewind-piece="${t}" class="roster-chip" title="Revise ${TYPES[t].name} selection" aria-label="Revise ${TYPES[t].name} selection"><img src="./piece-icons/${t}.png" alt=""></button>`).join('')||'<span class="muted">No pieces selected</span>'}</div></div><div class="roster-reset-actions"><button id="resetCategory" class="quiet">Reset ${GROUPS[group][0]}</button><button id="resetSquad" class="quiet">Reset whole squad</button></div></section>
    <div class="prep-layout">
      <section class="panel preview-panel">${preview()}<div class="preview-caption"><span class="eyebrow">CHARACTER PREVIEW</span><h2>${type.name}</h2><p class="muted">${type.skill} · ${type.desc}</p><div class="summary">HP <b>${type.hp}</b> · ATK <b>${type.atk}</b> · DEF <b>${type.def}</b> · SPD <b>${type.spd}</b></div></div></section>
      <section class="panel customization"><div class="section-heading"><div><span class="eyebrow">CATEGORY ${stepIndex+1} OF 5</span><h2>${GROUPS[group][0]}</h2></div><span class="pill">Choose ${quota} · ${categoryCount}/${quota}</span></div>
        <p class="muted prep-label">${categoryCount<quota?`Choose ${quota-categoryCount} more, then press Next.`:'Quota filled. Press Next to continue. Click a selected portrait above to revise this category.'}</p>
        <div class="class-members">${currentMembers.map(t=>`<button data-toggle-piece="${t}" data-inspect="${t}" ${'data-unit="'+t+'"'} class="roster-card ${t===previewType?'chosen':''} ${picks.includes(t)?'selected':''}" ${!picks.includes(t)&&categoryCount>=quota?'disabled':''}><span class="card-icon"><img class="piece-render" src="./piece-icons/${t}.png" alt=""></span><span class="card-text"><strong>${TYPES[t].name}</strong><small>${TYPES[t].skill}</small></span><span class="checkmark">${picks.includes(t)?'✓':'+'}</span></button>`).join('')}</div>
        <p class="roster-progress">Selected: <b>${picks.length} / 15</b> · This category: <b>${categoryCount} / ${quota}</b></p>
        <p class="muted prep-label">Your selections are saved for future matches.</p>
      </section>
    </div><div class="setup-footer"><button id="backKing" class="quiet">← King</button><div class="squad-step-actions">${stepIndex>0?'<button id="previousCategory" class="quiet">← Previous</button>':''}<button id="nextCategory" class="primary" ${categoryCount===quota?'':'disabled'}>${group==='pawn'?'Confirm squad →':`Next · ${GROUPS[GROUP_ORDER[stepIndex+1]][0]} →`}</button></div></div>
    ${arenaPrompt&&finalReady?`<div class="arena-prompt-backdrop"><section class="arena-prompt" role="dialog" aria-labelledby="arena-prompt-title"><span class="eyebrow">SQUAD COMPLETE · 15 / 15</span><h2 id="arena-prompt-title">Would you like to enter the arena?</h2><p>Your chosen company is ready for deployment.</p><div class="arena-roster-overview" aria-label="Selected squad">${picks.map(t=>`<div class="arena-roster-unit"><span class="arena-roster-portrait"><img src="./piece-icons/${t}.png" alt=""></span><strong>${TYPES[t].name}</strong></div>`).join('')}</div><div class="arena-prompt-actions"><button id="reviewRoster" class="quiet">Review squad</button><button id="start" class="primary">Enter arena →</button></div></section></div>`:''}
  </section>`;
}
