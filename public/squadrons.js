export const SQUADRONS={
  equinox:{name:'The Equinox',members:['solstice','bulwark','mirage','duskstep','pyrequeen','tempest','flux']},
  crown:{name:'Crown Vanguard',members:['warqueen','vanguard','lancer','shield','guard','squire']},
  frost:{name:'Frost Court',members:['oraclequeen','siege','phantom','light','herald']},
  iron:{name:'Iron Legion',members:['bastion','breaker','sapper','striker','runner']},
  veil:{name:'Veil Covenant',members:['dark','oracle','ember','trickster','medic','archer','alchemist']},
  royal:{name:'Royal Command',members:['king','queen','valiant','vesper','citadel','aegis','seraph','alder']}
};
export function squadronOf(type){return Object.keys(SQUADRONS).find(k=>SQUADRONS[k].members.includes(type));}
export function squadronName(type){return SQUADRONS[squadronOf(type)]?.name||'Unassigned';}
const selected={};
export function mountSquadronFilter(root,screen){
  const selectors=screen==='roster'?'.hub-unit-card':screen==='shop'?'.shop-item':'.class-members .roster-card';
  for(const el of root.querySelectorAll(selectors)){
    const type=screen==='roster'?el.dataset.unitType
      :screen==='shop'?el.querySelector('[data-shop-focus]')?.dataset.shopFocus.replace(/^piece:/,'')
      :el.dataset.togglePiece;
    if(!type||!squadronOf(type))continue;
    el.dataset.squadPiece=type;
    const badge=document.createElement('small');badge.className='squadron-badge';badge.textContent=squadronName(type);
    const heading=el.querySelector('h3,.card-text');
    if(heading?.matches('h3'))heading.after(badge);
    else if(heading)heading.append(badge);
  }
  const targets=[...root.querySelectorAll('[data-squad-piece]')];
  if(!targets.length)return;
  const bar=document.createElement('div');bar.className='squadron-filter';
  bar.innerHTML='<label>Squadron <select aria-label="Filter by squadron"><option value="">All squadrons</option>'+Object.entries(SQUADRONS).map(([id,s])=>`<option value="${id}">${s.name}</option>`).join('')+'</select></label><span role="status"></span>';
  targets[0].parentElement.before(bar);
  const select=bar.querySelector('select');select.value=selected[screen]||'';
  function apply(){
    selected[screen]=select.value;let count=0;
    for(const el of targets){
      const match=!select.value||squadronOf(el.dataset.squadPiece)===select.value;
      el.hidden=!match;if(match)count++;
    }
    if(screen==='shop')for(const el of root.querySelectorAll('.shop-item:not([data-squad-piece])'))el.hidden=!!select.value;
    bar.querySelector('[role=status]').textContent=count+' shown';
  }
  select.addEventListener('change',apply);apply();
}
