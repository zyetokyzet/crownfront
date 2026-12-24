import {TYPES,ROSTER} from './engine.js';
import {character} from './characters.js';
import {COLOR_FIELDS,DEFAULT_APPEARANCE} from './appearance.js';
export const GROUPS={
  queen:['Queen',['queen']],
  rook:['Rooks',['bastion','siege']],
  bishop:['Bishops',['light','dark']],
  knight:['Knights',['vanguard','phantom']],
  pawn:['Pawns',ROSTER.slice(7)]
};
function preview(){
  return `<div class="preview-stage"><div class="preview-glow"></div><div id="previewHost" class="preview-host"></div></div>
    <div class="preview-tools"><span>Drag to orbit in 3D</span><div>
    <button data-preview="left" aria-label="Rotate left">↶</button><button data-preview="right" aria-label="Rotate right">↷</button>
    <button data-preview="auto" id="autoRotate">Auto rotate</button></div></div>
    <div class="sprite-views" role="group" aria-label="Character views">
    ${['front','right','back','left','top','bottom'].map(v=>`<button data-preview-view="${v}">${v[0].toUpperCase()+v.slice(1)}</button>`).join('')}</div>`;
}
const statLabels={might:['Might','ATK','+3 attack'],vit:['Vitality','HP / DEF','+12 HP · +1 armor'],
  cmd:['Command','AP','+2 energy'],agi:['Agility','SPD','+2 speed · crit / dodge']};
export function renderPreparation({stage,picks,group,previewType,appearance=DEFAULT_APPEARANCE,stats={might:0,vit:0,cmd:0,agi:0}}){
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
        <div class="divider"></div><span class="eyebrow">ROYAL PALETTE</span><h2>Colors</h2>
        <p class="muted prep-label">The King and Queen share this palette.</p>
        <div class="color-fields">${COLOR_FIELDS.map(([key,label,desc])=>`<div class="color-row">
          <label for="color-${key}"><strong>${label}</strong><small>${desc}</small></label>
          <div class="color-inputs"><input id="color-${key}" type="color" data-color="${key}" value="${appearance[key]}" aria-label="${label} color picker">
          <input class="hex-input" type="text" data-hex="${key}" value="${appearance[key]}" maxlength="7" aria-label="${label} hex color" spellcheck="false"></div>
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
  const type=TYPES[previewType];
  return `<section class="preparation">${step}<span class="eyebrow">SQUAD HALL</span><h1>Choose your companions.</h1>
    <p class="intro">Choose one to three companions for your opening wave. Later waves offer one challenger from up to three reserves.</p>
    <div class="class-tabs" role="group" aria-label="Squad classes">${Object.entries(GROUPS).map(([key,[name,members]])=>`<button data-group="${key}" class="${key===group?'chosen':''}" aria-pressed="${key===group}">${name} <small>${members.length}</small></button>`).join('')}</div>
    <div class="prep-layout">
      <section class="panel preview-panel">${preview()}<div class="preview-caption"><span class="eyebrow">CHARACTER PREVIEW</span><h2>${type.name}</h2><p class="muted">${type.skill} · ${type.desc}</p><div class="summary">HP <b>${type.hp}</b> · ATK <b>${type.atk}</b> · DEF <b>${type.def}</b> · SPD <b>${type.spd}</b></div></div></section>
      <section class="panel customization"><div class="section-heading"><div><span class="eyebrow">CLASS ROSTER</span><h2>${GROUPS[group][0]}</h2></div><span class="pill">${picks.length} / 3 selected</span></div>
        <div class="class-members">${GROUPS[group][1].map(t=>`<button data-inspect="${t}" ${'data-unit="'+t+'"'} class="roster-card ${t===previewType?'chosen':''}"><span class="card-icon">${character(t)}</span><span class="card-text"><strong>${TYPES[t].name}</strong><small>${TYPES[t].skill}</small></span><span class="checkmark">${picks.includes(t)?'✓':'›'}</span></button>`).join('')}</div>
        <button id="togglePick" class="primary pick-button" ${!picks.includes(previewType)&&picks.length>=3?'disabled':''}>${picks.includes(previewType)?'Remove from opening squad':'Add to opening squad'}</button>
        <div class="divider"></div><span class="eyebrow">OPENING SQUAD · ${picks.length} / 3</span>
        <div class="picked-list">${picks.map(t=>`<button data-remove="${t}" data-unit="${t}">${TYPES[t].name} <span>×</span></button>`).join('')||'<p class="muted">No companions selected.</p>'}</div>
        <p class="muted prep-label">Remove a selected companion to free a slot.</p>
      </section>
    </div><div class="setup-footer"><button id="backKing" class="quiet">← King</button><button id="start" class="primary" ${picks.length<1?'disabled':''}>Enter arena →</button></div>
  </section>`;
}
