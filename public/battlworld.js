import * as THREE from './vendor/three.module.js';

// Map the logical 8 × 8 board onto a disc. Game coordinates remain unchanged.
const R=5.15;
export function boardPosition(x,y){
  const u=(x-3.5)/4,v=(y-3.5)/4;
  return new THREE.Vector3(R*u*Math.sqrt(Math.max(0,1-v*v/2)),0,R*v*Math.sqrt(Math.max(0,1-u*u/2)));
}

function tileGeometry(x,y){
  const n=4,vertices=[],uv=[],indices=[];
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
    const u=i/n,v=j/n,p=boardPosition(x-.488+u*.976,y-.488+v*.976);
    vertices.push(p.x,.035,p.z);uv.push(u,v);
    if(i<n&&j<n){const k=j*(n+1)+i;indices.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
}

export function buildBattlworld(arena){
  const s=arena.scene,trim=0xaebbc9;
  let seed=731;const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  const outer=a=>7.05+.16*Math.sin(5*a)+.10*Math.sin(11*a+.8);
  const height=(r,a)=>-.39+Math.max(0,Math.min(1,(r-5.45)*2))*(.09*Math.sin(5*a+r*2)+.055*Math.cos(9*a-r*3));
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(32,32),new THREE.ShadowMaterial({opacity:.28}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-1.9;floor.receiveShadow=true;s.add(floor);

  // Triangulated meadow and layered rock strata form a single island.
  const positions=[],colors=[],uv=[],indices=[],segments=128;
  const rings=[()=>0,()=>4.95,()=>5.38,()=>5.65,()=>6.05,()=>6.48,a=>outer(a),a=>outer(a)+.03,a=>outer(a)-.12,a=>outer(a)-.30];
  const palette=[0x536b3e,0x536b3e,0x6d834a,0x75934d,0x829d56,0x78934c,0x637c42,0x766249,0x584e40,0x403c36];
  for(let j=0;j<rings.length;j++)for(let i=0;i<segments;i++){
    const a=i/segments*Math.PI*2,r=rings[j](a);
    const h=j<7?height(r,a):[-.77,-1.28,-1.83][j-7]+.035*Math.sin(13*a+j);
    positions.push(r*Math.cos(a),h,r*Math.sin(a));uv.push(.5+r*Math.cos(a)/15,.5+r*Math.sin(a)/15);
    const c=new THREE.Color(palette[j]).multiplyScalar(.88+random()*.20);colors.push(c.r,c.g,c.b);
    if(j>0){const p=(j-1)*segments+i,q=(j-1)*segments+(i+1)%segments,t=j*segments+i,u=j*segments+(i+1)%segments;indices.push(p,q,t,q,u,t);}
  }
  const land=new THREE.BufferGeometry();land.setIndex(indices);land.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  land.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));land.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));land.computeVertexNormals();
  // A restrained painted texture breaks up the meadow at the gameplay distance.
  const paint=document.createElement('canvas');paint.width=paint.height=512;
  const brush=paint.getContext('2d');brush.fillStyle='#ededdf';brush.fillRect(0,0,512,512);
  for(let i=0;i<9500;i++){
    const x=random()*512,y=random()*512;brush.strokeStyle=i%3?'rgba(74,88,48,.12)':'rgba(255,255,239,.35)';
    brush.lineWidth=.65+random()*.8;brush.beginPath();brush.moveTo(x,y);brush.lineTo(x+random()*2-1,y-1-random()*3);brush.stroke();
  }
  const meadowMap=new THREE.CanvasTexture(paint);meadowMap.colorSpace=THREE.SRGBColorSpace;
  const meadow=arena.mesh(s,land,new THREE.MeshStandardMaterial({vertexColors:true,map:meadowMap,flatShading:true,roughness:1,side:THREE.DoubleSide}));
  meadow.name='Battlworld meadow and cliffs';

  arena.cone(s,5.43,5.52,.23,0x39424d,0,-.27,0,128,.25);
  arena.cone(s,5.42,5.42,.07,trim,0,-.14,0,128,.6);
  arena.cone(s,5.24,5.38,.13,0x555f6d,0,-.055,0,128,.25);
  arena.ring(s,5.29,.033,trim,.006);
  arena.ring(s,5.47,.025,trim,-.22);
  const texture=arena.tileTexture();arena.texture=texture;
  const mats=[0xb6bdc7,0x687381].map(color=>new THREE.MeshStandardMaterial({color,map:texture,roughness:.66,metalness:.12}));
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){
    const m=arena.mesh(s,tileGeometry(x,y),mats[(x+y)%2]);m.userData.square={x,y};arena.tiles.push(m);
  }
  // Silver studs mark the board's perimeter.
  const studGeo=new THREE.SphereGeometry(.055,8,5);
  for(let i=0;i<48;i++){
    const a=i/48*Math.PI*2;arena.mesh(s,studGeo,arena.mat(trim,.6),5.29*Math.cos(a),.025,5.29*Math.sin(a));
  }

  // Instanced foliage keeps the environment inexpensive even during camera orbit.
  function scatter(geometry,material,items){
    const batch=new THREE.InstancedMesh(geometry,material,items.length),dummy=new THREE.Object3D();
    items.forEach((item,i)=>{
      dummy.position.set(item.x,item.y,item.z);dummy.rotation.set(0,item.a,0);dummy.scale.set(...item.scale);dummy.updateMatrix();
      batch.setMatrixAt(i,dummy.matrix);if(item.color!==undefined)batch.setColorAt(i,new THREE.Color(item.color));
    });
    batch.receiveShadow=true;s.add(batch);return batch;
  }
  const grassVertices=[];
  for(let i=0;i<7;i++){
    const a=i*2.39996,dx=Math.cos(a),dz=Math.sin(a),x=dx*.045,z=dz*.045,h=.14+(i%3)*.047;
    grassVertices.push(x-dz*.022,0,z+dx*.022,x+dz*.022,0,z-dx*.022,x+dx*.07,h,z+dz*.07);
  }
  const blades=new THREE.BufferGeometry();blades.setAttribute('position',new THREE.Float32BufferAttribute(grassVertices,3));blades.computeVertexNormals();
  const grass=[],stones=[],trunks=[],crowns=[],flowers=[],treetops=[],steps=[];
  const item=(r,a,y,scale,color)=>({x:r*Math.cos(a),y,z:r*Math.sin(a),a:random()*Math.PI*2,scale,color});
  for(let i=0;i<900;i++){
    const a=random()*Math.PI*2,r=5.53+random()*(outer(a)-5.58),h=height(r,a)-.025;
    const k=.6+random()*.8;grass.push(item(r,a,h,[k,k,k],[0x819d50,0x9eaf61,0x5d813f,0x708e46][i%4]));
    if(i%24===0)flowers.push(item(r,a,h+.13,[.75,.75,.75],i%3?0xe5c77c:0xb1a0d5));
  }
  for(let i=0;i<55;i++){
    const a=random()*Math.PI*2,r=5.75+random()*(outer(a)-5.85),h=height(r,a);
    const k=.06+random()*.16;stones.push(item(r,a,h,[k*1.5,k*.8,k],i%2?0x89917b:0x727e70));
  }
  for(let i=0;i<20;i++){
    const a=i/20*Math.PI*2+.08*random(),r=6.45+random()*.35,h=height(r,a),k=.72+random()*.5;
    if(Math.abs(Math.sin(2*a))<.32)continue;
    trunks.push(item(r,a,h+.13*k,[k,k,k]));
    crowns.push(item(r,a,h+.36*k,[k,k,k],i%2?0x527c41:0x65894a));
    treetops.push(item(r,a,h+.55*k,[k*.70,k*.75,k*.70],i%2?0x719553:0x86a55b));
  }
  // Four faceted perimeter spires rise from stepped stone sockets.
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2,r=6.15,x=r*Math.cos(a),z=r*Math.sin(a),h=height(r,a);
    const marker=new THREE.Group();marker.name='Battlworld perimeter spire '+(i+1);marker.position.set(x,h,z);s.add(marker);
    arena.cone(marker,.48,.55,.13,0x535e6a,0,.05,0,8,.15);
    arena.cone(marker,.37,.43,.10,trim,0,.16,0,8,.48);
    arena.cone(marker,.21,.32,.22,0x647383,0,.31,0,8,.25);
    arena.ring(marker,.205,.027,trim,.43);
    arena.cone(marker,.16,.14,.23,0x8493a2,0,.53,0,8,.35);
    // A long, sharply tapered crystal with a broad shoulder and a narrow socket.
    const profile=[[.11,.61],[.23,.75],[.27,.94],[.23,1.30],[.012,4.05],[0,4.12]];
    const blade=new THREE.LatheGeometry(profile.map(([radius,y])=>new THREE.Vector2(radius,y)),6);
    const crystal=arena.mesh(marker,blade,new THREE.MeshStandardMaterial({color:0xa8b7c9,metalness:.32,roughness:.36,flatShading:true}));
    crystal.rotation.y=Math.PI/6;
    arena.ring(marker,.225,.018,0x798c9e,.76);
    for(let j=0;j<3;j++){
      const rr=5.55+j*.18;steps.push(item(rr,a,height(rr,a)+.015,[.15,.035,.12],j%2?0x92947c:0x777f6d));
    }
  }
  scatter(blades,new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:1}),grass);
  scatter(new THREE.DodecahedronGeometry(1),new THREE.MeshStandardMaterial({flatShading:true}),stones);
  scatter(new THREE.CylinderGeometry(.035,.05,.30,6),new THREE.MeshStandardMaterial({color:0x715039}),trunks);
  scatter(new THREE.ConeGeometry(.23,.53,7),new THREE.MeshStandardMaterial({flatShading:true}),crowns);
  scatter(new THREE.ConeGeometry(.23,.53,7),new THREE.MeshStandardMaterial({flatShading:true}),treetops);
  scatter(new THREE.OctahedronGeometry(.065),new THREE.MeshStandardMaterial({flatShading:true}),flowers);
  scatter(new THREE.DodecahedronGeometry(1),new THREE.MeshStandardMaterial({flatShading:true}),steps);
}
