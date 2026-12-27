import * as THREE from './vendor/three.module.js';
import {designs} from './characters.js';
import {DEFAULT_APPEARANCE,normalizeAppearance} from './appearance.js';

// Sculpted royal costumes. All decoration follows the surface in three dimensions.
const ROYAL_COLORS={navy:0x142c60,blue:0x244b91,deep:0x101e43,gold:0xe0b45d,lightGold:0xffdb83,
  fur:0xf3e9d4,furShade:0xd5c8b6,spot:0x403744,hair:0xd7d9ed,hairShade:0xa2a9ce,
  hairLight:0xf4efff,skin:0xf0c3a9,ink:0x302844,boot:0x27263c,gem:0x2174df};

const QUEENS=new Set(['queen','warqueen','oraclequeen']);
const hairColors={vanguard:0xa84e38,phantom:0x575078,bastion:0x70503a,siege:0x708298,
  light:0xe6c78b,dark:0x82569d,shield:0x855c45,sapper:0xb26c3d,squire:0x795239,
  runner:0x39867e,medic:0xa9c7be,guard:0x514051,striker:0x69764b,herald:0xb67a9e,
  warqueen:0xc57456,oraclequeen:0x91a9d4,warden:0x8e795b,breaker:0xa95f44,
  oracle:0xa4b7aa,ember:0xc27763,lancer:0x8ca6c9,trickster:0x9873b8,archer:0x9c8a5a,alchemist:0x67a896};
const hex=s=>parseInt(s.slice(1),16);
function shade(c,target,amount){return new THREE.Color(c).lerp(new THREE.Color(target),amount).getHex();}
function palette(type,outfit='crown-regalia'){
  if(type==='king'){
    const looks={
      'crown-regalia':{navy:0x142c60,blue:0x244b91,deep:0x101e43,fur:0xf3e9d4,furShade:0xd5c8b6,gold:0xe0b45d,lightGold:0xffdb83,hair:0xd7d9ed,hairShade:0xa2a9ce,hairLight:0xf4efff,skin:0xf0c3a9,gem:0x2174df},
      'emerald-marshal':{navy:0x244b35,blue:0x39754e,deep:0x162b20,fur:0xd8ded0,furShade:0xb2bbaa,gold:0xd9b55f,lightGold:0xf2d98b,hair:0xc8c6b4,hairShade:0x8c9584,hairLight:0xf2edda,skin:0xf0c3a9,gem:0x75baff,armor:0xb9c4cb,armorShade:0x707c84},
      'grand-admiral':{navy:0x17243a,blue:0x293e5e,deep:0x101725,fur:0xe0e5eb,furShade:0xbfc9d2,gold:0xd8b460,lightGold:0xf4d988,hair:0xc6cad4,hairShade:0x8d95a4,hairLight:0xf1f3f7,skin:0xf0c3a9,gem:0x2174df},
      'ashen-sovereign':{navy:0x34333b,blue:0x514c58,deep:0x17171d,fur:0xd6d1c9,furShade:0xb8afa6,gold:0xb8674e,lightGold:0xe3946c,hair:0xaaa9b4,hairShade:0x777783,hairLight:0xe1dce1,skin:0xe7bba2,gem:0xc6384c},
      'winter-court':{navy:0x466d91,blue:0x6d9bc2,deep:0x253e5a,fur:0xe7edf1,furShade:0xc4d0d8,gold:0xb8c8d3,lightGold:0xe4f1f4,hair:0xd7e1ed,hairShade:0x9caec1,hairLight:0xffffff,skin:0xf0c3a9,gem:0x86d8ff}
    };
    return {...ROYAL_COLORS,...(looks[outfit]||looks['crown-regalia'])};
  }
  if(type==='warqueen')return {...ROYAL_COLORS,navy:0x222c38,blue:0x31475a,deep:0x131922,
    gold:0xa9c6d0,lightGold:0xe3f4f6,fur:0x425260,furShade:0x2a3744,spot:0x151c28,
    hair:0x29394c,hairShade:0x192637,hairLight:0x774252,skin:0xd69f86,boot:0x171c25,gem:0xc6384c};
  if(type==='oraclequeen')return {...ROYAL_COLORS,navy:0xf4f7fb,blue:0x477dbc,deep:0x0d1d3d,
    gold:0xc4d3e4,lightGold:0xf0f8ff,fur:0xffffff,furShade:0xc8d6e5,skin:0xf0c3a9,
    hair:0x538bce,hairShade:0x315988,hairLight:0xb9e0ff,boot:0x344257,gem:0x86d8ff};
  if(type==='cyclops')return {...ROYAL_COLORS,navy:0x184b91,blue:0x2868b6,deep:0x102a54,
    gold:0xf2c447,lightGold:0xffdf77,skin:0xd7a37f,hair:0x694329,hairShade:0x392719,
    hairLight:0xa87542,boot:0xdaa526,gem:0xf43b35};
  if(type==='king'||QUEENS.has(type))return ROYAL_COLORS;
  const [metal,cloth,skin]=designs[type],base=hex(cloth),hair=hairColors[type];
  return {...ROYAL_COLORS,navy:base,blue:shade(base,0xffffff,.13),deep:shade(base,0x171526,.48),
    gold:hex(metal),lightGold:shade(hex(metal),0xffe8b3,.35),skin:hex(skin),hair,
    hairShade:shade(hair,0x302844,.36),hairLight:shade(hair,0xffffff,.30),
    fur:shade(base,0xf3e9d4,.60),gem:shade(base,0x75baff,.52)};
}

