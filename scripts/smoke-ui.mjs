// Run with the local server already started. Requires Microsoft Edge.
import {spawn} from 'node:child_process';
import {mkdtemp,rm,writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
const dir=await mkdtemp(path.join(os.tmpdir(),'crownfront-ui-'));
const edge=spawn(process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  ['--headless=new','--use-angle=swiftshader','--enable-unsafe-swiftshader','--remote-debugging-port=9230',
   '--user-data-dir='+dir,'--window-size=1400,1000','about:blank'],{stdio:'ignore',windowsHide:true});
let ws;
try{
  let pages;
  for(let i=0;i<100;i++){
    try{pages=await(await fetch('http://127.0.0.1:9230/json/list')).json();break;}catch{}
    await new Promise(r=>setTimeout(r,150));
  }
  ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
  await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
  let id=0;const pending=new Map(),errors=[];
  ws.onmessage=e=>{const m=JSON.parse(e.data);
    if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);
    if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}
  };
  const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
  const evaluate=async expression=>{
    const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;
  };
  const wait=async expression=>{
    for(let i=0;i<100;i++){if(await evaluate(expression).catch(()=>false))return;await new Promise(r=>setTimeout(r,150));}
    throw Error('Timed out: '+expression);
  };
  await send('Runtime.enable');await send('Page.enable');
  await send('Page.navigate',{url:'http://127.0.0.1:8080/'});
  await wait('!!document.querySelector(".preview-canvas")');
  await evaluate('document.querySelector("[data-preview-view=front]").click()');
  await new Promise(r=>setTimeout(r,800));
  const shot=await send('Page.captureScreenshot',{format:'png'});
  await writeFile(path.join(os.tmpdir(),'crownfront-preview.png'),Buffer.from(shot.data,'base64'));
  await evaluate(`(()=>{const el=document.querySelector('[data-hex=color1]');el.value='#8a2044';el.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  if(!await evaluate(`JSON.parse(localStorage.getItem('crownfront.royalPalette.v2')).color1==='#8a2044'`))throw Error('Palette was not saved');
  await new Promise(r=>setTimeout(r,500));
  const paletteShot=await send('Page.captureScreenshot',{format:'png'});
  await writeFile(path.join(os.tmpdir(),'crownfront-palette.png'),Buffer.from(paletteShot.data,'base64'));
  await evaluate('document.querySelector("[data-preview-view=top]").click(); document.querySelector("#toSquad").click()');
  await wait('!!document.querySelector("#start")');
  await evaluate('document.querySelector("[data-group=rook]").click(); document.querySelector("[data-preview-view=front]").click()');
  await new Promise(r=>setTimeout(r,1000));
  const rookShot=await send('Page.captureScreenshot',{format:'png'});
  await writeFile(path.join(os.tmpdir(),'crownfront-rook.png'),Buffer.from(rookShot.data,'base64'));
  await evaluate('document.querySelector("#start").click()');
  await wait('!!document.querySelector(".arena-canvas")');
  await new Promise(r=>setTimeout(r,800));
  if(errors.length)throw Error(errors.join('\n'));
  console.log('Preview and arena loaded. Screenshot: '+path.join(os.tmpdir(),'crownfront-preview.png'));
}finally{ws?.close();edge.kill();await rm(dir,{recursive:true,force:true,maxRetries:5,retryDelay:200}).catch(()=>{});}
