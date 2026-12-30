import * as THREE from './vendor/three.module.js';
import {designs} from './characters.js';
import {DEFAULT_APPEARANCE,normalizeAppearance} from './appearance.js';

// Overhauled faceted low-poly character kit.
// Preserves full API compatibility: royalModel, applyRoyalAppearance, idleRoyal.
const ROYAL_COLORS={navy:0x142c60,blue:0x244b91,deep:0x101e43,gold:0xe0b45d,lightGold:0xffdb83,
  fur:0xf3e9d4,furShade:0xd5c8b6,spot:0x403744,hair:0xd7d9ed,hairShade:0xa2a9ce,
  hairLight:0xf4efff,skin:0xf0c3a9,ink:0x302844,boot:0x27263c,gem:0x2174df,
  armor:0xb9c4cb,armorShade:0x707c84};

const QUEENS=new Set(['queen','warqueen','oraclequeen','pyrequeen']);
const HEAVIES=new Set(['bastion','siege','breaker','bulwark','solstice','citadel','aegis']);
const CASTERS=new Set(['light','dark','oracle','ember','tempest','flux','vesper','alder']);
const KNIGHTS=new Set(['vanguard','lancer','phantom','trickster','duskstep','mirage','valiant','seraph']);

const hairColors={vanguard:0xa84e38,phantom:0x575078,bastion:0x70503a,siege:0x708298,
  light:0xe6c78b,dark:0x82569d,shield:0x855c45,sapper:0xb26c3d,squire:0x795239,
  runner:0x39867e,medic:0xa9c7be,guard:0x514051,striker:0x69764b,herald:0xb67a9e,
  warqueen:0xc57456,oraclequeen:0x91a9d4,bulwark:0x8e795b,breaker:0xa95f44,
  duskstep:0x181c26,mirage:0xc92a38,valiant:0xd9e1ec,vesper:0xe2e6f2,citadel:0xcbd2dc,aegis:0xdde3ee,seraph:0xe1e7f2,alder:0xd9e0ec,
  oracle:0xa4b7aa,ember:0xc27763,lancer:0x8ca6c9,trickster:0x9873b8,archer:0x9c8a5a,alchemist:0x67a896};

const hex=s=>parseInt(s.slice(1),16);
function shade(c,target,amount){return new THREE.Color(c).lerp(new THREE.Color(target),amount).getHex();}

function palette(type,outfit='crown-regalia'){
  if(type==='aegis')return {...ROYAL_COLORS,navy:0x1b3360,blue:0x2f4d80,deep:0x101b33,gold:0xdab25d,fur:0xf2ece0,hair:0xdde3ee,skin:0xf2cbb3,gem:0x2276e6,armor:0x586f91};
  if(type==='seraph')return {...ROYAL_COLORS,navy:0x1b3466,blue:0x325285,deep:0x111c36,gold:0xd9b15c,fur:0xf4efe6,hair:0xe1e7f2,skin:0xf3ceba,gem:0x2478e8,armor:0x5f7699};
  if(type==='alder')return {...ROYAL_COLORS,navy:0x193163,blue:0x2a4f94,deep:0x101c38,gold:0xdfb55f,fur:0xf5efe2,hair:0xd9e0ec,skin:0xf2cdb8,gem:0x257cf0,armor:0xc9d2de};
  if(type==='valiant')return {...ROYAL_COLORS,navy:0x1b3466,blue:0x325285,deep:0x111c36,gold:0xd9b15c,lightGold:0xfae090,fur:0xf4efe6,furShade:0xcfc6b8,hair:0xd9e1ec,hairShade:0x94a2b8,hairLight:0xffffff,skin:0xf0c7ac,boot:0x222938,gem:0x2478e8,armor:0x667c9e,armorShade:0x374761};
  if(type==='vesper')return {...ROYAL_COLORS,navy:0x193163,blue:0x2a4f94,deep:0x101c38,gold:0xdfb55f,lightGold:0xffe296,fur:0xf5efe2,furShade:0xd4cbb8,hair:0xe2e6f2,hairShade:0xa9b4cf,hairLight:0xffffff,skin:0xf3d1be,boot:0x232433,gem:0x257cf0,armor:0xc9d2de,armorShade:0x6e7b8f};
  if(type==='citadel')return {...ROYAL_COLORS,navy:0x1b3360,blue:0x2f4d80,deep:0x101b33,gold:0xdab25d,lightGold:0xfce194,fur:0xf2ece0,furShade:0xcbc2b2,hair:0xcbd2dc,hairShade:0x8894a6,hairLight:0xf4f7fb,skin:0xe7b99c,boot:0x212836,gem:0x2276e6,armor:0x627796,armorShade:0x344359};
  if(type==='pyrequeen')return {...ROYAL_COLORS,navy:0x6e1b24,blue:0xb83227,deep:0x2b0a10,gold:0xe89c3c,lightGold:0xffd466,fur:0xf29f38,furShade:0xc45322,hair:0xd95626,hairShade:0x8c2712,hairLight:0xffbe55,skin:0xeab898,boot:0x3b1016,gem:0xff9b26,armor:0xd97a2b,armorShade:0x6e2412};
  if(type==='tempest')return {...ROYAL_COLORS,navy:0x171a24,blue:0x293042,deep:0x0c0e14,gold:0xd4a942,lightGold:0xf5dc89,fur:0xdce6f2,furShade:0x97a8bd,hair:0xeef4fb,hairShade:0x9fb0c4,hairLight:0xffffff,skin:0x593b2c,boot:0x11141c,gem:0x78c8ff,armor:0xc4a44d,armorShade:0x5e4b1c};
  if(type==='flux')return {...ROYAL_COLORS,navy:0x24223d,blue:0x3a3563,deep:0x121021,gold:0xd9829c,lightGold:0xffb8cf,fur:0x7a432e,furShade:0x4a2518,hair:0x2b211e,hairShade:0x140f0d,hairLight:0x5e463e,skin:0xcfa082,boot:0x1c1929,gem:0xff5ca8,armor:0x6e3d2b,armorShade:0x381d14};
  if(type==='king'){
    const looks={
      'crown-regalia':{navy:0x142c60,blue:0x244b91,deep:0x101e43,fur:0xf3e9d4,furShade:0xd5c8b6,gold:0xe0b45d,lightGold:0xffdb83,hair:0xd7d9ed,hairShade:0xa2a9ce,hairLight:0xf4efff,skin:0xf0c3a9,gem:0x2174df,armor:0xb9c4cb,armorShade:0x707c84},
      'emerald-marshal':{navy:0x244b35,blue:0x39754e,deep:0x162b20,fur:0xd8ded0,furShade:0xb2bbaa,gold:0xd9b55f,lightGold:0xf2d98b,hair:0xc8c6b4,hairShade:0x8c9584,hairLight:0xf2edda,skin:0xf0c3a9,gem:0x52c48c,armor:0xb9c4cb,armorShade:0x65737b},
      'grand-admiral':{navy:0xeaf0f6,blue:0x7b9fc7,deep:0x162b70,fur:0xffffff,furShade:0xbcc8d8,gold:0xd9a838,lightGold:0xf7d868,hair:0x1b1c22,hairShade:0x0d0e12,hairLight:0x353844,skin:0xd9a585,gem:0x4ba3ff,armor:0xc5d2e0,armorShade:0x6f8196},
      'ashen-sovereign':{navy:0x1b1724,blue:0x332b42,deep:0x0c0910,fur:0xd9d2bd,furShade:0x8f856e,gold:0xb89c4f,lightGold:0xe8ce7a,hair:0xe8e8f0,hairShade:0xa4a4b8,hairLight:0xffffff,skin:0xece6e4,gem:0xd92638,armor:0x2f283b,armorShade:0x14101a},
      'winter-court':{navy:0x0f2768,blue:0x1d47b0,deep:0x071029,fur:0x8f825b,furShade:0x574c33,gold:0xc99c42,lightGold:0xf2cd74,hair:0xd8dce0,hairShade:0x9aa4ae,hairLight:0xffffff,skin:0x8ba7b8,gem:0xd93226,armor:0xcfdce6,armorShade:0x7b8c9a}
    };
    return {...ROYAL_COLORS,...(looks[outfit]||looks['crown-regalia'])};
  }
  if(type==='warqueen')return {...ROYAL_COLORS,
    navy:0x9e2a24,blue:0xc83b32,deep:0x1b3742,gold:0xd8dfe6,lightGold:0xf5f8fb,
    fur:0x254954,furShade:0x162d34,hair:0x1b2126,hairShade:0x0e1216,
    hairLight:0x3c4952,skin:0xd89f82,boot:0x1d3b46,gem:0xd62839};
  if(type==='oraclequeen')return {...ROYAL_COLORS,
    navy:0xf2f5f9,blue:0x2b4b7c,deep:0x141923,gold:0xd9e4ee,lightGold:0xffffff,
    fur:0x202530,furShade:0x12161f,hair:0x66b3e8,hairShade:0x3976ab,
    hairLight:0xb8e6ff,skin:0xf3e4dc,boot:0xf4f7fb,gem:0x4aa8ff};
  if(type==='duskstep')return {...ROYAL_COLORS,
    navy:0x3e1d4a,blue:0x5e2d70,deep:0x160c1f,gold:0xe39d42,lightGold:0xffc978,
    fur:0xe8e0d0,furShade:0xb8ae9c,hair:0x191224,hairShade:0x0d0914,hairLight:0x493566,
    skin:0x2d2542,boot:0x160c1f,gem:0xffb84d,armor:0xcfd6de,armorShade:0x6e7885};
  if(type==='mirage')return {...ROYAL_COLORS,
    navy:0x2a2338,blue:0x423657,deep:0x15111c,gold:0xd8dde3,lightGold:0xffffff,
    fur:0xeee9de,furShade:0xbfb7a6,hair:0xd96b43,hairShade:0x8f3a1d,hairLight:0xff9c73,
    skin:0x48968a,boot:0x1b1624,gem:0x9be3c2,armor:0xc9d2da,armorShade:0x6d7782};
  if(type==='solstice')return {...ROYAL_COLORS,
    navy:0x1b4d54,blue:0x2b7078,deep:0x102428,gold:0xd97b38,lightGold:0xffab6b,
    fur:0xf2e6d0,furShade:0xc4b59c,hair:0x2e211a,hairShade:0x1a120e,hairLight:0x5c3e2f,
    skin:0xd9a082,boot:0x102428,gem:0xffa62b,armor:0xd97b38,armorShade:0x8c471b
  };
  if(type==='bastion')return {...ROYAL_COLORS,
    navy:0x7d161d,blue:0xa82029,deep:0x3b090d,gold:0xb8242e,lightGold:0xe64550,
    fur:0x521015,furShade:0x2c070a,hair:0x631117,hairShade:0x36070a,hairLight:0xb82c36,
    skin:0x5c1419,boot:0x4a0c11,gem:0xff2e44,armor:0x8c1921,armorShade:0x38080c
  };
  if(type==='siege')return {...ROYAL_COLORS,
    navy:0x1d3448,blue:0x2e536e,deep:0x111722,gold:0xd8dde3,lightGold:0xf4f7fa,
    fur:0xd8dde3,furShade:0x9aa6b2,hair:0x141820,hairShade:0x090b0f,hairLight:0x2d3542,
    skin:0x6e4732,boot:0xd8dde3,gem:0x2b5f7a,armor:0xd8dde3,armorShade:0x7e8c99
  };
  if(type==='bulwark')return {...ROYAL_COLORS,
    navy:0x2b3036,blue:0x424a54,deep:0x171a1e,gold:0xc49a3c,lightGold:0xf0ca6e,
    fur:0x5a4c3e,furShade:0x362d24,hair:0x2b3036,hairShade:0x171a1e,hairLight:0x555e69,
    skin:0xcfa082,boot:0x1e2226,gem:0xff8f26,armor:0x5a636e,armorShade:0x2d3238
  };
  if(type==='breaker')return {...ROYAL_COLORS,
    navy:0x2b2d2f,blue:0x404447,deep:0x191b1d,gold:0x8c969e,lightGold:0xc2ccd4,
    fur:0x6a9e3b,furShade:0x3e661e,hair:0x242628,hairShade:0x121314,hairLight:0x52575c,
    skin:0xd9a282,boot:0x292b2e,gem:0x76d636,armor:0x757f87,armorShade:0x3c4247
  };
  if(type==='king'||QUEENS.has(type))return ROYAL_COLORS;
  const [metal,cloth,skin]=designs[type]||designs.king;
  const base=hex(cloth),mHex=hex(metal),hair=hairColors[type]||0x5e4a3d;
  return {...ROYAL_COLORS,
    navy:base,
    blue:shade(base,0xffffff,.16),
    deep:shade(base,0x10101e,.50),
    gold:mHex,
    lightGold:shade(mHex,0xfff2c2,.38),
    skin:hex(skin),
    hair,
    hairShade:shade(hair,0x251f33,.38),
    hairLight:shade(hair,0xffffff,.32),
    fur:shade(base,0xf5ece0,.62),
    furShade:shade(base,0xc5b8aa,.55),
    gem:shade(base,0x70beff,.55),
    armor:shade(mHex,0xcbd4dc,.45),
    armorShade:shade(mHex,0x2c323b,.45)
  };
}

