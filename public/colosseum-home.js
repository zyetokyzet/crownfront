import {ArenaScene} from './scene.js';
import * as THREE from './vendor/three.module.js';

export function mountSelectionBackdrop(host){
  const arena=new ArenaScene({hide(){},hover(){},select(){}});
  // Decorative backdrops share the full battle scene; keep their render cost bounded.
  arena.renderer.setPixelRatio(Math.min(devicePixelRatio||1,1));
  const {stadium,plaza,arenaFloor}=arena.battlworld;
  // Rounded stone openings over the stadium's existing upper bays.
  const archMaterial=stadium.children.find(o=>o.isMesh&&o.geometry?.type==='BoxGeometry')?.material||arena.mat(0x998675);
  const outline=new THREE.Shape();
  outline.moveTo(-1.49,0);outline.lineTo(-1.49,1.15);outline.lineTo(1.49,1.15);outline.lineTo(1.49,0);outline.lineTo(.91,0);
  outline.absarc(0,0,.91,0,Math.PI,false);outline.lineTo(-1.49,0);
  const archGeometry=new THREE.ExtrudeGeometry(outline,{depth:1.55,bevelEnabled:false,curveSegments:16});
  archGeometry.translate(0,0,-.775);
  for(let i=0;i<36;i++){
    const a=(i+.5)*Math.PI*2/36,r=17.1;
    const arch=new THREE.Mesh(archGeometry,archMaterial);
    arch.position.set(Math.cos(a)*r,7.18,Math.sin(a)*r);
    arch.rotation.y=-a+Math.PI/2;arch.castShadow=true;arch.receiveShadow=true;
    stadium.add(arch);
  }
  const keep=new Set([stadium,plaza,arenaFloor]);
  for(const child of arena.scene.children){
    if(!keep.has(child)&&!child.isLight)child.visible=false;
  }
  host.append(arena.canvas);
  arena.canvas.setAttribute('aria-hidden','true');
  arena.canvas.style.pointerEvents='none';
  arena.camera.position.set(0,3.2,8.5);arena.camera.lookAt(0,2.7,-12);
  arena.scene.background.set(0x26354a);arena.scene.fog.color.set(0x26354a);
  arena.dayLight.intensity=2.6;arena.skyLight.intensity=1.5;
  let frame=0;
  function draw(){
    const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
    arena.renderer.setSize(w,h,false);arena.camera.aspect=w/h;
    if(matchMedia('(min-width:901px)').matches)arena.camera.setViewOffset(w,h,w*.145,0,w,h);
    else arena.camera.clearViewOffset();
    arena.camera.updateProjectionMatrix();
    cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>arena.renderer.render(arena.scene,arena.camera));
  }
  const observer=new ResizeObserver(draw);observer.observe(host);draw();
  return {selection:true,mount(next){observer.disconnect();host=next;host.append(arena.canvas);observer.observe(host);draw();},dispose(){observer.disconnect();cancelAnimationFrame(frame);arena.dispose();}};
}

export function mountColosseum(host){
  // Reuse the same scene, board, materials and lighting used in battle.
  const arena=new ArenaScene({hide(){},hover(){},select(){}});
  host.append(arena.canvas);
  arena.canvas.setAttribute('aria-label','Game colosseum. Drag to rotate the view.');
  arena.cameraDistance=17;
  arena.elevation=.52;
  arena.updateTimeOfDay();
  let angle=.38,frame=0,previous=0,drag=false,lastRender=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
    arena.renderer.setSize(w,h,false);
    arena.camera.aspect=w/h;arena.camera.fov=48;
    if(w>900)arena.camera.setViewOffset(w,h,-w*.14,0,w,h);else arena.camera.clearViewOffset();
    arena.camera.updateProjectionMatrix();
  }
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  arena.canvas.addEventListener('pointerdown',()=>{drag=true;});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])
    arena.canvas.addEventListener(event,()=>{drag=false;angle=arena.angle;});
  function draw(t){
    if(document.hidden){frame=requestAnimationFrame(draw);return;}
    if(!drag&&t-lastRender<50){frame=requestAnimationFrame(draw);return;}
    lastRender=t;
    if(previous&&!drag&&!reduced)angle+=Math.min(t-previous,50)*.000035;
    previous=t;
    if(drag)angle=arena.angle;
    else{
      arena.angle=angle;
      const r=arena.cameraDistance,e=arena.elevation;
      arena.camera.position.set(r*Math.sin(angle)*Math.cos(e),r*Math.sin(e),r*Math.cos(angle)*Math.cos(e));
      arena.camera.lookAt(0,1.7,0);
    }
    arena.renderer.render(arena.scene,arena.camera);
    frame=requestAnimationFrame(draw);
  }
  frame=requestAnimationFrame(draw);
  return {dispose(){cancelAnimationFrame(frame);observer.disconnect();arena.dispose();}};
}
