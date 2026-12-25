let entrance=null;

export function entranceActive(){return !!entrance;}

// The match is created only after this presentation has finished.
export function playEntrance(){
  if(entrance)return entrance;
  entrance=new Promise(resolve=>{
    const dialog=document.createElement('dialog');
    dialog.className='arena-entrance';dialog.setAttribute('aria-labelledby','entrance-title');
    dialog.innerHTML=`<div class="entrance-art" aria-hidden="true">
      <svg viewBox="0 0 400 400" fill="none"><circle cx="200" cy="200" r="175"/><circle cx="200" cy="200" r="153"/>
      <path d="M200 12v25m0 326v25M12 200h25m326 0h25M76 76l18 18m212 212 18 18M324 76l-18 18M94 306l-18 18"/>
      <path class="entrance-crown" d="M125 173l38 32 37-65 37 65 38-32-20 71H145zM145 254h110"/></svg></div>
      <div class="entrance-copy"><span>CROWNFRONT · BATTLEFIELD</span><h2 id="entrance-title">WELCOME TO BATTLEWORLD!</h2><p>The arena awaits.</p></div>`;
    document.body.append(dialog);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timer;
    const finish=()=>{clearTimeout(timer);if(dialog.open)dialog.close();dialog.remove();entrance=null;resolve();};
    dialog.addEventListener('cancel',e=>{e.preventDefault();finish();},{once:true});
    try{dialog.showModal();}catch{queueMicrotask(finish);return;}
    timer=setTimeout(finish,reduced?250:2200);
  });
  return entrance;
}