// Each royal gets its own cloned materials so live edits never bleed across units.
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
      const original=o.material,h=original.color.getHex();
      if(!channels.has(h))return;
      if(!copies.has(original)){
        const mat=original.clone();
        copies.set(original,mat);
        bindings.push({mat,hex:h,channel:channels.get(h)});
      }
      o.material=copies.get(original);
    });
    root.royalColorBindings=bindings;
  }
  const a=normalizeAppearance(appearance),n=k=>parseInt(a[k].slice(1),16);
  const original=Object.keys(DEFAULT_APPEARANCE).every(k=>a[k]===DEFAULT_APPEARANCE[k]);
  const replacements=new Map([
    [C.navy,n('color1')],[C.blue,shade(n('color1'),0xffffff,.16)],
    [C.deep,shade(n('color1'),0x10101e,.50)],[C.gem,shade(n('color1'),0x70beff,.55)],
    [C.fur,n('color2')],[C.furShade,shade(n('color2'),0x302844,.22)],
    [C.hair,n('hair')],[C.hairShade,shade(n('hair'),0x302844,.36)],
    [C.hairLight,shade(n('hair'),0xffffff,.40)],
    [C.gold,n('color3')],[C.lightGold,shade(n('color3'),0xfff2c2,.38)],
    [C.boot,shade(n('color1'),0x090d15,.44)],[C.spot,shade(n('color1'),0x090d15,.55)],[C.ink,shade(n('color1'),0x090d15,.62)],
    [C.skin,n('skin')],
    ...(root.userData.outfit==='emerald-marshal'?[[C.armor,n('color4')],[C.armorShade,shade(n('color4'),0x15191d,.48)]]:[])
  ]);
  for(const {mat,hex:h,channel} of root.royalColorBindings){
    mat.color.setHex(original||a[channel]===DEFAULT_APPEARANCE[channel]?h:(replacements.get(h)??h));
  }
}

