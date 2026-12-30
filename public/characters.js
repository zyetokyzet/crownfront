// Original, scalable full-body character illustrations.
export const designs={
  pyrequeen:['#e89c3c','#6e1b24','#eab898','tiara','royal'],
  tempest:['#d4a942','#171a24','#593b2c','halo','book'],
  flux:['#d9829c','#24223d','#cfa082','hood','runes'],
  king:['#e6b969','#70213b','#caa06c','crown','cape'],
  queen:['#f1cb82','#9d315b','#e6b68e','tiara','royal'],
  vanguard:['#b8c9dc','#9b3040','#a86d4c','helm','armor'],
  phantom:['#978bc9','#343054','#c99879','hood','cloak'],
  bastion:['#d9a957','#743343','#83523e','greathelm','shield'],
  siege:['#9eb8c2','#526473','#d9aa83','visor','heavy'],
  light:['#ffe1a0','#e4cc9d','#b98260','halo','book'],
  dark:['#aa8bc8','#542d61','#a77564','hood','runes'],
  shield:['#c5a66e','#8d3640','#d2a07b','cap','shield'],
  sapper:['#c49b62','#71503e','#a86c4b','goggles','satchel'],
  squire:['#e3b65f','#99384d','#e1b28d','cap','sash'],
  runner:['#69c4b4','#33665d','#986143','band','swift'],
  medic:['#eee1bd','#56877b','#d9ab83','hood','medical'],
  guard:['#c4a46c','#5e3b52','#905d46','visor','shield'],
  striker:['#b9bd81','#536044','#c4916a','hood','swift'],
  herald:['#d6a8d2','#75385f','#e4b28b','cap','banner'],
  warqueen:['#a9c6d0','#222c38','#d69f86','band','armor'],
  oraclequeen:['#c9d6f1','#384b83','#e0b89e','captaincap','winter-royal'],
  bulwark:['#c49a3c','#2b3036','#cfa082','greathelm','heavy'],
  breaker:['#c8915d','#793a32','#a97350','visor','heavy'],
  solstice:['#d97b38','#1b4d54','#d9a082','optic','optic'],
  mirage:['#9be3c2','#2a2338','#48968a','cap','swift'],
  valiant:['#d9e1ec','#1b3466','#f0c7ac','helm','armor'],
  vesper:['#e2e6f2','#193163','#f3d1be','mitre','book'],
  citadel:['#cbd2dc','#1b3360','#e7b99c','greathelm','heavy'],
  aegis:['#dde3ee','#1b3360','#f2cbb3','greathelm','heavy'],
  seraph:['#e1e7f2','#1b3466','#f3ceba','helm','armor'],
  alder:['#d9e0ec','#193163','#f2cdb8','mitre','book'],
  duskstep:['#e39d42','#3e1d4a','#2d2542','band','cloak'],
  oracle:['#e9d8a0','#527b83','#d3a17f','halo','book'],
  ember:['#f0a16d','#763b39','#aa7158','hood','runes'],
  lancer:['#d4dce9','#405c91','#b27859','helm','armor'],
  trickster:['#bb9cdd','#46355f','#c48c72','hood','cloak'],
  archer:['#d6ad68','#536b43','#bb8962','cap','swift'],
  alchemist:['#9ac5b2','#3e7166','#be8d6d','goggles','medical']
};
export function character(type){
  const [metal,cloth,skin,head,role]=designs[type]||designs.king;
  const dark='#29202a', leather='#54352e', trim='#f3d596';
  const capes=['cape','royal','cloak','runes','armor','heavy'].includes(role);
  let h='';
  const hair='<path d="M23 16q-2-11 9-12 11 0 10 13l-4-4-7-3-7 7z" fill="#47302d"/>';
  if(['crown','tiara'].includes(head)){
    h=hair+'<path d="M23 11l-2-7 7 4 4-7 4 7 7-4-2 8z" fill="'+metal+'"/><path d="M24 12h16" stroke="'+trim+'"/>';
  }else if(['helm','greathelm','visor'].includes(head)){
    h='<path d="M22 16q0-13 10-14 11 1 11 14l-3 9H24z" fill="'+metal+'"/><path d="M23 15h19l-3 5H25z" fill="'+dark+'"/><path d="M32 3v12" stroke="'+trim+'"/>';
    if(head==='greathelm')h+='<path d="M25 20v4m5-4v5m5-5v5m4-5v4" stroke="'+dark+'"/>';
  }else if(head==='hood'||head==='halo'){
    h='<path d="M20 21q0-17 12-19 12 2 12 19l-5 5H25z" fill="'+cloth+'" stroke="'+metal+'"/><path d="M24 15q7-10 16 0l-3 9H27z" fill="'+skin+'"/><path d="M26 14q7-7 13 0" fill="none" stroke="'+dark+'"/>';
    if(head==='halo')h+='<ellipse cx="32" cy="2" rx="12" ry="3" fill="none" stroke="'+metal+'" stroke-width="2"/>';
  }else{
    h=hair+'<path d="M21 12q1-10 11-10 9 0 12 10z" fill="'+cloth+'" stroke="'+metal+'"/>';
    if(head==='goggles')h+='<g fill="'+metal+'"><circle cx="27" cy="11" r="4"/><circle cx="37" cy="11" r="4"/></g><path d="M25 11h4m6 0h4" stroke="'+dark+'"/>';
    if(head==='band')h+='<path d="M22 12h20l7 8-8-3" fill="'+metal+'"/>';
  }
  const armor=['armor','shield','heavy','cape','royal'].includes(role);
  const chest=armor?'<path d="M23 30l9-4 9 4-2 17-7 5-7-5z" fill="'+metal+'"/><path d="M32 29v19m-7-13 7 4 7-4" fill="none" stroke="'+trim+'"/>':'<path d="M25 30l7 7 7-7m-7 7v13" fill="none" stroke="'+metal+'" stroke-width="2"/>';
  const props=role==='shield'?'<path d="M8 36l10-4 9 4-2 15-7 7-8-7z" fill="'+metal+'"/><path d="M18 36v16m-5-9h10" stroke="'+cloth+'"/>':
    ['book','runes'].includes(role)?'<path d="M39 39l13-3 3 13-14 3z" fill="'+leather+'" stroke="'+metal+'"/><path d="M45 40l4 8m-6-4 9-2" stroke="'+metal+'"/>':
    ['satchel','medical'].includes(role)?'<path d="M37 43l11-2 3 12-12 3z" fill="'+leather+'" stroke="'+metal+'"/><path d="M44 44v8m-4-4h8" stroke="'+metal+'"/>':
    role==='banner'?'<path d="M49 57V9" stroke="'+metal+'" stroke-width="2.5"/><path d="M50 10l10 2-2 8-8-2z" fill="'+cloth+'" stroke="'+metal+'"/>':
    role==='sash'?'<path d="M23 30l16 18-3 4-15-18z" fill="'+metal+'"/>':'';
  return `<svg class="piece-icon character-icon" viewBox="0 0 64 88" role="img" aria-hidden="true">
    <g stroke="${dark}" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round">
    ${capes?'<path d="M23 27l-8 7-6 33 15-5 9 5 18-5 4 3-6-32-9-7z" fill="'+cloth+'" stroke="'+metal+'"/>':''}
    <path d="M23 48l-2 18 2 13h8l2-24 3 24h8l1-15-5-17z" fill="${cloth}"/>
    <path d="M22 66l9 1-1 13 2 4H18l2-5zm13 1 9-1 2 14 3 4H35z" fill="${leather}" stroke="${metal}"/>
    <path d="M21 70h10m5 0h9" stroke="${metal}" stroke-width="2"/>
    <path d="M23 28l-8 5-5 16 6 3 8-14 1 12h15l1-12 7 13 6-3-6-16-9-5z" fill="${cloth}"/>
    <path d="M11 48l-1 6 4 4 4-5-2-5zm37 0-1 5 5 4 3-5-2-5z" fill="${skin}"/>
    ${chest}
    ${['book','runes','royal','cape','cloak'].includes(role)?'<path d="M24 51l-4 13 12-3 12 3-4-13z" fill="'+cloth+'" stroke="'+metal+'"/><path d="M32 53v8" stroke="'+metal+'"/>':''}
    <path d="M23 47h18l1 5-10 3-10-3z" fill="${leather}" stroke="${metal}"/><rect x="29" y="48" width="6" height="5" rx="1" fill="${metal}"/>
    ${armor||head==='helm'?'<path d="M23 27l-9 5-3 7 10 2 4-9zm18 0 9 5 3 7-10 2-4-9z" fill="'+metal+'"/>':''}
    <path d="M28 21v7l4 3 5-3v-7" fill="${skin}"/>
    <path d="M24 12q8-8 16 0l-1 9-6 5-7-4z" fill="${skin}"/>
    <path d="M27 17h2m5 0h2" stroke="${dark}" stroke-width="1.5"/>
    ${h}${props}
    </g></svg>`;
}