// Each royal gets its own materials so a live edit never recolors another unit.
export function applyRoyalAppearance(root,appearance){
  if(!root.userData.parts?.royal)return;
  const C=root.userData.basePalette||ROYAL_COLORS;
  if(!root.royalColorBindings){
    const channels=new Map([
      ...['navy','blue','deep','gem'].map(k=>[C[k],'color1']),
      ...['fur','furShade'].map(k=>[C[k],'color2']),
      ...['hair','hairShade','hairLight'].map(k=>[C[k],'hair']),
      ...['gold','lightGold'].map(k=>[C[k],'color3']),
      ...[C.boot,C.spot,C.ink].map(c=>[c,'color1']),
      [C.skin,'skin'],
      ...(root.userData.outfit==='emerald-marshal'?[[C.armor,'color4'],[C.armorShade,'color4']]:[])
    ]);
    const copies=new Map(),bindings=[];
    root.traverse(o=>{
      if(!o.isMesh||!o.material?.color)return;
      const original=o.material,hex=original.color.getHex();
      if(!channels.has(hex))return;
      if(!copies.has(original)){
        const mat=original.clone();
        copies.set(original,mat);bindings.push({mat,hex,channel:channels.get(hex)});
      }
      o.material=copies.get(original);
    });
    root.royalColorBindings=bindings;
  }
  const a=normalizeAppearance(appearance),n=k=>parseInt(a[k].slice(1),16);
  const original=Object.keys(DEFAULT_APPEARANCE).every(k=>a[k]===DEFAULT_APPEARANCE[k]);
  const replacements=new Map([
    [C.navy,n('color1')],[C.blue,shade(n('color1'),0xffffff,.13)],
    [C.deep,shade(n('color1'),0x171526,.48)],[C.gem,shade(n('color1'),0x75baff,.52)],
    [C.fur,n('color2')],[C.furShade,shade(n('color2'),0x302844,.22)],
    [C.hair,n('hair')],[C.hairShade,shade(n('hair'),0x302844,.36)],
    [C.hairLight,shade(n('hair'),0xffffff,.40)],
    [C.gold,n('color3')],[C.lightGold,shade(n('color3'),0xffedb4,.35)],
    [C.boot,shade(n('color1'),0x090d15,.42)],[C.spot,shade(n('color1'),0x090d15,.55)],[C.ink,shade(n('color1'),0x090d15,.62)],
    [C.skin,n('skin')],
    ...(root.userData.outfit==='emerald-marshal'&&Number.isInteger(n('color4'))?[[C.armor,n('color4')],[C.armorShade,shade(n('color4'),0x15191d,.48)]]:[])
  ]);
  // Preserve the original shades when an individual swatch is at its default.
  for(const {mat,hex,channel} of root.royalColorBindings){
    mat.color.setHex(original||a[channel]===DEFAULT_APPEARANCE[channel]?hex:replacements.get(hex));
  }
}

