import * as THREE from './vendor/three.module.js';
import {designs} from './characters.js';
import {animeModel,idleAnime} from './anime-models.js';

const pos=(x,y)=>new THREE.Vector3(x-3.5,0,y-3.5);
const gold=0xd8a84f, edge=0x203d69;
export class ArenaScene {
  constructor(callbacks){
    this.callbacks=callbacks;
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
    this.scene.add(new THREE.HemisphereLight(0xffe8c5,0x45638a,2.1));
    const sun=new THREE.DirectionalLight(0xffe0ad,3.1);
    sun.position.set(-4,11,6);sun.castShadow=true;
    sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:30});
    sun.shadow.bias=-.0005;sun.shadow.normalBias=.025;this.scene.add(sun);
    const rim=new THREE.DirectionalLight(0x75aaff,1.8);rim.position.set(4,5,-7);this.scene.add(rim);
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
    const m=this.mesh(parent,this.geo('r'+[r,t],()=>new THREE.TorusGeometry(r,t,6,40)),this.mat(c,.5),0,y,0);
    m.rotation.x=Math.PI/2;return m;
  }
  tileTexture(){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#d4c3af';ctx.fillRect(0,0,256,256);
    let seed=51;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
    for(let i=0;i<1800;i++){ctx.fillStyle='rgba(80,45,30,'+(rnd()*.075)+')';ctx.fillRect(rnd()*256,rnd()*256,1+rnd()*3,1+rnd()*3);}
    for(let i=0;i<9;i++){
      let x=rnd()*256,y=rnd()*256;ctx.beginPath();ctx.moveTo(x-80,y-60);
      ctx.bezierCurveTo(x+10,y-30,x-25,y+25,x+90,y+70);
      ctx.strokeStyle='rgba(255,245,215,.16)';ctx.lineWidth=1+rnd()*2;ctx.stroke();
    }
    const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;return tex;
  }
  buildBoard(){
    const s=this.scene;
    this.box(s,9.1,.22,9.1,0x14243d,0,-.64,0,.18);
    this.box(s,8.95,.09,8.95,gold,0,-.49,0,.65);
    this.box(s,8.78,.34,8.78,edge,0,-.29,0,.2);
    this.box(s,8.54,.055,8.54,gold,0,-.105,0,.6);
    const texture=this.tileTexture();this.texture=texture;
    const tileMats=[0xc7ad79,0x315789].map(color=>new THREE.MeshStandardMaterial({color,map:texture,roughness:.65,metalness:.08}));
    const tileGeo=this.geo('tile',()=>new THREE.BoxGeometry(.985,.12,.985));
    for(let y=0;y<8;y++)for(let x=0;x<8;x++){
      const p=pos(x,y),m=this.mesh(s,tileGeo,tileMats[(x+y)%2],p.x,-.03,p.z);
      m.rotation.y=((x*7+y*3)%4)*Math.PI/2;m.userData.square={x,y};this.tiles.push(m);
    }
    for(const x of [-4.35,4.35])for(const z of [-4.35,4.35]){
      this.cone(s,.17,.21,.12,gold,x,-.08,z,8,.6);
      this.cone(s,.09,.13,.24,edge,x,.09,z,8,.3);
      this.ball(s,.09,gold,x,.23,z);
    }
    const label=(text,x,z)=>{
      const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d');
      ctx.fillStyle='#f2cf87';ctx.font='bold 38px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,32,32);
      const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
      const m=new THREE.Mesh(new THREE.PlaneGeometry(.24,.24),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
      m.rotation.x=-Math.PI/2;m.position.set(x,-.062,z);s.add(m);
    };
    for(let i=0;i<8;i++){label(String.fromCharCode(65+i),i-3.5,4.22);label(String(8-i),-4.22,i-3.5);}
    const halo=new THREE.Group();s.add(halo);
    this.halo=halo;this.ring(halo,.43,.025,0xffdc78,.075);
    this.hoverRing=new THREE.Group();s.add(this.hoverRing);
    this.ring(this.hoverRing,.39,.018,0xffe0a0,.07);this.hoverRing.visible=false;
    this.legalGroup=new THREE.Group();s.add(this.legalGroup);
  }
  model(u){return animeModel(this,u);}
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
    const aspect=w/h,span=11.9*this.zoom;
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
        item={root,dest,travel:dest.clone(),type:u.type,x:u.x,y:u.y,hp:u.hp};this.units.set(u.id,item);
      }else{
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
      this.ring(g,.32,.023,mode==='move'?0xf8d77d:0xff6555,.055);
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
      idleAnime(root,t);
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
    const geos=new Set(),mats=new Set(),sharedGeo=new Set(this.geometries.values()),sharedMat=new Set(this.materials.values());
    this.scene.traverse(o=>{if(o.geometry&&!sharedGeo.has(o.geometry))geos.add(o.geometry);if(o.material&&!sharedMat.has(o.material))mats.add(o.material);});
    for(const g of geos)g.dispose();for(const m of mats){m.map?.dispose();m.dispose();}
    for(const g of this.geometries.values())g.dispose();
    for(const m of this.materials.values())m.dispose();
    this.animeRamp?.dispose();
    this.renderer.dispose();this.canvas.remove();
  }
}
