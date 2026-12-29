import * as THREE from './vendor/three.module.js';
import {ArenaScene} from './scene.js';
import {idleAnime} from './anime-models.js';
import {applyRoyalAppearance} from './royal-models.js';

export class CharacterPreview {
  constructor(onManual=()=>{}){
    this.motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
    this.builder=Object.create(ArenaScene.prototype);
    this.builder.materials=new Map();this.builder.geometries=new Map();
    this.renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
    this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
    this.renderer.outputColorSpace=THREE.SRGBColorSpace;
    this.renderer.toneMapping=THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure=1.0;
    this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    this.canvas=this.renderer.domElement;this.canvas.className='preview-canvas';
    this.canvas.setAttribute('aria-label','3D character preview. Drag horizontally and vertically to orbit.');
    this.scene=new THREE.Scene();this.camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,30);
    this.elevation=.22;this.targetElevation=.22;this.updateCamera();
    this.scene.add(new THREE.HemisphereLight(0xffe9d1,0x526b99,1.55));
    const key=new THREE.DirectionalLight(0xffe3bf,2.8);key.position.set(2,4,3);key.castShadow=true;
    key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0005;key.shadow.normalBias=.015;
    Object.assign(key.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.1,far:12});this.scene.add(key);
    const rim=new THREE.DirectionalLight(0x91baff,2.1);rim.position.set(-3,2,-3);this.scene.add(rim);
    this.turntable=new THREE.Group();this.scene.add(this.turntable);
    const b=this.builder;
    b.cone(this.scene,.65,.71,.13,0x665747,0,-.18,0,48,.25);
    b.cone(this.scene,.67,.67,.035,0xd8a84f,0,-.10,0,48,.65);
    b.cone(this.scene,.60,.65,.07,0xa18b6d,0,-.055,0,48,.25);
    b.ring(this.scene,.57,.012,0xe2ba6d,-.012);
    this.angle=.3;this.targetAngle=.3;this.auto=true;this.key='';this.running=true;
    this.observer=new ResizeObserver(()=>this.resize());
    let drag=null;
    this.canvas.addEventListener('pointerdown',e=>{
      drag={x:e.clientX,y:e.clientY,angle:this.targetAngle,elevation:this.targetElevation};this.auto=false;onManual();this.canvas.setPointerCapture(e.pointerId);
    });
    this.canvas.addEventListener('pointermove',e=>{if(drag){
      this.targetAngle=this.clampAngle(drag.angle+(e.clientX-drag.x)*.009);
    }});
    for(const event of ['pointerup','pointercancel'])this.canvas.addEventListener(event,()=>{drag=null;});
  }
  mount(host,type,appearance,outfit='crown-regalia'){
    if(this.host!==host){this.observer.disconnect();this.host=host;host.append(this.canvas);this.observer.observe(host);this.resize();}
    const key=type+'|'+(type==='king'?outfit:'');
    if(key!==this.key){
      if(this.model){this.turntable.remove(this.model);this.releaseModel();}
      if(type!==this.type){this.angle=this.targetAngle=0;this.elevation=this.targetElevation=.22;}
      this.type=type;this.key=key;
      this.model=this.builder.model({type,side:0,appearance,outfit});
      for(const child of [...this.model.children])if(child.isMesh)this.model.remove(child);
      this.model.rotation.y=0;this.model.position.y=type==='king'||type==='queen'?-.12:-.10;this.turntable.add(this.model);
    }else if(this.model&&type!=='king')applyRoyalAppearance(this.model,appearance);
    if(!this.frame)this.frame=requestAnimationFrame(t=>this.animate(t));
  }
  setAppearance(appearance){if(this.model&&this.type!=='king')applyRoyalAppearance(this.model,appearance);}
  setOutfit(outfit,appearance){
    if(!this.host||this.type!=='king')return;
    this.key='';
    this.mount(this.host,'king',appearance,outfit);
  }
  resize(){
    if(!this.host)return;
    const w=this.host.clientWidth,h=this.host.clientHeight;if(!w||!h)return;
    this.renderer.setSize(w,h,false);
    const a=w/h,half=Math.max(1.25,1.25/a);
    Object.assign(this.camera,{left:-half*a,right:half*a,top:half,bottom:-half});
    this.camera.updateProjectionMatrix();
  }
  clampAngle(angle){return Math.max(-Math.PI/2,Math.min(Math.PI/2,angle));}
  rotate(delta){this.auto=false;this.targetAngle=this.clampAngle(this.targetAngle+delta);}
  updateCamera(){
    const e=this.elevation;
    this.camera.position.set(0,.76+4*Math.sin(e),4*Math.cos(e));
    this.camera.lookAt(0,.76,0);this.camera.updateMatrixWorld();
    for(const child of this.scene.children)if(child.isMesh)child.visible=e>-.65;
  }
  reset(){this.setView('front');}
  setView(view){
    this.auto=false;
    this.targetElevation=.22;
    const angle=({front:0,right:-Math.PI/2,back:Math.PI,left:Math.PI/2})[view]??0;
    this.targetAngle=this.clampAngle(angle);
  }
  animate(t){
    if(!this.running)return;
    const dt=Math.min(50,t-(this.previous||t));this.previous=t;
    if(this.auto&&!this.motionPreference.matches){
      this.direction??=1;this.targetAngle+=this.direction*dt*.00035;
      if(Math.abs(this.targetAngle)>=Math.PI/2){this.targetAngle=this.clampAngle(this.targetAngle);this.direction*=-1;}
    }
    const ease=1-Math.exp(-dt*.018);
    this.angle+=(this.targetAngle-this.angle)*ease;
    this.elevation+=(this.targetElevation-this.elevation)*ease;
    this.updateCamera();
    this.turntable.rotation.y=this.angle;
    if(this.model)idleAnime(this.model,t,this.motionPreference.matches?0:1);
    this.renderer.render(this.scene,this.camera);
    this.frame=requestAnimationFrame(n=>this.animate(n));
  }
  releaseModel(){
    if(!this.model)return;
    const sharedGeo=new Set(this.builder.geometries.values()),sharedMat=new Set(this.builder.materials.values());
    const geometries=new Set(),materials=new Set();
    this.model.traverse(o=>{if(o.geometry&&!sharedGeo.has(o.geometry))geometries.add(o.geometry);if(o.material&&!sharedMat.has(o.material))materials.add(o.material);});
    for(const g of geometries)g.dispose();for(const m of materials)m.dispose();
  }
  dispose(){
    this.running=false;cancelAnimationFrame(this.frame);this.observer.disconnect();
    this.releaseModel();
    for(const g of this.builder.geometries.values())g.dispose();
    for(const m of this.builder.materials.values())m.dispose();
    this.builder.animeRamp?.dispose();
    this.renderer.dispose();this.canvas.remove();
  }
}