export function royalModel(b,u){
  const queen=QUEENS.has(u.type);
  const warQueen=u.type==='warqueen';
  const iceQueen=u.type==='oraclequeen';
  const isKing=u.type==='king';
  const outfit=isKing?(u.outfit||'crown-regalia'):'crown-regalia';
  const royal=(queen||isKing)&&!warQueen;
  const isHeavy=HEAVIES.has(u.type);
  const isCaster=CASTERS.has(u.type);
  const isKnight=KNIGHTS.has(u.type);
  const juggernaut=u.type==='bulwark';
  const doomArmor=isKing&&outfit==='emerald-marshal';
  const ashenKing=isKing&&outfit==='ashen-sovereign';
  const winterKing=isKing&&outfit==='winter-court';
  const admiralKing=isKing&&outfit==='grand-admiral';
  const C=palette(u.type,outfit);
  const role=(designs[u.type]||designs.king)[4];

  const root=new THREE.Group(),body=new THREE.Group(),head=new THREE.Group();
  root.add(body);body.add(head);
  const groups=[body,head];

  function group(parent,x=0,y=0,z=0){
    const g=new THREE.Group();parent.add(g);g.position.set(x,y,z);groups.push(g);return g;
  }
  function material(c,metal=false,emissive=false){
    const k='royal-v2-'+c+'-'+metal+'-'+emissive;
    if(!b.materials.has(k)){
      const m=metal
        ?new THREE.MeshStandardMaterial({
          color:c,
          metalness:c===C.gem?.28:.68,
          roughness:c===C.gem?.24:.38,
          flatShading:true,
          emissive:emissive||c===C.gem?shade(c,0x000000,.55):0x000000,
          emissiveIntensity:emissive||c===C.gem?.45:0
        })
        :new THREE.MeshToonMaterial({color:c,gradientMap:royalRamp(b)});
      b.materials.set(k,m);
    }
    return b.materials.get(k);
  }
  function mesh(p,geo,c,metal=false,emissive=false){
    const m=new THREE.Mesh(geo,material(c,metal,emissive));m.castShadow=true;m.receiveShadow=true;p.add(m);return m;
  }
  function poly(p,c,x,y,z,sx,sy,sz,metal=false,emissive=false){
    const m=mesh(p,b.geo('rv2-ico',()=>{
      const g=new THREE.IcosahedronGeometry(1,1).toNonIndexed();g.computeVertexNormals();return g;
    }),c,metal,emissive);
    m.position.set(x,y,z);m.scale.set(sx,sy,sz);return m;
  }
  function cyl(p,c,x,y,z,top,bot,h,depth=1,metal=false,n=8){
    const k='rv2-cyl-'+[top.toFixed(3),bot.toFixed(3),h.toFixed(3),n].join('-');
    const m=mesh(p,b.geo(k,()=>new THREE.CylinderGeometry(top,bot,h,n)),c,metal);
    m.position.set(x,y,z);m.scale.z=depth;return m;
  }
  function box(p,c,x,y,z,w,h,d,metal=false){
    const k='rv2-box-'+[w.toFixed(3),h.toFixed(3),d.toFixed(3)].join('-');
    const m=mesh(p,b.geo(k,()=>new THREE.BoxGeometry(w,h,d)),c,metal);
    m.position.set(x,y,z);return m;
  }
  function cone(p,c,x,y,z,r,h,n=6,metal=false){
    const k='rv2-cone-'+[r.toFixed(3),h.toFixed(3),n].join('-');
    const m=mesh(p,b.geo(k,()=>new THREE.ConeGeometry(r,h,n)),c,metal);
    m.position.set(x,y,z);return m;
  }
  function tubeLine(p,pts,r,c,metal=false){
    const curve=new THREE.CatmullRomCurve3(pts.map(v=>new THREE.Vector3(...v)));
    return mesh(p,new THREE.TubeGeometry(curve,Math.max(4,pts.length*2),r,5,false),c,metal);
  }
  function gem(p,x,y,z,r,c=C.gem){
    const m=mesh(p,b.geo('rv2-gem',()=>new THREE.OctahedronGeometry(1,0)),c,true,true);
    m.position.set(x,y,z);m.scale.set(r,r*1.45,r*.65);return m;
  }
  function shieldPlate(p,c,x,y,z,w,h,depth,metal=true){
    const outline=[[-.5,.38],[0,.5],[.5,.38],[.44,-.14],[0,-.5],[-.44,-.14]];
    const verts=[0,0,depth],idx=[];
    for(const [a,d] of outline)verts.push(a*w,d*h,0);
    for(let i=0;i<outline.length;i++)idx.push(0,1+(i+1)%outline.length,1+i);
    const geo=new THREE.BufferGeometry();
    geo.setIndex(idx);
    geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    geo.computeVertexNormals();
    const m=mesh(p,geo,c,metal);m.position.set(x,y,z);return m;
  }
  function surface(parent,fn,v0,v1,a0,a1,color,nv=5,na=10){
    return sculptSurface(parent,fn,v0,v1,a0,a1,color,nv,na,royalRamp(b));
  }

  // Scale profile per archetype for strong tactical readability.
  const bodyW=1;
  const bodyH=1;

  // 1. LEGS & ARMORED BOOTS
  const legs=[];
  for(const s of [-1,1]){
    const leg=group(body,s*(.088*bodyW),.74,0);legs.push(leg);
    cyl(leg,C.deep,0,-.15,0,.072,.058,.32,.92,false,7);
    // Knee guard
    shieldPlate(leg,doomArmor?C.armor:C.gold,0,-.30,.048,.075,.072,.025,true);
    // Boot shaft & cuff
    cyl(leg,C.boot,0,-.45,0,.066,.056,.30,.98,false,7);
    cyl(leg,isHeavy||doomArmor?C.armor:C.gold,0,-.32,0,.072,.070,.028,.98,true,7);
    // Foot base + metallic toe cap
    poly(leg,C.boot,0,-.615,.038,.062,.044,.122);
    poly(leg,doomArmor?C.armor:C.gold,0,-.625,.102,.046,.026,.042,true);
    if(iceQueen){
      cyl(leg,C.boot,0,-.22,0,.076,.066,.50,.98,false,8);
      cyl(leg,C.deep,0,-.015,0,.078,.078,.032,.98,false,8);
    }
  }

  // 2. HEROIC TAPERED TORSO
  const torsoFn=(v,a)=>{
    const waist=.105*bodyW;
    const chest=.182*bodyW;
    const r=waist+(chest-waist)*Math.pow(v,.72);
    return [Math.sin(a)*r,.74+.34*v,Math.cos(a)*r*(.74-.08*v)];
  };
  surface(body,torsoFn,0,1,0,Math.PI*2,C.navy,5,10);

  // Sculpted Waist Belt & Buckle
  cyl(body,C.deep,0,.785,0,.124*bodyW,.132*bodyW,.052,.78,false,8);
  cyl(body,C.gold,0,.785,0,.128*bodyW,.130*bodyW,.018,.80,true,8);
  shieldPlate(body,doomArmor?C.armor:C.gold,0,.785,.104*bodyW,.068,.060,.018,true);
  gem(body,0,.785,.122*bodyW,.016);

  // Lower Garment (Robe vs. Armored Tassets vs. Split Coat Tails)
  const useRobe=(queen&&!warQueen)||isCaster||winterKing;
  if(useRobe&&!doomArmor){
    cyl(body,royal||isCaster?C.fur:C.deep,0,.44,0,.128*bodyW,.285*bodyW,.58,.80,false,10);
    cyl(body,C.gold,0,.17,0,.288*bodyW,.294*bodyW,.024,.80,true,10);
    const overSkirt=(v,a)=>{
      const r=(.135+.165*v)*bodyW,fold=1+.05*v*Math.cos(a*10);
      return [Math.sin(a)*r*fold,.74-.54*v,Math.cos(a)*r*.80*fold];
    };
    surface(body,overSkirt,0,1,.45,Math.PI*2-.45,C.blue,5,10);
    for(const a of [.45,Math.PI*2-.45]){
      tubeLine(body,Array.from({length:8},(_,i)=>overSkirt(i/7,a)),.009,C.gold,true);
    }
  }else{
    // Layered Armored Tassets / Coat Tails
    cyl(body,C.navy,0,.69,0,.122*bodyW,.168*bodyW,.14,.74,false,8);
    cyl(body,C.gold,0,.622,0,.169*bodyW,.172*bodyW,.016,.74,true,8);
    for(const s of [-1,1]){
      const tasset=shieldPlate(body,doomArmor?C.armor:isHeavy?C.deep:C.blue,s*.095*bodyW,.63,.065,.11,.22,.022,doomArmor||isHeavy);
      tasset.rotation.z=s*.16;
      tasset.rotation.x=-.14;
      tubeLine(body,[[s*.095*bodyW,.72,.085],[s*.095*bodyW,.54,.11]],.006,C.gold,true);
    }
    // Front Royal Tabard
    const tabColor=ashenKing?C.deep:doomArmor?C.navy:royal?C.blue:C.fur;
    shieldPlate(body,tabColor,0,.58,.115,.115,.30,.016,false);
    shieldPlate(body,C.gold,0,.58,.125,.055,.22,.010,true);
  }

  // Chest Cuirass / Royal Placket
  if(doomArmor||ashenKing||(isHeavy&&!['citadel','aegis'].includes(u.type))||warQueen){
    const plateCol=doomArmor?C.armor:ashenKing?0x2e2f38:C.deep;
    const trimCol=ashenKing?C.lightGold:C.gold;
    const cuirass=shieldPlate(body,plateCol,0,.955,.108*bodyW,.225*bodyW,.225,.046,true);
    for(const s of [-1,1]){
      const pec=poly(body,shade(plateCol,0xffffff,.08),s*.068*bodyW,.975,.118*bodyW,.068,.062,.038,true);
      pec.rotation.z=-s*.18;
      tubeLine(body,[[s*.11*bodyW,1.03,.11],[s*.06*bodyW,.93,.155*bodyW],[0,.86,.145*bodyW]],.007,trimCol,true);
    }
    if(warQueen){
      const wLeft=box(body,C.gold,-.062,.985,.138,.115,.065,.032,true);wLeft.rotation.z=-.36;
      const wRight=box(body,C.gold,.062,.985,.138,.115,.065,.032,true);wRight.rotation.z=.36;
    }
    gem(body,0,.975,.162*bodyW,.024);
  }else if(royal||admiralKing){
    // Embroidered royal front placket + buttons
    shieldPlate(body,admiralKing?C.deep:C.fur,0,.95,.116*bodyW,.115,.22,.024,false);
    for(let i=0;i<4;i++){
      poly(body,C.gold,0,.85+i*.055,.142*bodyW,.013,.013,.010,true);
    }
    for(const s of [-1,1]){
      tubeLine(body,[[s*.062*bodyW,.83,.115],[s*.075*bodyW,.96,.132],[s*.09*bodyW,1.06,.115]],.008,C.gold,true);
    }
    gem(body,0,.985,.148*bodyW,.020);
  }else{
    // Diagonal Sash & Crest
    tubeLine(body,[[-.13*bodyW,1.05,.09],[0,.92,.135*bodyW],[.11*bodyW,.81,.09]],.018,C.gold,true);
    shieldPlate(body,C.gold,0,.95,.128*bodyW,.095,.115,.020,true);
    gem(body,0,.95,.148*bodyW,.016);
  }

  if(warQueen){
    for(const s of [-1,1]){
      const drape=shieldPlate(body,C.fur,s*.12,.56,.135,.09,.38,.025,false);
      drape.rotation.z=s*.24;drape.rotation.x=-.22;
    }
  }

  if(isKing){
    // King's fixed regalia signature: paired mantle clasps, a connected chain,
    // and a crown-shaped chest badge. Outfit palettes recolor these together.
    for(const s of [-1,1]){
      poly(body,C.gold,s*.145,1.075,.105,.035,.035,.028,true);
      gem(body,s*.145,1.075,.132,.010,C.gem);
    }
    tubeLine(body,[[-.145,1.075,.112],[0,1.015,.138],[.145,1.075,.112]],.006,C.lightGold,true);
    shieldPlate(body,C.gold,0,.965,.158,.050,.064,.015,true);
    for(const s of [-1,1]){
      const point=cone(body,C.lightGold,s*.024,1.015,.157,.012,.045,4,true);
      point.rotation.z=-s*.18;
    }
    gem(body,0,.966,.178,.012,C.gem);
  }

  // Neck Collar
  cyl(body,C.skin,0,1.105,0,.054,.058,.095,.90,false,7);
  cyl(body,C.navy,0,1.09,0,.084,.092,.075,.90,false,8);
  cyl(body,C.gold,0,1.125,0,.085,.085,.014,.90,true,8);

  // 3. MANTLE, PAULDRONS & CAPE
  const cape=group(body,0,1.07,-.055);
  const hasCape=!juggernaut&&!admiralKing&&(royal||isCaster||isKnight||ashenKing||winterKing||['armor','cloak','banner'].includes(role));
  if(hasCape){
    const capeLen=ashenKing?1.16:winterKing?1.04:royal?.94:isKnight?.76:.68;
    const capeFn=(v,a)=>{
      const r=(.18+.22*Math.pow(v,.85))*bodyW;
      const fold=1+.055*v*Math.cos(a*10);
      return [Math.sin(a)*r*fold,-capeLen*v,Math.cos(a)*(.12+.18*v)*fold-.045*v];
    };
    const start=1.18,end=Math.PI*2-start;
    surface(cape,capeFn,0,1,start,end,iceQueen||ashenKing?C.deep:C.navy,5,10);
    // Inner lining
    surface(cape,(v,a)=>{
      const p=capeFn(v,a);return [p[0]*.96,p[1],p[2]*.96];
    },.05,.92,start+.16,end-.16,iceQueen?C.blue:ashenKing?C.navy:C.furShade,4,8);
    // Fur hem & Gold border piping
    if(!ashenKing){
      surface(cape,(v,a)=>{const p=capeFn(v,a);return [p[0]*1.03,p[1],p[2]*1.03];},.90,1,start,end,C.fur,2,8);
    }
    tubeLine(cape,Array.from({length:16},(_,i)=>{const p=capeFn(.90,start+(end-start)*i/15);return [p[0]*1.03,p[1],p[2]*1.03];}),.009,C.gold,true);
    // Back heraldic emblem
    const em=(dx,v)=>{const p=capeFn(v,Math.PI+dx);return [p[0]*1.04,p[1],p[2]*1.04];};
    tubeLine(cape,[em(0,.35),em(0,.62)],.009,C.gold,true);
    tubeLine(cape,[em(-.14,.44),em(0,.52),em(.14,.44)],.008,C.gold,true);
    if(iceQueen){
      cape.scale.set(1.24,1.08,1.15);
      for(const s of [-1,1]){
        const trim=cone(cape,C.fur,s*.24,-.56,-.06,.058,.86,5,false);
        trim.rotation.z=s*.14;
      }
    }
  }

  // Shoulders / Pauldrons / Ermine Mantle
  if(royal&&!iceQueen&&!doomArmor&&!ashenKing){
    const mantleFn=(v,a)=>{
      const r=.088+.195*Math.sin(v*Math.PI/2);
      return [Math.sin(a)*r,1.145-.15*v,Math.cos(a)*r*.70];
    };
    surface(body,mantleFn,0,1,.46,Math.PI*2-.46,C.fur,3,10);
    tubeLine(body,Array.from({length:16},(_,i)=>mantleFn(1,.46+(Math.PI*2-.92)*i/15)),.009,C.gold,true);
    for(const s of [-1,1]){
      poly(body,C.fur,s*.185,1.055,0,.09,.066,.105);
      for(let i=0;i<3;i++){
        poly(body,C.spot,s*(.12+i*.028),1.05,.105-i*.012,.007,.015,.006);
      }
    }
  }else{
    if(!['citadel','aegis'].includes(u.type)){
      for(const s of [-1,1]){
        const pCol=doomArmor?C.armor:ashenKing?C.deep:warQueen?(s===-1?C.gold:C.deep):isHeavy?C.deep:C.gold;
        const p=poly(body,pCol,s*(.182*bodyW),1.048,0,isHeavy?.125:.096,isHeavy?.095:.072,isHeavy?.115:.096,true);
        p.rotation.z=s*.22;
        if(isHeavy||ashenKing){
          const spike=cone(body,C.gold,s*(.22*bodyW),1.135,0,.028,.16,5,true);
          spike.rotation.z=-s*.52;
        }
        tubeLine(body,[[s*.12*bodyW,1.05,.075],[s*.20*bodyW,1.05,.09],[s*.245*bodyW,1.02,.03]],.007,C.lightGold,true);
      }
    }
  }

  // Grand Admiral Epaulettes
  if(admiralKing){
    for(const s of [-1,1]){
      const ep=box(body,C.gold,s*.19,1.075,0,.11,.028,.085,true);
      ep.rotation.z=s*.15;
    }
  }

  // 4. ARMS, GAUNTLETS & SIGNATURE WEAPONS
  const arms=[],handAnchors=[];
  for(const s of [-1,1]){
    const arm=group(body,s*(.175*bodyW),1.035,0);arms.push(arm);
    arm.rotation.z=s*.12;
    poly(arm,C.navy,0,-.03,0,.062,.072,.064);
    cyl(arm,C.blue,0,-.14,0,.050,.042,.22,.96,false,7);
    const fore=group(arm,0,-.24,0);
    fore.rotation.x=-.26;
    const bracerCol=doomArmor?C.armor:isHeavy||ashenKing||warQueen?C.deep:C.navy;
    cyl(fore,bracerCol,0,-.09,0,.048,.042,.18,1,doomArmor||isHeavy,7);
    cyl(fore,warQueen?C.fur:C.gold,0,-.17,0,.050,.050,.026,1,true,7);
    poly(fore,C.skin,0,-.218,.005,.036,.052,.035);
    const hand=group(fore,0,-.218,.005);handAnchors.push(hand);

    // Signature Weapons & Props
    if(s===-1&&royal&&!ashenKing&&!iceQueen){
      // Royal Scepter / Staff
      const staff=group(hand,0,0,.035);
      staff.rotation.x=.26;staff.rotation.z=.14;
      const metalCol=winterKing?C.lightGold:C.gold;
      cyl(staff,metalCol,0,.18,0,.013,.015,1.34,1,true,8);
      cyl(staff,metalCol,0,.82,0,.034,.024,.068,1,true,8);
      gem(staff,0,.91,0,winterKing?.058:.048);
      for(let i=0;i<4;i++){
        const a=i*Math.PI/2;
        tubeLine(staff,[[0,.83,0],[Math.sin(a)*.058,.89,Math.cos(a)*.058],[0,.99,0]],.008,metalCol,true);
      }
    }
    // Ashen Sovereign's greatsword is assembled in the outfit pass below.
    if(s===-1&&(role==='shield'||u.type==='shield'||u.type==='guard'||u.type==='bastion')){
      const sh=group(hand,-.02,0,.065);
      shieldPlate(sh,C.gold,0,0,0,.24,.34,.035,true);
      shieldPlate(sh,C.navy,0,0,.018,.18,.26,.022,false);
      gem(sh,0,.02,.038,.032);
      cyl(sh,C.deep,0,0,-.055,.018,.018,.16,1,false,6);
    }
    if(s===1&&warQueen){
      const cleaver=group(hand,-.045,0,.05);cleaver.rotation.z=-.28;cleaver.rotation.x=.12;
      box(cleaver,C.gold,0,.46,0,.135,.76,.032,true);
      box(cleaver,C.gem,.052,.46,.018,.022,.72,.012,true);
      box(cleaver,C.deep,0,.065,0,.18,.034,.052,true);
      cyl(cleaver,C.fur,0,-.045,0,.024,.024,.20,1,false,6);
      gem(cleaver,0,-.16,0,.022,C.gem);
    }else if(s===1&&iceQueen){
      const rapier=group(hand,-.045,0,.045);rapier.rotation.z=-.20;rapier.rotation.x=.16;
      const bellGuard=cyl(rapier,C.gold,0,.065,0,.085,.065,.032,1,true,10);bellGuard.rotation.x=Math.PI/2;
      cyl(rapier,0xe6f2fa,0,.445,0,.016,.026,.72,.35,true,6);
      cyl(rapier,C.deep,0,-.035,0,.022,.022,.18,1,false,6);
      gem(rapier,0,-.14,0,.018,C.gold);
    }else if(s===1&&(u.type==='vanguard'||u.type==='lancer'||u.type==='striker')){
      // Longsword / Lance
      const bladeLen=u.type==='lancer'?1.18:.92;
      const sw=group(hand,.015,0,.042);sw.rotation.z=-.36;sw.rotation.x=.14;
      cyl(sw,0xcad8e2,0,bladeLen*.43,0,.028,.012,bladeLen*.82,.48,true,6);
      box(sw,C.gold,0,.045,0,.18,.028,.042,true);
      cyl(sw,C.deep,0,-.065,0,.022,.022,.15,1,false,6);
      gem(sw,0,-.15,0,.026);
    }
    if(s===1&&(isCaster||['book','runes','medical'].includes(role))){
      // Floating Arcane Tome / Medical Kit
      const bk=group(hand,.045,.025,.055);
      box(bk,C.gold,0,0,0,.14,.18,.045,true);
      box(bk,C.deep,0,0,.008,.122,.16,.050,false);
      gem(bk,0,0,.038,.022);
    }
    if(s===1&&u.type==='herald'){
      const st=group(hand,0,0,.035);
      cyl(st,C.gold,0,.64,0,.013,.014,1.28,1,true,6);
      const flag=box(st,C.navy,.12,1.06,0,.24,.20,.016,false);
      gem(st,0,1.22,0,.026);
    }
  }

  // Heavy back silhouettes for Rooks
  const backRig=group(body,0,.98,-.13);
  if(u.type==='bastion'||u.type==='bulwark'){
    box(backRig,C.deep,0,.04,0,juggernaut?.34:.28,juggernaut?.40:.32,.12,true);
    for(const s of [-1,1]){
      const fin=cone(backRig,C.gold,s*.15,.22,0,.042,.20,5,true);
      fin.rotation.z=-s*.32;
    }
  }else if(u.type==='siege'){
    const cannon=cyl(backRig,C.gold,0,.08,-.04,.065,.072,.38,1,true,8);
    cannon.rotation.x=Math.PI/2;
  }

  // 5. SCULPTED HEAD, EYES & ARCHETYPE HEADGEAR
  head.position.set(0,1.275*bodyH,0);
  head.scale.setScalar(juggernaut?.96:.84);

  const faceFn=(v,a)=>{
    const y=-.145+.29*v;
    const w=.104*Math.pow(Math.sin(Math.PI*(.08+.84*v)),.52)*(.78+.22*Math.min(1,v*3));
    return [Math.sin(a)*w,y,Math.cos(a)*w*1.04+.008];
  };
  surface(head,faceFn,0,1,0,Math.PI*2,C.skin,6,10);

  // Clean stylized anime eyes (hidden for closed helmets)
  const closedHelm=doomArmor||(!['citadel','aegis'].includes(u.type)&&['greathelm','visor'].includes((designs[u.type]||[])[3]));
  if(!closedHelm){
    for(const s of [-1,1]){
      poly(head,0xfff4e6,s*.044,.012,.103,.030,.016,.010);
      poly(head,C.gem,s*.044,.012,.113,.013,.015,.006,true,true);
      poly(head,C.ink,s*.044,.012,.118,.006,.011,.004);
      tubeLine(head,[[s*.015,.026,.113],[s*.044,.034,.114],[s*.073,.024,.103]],.004,C.ink);
      tubeLine(head,[[s*.016,.056,.109],[s*.045,.064,.106],[s*.075,.052,.098]],.005,C.hairShade);
    }
    poly(head,C.skin,0,-.016,.113,.013,.020,.020);
  }

  // Flowing hair base
  const hairSwing=group(head,0,.02,-.075);
  if(!closedHelm){
    poly(head,C.hair,0,.062,-.028,.116,.118,.112);
    for(let i=-2;i<=2;i++){
      const bang=cone(head,i%2?C.hairLight:C.hair,i*.036,.085,.088,.026,.11,5,false);
      bang.rotation.x=Math.PI+.22;
      bang.rotation.z=-i*.12;
    }
    if(iceQueen){
      for(const s of [-1,1]){
        const lock=cone(head,C.hair,s*.115,-.34,-.035,.052,.78,5,false);
        lock.rotation.x=Math.PI;lock.rotation.z=s*.12;
        tubeLine(head,[[s*.095,-.06,.01],[s*.12,-.30,.015],[s*.105,-.55,-.005]],.005,C.hairLight,false);
      }
    }else{
      const hairLen=warQueen?.62:queen?.36:.18;
      const hFall=cone(hairSwing,C.hair,0,-hairLen*.45,-.015,.108,hairLen,6,false);
      hFall.rotation.x=Math.PI;
      if(warQueen)for(const s of [-1,1]){
        const wave=cone(head,C.hair,s*.115,-.20,.015,.055,.58,5,false);
        wave.rotation.x=Math.PI;wave.rotation.z=s*.18;
      }
    }
  }

  // Headgear per role / King outfit
  if(isKing&&outfit==='crown-regalia'||queen&&!iceQueen&&!warQueen){
    cyl(head,C.gold,0,.145,0,.112,.108,.042,.92,true,8);
    poly(head,C.navy,0,.185,0,.096,.056,.090);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,sx=Math.sin(a),sz=Math.cos(a);
      tubeLine(head,[[sx*.106,.155,sz*.096],[sx*.075,.235,sz*.068],[0,.252,0]],.008,C.gold,true);
      if(i%2===0)gem(head,sx*.112,.152,sz*.100,.012);
    }
    gem(head,0,.168,.114,.018);
    poly(head,C.gold,0,.258,0,.020,.022,.020,true);
  }else if(admiralKing){
    // Replaced by the white Admiral Justice coat pass below.
  }else if(iceQueen){
    // Crisp white officer cap, charcoal visor and steel insignia.
    cyl(head,C.navy,0,.135,-.01,.126,.114,.072,.98,false,8);
    box(head,C.deep,0,.095,.082,.165,.036,.078,true);
    gem(head,0,.122,.118,.016,C.gold);
  }else if(warQueen){
    // A compact steel tiara with a prominent crimson star-gem.
    cyl(head,C.gold,0,.135,.01,.112,.108,.024,.94,true,8);
    gem(head,0,.146,.116,.018,C.gem);
  }else if(doomArmor){
    // Faceted Doom-style iron mask & hood
    shieldPlate(head,C.armor,0,.008,.112,.21,.25,.045,true);
    box(head,C.deep,0,.032,.136,.15,.022,.016,true);
    const hood=cone(head,C.blue,0,.155,-.02,.185,.28,6,false);
    hood.rotation.x=-.12;
  }else if(ashenKing){
    // Replaced by the dark-fantasy face, crown, and sword pass below.
  }else if(winterKing){
    // Winter Court crown and beard are built together in the outfit pass below.
  }else if(u.type==='solstice'){
    // Glowing ruby optic visor
    cyl(head,C.gold,0,.02,.108,.112,.112,.042,.42,true,8);
    // A single continuous red visor is assembled in the Solstice override pass.
  }else if(isHeavy&&!['citadel','aegis'].includes(u.type)){
    // Greathelm / Bastion crenellations
    poly(head,C.deep,0,.02,0,.128,.148,.122,true);
    box(head,C.gold,0,.028,.125,.16,.024,.018,true);
    if(u.type==='bastion'){
      for(let i=-1;i<=1;i++)box(head,C.gold,i*.07,.165,.02,.045,.07,.07,true);
    }else if(u.type==='bulwark'){
      tubeLine(head,[[-.09,.09,.122],[.09,-.07,.122]],.014,0xd93248,true);
      tubeLine(head,[[.09,.09,.122],[-.09,-.07,.122]],.014,0xd93248,true);
    }
  }else if(isCaster){
    // Floating geometric halo behind head
    const halo=mesh(head,b.geo('rv2-halo',()=>new THREE.TorusGeometry(.145,.014,5,12)),C.lightGold,true,true);
    halo.rotation.x=Math.PI/2;halo.position.set(0,.24,-.02);
    if(u.type==='dark'||u.type==='ember'){
      for(const s of [-1,1]){
        const h=cone(head,C.gold,s*.095,.19,-.01,.026,.18,5,true);
        h.rotation.z=-s*.42;
      }
    }
  }else if(isKnight){
    // Swept knight crest / hood
    const crest=cone(head,u.type==='phantom'?C.deep:C.gold,0,.22,-.02,.038,.26,5,true);
    crest.rotation.x=-.35;
  }else{
    // Clean pawn caps / helmets
    cyl(head,C.navy,0,.125,-.01,.112,.118,.075,.96,false,7);
    cyl(head,C.gold,0,.095,-.01,.120,.120,.018,.96,true,7);
  }

  if(u.type==='king'&&outfit==='grand-admiral'){
    shieldPlate(body,C.blue,0,.92,.125,.21,.27,.024,false);
    shieldPlate(body,C.deep,0,1.03,.132,.105,.12,.018,false);
    const tie=cone(body,C.gold,0,.935,.152,.024,.16,4,true);tie.rotation.z=Math.PI;
    for(let i=0;i<4;i++)poly(body,C.deep,0,.80+i*.038,.145,.008,.008,.006);
    cyl(body,C.navy,0,1.135,-.025,.165,.14,.14,.85,false,8);
    const justiceCape=cone(body,C.navy,0,.62,-.14,.34,1.02,7,false);justiceCape.scale.z=.42;
    for(const s of [-1,1]){
      const ep=box(body,C.gold,s*.205,1.095,-.005,.13,.032,.105,true);ep.rotation.z=s*.22;
      for(let f=-2;f<=2;f++)cyl(body,C.lightGold,s*.265,1.035,f*.02,.008,.010,.085,1,true,5);
      poly(head,C.hair,s*.105,.015,-.015,.055,.072,.068);
    }
    const sleepMask=box(head,C.deep,0,.098,.088,.155,.048,.036,true);
    for(const s of [-1,1])poly(head,C.gem,s*.038,.098,.108,.024,.016,.008,true,true);
  }

  if(u.type==='king'&&outfit==='ashen-sovereign'){
    for(const s of [-1,1]){
      const sideLock=cone(head,C.hair,s*.105,-.10,.02,.042,.34,5,false);
      sideLock.rotation.x=Math.PI;sideLock.rotation.z=s*.14;
    }
    cyl(head,C.deep,0,.13,.01,.118,.112,.045,.92,true,8);
    for(const [i,a] of [.28,-.28,.72,-.72].entries()){
      const h=i<2?.38:.28,horn=cone(head,C.deep,Math.sin(a)*.11,.16+h*.42,.02,.026,h,5,true);
      horn.rotation.z=-a*.45;
    }
    gem(head,0,.14,.122,.024,C.gem);
    for(const s of [-1,1])poly(body,C.fur,s*.175,1.04,.01,.125,.085,.12);
    poly(body,0xf4f0e4,0,1.01,.135,.075,.085,.045);
    gem(body,0,1.06,.165,.024,C.gold);
    for(const s of [-1,1]){
      const big=s===-1?1.25:1;
      const pauldron=poly(body,C.navy,s*.21,1.06,0,.125*big,.09*big,.115*big,true);pauldron.rotation.z=s*.26;
      const sp1=cone(body,C.deep,s*.24*big,1.18*big,0,.032,.30*big,5,true);sp1.rotation.z=-s*.55;
      const sp2=cone(body,C.deep,s*.28*big,1.10,-.02,.024,.22*big,5,true);sp2.rotation.z=-s*.95;
    }
    for(let i=-2;i<=2;i++)cyl(body,C.gold,i*.062,.785,.128-Math.abs(i)*.014,.024,.024,.014,1,true,8).rotation.x=Math.PI/2;
    const sw=group(handAnchors[0],-.02,0,.06);sw.rotation.z=1.05;sw.rotation.x=.25;
    cyl(sw,C.deep,0,.50,0,.038,.014,1.05,.42,true,6);
    box(sw,C.gold,0,0,0,.22,.032,.048,true);
    cyl(sw,C.deep,0,-.08,0,.018,.018,.16,1,false,6);
    gem(sw,0,.28,.022,.024,C.gem);gem(sw,0,.56,.018,.018,C.gem);
  }

  if(u.type==='king'&&outfit==='emerald-marshal'){
    const claspL=poly(body,C.gold,-.105,1.045,.118,.044,.044,.044,true);
    const claspR=poly(body,C.gold,.105,1.045,.118,.044,.044,.044,true);
    claspL.castShadow=claspR.castShadow=true;
    const chainPts=[];
    for(let i=0;i<=8;i++){
      const t=i/8,x=-.105+t*.21,sag=Math.sin(t*Math.PI)*.055;
      chainPts.push([x,1.042-sag,.138+Math.sin(t*Math.PI)*.02]);
    }
    tubeLine(body,chainPts,.008,C.lightGold,true);

    cyl(body,C.navy,0,.72,0,.145,.215,.26,.86);
    cyl(body,0x5b3a24,0,.785,0,.142,.146,.042,.88);
    const buckle=mesh(body,b.geo('doom-buckle',()=>new THREE.BoxGeometry(.068,.052,.024)),C.gold,true);
    buckle.position.set(0,.785,.126);
    const pouch=mesh(body,b.geo('doom-pouch',()=>new THREE.BoxGeometry(.085,.105,.055)),0x6b442a);
    pouch.position.set(-.145,.745,.065);pouch.rotation.z=.18;

    const silver=C.armor||0xc8d0d8,silverDark=C.armorShade||0x737e88;
    for(const arm of arms){
      poly(arm,silver,0,-.035,0,.068,.076,.072,true);
      for(let r=0;r<3;r++)cyl(arm,r%2?silverDark:silver,0,-.10-r*.045,0,.056,.052,.038,1,true,8);
      const bracer=cyl(arm,silver,0,-.34,.005,.058,.076,.18,1,true,8);bracer.rotation.x=-.24;
    }
    for(const leg of legs){
      cyl(leg,silver,0,-.46,0,.072,.062,.28,.98,true,8);
      poly(leg,silverDark,0,-.31,.035,.055,.052,.045,true);
    }

    const mask=mesh(head,b.geo('doom-faceplate',()=>new THREE.ConeGeometry(.118,.23,5)),silver,true);
    mask.position.set(0,-.015,.118);mask.rotation.x=Math.PI/2;
    poly(head,0x1b1e26,0,.025,.145,.088,.016,.012,true);
    for(const s of [-1,1])tubeLine(head,[[s*.018,.026,.155],[s*.056,.032,.142]],.006,0xd9483b,true);
    for(let i=-2;i<=2;i++)tubeLine(head,[[i*.018,-.055,.152],[i*.018,-.095,.136]],.005,0x1b1e26,true);
    const hoodShell=mesh(head,b.geo('doom-hood-shell',()=>new THREE.ConeGeometry(.185,.30,6)),C.navy);
    hoodShell.position.set(0,.11,-.025);hoodShell.rotation.x=-.18;
    cape.scale.set(1.22,1.05,1.18);
  }

  if(u.type==='king'&&outfit==='winter-court'){
    for(const s of [-1,1]){
      const shFur=poly(body,C.fur,s*.21,1.09,-.02,.14,.11,.13);
      shFur.rotation.z=s*.28;
      for(let i=0;i<2;i++){
        const mx=s*(.165+i*.025),my=1.02-i*.09;
        cyl(body,C.gold,mx,my,.105,.036,.036,.018,1,true,8).rotation.x=Math.PI/2;
        gem(body,mx,my,.118,.012,C.lightGold);
      }
    }
    cape.scale.set(1.38,1.12,1.25);

    const beardMain=cone(head,C.hair,0,-.52,.125,.20,.92,7,false);beardMain.rotation.x=Math.PI;
    const beardShadeL=cone(head,C.hairShade,-.09,-.46,.10,.13,.78,6,false);
    beardShadeL.rotation.x=Math.PI;beardShadeL.rotation.z=-.14;
    const beardShadeR=cone(head,C.hairShade,.09,-.46,.10,.13,.78,6,false);
    beardShadeR.rotation.x=Math.PI;beardShadeR.rotation.z=.14;
    const beardRidge=cone(head,C.hairLight,0,-.40,.175,.09,.62,5,false);beardRidge.rotation.x=Math.PI;

    const nose=cone(head,C.skin,0,-.028,.145,.018,.105,5,false);nose.rotation.x=Math.PI*.92;
    cyl(head,C.gold,0,.145,0,.118,.112,.042,.94,true,8);
    const peakPositions=[0,.55,-.55,1.15,-1.15,Math.PI];
    peakPositions.forEach((a,i)=>{
      const h=i===0?.24:i<=2?.17:.13;
      const sp=cone(head,C.gold,Math.sin(a)*.106,.165+h*.45,Math.cos(a)*.102,.028,h,4,true);
      sp.rotation.z=-Math.sin(a)*.18;
    });
    gem(head,0,.178,.125,.026,C.gem);

    tubeLine(body,[[-.17,.96,.12],[.02,.72,.165],[.165,.94,.115]],.007,C.armor,true);
    tubeLine(body,[[-.185,.88,.11],[-.04,.58,.195],[.14,.42,.18]],.007,C.armor,true);

    const iceSpire=group(handAnchors[0],-.02,0,.06);
    iceSpire.rotation.z=.26;iceSpire.rotation.x=.18;
    cone(iceSpire,0xe8f6ff,0,.34,0,.055,.86,5,true);
    const iceBase=cone(iceSpire,0x99d6ff,.015,.10,.01,.072,.42,5,true);
    iceBase.rotation.x=Math.PI;
  }

  // Batch rigid static meshes by material for smooth frame rates.
  if(u.type==='solstice'){
    // Classic 90s X-strap, belt pouches, gold gauntlets/boots & ruby visor
    tubeLine(body,[[-.13,1.055,.08],[-.04,1.015,.135],[-.04,.80,.122]],.022,C.gold,true);
    cyl(body,C.gold,-.04,1.01,.142,.042,.042,.02,1,true,10).rotation.x=Math.PI/2;
    gem(body,-.04,1.01,.155,.018,C.gem);
    cyl(body,C.gold,0,.785,0,.135,.138,.055,.82,true,8);
    gem(body,0,.785,.126,.02,C.gem);
    for(const arm of arms){
      cyl(arm,C.gold,0,-.34,.005,.058,.054,.15,1,true,8);
      poly(arm,C.gold,0,-.455,.006,.042,.052,.038,true);
    }
    for(const leg of legs){
      cyl(leg,C.gold,0,-.46,0,.074,.064,.30,.98,true,8);
      tubeLine(leg,[[-.065,-.20,.02],[.065,-.20,.02]],.014,C.gold,true);
    }
    box(head,C.deep,0,.02,.126,.198,.044,.034,true);
    box(head,C.gem,0,.02,.148,.182,.026,.018,true);
  }
  if(u.type==='bastion'){
    // Crimson gothic knight: hooked helm crest, layered shoulder spikes & dark glow
    const helm=cone(head,C.navy,0,.03,.02,.135,.22,6,true);helm.rotation.x=-.15;
    const hook=cone(head,C.gold,0,.25,-.02,.032,.24,5,true);hook.rotation.x=-.55;
    for(const s of [-1,1]){
      const pauldron=poly(body,C.navy,s*.20,1.06,0,.13,.10,.12,true);pauldron.rotation.z=s*.25;
      const wing=cone(body,C.gold,s*.24,1.18,-.02,.034,.22,4,true);wing.rotation.z=-s*.65;
      const bracer=cyl(arms[s===-1?0:1],C.navy,0,-.32,.005,.064,.054,.19,1,true,7);
      const spike=cone(arms[s===-1?0:1],C.gold,s*.075,-.31,0,.02,.14,4,true);spike.rotation.z=-s*1.1;
    }
    gem(body,0,.96,.15,.024,C.gem);
  }
  if(u.type==='siege'){
    // Battlement castle Rook: crenelated collar, gauntlets, flag helm & tower mace
    for(let i=-3;i<=3;i++){
      const a=i*.42;
      box(body,C.fur,Math.sin(a)*.18,1.08,Math.cos(a)*.14,.065,.085,.065,true);
    }
    for(const arm of arms){
      cyl(arm,C.fur,0,-.33,.005,.082,.072,.20,1,true,7);
      poly(arm,C.deep,0,-.455,.006,.048,.055,.044);
    }
    for(const leg of legs)cyl(leg,C.fur,0,-.45,0,.080,.070,.30,.98,true,7);
    cyl(head,C.fur,0,.14,0,.126,.12,.065,.96,true,8);
    const flag=box(head,C.blue,-.08,.24,-.02,.14,.075,.014,false);
    const mace=group(arms[1],.02,-.24,.05);mace.rotation.z=-.45;
    cyl(mace,C.deep,0,.25,0,.022,.022,.78,1,true,6);
    cyl(mace,C.fur,0,.62,0,.095,.105,.18,1,true,8);
  }
  if(u.type==='bulwark'){
    // Bulwark dome helm, crimson X-strap & thick red-rimmed gauntlets
    const dome=poly(head,C.navy,0,.035,.01,.155,.155,.15,true);
    tubeLine(head,[[-.115,.115,.125],[.115,-.095,.125]],.022,C.gold,true);
    tubeLine(head,[[.115,.115,.125],[-.115,-.095,.125]],.022,C.gold,true);
    tubeLine(body,[[-.15,1.06,.09],[.12,.86,.13]],.024,C.gold,true);
    tubeLine(body,[[.15,1.06,.09],[-.12,.86,.13]],.024,C.gold,true);
    for(const arm of arms){
      arm.scale.set(1.26,1.14,1.22);
      cyl(arm,C.navy,0,-.34,.005,.082,.076,.18,1,true,8);
      cyl(arm,C.gold,0,-.27,.005,.088,.086,.026,1,true,8);
      cyl(arm,C.gold,0,-.41,.005,.084,.082,.022,1,true,8);
    }
    for(const leg of legs)cyl(leg,C.gold,0,-.52,.01,.078,.070,.22,.98,true,8);
  }
  if(u.type==='breaker'){
    // Bane-style mask, harness straps, armored belt canisters & venom tubes
    box(head,C.fur,0,-.03,.112,.14,.11,.05,true);
    for(const s of [-1,1]){
      tubeLine(body,[[s*.08,1.12,.09],[s*.11,.80,.12]],.024,C.armor,true);
      const tube=tubeLine(body,[[s*.17,1.06,-.02],[s*.26,1.18,-.06],[s*.24,.94,-.08],[s*.21,.76,.02]],.011,C.fur,true);
      cyl(arms[s===-1?0:1],C.armor,0,-.33,.005,.074,.066,.18,1,true,8);
      cyl(body,C.fur,s*.11,.785,.122,.022,.022,.09,1,true,6);
    }
    cyl(body,C.armor,0,.785,0,.145,.148,.062,.86,true,8);
    for(const leg of legs)box(leg,C.armor,0,-.36,.045,.095,.16,.065,true);
  }
  if(u.type==='duskstep'){
    // Crimson high collar over a compact indigo suit; keep the agile knight frame.
    for(const s of [-1,1]){
      const collar=shieldPlate(body,C.navy,s*.15,1.075,.035,.21,.095,.024,false);
      collar.rotation.z=s*.28;collar.rotation.x=-.30;
      cyl(arms[s===-1?0:1],C.fur,0,-.34,.005,.052,.048,.17,1,false,7);
      cyl(arms[s===-1?0:1],C.navy,0,-.25,.005,.058,.052,.032,1,false,7);
      const ear=cone(head,C.skin,s*.128,.012,-.012,.024,.10,4,false);ear.rotation.z=-s*1.25;
    }
    shieldPlate(body,C.navy,0,.92,.128,.14,.24,.022,false);
    // Segmented tail and unmistakable spade tip extend the silhouette behind him.
    tubeLine(backRig,[[0,-.12,-.02],[-.14,-.10,-.13],[-.22,.06,-.18],[-.18,.23,-.12]],.018,C.skin,false);
    const tip=cone(backRig,C.skin,-.18,.28,-.11,.055,.115,4,false);tip.rotation.z=-.65;
    for(let i=-2;i<=2;i++){
      const spike=cone(head,i%2?C.hair:C.hairLight,i*.034,.145,.01,.026,.12,5,false);
      spike.rotation.z=-i*.18;
    }
    // Both blades attach at the hands by their grips, with the hilts below the blades.
    for(const s of [-1,1]){
      const sword=group(handAnchors[s===-1?0:1],0,-.012,.035);
      sword.rotation.z=-s*.40;sword.rotation.x=.08;
      cyl(sword,C.deep,0,-.085,0,.018,.018,.14,1,false,6);
      box(sword,C.gold,0,-.015,0,.105,.018,.028,true);
      const blade=box(sword,C.armor,0,.205,0,.038,.40,.018,true);blade.rotation.z=s*.12;
      const edge=box(sword,C.gold,s*.026,.205,.012,.009,.37,.008,true);edge.rotation.z=s*.12;
    }
  }
  if(u.type==='mirage'){
    // High pale collar, red bobbed locks and a small silver forehead marker.
    cyl(body,C.fur,0,1.115,0,.078,.086,.064,1,false,8);
    poly(head,C.armor,0,.082,.118,.024,.026,.018,true);
    for(const s of [-1,1]){
      const lock=cone(head,C.hair,s*.102,-.06,.025,.046,.24,5,false);
      lock.rotation.x=Math.PI;lock.rotation.z=s*.12;
      cyl(arms[s===-1?0:1],C.fur,0,-.34,.005,.048,.043,.17,1,false,7);
    }
    shieldPlate(body,C.navy,0,.52,.115,.15,.48,.016,false);
    // Silver skull-like belt studs are stylized to read clearly at board scale.
    for(let i=-2;i<=2;i++){
      poly(body,C.armor,i*.056,.785,.124-Math.abs(i)*.012,.026,.028,.024,true);
    }
    // Twin compact sidearms are fixed to the palms, not the forearm sides.
    for(const s of [-1,1]){
      const gun=group(handAnchors[s===-1?0:1],0,-.005,.042);gun.rotation.x=-.2;
      box(gun,C.deep,0,.075,0,.042,.16,.05,true);
      box(gun,C.armor,0,.14,.004,.052,.06,.055,true);
      box(gun,C.gold,0,.005,0,.065,.022,.06,true);
    }
  }
  // Broader silhouettes for the armored rook variants; Solstice keeps the agile base proportions.
  const bulkScale={bastion:[1.12,1.02,1.10],siege:[1.10,1.02,1.12],bulwark:[1.16,1.02,1.14],breaker:[1.14,1.02,1.14]}[u.type];
  if(bulkScale){
    body.scale.set(bulkScale[0],bulkScale[1],bulkScale[2]);
    const armWidth={bastion:1.10,siege:1.12,bulwark:1.05,breaker:1.12}[u.type];
    for(const arm of arms){arm.scale.x*=armWidth;arm.scale.z*=armWidth;}
    const legWidth={bastion:1.07,siege:1.08,bulwark:1.10,breaker:1.10}[u.type];
    for(const leg of legs){leg.scale.x*=legWidth;leg.scale.z*=legWidth;}
  }

  if(u.type==='pyrequeen'){
    shieldPlate(body,C.gold,0,.96,.138,.17,.16,.024,true);
    gem(body,0,.96,.158,.024,C.gem);
    tubeLine(body,[[-.14,.80,.10],[0,.75,.14],[.14,.80,.10]],.022,C.lightGold,true);
    cape.scale.set(1.28,1.12,1.20);
    for(const s of [-1,1]){
      const wing=cone(backRig,C.fur,s*.18,.18,-.04,.07,.48,5,true);wing.rotation.z=-s*.55;
      const lock=cone(head,C.hairLight,s*.12,-.18,-.02,.055,.52,5,true);lock.rotation.x=Math.PI;lock.rotation.z=s*.26;
    }
  }
  if(u.type==='tempest'){
    cyl(body,C.gold,0,1.115,0,.086,.092,.024,1,true,10);
    gem(body,0,1.03,.145,.020,C.gem);cape.scale.set(1.22,1.06,1.14);
    const halo=group(head,0,.22,-.04);
    mesh(halo,b.geo('rv2-storm-halo',()=>new THREE.TorusGeometry(.13,.012,5,12)),C.gold,true);
    for(const s of [-1,1]){
      const crest=cone(head,C.lightGold,s*.10,.23,-.02,.026,.19,5,true);crest.rotation.z=-s*.32;
      const lock=cone(head,C.hair,s*.115,-.32,-.03,.052,.72,5,false);lock.rotation.x=Math.PI;
    }
  }
  if(u.type==='flux'){
    for(const s of [-1,1]){
      const panel=shieldPlate(body,C.fur,s*.15,.72,.04,.16,.58,.020,false);panel.rotation.z=s*.16;
    }
    cyl(body,C.gold,0,.785,0,.134,.138,.044,.84,true,8);gem(body,0,.785,.126,.020,C.gem);
    gem(head,0,.11,.12,.022,C.gem);
  }

  if(u.type==='valiant'){
    shieldPlate(body,C.armor,0,.955,.118,.24,.235,.046,true);
    cyl(body,C.armor,0,1.085,0,.095,.105,.048,.92,true,8);
    cyl(body,C.gold,0,1.11,0,.098,.098,.014,.92,true,8);gem(body,0,.985,.170,.022,C.gem);
    for(const side of [-1,1]){tubeLine(body,[[side*.12,1.03,.11],[side*.055,.92,.158],[0,.86,.15]],.008,C.gold,true);
      const pauldron=poly(body,C.armor,side*.205,1.06,0,.128,.098,.118,true);pauldron.rotation.z=side*.24;
      cyl(body,C.gold,side*.21,1.025,0,.11,.12,.024,.95,true,8);
      poly(body,C.fur,side*.14,1.085,-.08,.115,.085,.095);
      const cheek=box(head,C.armor,side*.098,-.018,.042,.026,.115,.068,true);cheek.rotation.z=side*.10;
      for(let w=0;w<3;w++){const wing=cone(head,C.hairLight,side*(.128+w*.012),.14+w*.036,-.02,.024,.15-w*.022,4,true);wing.rotation.z=-side*(.52+w*.16);wing.rotation.x=-.28;}
    }
    const mantle=cone(body,C.fur,0,.98,-.10,.26,.34,8,false);mantle.scale.z=.48;
    tubeLine(body,Array.from({length:9},(_,i)=>{const t=i/8;return[-.17+t*.34,1.06-Math.sin(t*Math.PI)*.055,-.155-Math.sin(t*Math.PI)*.025]}),.01,C.gold,true);
    cape.scale.set(1.22,1.08,1.12);
    shieldPlate(body,C.navy,0,.57,.118,.11,.31,.018,false);
    const gs=group(handAnchors[0],-.025,-.02,.04);gs.rotation.z=.08;gs.rotation.x=.06;
    cyl(gs,0x5e3c24,0,.04,0,.018,.018,.22,1,false,6);box(gs,C.gold,0,-.06,0,.28,.032,.042,true);
    cyl(gs,0xc8d4e0,0,-.46,0,.048,.014,.76,.28,true,6);
  }
  if(u.type==='vesper'){
    const robe=(v,a)=>{const r=.134+.175*v,fold=1+.045*v*Math.cos(a*10);return[Math.sin(a)*r*fold,.74-.58*v,Math.cos(a)*r*.82*fold]};
    surface(body,robe,0,1,.42,Math.PI*2-.42,C.navy,5,10);
    for(const side of [-1,1]){shieldPlate(body,C.blue,side*.085,.54,.118,.075,.42,.016,false);tubeLine(body,[[side*.085,.44,.132],[side*.085,.36,.132]],.006,C.gold,true);
      const braid=cone(head,C.hairLight,side*.105,-.16,.018,.038,.42,5,false);braid.rotation.x=Math.PI;
      box(head,C.fur,side*.098,-.20,.058,.038,.44,.012,false);
    }
    const capelet=cone(body,C.fur,0,1.015,0,.275,.21,10,false);capelet.scale.z=.82;
    cyl(head,C.gold,0,.135,0,.122,.116,.042,.95,true,8);
    const mitre=cone(head,C.navy,0,.265,.028,.122,.26,4,false);mitre.rotation.y=Math.PI/4;mitre.scale.z=.65;
    const tome=group(body,0,.89,.175);tome.rotation.x=-.35;tome.rotation.z=.18;
    box(tome,C.gold,0,0,0,.17,.22,.052,true);box(tome,C.fur,0,0,.008,.15,.20,.056,false);gem(tome,0,0,.038,.024,C.gem);
  }
  if(u.type==='citadel'){
    shieldPlate(body,C.armor,0,.955,.118,.245,.235,.048,true);gem(body,0,.98,.172,.024,C.gem);
    for(const side of [-1,1]){cyl(body,C.armor,side*.225,1.07,0,.118,.128,.165,1,true,8);
      for(let m=0;m<5;m++){const a=m*Math.PI*2/5;box(body,C.armor,side*.225+Math.sin(a)*.102,1.168,Math.cos(a)*.102,.042,.048,.042,true);}
      box(body,C.deep,side*.225,1.06,.118,.028,.055,.018,true);cyl(body,C.gold,side*.225,.995,0,.128,.132,.022,1,true,8);
    }
    const beard=cone(head,C.hair,0,-.095,.072,.085,.13,6,false);beard.rotation.x=Math.PI;
    cyl(head,C.armor,0,.10,-.01,.118,.116,.095,.96,true,8);cyl(head,C.gold,0,.155,0,.120,.114,.042,.95,true,8);
    const hb=group(handAnchors[0],-.035,0,.045);hb.rotation.z=.05;cyl(hb,0x6e4b2e,0,.12,0,.018,.020,1.52,1,false,8);
    for(const side of [-1,1]){const blade=shieldPlate(hb,0xc8d4e0,side*.14,.74,0,.22,.32,.022,true);blade.rotation.z=side*.15;}
  }

  // Aegis, Seraph, and Alder have dedicated silhouettes from the supplied designs.
  if(u.type==='aegis'){
    body.scale.set(1.04,1,1.04);
    shieldPlate(body,C.armor,0,.95,.12,.23,.23,.045,true);
    for(const s of [-1,1]){
      const tower=cyl(body,C.armor,s*.22,1.06,0,.11,.12,.15,1,true,8);
      for(let i=0;i<5;i++){const a=i*Math.PI*2/5;box(body,C.armor,s*.22+Math.sin(a)*.09,1.15,Math.cos(a)*.09,.04,.045,.04,true);}
      cyl(body,C.gold,s*.22,.99,0,.12,.125,.02,1,true,8);
    }
    box(body,C.fur,0,.57,.12,.12,.31,.018,false);
    cyl(head,C.armor,0,.10,0,.116,.114,.09,.96,true,8);
    cyl(head,C.gold,0,.15,0,.12,.115,.04,.95,true,8);
    const shield=group(handAnchors[0],-.03,0,.04);shieldPlate(shield,C.armor,0,.06,0,.19,.26,.04,true);gem(shield,0,.06,.04,.02,C.gem);
  }
  if(u.type==='seraph'){
    shieldPlate(body,C.armor,0,.95,.12,.22,.23,.04,true);
    cape.scale.set(1.22,1.08,1.12);
    const tail=cone(hairSwing,C.hair,0,-.28,-.05,.08,.62,7,false);tail.rotation.x=Math.PI+.18;
    cyl(head,C.armor,0,.115,0,.116,.11,.042,.96,true,8);
    cone(head,C.gold,0,.20,.09,.044,.15,4,true);gem(head,0,.145,.114,.018,C.gem);
    for(const s of [-1,1])for(let i=0;i<3;i++){const feather=cone(head,C.hairLight,s*(.125+i*.012),.14+i*.035,-.02,.022,.14-i*.02,4,true);feather.rotation.z=-s*(.5+i*.15);}
    const blade=group(handAnchors[0],-.025,-.02,.04);cyl(blade,0x5e3c24,0,.04,0,.018,.018,.22,1,false,6);box(blade,C.gold,0,-.06,0,.28,.032,.04,true);cyl(blade,C.armor,0,-.46,0,.048,.014,.76,.28,true,6);
  }
  if(u.type==='alder'){
    const robe=(v,a)=>{const r=.13+.17*v;return[Math.sin(a)*r,.74-.58*v,Math.cos(a)*r*.82];};
    surface(body,robe,0,1,.42,Math.PI*2-.42,C.navy,5,10);
    const capelet=cone(body,C.fur,0,1.01,0,.27,.21,10,false);capelet.scale.z=.82;
    for(const s of [-1,1]){shieldPlate(body,C.blue,s*.085,.54,.12,.075,.42,.016,false);box(head,C.fur,s*.07,-.18,.05,.04,.4,.012,false);}
    cyl(head,C.gold,0,.135,0,.122,.116,.042,.95,true,8);
    const mitre=cone(head,C.navy,0,.265,.02,.122,.26,4,false);mitre.rotation.y=Math.PI/4;
    const tome=group(body,0,.89,.175);tome.rotation.x=-.35;box(tome,C.gold,0,0,0,.17,.22,.052,true);box(tome,C.fur,0,0,.01,.15,.20,.056,false);gem(tome,0,0,.038,.024,C.gem);
  }

  for(const g of groups)batchRoyal(b,g,u.type);

  // Board pedestal ring
  b.cone(root,.35,.37,.09,0x142746,0,.048,0,24,.32);
  b.ring(root,.34,.020,u.side?0xdc5158:0xe8bd60,.102);

  root.rotation.y=u.side?0:Math.PI;
  root.userData.type=u.type;
  root.userData.outfit=outfit;
  root.userData.basePalette=C;
  root.userData.parts={body,head,arms,legs,cape,hairSwing,royal,sculpted:true};
  // King outfit palettes are now fixed per skin. Applying a saved appearance
  // here would recolor the live model away from its baked outfit preview.
  if(royal&&!isKing)applyRoyalAppearance(root,u.appearance);
  return root;
}

