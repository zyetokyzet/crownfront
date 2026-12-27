import * as THREE from './vendor/three.module.js';
import {designs} from './characters.js';
import {animeModel,idleAnime} from './anime-models.js';
import {boardPosition as pos,buildBattlworld} from './battlworld.js';

const gold=0xd8a84f, edge=0x203d69;
export class ArenaScene {
  constructor(callbacks){
    this.callbacks=callbacks;
    this.motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
    this.renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
    this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
    this.renderer.shadowMap.enabled=true;
    this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace=THREE.SRGBColorSpace;
    this.renderer.toneMapping=THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure=1.05;
    this.canvas=this.renderer.domElement;
    this.canvas.className='arena-canvas';
    this.canvas.setAttribute('aria-label','Interactive 3D battlefield. Drag to rotate, scroll to zoom. Use the 2D view for keyboard square selection.');
    this.scene=new THREE.Scene();
    this.camera=new THREE.OrthographicCamera(-6,6,6,-6,.1,80);
    this.materials=new Map();this.geometries=new Map();this.units=new Map();this.tiles=[];
    this.angle=.38;this.elevation=.94;this.zoom=1;this.lastCurrent=null;this.effects=[];this.dying=[];
    this.scene.add(new THREE.HemisphereLight(0xffecd8,0x526b99,1.65));
    const sun=new THREE.DirectionalLight(0xffe3bd,2.7);
    sun.position.set(-4,11,6);sun.castShadow=true;
    sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:35});
    sun.shadow.bias=-.0005;sun.shadow.normalBias=.018;this.scene.add(sun);
    const rim=new THREE.DirectionalLight(0x91bbff,1.7);rim.position.set(4,5,-7);this.scene.add(rim);
    this.buildBoard();
    this.ray=new THREE.Raycaster();this.pointer=new THREE.Vector2();
    this.observer=new ResizeObserver(()=>this.resize());
    this.bindInput();this.running=false;this.frame=0;
  }
  mat(color,metal=0){
    const key=color+'-'+metal;
    if(!this.materials.has(key))this.materials.set(key,new THREE.MeshStandardMaterial({color,metalness:metal,roughness:metal?.4:.73}));
    return this.materials.get(key);
  }
  geo(key,make){if(!this.geometries.has(key))this.geometries.set(key,make());return this.geometries.get(key);}
  mesh(parent,geo,mat,x=0,y=0,z=0){
    const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
  }
  box(parent,w,h,d,c,x=0,y=0,z=0,metal=0){
    return this.mesh(parent,this.geo('b'+[w,h,d],()=>new THREE.BoxGeometry(w,h,d)),this.mat(c,metal),x,y,z);
  }
  cone(parent,top,bottom,h,c,x=0,y=0,z=0,n=10,metal=0){
    return this.mesh(parent,this.geo('c'+[top,bottom,h,n],()=>new THREE.CylinderGeometry(top,bottom,h,n)),this.mat(c,metal),x,y,z);
  }
  ball(parent,r,c,x,y,z){
    return this.mesh(parent,this.geo('s'+r,()=>new THREE.SphereGeometry(r,10,8)),this.mat(c),x,y,z);
  }
  ring(parent,r,t,c,y){
    const m=this.mesh(parent,this.geo('r'+[r,t],()=>new THREE.TorusGeometry(r,t,6,r>2?128:40)),this.mat(c,.5),0,y,0);
    m.rotation.x=Math.PI/2;return m;
  }
  tileTexture(){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#e5e5e5';ctx.fillRect(0,0,256,256);
    let seed=51;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
    for(let i=0;i<1800;i++){ctx.fillStyle='rgba(80,45,30,'+(rnd()*.075)+')';ctx.fillRect(rnd()*256,rnd()*256,1+rnd()*3,1+rnd()*3);}
    for(let i=0;i<9;i++){
      let x=rnd()*256,y=rnd()*256;ctx.beginPath();ctx.moveTo(x-80,y-60);
      ctx.bezierCurveTo(x+10,y-30,x-25,y+25,x+90,y+70);
      ctx.strokeStyle='rgba(255,255,255,.23)';ctx.lineWidth=1+rnd()*2;ctx.stroke();
    }
    ctx.strokeStyle='rgba(65,65,65,.22)';ctx.lineWidth=2;ctx.strokeRect(5,5,246,246);
    ctx.strokeStyle='rgba(255,255,255,.32)';ctx.lineWidth=1;ctx.strokeRect(8,8,240,240);
    for(const x of [13,243])for(const y of [13,243]){
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);ctx.fillStyle='rgba(65,65,65,.24)';ctx.fillRect(-2,-2,4,4);ctx.restore();
    }
    const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;return tex;
  }
  buildBoard(){
    const s=this.scene;
    buildBattlworld(this);
    const halo=new THREE.Group();s.add(halo);
    this.halo=halo;this.ring(halo,.43,.025,0xffdc78,.075);this.ring(halo,.475,.009,0xe8b959,.073);
    this.hoverRing=new THREE.Group();s.add(this.hoverRing);
    this.ring(this.hoverRing,.39,.018,0xffe0a0,.07);this.hoverRing.visible=false;
    this.legalGroup=new THREE.Group();s.add(this.legalGroup);
  }
  model(u){return animeModel(this,u);}
  unitBadge(u){
    const canvas=document.createElement('canvas');canvas.width=160;canvas.height=34;
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthTest:false,transparent:true}));
    sprite.position.y=1.72;sprite.scale.set(.64,.136,1);sprite.renderOrder=4;
    const badge={sprite,canvas,texture,key:''};this.updateBadge(badge,u);return badge;
  }
  updateBadge(badge,u){
    const key=[u.hp,u.maxHp,u.side,u.shield,u.poison,u.stun].join(':');if(key===badge.key)return;
    badge.key=key;const ctx=badge.canvas.getContext('2d');ctx.clearRect(0,0,160,34);
    ctx.fillStyle='#101b2b';ctx.fillRect(2,7,156,20);
    ctx.fillStyle=u.side?'#ed8177':'#82c9f0';ctx.fillRect(6,11,148*Math.max(0,u.hp/u.maxHp),12);
    if(u.shield){ctx.fillStyle='#b3eaff';ctx.fillRect(2,2,Math.min(156,u.shield*3),4);}
    if(u.poison||u.stun){ctx.fillStyle=u.stun?'#f3d47e':'#bb8de9';ctx.fillRect(145,1,13,5);}
    badge.texture.needsUpdate=true;
  }
  releaseBadge(badge){if(!badge)return;badge.sprite.removeFromParent();badge.texture.dispose();badge.sprite.material.dispose();}
  projectSquare(x,y,height=.9){
    const p=pos(x,y);p.y=height;p.project(this.camera);
    const r=this.canvas.getBoundingClientRect();
    return {x:r.left+(p.x+1)*r.width/2,y:r.top+(1-p.y)*r.height/2};
  }
  feedbackSquare(x,y,kind){
    const colors={shield:0x89d9ff,heal:0x8fffc0,poison:0xd39bff,damage:0xff897a,stun:0xffe48a};
    this.burst(pos(x,y),colors[kind]||0xf3d086);
  }
  bindInput(){
    const c=this.canvas;let down=null;
    const hit=e=>{
      const r=c.getBoundingClientRect();this.pointer.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
      this.ray.setFromCamera(this.pointer,this.camera);
      const meshes=[...this.units.values()].map(v=>v.root);
      const piece=this.ray.intersectObjects(meshes,true)[0];
      if(piece){let o=piece.object;while(o&&!o.userData.unitId)o=o.parent;if(o){const u=this.units.get(o.userData.unitId);return {x:u.x,y:u.y,type:u.type};}}
      const tile=this.ray.intersectObjects(this.tiles,false)[0];return tile?.object.userData.square||null;
    };
    c.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,angle:this.angle,elevation:this.elevation,moved:false};c.setPointerCapture(e.pointerId);});
    c.addEventListener('pointermove',e=>{
      if(down){
        const dx=e.clientX-down.x,dy=e.clientY-down.y;
        if(Math.abs(dx)+Math.abs(dy)>5)down.moved=true;
        if(down.moved){this.angle=down.angle-dx*.008;this.elevation=Math.max(.45,Math.min(1.48,down.elevation+dy*.006));this.updateCamera();this.callbacks.hide();}
      }else{
        const h=hit(e);c.style.cursor=h?'pointer':'grab';this.hoverRing.visible=!!h;
        if(h)this.hoverRing.position.copy(pos(h.x,h.y));
        if(h?.type)this.callbacks.hover(h.type,e.clientX,e.clientY);else this.callbacks.hide();
      }
    });
    c.addEventListener('pointerup',e=>{if(!down)return;const moved=down.moved;down=null;if(!moved){const h=hit(e);this.callbacks.hide();if(h)this.callbacks.select(h.x,h.y);}});
    c.addEventListener('pointercancel',()=>{down=null;this.callbacks.hide();});
    c.addEventListener('pointerleave',()=>{this.hoverRing.visible=false;this.callbacks.hide();});
    c.addEventListener('wheel',e=>{e.preventDefault();this.zoom=Math.max(.75,Math.min(1.6,this.zoom+e.deltaY*.001));this.resize();this.callbacks.hide();},{passive:false});
  }
  updateCamera(){
    const r=18,a=this.angle,e=this.elevation;
    this.camera.position.set(r*Math.sin(a)*Math.cos(e),r*Math.sin(e),r*Math.cos(a)*Math.cos(e));
    this.camera.lookAt(0,0,0);this.camera.updateMatrixWorld();
  }
  resetCamera(){this.angle=.38;this.elevation=.94;this.zoom=1;this.resize();}
  resize(){
    if(!this.host)return;
    const w=this.host.clientWidth,h=this.host.clientHeight;if(!w||!h)return;
    this.renderer.setSize(w,h,false);
    const aspect=w/h,span=15.8*this.zoom;
    const half=span/2/Math.min(1,aspect);
    Object.assign(this.camera,{left:-half*aspect,right:half*aspect,top:half,bottom:-half});
    this.camera.updateProjectionMatrix();this.updateCamera();
  }
  mount(host){
    if(this.host!==host){
      this.observer.disconnect();this.host=host;host.append(this.canvas);this.observer.observe(host);this.resize();
    }
    if(!this.running){this.running=true;this.frame=requestAnimationFrame(t=>this.animate(t));}
  }
  sync(s){
    const active=s.units.filter(u=>u.hp>0&&u.x!==null),ids=new Set(active.map(u=>u.id));
    for(const [id,item] of this.units)if(!ids.has(id)){
      this.releaseBadge(item.badge);
      const fallen=s.units.find(u=>u.id===id&&u.hp<=0);
      if(fallen){
        this.burst(item.dest,fallen.side?0xff6555:0xffdc78,150);
        this.dying.push({root:item.root,start:performance.now()+150});
        const attacker=this.units.get(this.lastCurrent);
        if(attacker){attacker.lunge=performance.now();attacker.lungeTo=item.dest.clone();}
      }
      if(!fallen){this.scene.remove(item.root);this.releaseModel(item.root);}this.units.delete(id);
    }
    for(const u of active){
      const dest=pos(u.x,u.y);let item=this.units.get(u.id);
      if(!item){
        const root=this.model(u);root.userData.unitId=u.id;root.position.copy(dest);this.scene.add(root);
        const badge=this.unitBadge(u);root.add(badge.sprite);
        item={root,badge,dest,travel:dest.clone(),type:u.type,x:u.x,y:u.y,hp:u.hp};this.units.set(u.id,item);
      }else{
        this.updateBadge(item.badge,u);
        if(u.hp<item.hp){
          item.hit=performance.now();const attacker=this.units.get(this.lastCurrent);
          if(attacker){attacker.lunge=performance.now();attacker.lungeTo=dest.clone();}
          this.burst(dest,u.side?0xff6555:0xffdc78,150);
        }
        if(u.hp>item.hp)this.burst(dest,0x8dffd0);
        item.dest.copy(dest);item.x=u.x;item.y=u.y;item.hp=u.hp;
      }
    }
    this.lastCurrent=s.current;
    const cur=this.units.get(s.current);this.halo.visible=!!cur;
    if(cur)this.halo.position.copy(cur.dest);
    this.clearLegal();
  }
  clearLegal(){
    while(this.legalGroup.children.length)this.legalGroup.remove(this.legalGroup.children[0]);
  }
  legal(points,mode){
    this.clearLegal();
    for(const p of points){
      const g=new THREE.Group();g.position.copy(pos(p.x,p.y));this.legalGroup.add(g);
      const color=mode==='move'?0xf8d77d:0xff6555;
      if(mode==='move'){
        this.ring(g,.30,.025,color,.062);
        this.cone(g,.055,.055,.015,color,0,.064,0,8,.2);
      }else{
        for(const x of [-.22,.22])for(const z of [-.22,.22]){
          this.box(g,.17,.018,.038,color,x,.068,z);
          this.box(g,.038,.018,.17,color,x,.068,z);
        }
      }
    }
  }
  burst(p,color,delay=0){
    for(let i=0;i<8;i++){
      const m=this.mesh(this.scene,this.geo('spark',()=>new THREE.OctahedronGeometry(.045)),this.mat(color,.3),p.x,.55,p.z);
      m.visible=!delay;
      this.effects.push({m,start:performance.now()+delay,vx:Math.cos(i*Math.PI/4)*1.5,vz:Math.sin(i*Math.PI/4)*1.5});
    }
  }
  animate(t){
    if(!this.running)return;
    const dt=Math.min(.05,(t-(this.previous||t))/1000);this.previous=t;
    for(const item of this.units.values()){
      const root=item.root;item.travel.lerp(item.dest,1-Math.exp(-dt*12));root.position.copy(item.travel);
      const moving=item.travel.distanceTo(item.dest)>.025;
      const l=item.lunge?Math.max(0,1-(t-item.lunge)/430):0;
      const strike=Math.sin(l*Math.PI);
      if(strike&&item.lungeTo){
        const dir=item.lungeTo.clone().sub(item.travel);dir.y=0;
        if(dir.lengthSq()>0)root.position.addScaledVector(dir.normalize(),strike*.43);
      }
      idleAnime(root,t,this.motionPreference.matches?0:1);
      const {body,arms,legs}=root.userData.parts;
      legs[0].rotation.x=moving?Math.sin(t*.018)*.32:0;
      legs[1].rotation.x=-legs[0].rotation.x;
      if(strike)arms[1].rotation.x-=strike*1.8;
      body.rotation.x+=strike*.19;
      if(item.hit)body.rotation.z=Math.sin(Math.max(0,1-(t-item.hit)/250)*Math.PI)*.22;
      else body.rotation.z=0;
    }
    this.halo.scale.setScalar(1+Math.sin(t*.004)*.025);
    this.dying=this.dying.filter(d=>{
      const age=(t-d.start)/350;if(age<0)return true;
      if(age>=1){this.scene.remove(d.root);this.releaseModel(d.root);return false;}
      d.root.scale.setScalar(1-age*.96);d.root.rotation.z=age*.6;return true;
    });
    this.effects=this.effects.filter(e=>{
      const age=(t-e.start)/1000;if(age<0)return true;e.m.visible=true;
      if(age>.55){this.scene.remove(e.m);return false;}
      e.m.position.x+=e.vx*dt;e.m.position.z+=e.vz*dt;e.m.position.y+=(1.5-age*5)*dt;
      e.m.scale.setScalar(1-age/.55);return true;
    });
    this.renderer.render(this.scene,this.camera);
    this.frame=requestAnimationFrame(n=>this.animate(n));
  }
  pause(){this.running=false;cancelAnimationFrame(this.frame);this.observer.disconnect();this.host=null;this.previous=0;this.callbacks.hide();}
  releaseModel(root){
    const sharedGeo=new Set(this.geometries.values()),sharedMat=new Set(this.materials.values());
    const geometries=new Set(),materials=new Set();
    root.traverse(o=>{if(o.geometry&&!sharedGeo.has(o.geometry))geometries.add(o.geometry);if(o.material&&!sharedMat.has(o.material))materials.add(o.material);});
    for(const g of geometries)g.dispose();for(const m of materials)m.dispose();
  }
  dispose(){
    this.pause();
    for(const item of this.units.values())this.releaseBadge(item.badge);
    const geos=new Set(),mats=new Set(),sharedGeo=new Set(this.geometries.values()),sharedMat=new Set(this.materials.values());
    this.scene.traverse(o=>{if(o.geometry&&!sharedGeo.has(o.geometry))geos.add(o.geometry);if(o.material&&!sharedMat.has(o.material))mats.add(o.material);});
    for(const g of geos)g.dispose();for(const m of mats){m.map?.dispose();m.dispose();}
    for(const g of this.geometries.values())g.dispose();
    for(const m of this.materials.values())m.dispose();
    this.animeRamp?.dispose();
    this.renderer.dispose();this.canvas.remove();
  }
}