export function royalModel(b,u){
  const surface=(parent,fn,v0,v1,a0,a1,color,nv=16,na=48)=>
    sculptSurface(parent,fn,v0,v1,a0,a1,color,nv,na,royalRamp(b));
  const queen=QUEENS.has(u.type);
  const warQueen=u.type==='warqueen';
  const outfit=u.type==='king'?(u.outfit||'crown-regalia'):'crown-regalia';
  const royal=(queen||u.type==='king')&&!warQueen,C=palette(u.type,outfit);
  const role=designs[u.type][4],headwear=u.type==='king'&&outfit==='grand-admiral'?'admiral':u.type==='king'&&['emerald-marshal','ashen-sovereign'].includes(outfit)?'hood':u.type==='king'&&outfit==='winter-court'?'winter-circlet':designs[u.type][3];
  const iceQueen=u.type==='oraclequeen',juggernaut=u.type==='warden';
  const robe=(queen&&!iceQueen&&!warQueen)||['book','runes'].includes(role)||['ashen-sovereign','winter-court'].includes(outfit);
  const doomArmor=u.type==='king'&&outfit==='emerald-marshal';
  const cloaked=!juggernaut&&!warQueen&&!(u.type==='king'&&outfit==='grand-admiral')&&(royal||['armor','heavy','cloak','book','runes','banner'].includes(role));
  const armored=doomArmor||warQueen||['armor','heavy','shield'].includes(role);
  const root=new THREE.Group(),body=new THREE.Group(),head=new THREE.Group();
  root.add(body);body.add(head);
  const groups=[body,head];
  function group(parent,x=0,y=0,z=0){const g=new THREE.Group();parent.add(g);g.position.set(x,y,z);groups.push(g);return g;}
  function material(c,metal=false){
    const k='royal-mat-'+c+'-'+metal;
    if(!b.materials.has(k)){
      const m=metal?new THREE.MeshStandardMaterial({color:c,metalness:c===C.gem?.22:.58,roughness:.32,
        emissive:c===C.gem?0x071d43:0x000000}):
        new THREE.MeshToonMaterial({color:c,gradientMap:royalRamp(b)});
      b.materials.set(k,m);
    }
    return b.materials.get(k);
  }
  function mesh(p,geo,c,metal=false){const m=new THREE.Mesh(geo,material(c,metal));m.castShadow=true;p.add(m);return m;}
  function oval(p,c,x,y,z,sx,sy,sz,metal=false){
    const m=mesh(p,b.geo('royal-sphere',()=>new THREE.SphereGeometry(1,20,14)),c,metal);
    m.position.set(x,y,z);m.scale.set(sx,sy,sz);return m;
  }
  function tube(p,c,x,y,z,top,bottom,h,depth=1,metal=false,n=24){
    const key='royal-tube-'+[top,bottom,h,n].join('-');
    const m=mesh(p,b.geo(key,()=>new THREE.CylinderGeometry(top,bottom,h,n)),c,metal);
    m.position.set(x,y,z);m.scale.z=depth;return m;
  }
  function line(p,points,r,c,metal=false){
    const curve=new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v)));
    return mesh(p,new THREE.TubeGeometry(curve,Math.max(8,points.length*3),r,6,false),c,metal);
  }
  function jewel(p,x,y,z,r){
    const m=mesh(p,b.geo('royal-jewel',()=>new THREE.OctahedronGeometry(1)),C.gem,true);
    m.position.set(x,y,z);m.scale.set(r,r*1.45,r*.65);return m;
  }
  // A curved, tapered plate rather than a scaled sphere. The raised centre
  // catches a single graphic highlight under the directional light.
  function crestPlate(p,c,x,y,z,w,h,depth,metal=true){
    const outline=[[-.5,.38],[0,.5],[.5,.38],[.42,-.13],[0,-.5],[-.42,-.13]];
    const vertices=[0,0,depth],indices=[];
    for(const [a,d] of outline)vertices.push(a*w,d*h,0);
    for(let i=0;i<outline.length;i++)indices.push(0,1+(i+1)%outline.length,1+i);
    const geo=new THREE.BufferGeometry();geo.setIndex(indices);
    geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.computeVertexNormals();
    const m=mesh(p,geo,c,metal);m.position.set(x,y,z);return m;
  }
  // Legs and layered boots.
  const legs=[];
  for(const s of [-1,1]){
    const leg=group(body,s*.083,.75,0);legs.push(leg);
    tube(leg,C.deep,0,-.16,0,.072,.057,.33,.9);
    tube(leg,C.boot,0,-.46,0,.061,.055,.29,.95);
    tube(leg,C.gold,0,-.33,0,.066,.066,.024,.95,true);
    tube(leg,C.navy,0,-.37,0,.067,.064,.06,.95);
    oval(leg,C.boot,0,-.616,.039,.061,.044,.119);
    line(leg,[[s*.04,-.37,.035],[s*.043,-.49,.035],[s*.041,-.57,.046]],.007,C.gold,true);
  }
  // Fitted coat, waist sash, white embroidered placket.
  const coat=(v,a)=>{
    const r=.116+.060*(v*v*(3-2*v));
    return [Math.sin(a)*r,.755+.31*v,Math.cos(a)*r*(.73-.10*v)];
  };
  surface(body,coat,0,1,0,Math.PI*2,C.navy);
  tube(body,C.navy,0,.745,0,.12,.16,.13,.70);
  tube(body,C.gold,0,.778,0,.124,.126,.025,.73,true);
  tube(body,C.deep,0,.801,0,.125,.125,.022,.73);
  oval(body,C.gold,0,.791,.092,.035,.026,.012,true);jewel(body,0,.792,.103,.015);
  if((royal||robe)&&!doomArmor){
  oval(body,C.fur,0,.954,.091,.055,.144,.018);
  for(const s of [-1,1]){
    line(body,[[s*.048,.818,.091],[s*.063,.91,.105],[s*.08,1.024,.096],[s*.068,1.068,.071]],.008,C.gold,true);
    for(let i=0;i<5;i++){
      const y=.85+i*.039;
      line(body,[[s*.062,y,.107],[s*.081,y+.012,.105],[s*.069,y+.027,.105]],.004,C.gold,true);
    }
  }
  for(let i=0;i<5;i++)oval(body,C.gold,0,.845+i*.047,.111,.012,.012,.009,true);
  }else if(armored){
    // Layered cuirass and engraved edges.
    const plate=oval(body,doomArmor?C.armor:C.gold,0,.947,.074,.119,.132,.040,true);
    oval(body,doomArmor?C.armorShade:C.deep,0,.955,.091,.108,.118,.032);
    for(const s of [-1,1]){
      line(body,[[s*.085,1.02,.108],[s*.067,.965,.123],[s*.025,.868,.109]],.006,C.gold,true);
    }
    jewel(body,0,.981,.127,.023);
  }else{
    line(body,[[-.125,1.045,.071],[0,.93,.111],[.104,.81,.076]],.018,C.gold,true);
    jewel(body,0,.944,.122,.018);
  }
  if(robe&&!doomArmor){
    // Full skirt beneath the open blue overskirt.
    tube(body,royal?C.fur:C.deep,.0,.455,0,.12,.295,.57,.77);
    tube(body,C.gold,0,.18,0,.294,.298,.018,.77,true);
    tube(body,C.furShade,0,.15,0,.296,.30,.038,.77);
    const skirt=(v,a)=>{
      const flare=outfit==='winter-court'?.22:outfit==='ashen-sovereign'?.20:.17;
      const r=.13+flare*v,fold=1+.045*v*Math.cos(a*14);
      return [Math.sin(a)*r*fold,.75-.57*v,Math.cos(a)*r*.77*fold];
    };
    surface(body,skirt,.0,1,.40,Math.PI*2-.40,C.blue);
    for(const a of [.40,Math.PI*2-.40])line(body,Array.from({length:12},(_,i)=>skirt(i/11,a)),.009,C.gold,true);
  }else{
    tube(body,C.navy,0,.697,0,.12,.17,.15,.68);
    tube(body,C.gold,0,.626,0,.17,.172,.014,.68,true);
    // Split coat tails over the trousers.
    if(!juggernaut&&!warQueen&&!doomArmor)for(const s of [-1,1]){
      const tail=(v,a)=>{
        const r=.12+.055*v;
        return [s*Math.sin(a)*r,.75-.32*v,Math.cos(a)*r*.72-.012*v];
      };
      surface(body,tail,0,1,.48,1.72,C.blue);
      line(body,Array.from({length:10},(_,i)=>tail(i/9,.48)),.007,C.gold,true);
      line(body,Array.from({length:10},(_,i)=>tail(1,.48+1.24*i/9)),.007,C.gold,true);
    }
  }
  if(doomArmor){
    for(const s of [-1,1]){
      const pauldron=oval(body,C.armor,s*.157,1.035,-.005,.100,.080,.105,true);pauldron.rotation.z=s*.13;
      line(body,[[s*.10,1.07,.045],[s*.16,1.11,.034],[s*.22,1.06,.012]],.009,C.lightGold,true);
    }
    oval(body,C.armorShade,0,.956,.108,.115,.125,.045,true);
    line(body,[[-.085,1.045,.113],[0,.965,.152],[.085,1.045,.113]],.008,C.lightGold,true);
  }
  if(u.type==='king'&&outfit==='ashen-sovereign'){
    for(const s of [-1,1]){
      const pauldron=oval(body,C.deep,s*.165,1.04,-.012,.105,.078,.10,true);pauldron.rotation.z=s*.16;
      b.cone(body,.004,.026,.105,C.deep,s*.205,1.095,-.005,7,.8);
      line(body,[[s*.10,1.03,.09],[s*.04,.96,.134],[0,.91,.14]],.007,C.lightGold,true);
    }
    jewel(body,0,.947,.157,.028);
  }
  if(u.type==='king'&&outfit==='winter-court'){
    for(const s of [-1,1]){
      const furMantle=oval(body,C.fur,s*.155,1.055,-.008,.105,.064,.095);
      furMantle.rotation.z=s*.12;
      for(let i=0;i<3;i++)oval(body,C.furShade,s*(.12+i*.026),1.06,.068,.008,.014,.008);
    }
    jewel(body,0,.977,.136,.027);
  }
  // Broad heraldic forms remain legible at the tactical camera's distance.
  if(royal||armored){
    crestPlate(body,doomArmor?C.armor:C.gold,0,.964,.129,.070,.098,.012);
    jewel(body,0,.966,.145,.018);
  }
  if(!royal&&!juggernaut){
    const heavy=['bastion','siege','breaker','guard','vanguard','lancer'].includes(u.type);
    if(heavy)for(const s of [-1,1]){
      const plate=crestPlate(body,C.gold,s*.168,1.032,.075,.092,.104,.022);
      plate.rotation.z=s*.22;
      const inset=crestPlate(body,C.navy,s*.168,1.035,.082,.065,.075,.019,false);
      inset.rotation.z=s*.22;
    }
    if(['light','dark','oracle','ember'].includes(u.type)){
      for(const s of [-1,1]){
        line(body,[[s*.07,1.075,.075],[s*.115,.965,.094],[s*.105,.835,.077]],.012,C.fur);
        jewel(body,s*.10,.86,.091,.014);
      }
    }
  }
  tube(body,C.skin,0,1.096,0,.055,.059,.105,.88);
  tube(body,C.navy,0,1.081,0,.080,.087,.082,.88);
  tube(body,C.gold,0,1.12,0,.080,.080,.012,.88,true);

  // Open, fluted cape with a fur border and gold piping.
  const cape=group(body,0,1.06,-.045);
  const capeLength=u.type==='king'&&outfit==='ashen-sovereign'?1.13:u.type==='king'&&outfit==='winter-court'?1.04:royal||['phantom','dark','light','herald'].includes(u.type)?.91:.65;
  function capePoint(v,a){
    const r=.19+.20*Math.pow(v,.85), fold=1+.045*v*Math.cos(12*a);
    return [Math.sin(a)*r*fold,-capeLength*v,Math.cos(a)*(.11+.18*v)*fold-.035*v];
  }
  const start=1.12,end=Math.PI*2-start;
  const raised=(v,a)=>{const p=capePoint(v,a);p[0]*=1.018;p[2]*=1.025;return p;};
  if(cloaked){
  surface(cape,capePoint,0,1,start,end,iceQueen?C.deep:C.navy);
  // Pale satin lining is visible inside the open cape.
  surface(cape,(v,a)=>{
    const p=capePoint(v,a);p[0]*=.975;p[2]*=.97;return p;
  },.035,.925,start+.18,end-.18,iceQueen?C.blue:C.furShade);
  surface(cape,raised,.93,1,start,end,C.fur);
  for(const [a,d] of [[start,start+.18],[end-.18,end]]){
    surface(cape,raised,0,1,a,d,C.fur);
    line(cape,Array.from({length:18},(_,i)=>raised(i/17,d===start+.18?d:a)),.008,C.gold,true);
  }
  line(cape,Array.from({length:33},(_,i)=>raised(.93,start+(end-start)*i/32)),.009,C.gold,true);
  // Gold filigree follows the cape, including the back hem.
  for(let i=0;i<15;i++){
    const a=start+.22+i*(end-start-.44)/14;
    const pts=[];
    for(let j=0;j<=12;j++){
      const t=j/12*Math.PI*1.75,rad=.047*(1-j/17);
      const p=capePoint(.865+Math.sin(t)*rad,a+Math.cos(t)*rad*2);
      pts.push([p[0]*1.012,p[1],p[2]*1.035]);
    }
    line(cape,pts,.0055,C.gold,true);
  }
  // Embroidered vines along the borders of the velvet.
  for(const a of [start+.27,end-.27]){
    line(cape,Array.from({length:20},(_,i)=>raised(.10+i*.79/19,a)),.006,C.gold,true);
    for(let i=0;i<6;i++){
      const v=.18+i*.112,pts=[];
      for(let j=0;j<=12;j++){
        const t=j*Math.PI*1.7/12;
        pts.push(raised(v+Math.sin(t)*.031,a+Math.cos(t)*.065));
      }
      line(cape,pts,.0045,C.gold,true);
    }
  }
  // A small embroidered royal device on the back of the mantle.
  const emblem=(dx,v)=>raised(v,Math.PI+dx);
  line(cape,[emblem(0,.38),emblem(0,.49),emblem(0,.62)],.008,C.gold,true);
  for(const s of [-1,1]){
    line(cape,[emblem(0,.52),emblem(s*.10,.43),emblem(s*.17,.46),emblem(s*.10,.51)],.007,C.gold,true);
    line(cape,[emblem(0,.56),emblem(s*.10,.58),emblem(s*.13,.54)],.006,C.gold,true);
  }
  }
  // Ermine mantle over the shoulders.
  const mantle=(v,a)=>{
    const r=.084+.185*Math.sin(v*Math.PI/2);
    return [Math.sin(a)*r,1.145-.155*v+.018*Math.abs(Math.sin(a))*v,Math.cos(a)*r*.68];
  };
  if(royal&&!iceQueen&&!doomArmor){
  surface(body,mantle,0,1,.48,Math.PI*2-.48,C.fur);
  line(body,Array.from({length:33},(_,i)=>mantle(1,.48+(Math.PI*2-.96)*i/32)),.009,C.gold,true);
  for(const s of [-1,1]){
    const fur=oval(body,C.fur,s*.183,1.056,0,.087,.065,.103);
    fur.rotation.z=s*.18;
    const lapel=oval(body,C.fur,s*.121,1.059,.088,.038,.082,.029);
    lapel.rotation.z=s*.58;
    for(let i=0;i<3;i++){
      const spot=oval(body,C.spot,s*(.107+i*.018),1.085-i*.028,.111,.005,.011,.004);
      spot.rotation.z=s*.55;
    }
  }
  if(u.type==='king'&&outfit==='grand-admiral'){
    for(const s of [-1,1]){
      const epaulette=oval(body,C.gold,s*.145,1.025,.015,.068,.023,.060,true);epaulette.rotation.z=s*.12;
      for(let i=0;i<3;i++)line(body,[[s*(.12+i*.018),1.01,.056],[s*(.13+i*.018),.973,.063]],.004,C.lightGold,true);
    }
    for(let i=0;i<4;i++)oval(body,C.gold,-.027+i*.018,.92,.119,.006,.009,.005,true);
    line(body,[[-.07,1.04,.088],[0,.90,.128],[.07,1.04,.088]],.006,C.lightGold,true);
  }
  for(let i=0;i<24;i++){
    const a=.52+i*(Math.PI*2-1.04)/23,p=mantle(.61+(i%2)*.21,a);
    const spot=oval(body,C.spot,p[0]*1.025,p[1]+.006,p[2]*1.045,.008,.018,.007);
    spot.rotation.z=Math.sin(a)*.3;
  }
  for(let i=0;i<9;i++){
    const a=(i-4)*.16;
    oval(body,C.gold,Math.sin(a)*.235,1.038-Math.cos(a)*.019,Math.cos(a)*.16,.014,.014,.012,true);
  }
  jewel(body,0,.998,.173,.026);
  }else{
    for(const s of [-1,1]){
      const padColor=warQueen?(s===-1?C.gold:C.deep):armored?C.gold:C.blue;
      const pad=oval(body,padColor,s*.176,1.047,0,warQueen&&s===-1?.112:.085,warQueen&&s===-1?.076:.058,warQueen&&s===-1?.103:.087,armored);
      pad.rotation.z=s*.20;
      line(body,[[s*.12,1.048,.073],[s*.18,1.035,.086],[s*.245,1.033,.038]],.006,C.gold,true);
      jewel(body,s*.175,1.055,.084,.014);
    }
    if(!armored)tube(body,C.blue,0,1.065,0,.087,.098,.075,.92);
  }
  const arms=[];
  for(const s of [-1,1]){
    const arm=group(body,s*.167,1.035,0);arms.push(arm);
    arm.rotation.z=s*.10;
    oval(arm,C.navy,0,-.035,0,.060,.07,.062);
    tube(arm,C.blue,0,-.143,0,.049,.041,.23,.95);
    const fore=group(arm,0,-.244,0);
    fore.rotation.x=-.24;
    tube(fore,C.navy,0,-.09,0,.046,.04,.19);
    tube(fore,C.gold,0,-.17,0,.047,.047,.025,1,true);
    oval(fore,C.skin,0,-.214,.004,.035,.054,.034);
    if(armored){
      oval(arm,C.gold,0,-.035,0,.064,.074,.069,true);
      tube(fore,C.blue,0,-.08,0,.05,.045,.13);
    }
    if(s===-1&&royal){
      const staff=group(fore,0,-.20,.035);
      staff.rotation.x=.24;staff.rotation.z=.15;
      tube(staff,C.gold,0,.16,0,.012,.014,1.31,1,true,12);
      tube(staff,C.gold,0,.79,0,.031,.023,.065,1,true);
      jewel(staff,0,.86,0,.052);
      for(let i=0;i<4;i++){
        const a=i*Math.PI/2;
        line(staff,[[0,.80,0],[Math.sin(a)*.048,.85,Math.cos(a)*.048],[0,.935,0]],.007,C.gold,true);
      }
      oval(staff,C.gold,0,.94,0,.013,.018,.013,true);
    }
    if(s===-1&&role==='shield'){
      const shield=group(fore,0,-.10,.055);
      const plate=tube(shield,C.gold,0,0,0,.125,.125,.035,1,true,8);
      plate.rotation.x=Math.PI/2;
      const inset=tube(shield,C.navy,0,0,.022,.105,.105,.023,1,false,8);
      inset.rotation.x=Math.PI/2;jewel(shield,0,0,.045,.034);
    }
    if(s===1&&['book','runes','satchel','medical'].includes(role)){
      const caseGroup=group(fore,0,-.14,.052);
      const box=mesh(caseGroup,b.geo('court-book',()=>new THREE.BoxGeometry(.13,.17,.045)),C.gold,true);
      const cover=mesh(caseGroup,b.geo('court-cover',()=>new THREE.BoxGeometry(.116,.153,.05)),C.deep);
      jewel(caseGroup,0,0,.032,.021);
    }
    if(s===1&&role==='banner'){
      const standard=group(fore,0,-.20,.03);
      tube(standard,C.gold,0,.20,0,.012,.012,1.24,1,true);
      const flag=mesh(standard,b.geo('court-banner',()=>new THREE.BoxGeometry(.22,.19,.018)),C.navy);
      flag.position.set(.11,.70,0);jewel(standard,0,.84,0,.024);
    }
    if(s===1&&warQueen){
      const sword=group(fore,.018,-.205,.045);sword.rotation.z=-.42;
      tube(sword,0xb8d4df,0,.40,0,.047,.012,.88,.55,true,8);
      oval(sword,0xe7f6f7,0,.84,0,.017,.028,.014,true);
      tube(sword,C.gem,0,.008,0,.105,.105,.028,1,true,8);
      tube(sword,C.deep,0,-.105,0,.023,.023,.19,1,true,8);
      oval(sword,C.gem,0,-.208,0,.032,.027,.03,true);
    }
  }
  if(doomArmor)for(const arm of arms){
      const bracer=mesh(arm,b.geo('doom-bracer',()=>new THREE.CylinderGeometry(.060,.082,.21,12)),C.armor,true);
    bracer.position.set(0,-.25,.006);
    for(let r=0;r<3;r++)tube(arm,C.lightGold,0,-.19-r*.06,.006,.076-r*.004,.078-r*.004,.012,.94,true,12);
  }
  if(role==='sash'){
    line(body,[[-.13,1.05,.07],[0,.92,.115],[.11,.79,.075]],.025,C.gold,true);
  }
  if(['satchel','medical','swift'].includes(role)){
    const pouch=group(body,.132,.774,-.022);
    const pouchBody=mesh(pouch,b.geo('court-pouch',()=>new THREE.BoxGeometry(.075,.096,.052)),C.boot);
    oval(pouch,C.gold,0,.005,.03,.013,.013,.007,true);
    if(role==='medical'){
      line(pouch,[[-.019,-.012,.029],[.019,-.012,.029]],.006,C.fur);
      line(pouch,[[0,-.031,.029],[0,.007,.029]],.006,C.fur);
    }
  }
  head.position.set(0,1.265,0);
  head.scale.setScalar(juggernaut?1:.82);
  // Tapered jaw and cheek planes.
  const face=(v,a)=>{
    const y=-.145+.29*v;
    const w=.102*Math.pow(Math.sin(Math.PI*(.08+.84*v)),.55)*( .78+.22*Math.min(1,v*3));
    return [Math.sin(a)*w,y,Math.cos(a)*w*1.04+.008];
  };
  surface(head,face,0,1,0,Math.PI*2,C.skin,28,32);
  for(const s of [-1,1]){
    oval(head,C.skin,s*.102,-.015,0,.025,.041,.023);
    // Layered eyes and eyelids on the face.
    const eye=oval(head,0xfff0dd,s*.043,.010,.101,.030,.015,.010);
    eye.rotation.z=s*.12;
    oval(head,C.gem,s*.043,.011,.112,.012,.015,.006);
    oval(head,C.ink,s*.043,.012,.117,.005,.011,.004);
    oval(head,0xfff8ef,s*.039,.019,.121,.004,.005,.003);
    line(head,[[s*.012,.019,.112],[s*.041,.030,.112],[s*.069,.024,.103],[s*.078,.021,.098]],.0035,C.ink);
    line(head,[[s*.015,.052,.108],[s*.043,.060,.105],[s*.073,.050,.098]],.005,C.hairShade);
    if(queen){
      oval(head,C.gold,s*.111,-.049,.006,.012,.015,.012,true);
      jewel(head,s*.112,-.078,.008,.013);
    }
  }
  oval(head,C.skin,0,-.018,.112,.014,.022,.021);
  // Graphic cheek planes and a small nose bridge support the anime face.
  for(const s of [-1,1]){
    const cheek=oval(head,shade(C.skin,0xc36e62,.22),s*.062,-.034,.094,.022,.006,.004);
    cheek.rotation.z=s*.14;
  }
  oval(head,C.skin,0,.002,.107,.010,.027,.012);
  line(head,[[-.020,-.070,.099],[0,-.071,.105],[.020,-.070,.099]],.0025,0xa85f65);
  const hairSwing=group(head,0,.03,-.078);
  // Curved tapered locks, with broad surfaces and fine highlights.
  function lock(p,pts,width,depth,c){
    const curve=new THREE.CatmullRomCurve3(pts.map(v=>new THREE.Vector3(...v)));
    const vertices=[],indices=[];
    const n=16,k=8;
    for(let i=0;i<=n;i++){
      const t=i/n,pt=curve.getPoint(t),tangent=curve.getTangent(t);
      const side=new THREE.Vector3(1,0,0).addScaledVector(tangent,-tangent.x).normalize();
      const normal=new THREE.Vector3().crossVectors(tangent,side).normalize();
      const taper=Math.max(.025,Math.sin(Math.PI*(.12+.88*t))**.6);
      for(let j=0;j<k;j++){
        const a=j*Math.PI*2/k;
        const v=pt.clone().addScaledVector(side,Math.cos(a)*width*taper).addScaledVector(normal,Math.sin(a)*depth*taper);
        vertices.push(v.x,v.y,v.z);
        if(i<n){const m=i*k+j,nn=i*k+(j+1)%k;indices.push(m,nn,m+k,nn,nn+k,m+k);}
      }
    }
    const g=new THREE.BufferGeometry();g.setIndex(indices);g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.computeVertexNormals();
    mesh(p,g,c);
  }
  if(!['greathelm','visor'].includes(headwear)&&!doomArmor){
  oval(head,C.hair,0,.060,-.032,.113,.117,.111);
  for(let i=0;i<11;i++){
    const x=(i-5)*.018,sg=x<-.025?-1:1;
    lock(head,[[x*.7-.018,.125,.033],[x-.012,.093,.098],[x+sg*.015,.054,.105],[x+sg*.027,.018+Math.abs(x+.025)*.30,.094]],.022,.013,i%3?C.hair:C.hairLight);
  }
  for(let i=0;i<5;i++){
    const x=(i-2)*.034;
    lock(head,[[x-.02,.141,-.012],[x-.01,.15,.027],[x,.128,.067],[x+.012,.102,.088]],.007,.004,C.hairLight);
  }
  // Asymmetric locks frame the face and sweep across the temple.
  for(const s of [-1,1]){
    lock(head,[[s*.065,.12,.065],[s*.095,.075,.072],[s*.106,.005,.055],[s*.095,-.075,.043]],.024,.016,C.hairShade);
    lock(head,[[s*.069,.12,.067],[s*.101,.07,.078],[s*.110,.012,.061],[s*.103,-.057,.046]],.015,.012,C.hairLight);
  }
  const length=warQueen?.72:iceQueen?.58:queen||['runes','cloak'].includes(role)?.37:.15;
  for(let i=0;i<13;i++){
    const a=Math.PI*.44+i*Math.PI*1.12/12;
    const x=Math.sin(a)*.092,z=Math.cos(a)*.10;
    lock(hairSwing,[[x*.85,.08,z],[x*1.12,-.04,z-.018],[x*1.15,-length*.65,z-.045],[x*.95,-length,z-.055]],.028,.018,i%3===0?C.hairShade:C.hair);
  }
  }
  if(royal&&!iceQueen&&headwear!=='admiral'&&headwear!=='hood'&&headwear!=='winter-circlet'){
  // Velvet crown, arched gold framework and sapphire jewels.
  tube(head,C.gold,0,.143,0,.109,.108,.036,.91,true);
  tube(head,C.deep,0,.149,0,.110,.110,.016,.92);
  oval(head,C.navy,0,.187,0,.098,.064,.09);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4, sx=Math.sin(a),sz=Math.cos(a);
    line(head,[[sx*.105,.155,sz*.095],[sx*.105,.202,sz*.095],[sx*.065,.241,sz*.058],[0,.25,0]],.008,C.gold,true);
    oval(head,C.lightGold,sx*.106,.161,sz*.096,.014,.016,.014,true);
    const j=mesh(head,b.geo('royal-jewel',()=>new THREE.OctahedronGeometry(1)),C.gem,true);
    j.position.set(sx*.111,.15,sz*.099);j.scale.set(.009,.013,.009);
    oval(head,C.lightGold,sx*.107,.178,sz*.097,.007,.011,.007,true);
  }
  jewel(head,0,.166,.109,.017);
  oval(head,C.gold,0,.255,0,.019,.02,.019,true);
  tube(head,C.gold,0,.28,0,.005,.008,.037,1,true,8);
  oval(head,C.gold,0,.286,0,.019,.006,.009,true);
  }else if(headwear==='admiral'){
    // Structured officer's peaked cap replaces the royal crown for this uniform.
    oval(head,C.deep,0,.137,-.008,.119,.078,.116);
    tube(head,C.deep,0,.119,-.008,.103,.115,.075,.96);
    tube(head,C.gold,0,.087,.025,.124,.124,.018,.96,true);
    oval(head,C.deep,0,.052,.045,.139,.018,.098);
    oval(head,C.gold,0,.156,.087,.036,.017,.012,true);
    jewel(head,0,.159,.101,.012);
  }else if(headwear==='winter-circlet'){
    tube(head,C.fur,0,.143,0,.111,.112,.035,.94,true);
    tube(head,C.deep,0,.151,0,.105,.105,.018,.94);
    for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9,x=Math.sin(a),z=Math.cos(a);
      line(head,[[x*.10,.155,z*.09],[x*.104,.205,z*.092],[x*.07,.235,z*.06],[0,.248,0]],.006,C.lightGold,true);
      if(i%2===0)jewel(head,x*.105,.17,z*.095,.010);
    }
    jewel(head,0,.174,.108,.018);
  }else if(iceQueen){
    // Original winter officer cap with a pale crown, blue band and frost crest.
    oval(head,C.fur,0,.139,-.015,.116,.087,.112);
    tube(head,C.fur,0,.116,-.015,.101,.109,.092,.98);
    oval(head,C.deep,0,.078,.035,.137,.021,.092,true);
    tube(head,C.blue,0,.096,.006,.108,.114,.030,.98);
    line(head,[[0,.082,.124],[0,.126,.132],[0,.153,.121]],.008,C.lightGold,true);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      line(head,[[0,.122,.135],[Math.sin(a)*.028,.122+Math.cos(a)*.028,.132]],.005,C.lightGold,true);
    }
  }else if(headwear==='optic'){
    // Ruby quartz lens in a gold frame, wrapped around the temples.
    oval(head,C.gold,0,.015,.100,.113,.038,.039,true);
    oval(head,0xee302d,0,.016,.126,.099,.023,.025,true);
    line(head,[[-.081,.023,.141],[0,.027,.151],[.081,.023,.141]],.004,0xff9c59,true);
    for(const s of [-1,1]){
      oval(head,C.gold,s*.108,.014,.018,.022,.034,.063,true);
      oval(head,C.deep,s*.120,.014,.025,.009,.020,.029,true);
    }
  }else if(['helm','greathelm','visor'].includes(headwear)){
    oval(head,juggernaut?C.deep:C.gold,0,.084,-.012,.117,.104,.119,true);
    tube(head,C.deep,0,.041,-.012,.11,.112,.029,.99);
    if(headwear!=='helm'){
      const visor=oval(head,C.gold,0,-.014,.060,.107,.105,.071,true);
      line(head,[[-.084,.025,.107],[0,.020,.133],[.084,.025,.107]],.012,C.ink);
      for(const x of [-.054,-.027,0,.027,.054])
        line(head,[[x,-.025,.126],[x,-.062,.112]],.004,C.deep);
    }
    const crest=oval(head,C.navy,0,.175,-.032,.028,.068,.111);
    crest.rotation.x=-.24;
    jewel(head,0,.088,.109,.019);
  }else if(['hood','halo'].includes(headwear)){
    // Rounded hood crown closes over the hairline and top of the skull.
    const hoodCap=oval(head,C.navy,0,.145,-.035,.151,.112,.137);
    hoodCap.material=material(C.navy);
    const hood=(v,a)=>{
      const r=.12+.035*Math.sin(v*Math.PI);
      return [Math.sin(a)*r,.18-.34*v,Math.cos(a)*r-.035];
    };
    surface(head,hood,0,1,.83,Math.PI*2-.83,C.navy);
    for(const a of [.83,Math.PI*2-.83])
      line(head,Array.from({length:12},(_,i)=>hood(i/11,a)),.006,C.gold,true);
    if(headwear==='halo'){
      const halo=mesh(head,new THREE.TorusGeometry(.115,.009,8,32),C.gold,true);
      halo.rotation.x=Math.PI/2;halo.position.y=.215;
    }
  }else{
    tube(head,C.navy,0,.138,-.012,.096,.113,.065,.96);
    tube(head,C.gold,0,.107,-.012,.113,.114,.012,.96,true);
    if(warQueen){
      oval(head,C.deep,0,.145,.09,.044,.032,.019,true);
      jewel(head,0,.145,.112,.023);
    }
    if(headwear==='goggles')for(const s of [-1,1]){
      oval(head,C.gold,s*.049,.113,.091,.039,.034,.019,true);
      oval(head,C.gem,s*.049,.113,.107,.026,.023,.012,true);
    }
    if(headwear==='band')line(head,[[.09,.13,-.07],[.14,.10,-.13],[.17,.03,-.19]],.015,C.navy);
  }
  if(doomArmor){
    // Closed metallic faceplate, narrow eye slits, and engraved mouth vents.
    const mask=oval(head,C.armor,0,-.008,.100,.105,.139,.030,true);mask.rotation.x=-.06;
    oval(head,C.deep,0,.028,.126,.072,.012,.006,true);
    for(const s of [-1,1]){
      line(head,[[s*.012,.055,.119],[s*.044,.069,.112],[s*.078,.047,.099]],.006,C.deep,true);
      line(head,[[s*.016,-.032,.127],[s*.053,-.039,.118]],.004,C.lightGold,true);
      line(head,[[s*.019,-.052,.122],[s*.049,-.056,.115]],.003,C.deep,true);
    }
    line(head,[[0,.056,.128],[0,-.025,.139],[0,-.043,.132]],.006,C.lightGold,true);
    for(let i=0;i<4;i++)line(head,[[-.036+i*.024,-.080,.115],[-.028+i*.024,-.091,.108]],.003,C.deep,true);
  }
  if(u.type==='cyclops'){
    // Cross-body harness, belt pouches and gold boot cuffs.
    line(body,[[-.13,1.055,.071],[-.065,.98,.117],[.03,.89,.12],[.105,.81,.083]],.019,C.gold,true);
    oval(body,C.deep,0,.958,.13,.036,.036,.013,true);
    line(body,[[-.021,.977,.143],[.021,.939,.143]],.005,C.lightGold,true);
    line(body,[[.021,.977,.143],[-.021,.939,.143]],.005,C.lightGold,true);
    for(const s of [-1,1]){
      const pouch=mesh(body,b.geo('cyclops-pouch',()=>new THREE.BoxGeometry(.054,.069,.033)),C.gold);
      pouch.position.set(s*.09,.777,.082);
      tube(legs[s===-1?0:1],C.gold,0,-.355,0,.070,.070,.041,.96,true);
    }
  }
  if(juggernaut){
    body.scale.set(1.65,1.12,1.25);body.position.y=.045;
    oval(body,0x343c48,0,.961,.101,.198,.172,.075,true);
    for(const s of [-1,1]){
      const pec=oval(body,0x4b5663,s*.084,.973,.153,.092,.074,.042,true);
      pec.rotation.z=-s*.16;
    }
    line(body,[[-.16,.89,.128],[0,.925,.179],[.16,.89,.128]],.013,0xd93248,true);
    for(const s of [-1,1]){
      const pauldron=oval(body,C.deep,s*.205,1.043,-.006,.135,.108,.125);
      pauldron.rotation.z=s*.12;
      oval(body,C.gold,s*.205,1.044,.075,.112,.077,.073,true);
      tube(arms[s===-1?0:1],C.deep,0,-.035,0,.086,.09,.125,1.05,true);
    }
    // Broad chest and gauntlets give the Rook a hulking, brawler silhouette.
    for(const s of [-1,1]){
      const muscle=oval(body,C.deep,s*.066,.958,.112,.079,.073,.038);
      muscle.rotation.z=-s*.22;
      line(body,[[s*.012,.995,.145],[s*.075,.966,.151],[s*.117,.924,.138]],.009,0xd93248,true);
    }
    for(const arm of arms)arm.scale.set(1.23,1.12,1.2);
    // Red crossed face straps and oversized dark gauntlets define the masked bruiser.
    line(head,[[-.085,.075,.118],[.082,-.080,.119]],.013,0xd93248,true);
    line(head,[[.085,.075,.118],[-.082,-.080,.119]],.013,0xd93248,true);
    for(const arm of arms)oval(arm,C.deep,0,-.243,.006,.076,.079,.070,true);
  }
  // Batch each rigid group by material to keep the board responsive.
  for(const g of groups)batchRoyal(b,g,u.type);
  b.cone(root,.34,.36,.09,0x142746,0,.05,0,24,.3);
  b.ring(root,.335,.018,u.side?0xdc5158:0xe8bd60,.10);
  root.rotation.y=u.side?0:Math.PI;
  root.userData.type=u.type;
  root.userData.outfit=outfit;
  root.userData.basePalette=C;
  root.userData.parts={body,head,arms,legs,cape,hairSwing,royal,sculpted:true};
  if(royal)applyRoyalAppearance(root,u.appearance);
  return root;
}

