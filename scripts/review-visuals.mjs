// Capture the local game with Edge. Start the server before running this script.
import {spawn} from 'node:child_process';
import {mkdtemp,rm,writeFile,mkdir} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
const profile=await mkdtemp(path.join(os.tmpdir(),'crownfront-review-'));
const output=path.join(os.tmpdir(),'crownfront-visual-review');
const edge=spawn(process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',[
  '--headless=new','--use-angle=swiftshader','--enable-unsafe-swiftshader','--remote-debugging-port=9235',
  '--user-data-dir='+profile,'--window-size=1440,900','about:blank'
],{stdio:'ignore',windowsHide:true});
let ws;
try{
  let pages;
  for(let i=0;i<100;i++){
    try{pages=await(await fetch('http://127.0.0.1:9235/json/list')).json();break;}catch{}
    await new Promise(r=>setTimeout(r,150));
  }
  if(!pages)throw Error('Edge did not start');
  ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
  await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
  let seq=0;const pending=new Map(),errors=[];
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);
    if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}};
  const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
  const wait=async expression=>{for(let i=0;i<120;i++){if(await evaluate(expression).catch(()=>false))return;await new Promise(r=>setTimeout(r,150));}throw Error('Timed out '+expression);};
  const shot=async name=>{await new Promise(r=>setTimeout(r,800));const s=await send('Page.captureScreenshot',{format:'png'});await writeFile(path.join(output,name+'.png'),Buffer.from(s.data,'base64'));};
  await mkdir(output,{recursive:true});await send('Runtime.enable');await send('Page.enable');
  await send('Page.navigate',{url:'http://127.0.0.1:8080/'});await wait('!!document.querySelector(".preview-canvas")');
  await shot('king-desktop');await evaluate('document.querySelector("#toSquad").click()');
  await wait('!!document.querySelector("#nextCategory")');await shot('squad-desktop');
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
  await shot('squad-mobile');
  await send('Emulation.clearDeviceMetricsOverride');
  const start=await evaluate('!!document.querySelector("#start")');
  if(start){await evaluate('document.querySelector("#start").click()');await wait('!!document.querySelector(".arena-canvas")');await shot('battle-desktop');}
  console.log(JSON.stringify({output,errors,battleCaptured:start}));
}finally{ws?.close();edge.kill();await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200}).catch(()=>{});}
