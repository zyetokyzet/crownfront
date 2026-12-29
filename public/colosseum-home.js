import {ArenaScene} from './scene.js';

export function mountColosseum(host){
  // Reuse the same scene, board, materials and lighting used in battle.
  const arena=new ArenaScene({hide(){},hover(){},select(){}});
  host.append(arena.canvas);
  arena.canvas.setAttribute('aria-label','Game colosseum. Drag to rotate the view.');
  arena.cameraDistance=17;
  arena.elevation=.52;
  arena.updateTimeOfDay();
  let angle=.38,frame=0,previous=0,drag=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
    arena.renderer.setSize(w,h,false);
    arena.camera.aspect=w/h;arena.camera.fov=48;arena.camera.updateProjectionMatrix();
  }
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  arena.canvas.addEventListener('pointerdown',()=>{drag=true;});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])
    arena.canvas.addEventListener(event,()=>{drag=false;angle=arena.angle;});
  function draw(t){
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