function royalRamp(b){
  if(!b.animeRamp){
    b.animeRamp=new THREE.DataTexture(new Uint8Array([65,65,65,255,115,115,115,255,205,205,205,255,255,255,255,255]),4,1,THREE.RGBAFormat);
    b.animeRamp.magFilter=THREE.NearestFilter;b.animeRamp.minFilter=THREE.NearestFilter;b.animeRamp.needsUpdate=true;
  }
  return b.animeRamp;
}
function sculptSurface(parent,fn,v0,v1,a0,a1,color,nv,na,ramp){
  const p=[],idx=[];
  for(let i=0;i<=nv;i++)for(let j=0;j<=na;j++){
    p.push(...fn(v0+(v1-v0)*i/nv,a0+(a1-a0)*j/na));
    if(i<nv&&j<na){const k=i*(na+1)+j;idx.push(k,k+1,k+na+1,k+1,k+na+2,k+na+1);}
  }
  const g=new THREE.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();
  // Surface winding differs between the cape and face, so render both sides.
  const m=new THREE.Mesh(g,new THREE.MeshToonMaterial({color,side:THREE.DoubleSide,gradientMap:ramp}));
  m.castShadow=true;parent.add(m);return m;
}
function batchRoyal(b,g,type){
  const buckets=new Map();
  for(const m of [...g.children]){
    if(!m.isMesh||m.material.side===THREE.DoubleSide)continue;
    m.updateMatrix();
    const key=m.material.uuid;
    if(!buckets.has(key))buckets.set(key,{mat:m.material,positions:[],normals:[]});
    const bucket=buckets.get(key),geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();
    geo.applyMatrix4(m.matrix);
    bucket.positions.push(...geo.attributes.position.array);
    bucket.normals.push(...geo.attributes.normal.array);
    geo.dispose();g.remove(m);
  }
  for(const {mat,positions,normals} of buckets.values()){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    const m=new THREE.Mesh(geo,mat);m.castShadow=true;g.add(m);
  }
}
export function idleRoyal(root,t,weight=1){
  const rates={king:.78,queen:1.1,warqueen:.72,oraclequeen:.92,vanguard:1.4,phantom:.8,bastion:.55,siege:.7,warden:.48,
    light:.88,dark:.76,shield:.8,sapper:1.7,squire:1.2,runner:2,medic:.95,guard:.65,striker:1.5,herald:1.1,
    breaker:1.25,oracle:.84,ember:1.32,lancer:1.45,trickster:1.15,archer:1.05,alchemist:1.55};
  const p=root.userData.parts,phase=t*.001*(rates[root.userData.type]||1);
  const wave=Math.sin(phase*2),flourish=Math.pow(Math.max(0,Math.sin(phase*.85)),10)*weight;
  p.body.position.y=wave*.006*weight;
  p.body.rotation.y=wave*.018*weight;p.body.rotation.x=0;p.body.rotation.z=0;
  p.head.rotation.y=Math.sin(phase*.85)*.10*weight;
  p.head.rotation.z=Math.sin(phase*1.2)*.035*weight;
  p.head.rotation.x=0;
  p.cape.rotation.x=Math.sin(phase*1.7)*.035*weight;
  p.hairSwing.rotation.z=wave*.035*weight;
  p.arms[0].rotation.z=-.10-wave*.012*weight;
  p.arms[1].rotation.z=.10+wave*.018*weight+flourish*.07;
  p.arms[0].rotation.x=wave*.025*weight;
  p.arms[1].rotation.x=-wave*.025*weight;
  switch(root.userData.type){
    case 'vanguard':p.body.rotation.x=flourish*.08;break;
    case 'phantom':p.head.rotation.y-=flourish*.22;break;
    case 'bastion':case 'guard':p.arms[0].rotation.z-=flourish*.10;break;
    case 'siege':p.head.rotation.z-=flourish*.10;break;
    case 'light':case 'medic':p.arms[1].rotation.x-=flourish*.32;break;
    case 'dark':p.arms[0].rotation.z-=flourish*.28;break;
    case 'runner':p.body.rotation.x=wave*.035*weight;break;
    case 'sapper':p.head.rotation.z+=flourish*.13;break;
    case 'striker':p.head.rotation.y+=flourish*.20;break;
    case 'herald':p.arms[1].rotation.z+=flourish*.12;break;
    case 'warden':p.arms[0].rotation.z-=flourish*.18;p.body.rotation.x=wave*.008*weight;break;
    case 'warqueen':p.arms[1].rotation.z+=flourish*.11;p.head.rotation.y-=flourish*.1;break;
    case 'oraclequeen':p.head.rotation.y+=flourish*.08;p.arms[1].rotation.x-=flourish*.10;break;
    case 'king':p.head.rotation.y+=flourish*.09;break;
    case 'queen':p.head.rotation.z+=flourish*.065;break;
    case 'breaker':case 'lancer':p.body.rotation.y+=flourish*.065;break;
    case 'oracle':case 'light':p.head.rotation.x=flourish*.085;break;
    case 'ember':case 'alchemist':p.arms[0].rotation.x-=flourish*.14;break;
    case 'trickster':p.head.rotation.z+=flourish*.12;break;
    case 'archer':p.arms[1].rotation.x-=flourish*.13;break;
    case 'shield':p.arms[0].rotation.x-=flourish*.08;break;
    case 'squire':p.head.rotation.x=flourish*.10;break;
  }
}