function royalRamp(b){
  if(!b.animeRamp){
    b.animeRamp=new THREE.DataTexture(new Uint8Array([70,70,70,255,130,130,130,255,215,215,215,255,255,255,255,255]),4,1,THREE.RGBAFormat);
    b.animeRamp.magFilter=THREE.NearestFilter;b.animeRamp.minFilter=THREE.NearestFilter;b.animeRamp.needsUpdate=true;
  }
  return b.animeRamp;
}

function sculptSurface(parent,fn,v0,v1,a0,a1,color,nv,na,ramp){
  nv=Math.min(nv,5);na=Math.min(na,10);
  const p=[],idx=[];
  for(let i=0;i<=nv;i++)for(let j=0;j<=na;j++){
    p.push(...fn(v0+(v1-v0)*i/nv,a0+(a1-a0)*j/na));
    if(i<nv&&j<na){const k=i*(na+1)+j;idx.push(k,k+1,k+na+1,k+1,k+na+2,k+na+1);}
  }
  const indexed=new THREE.BufferGeometry();
  indexed.setIndex(idx);
  indexed.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  const g=indexed.toNonIndexed();
  indexed.dispose();
  g.computeVertexNormals();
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
  const rates={king:.76,queen:1.08,warqueen:.78,oraclequeen:.90,vanguard:1.35,phantom:.85,bastion:.58,siege:.72,bulwark:.50,duskstep:1.55,mirage:1.12,
    light:.86,dark:.78,shield:.82,sapper:1.6,squire:1.2,runner:1.95,medic:.92,guard:.66,striker:1.45,herald:1.08,
    breaker:1.2,valiant:1.25,vesper:.88,citadel:.60,aegis:.64,seraph:1.28,alder:.86,oracle:.82,ember:1.3,lancer:1.4,trickster:1.15,archer:1.05,alchemist:1.5};
  const p=root.userData.parts,phase=t*.001*(rates[root.userData.type]||1);
  const wave=Math.sin(phase*2),breath=Math.sin(phase*1.4);
  const flourish=Math.pow(Math.max(0,Math.sin(phase*.82)),9)*weight;

  p.body.position.y=breath*.007*weight;
  p.body.rotation.y=wave*.020*weight;
  p.body.rotation.x=0;p.body.rotation.z=0;
  p.head.rotation.y=Math.sin(phase*.85)*.11*weight;
  p.head.rotation.z=Math.sin(phase*1.15)*.032*weight;
  p.head.rotation.x=breath*.02*weight;
  p.cape.rotation.x=(.03+Math.sin(phase*1.6)*.04)*weight;
  p.hairSwing.rotation.z=wave*.035*weight;

  p.arms[0].rotation.z=-.12-breath*.015*weight;
  p.arms[1].rotation.z=.12+breath*.018*weight+flourish*.08;
  p.arms[0].rotation.x=wave*.028*weight;
  p.arms[1].rotation.x=-wave*.028*weight;

  if(root.userData.type==='bulwark'||root.userData.type==='bastion'){
    p.arms[0].rotation.z-=flourish*.12;
  }else if(root.userData.type==='light'||root.userData.type==='oracle'||root.userData.type==='medic'){
    p.arms[1].rotation.x-=flourish*.26;
  }else if(root.userData.type==='vanguard'||root.userData.type==='lancer'||root.userData.type==='warqueen'){
    p.body.rotation.x=flourish*.06;
    p.arms[1].rotation.z+=flourish*.09;
  }else if(root.userData.type==='phantom'||root.userData.type==='trickster'){
    p.head.rotation.y-=flourish*.20;
  }else if(root.userData.type==='duskstep'){
    p.body.rotation.x=flourish*.09;
    p.arms[0].rotation.x-=flourish*.16;
    p.arms[1].rotation.x-=flourish*.16;
  }else if(root.userData.type==='mirage'){
    p.head.rotation.y+=flourish*.14;
    p.arms[1].rotation.x-=flourish*.22;
  }
}
