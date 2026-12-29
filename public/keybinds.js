export const defaults={move:'1',attack:'2',skill:'3',guard:'4'};
export const allowed=k=>/^[a-z0-9]$/.test(k);
export function readBindings(){
  try{return {...defaults,...JSON.parse(localStorage.getItem('crownfront.keys.v1')||'{}')};}
  catch{return {...defaults};}
}
export function saveBindings(keys){localStorage.setItem('crownfront.keys.v1',JSON.stringify(keys));}
export function bindingControls(){
  const keys=readBindings();
  return Object.keys(defaults).map(action=>`<label class="setting-row"><span class="setting-copy"><b>${action==='skill'?'Unique skill':action[0].toUpperCase()+action.slice(1)}</b></span><input maxlength="1" data-bind="${action}" value="${keys[action].toUpperCase()}" aria-label="${action} key"></label>`).join('')+'<p id="bindingWarning" role="status">Use a letter or number. Each action needs a different key.</p><button class="quiet" data-reset-keys>Reset keys</button>';
}
