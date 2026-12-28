import {spawn} from 'node:child_process';
import {mkdir,writeFile,mkdtemp,rm} from 'node:fs/promises';
import os from 'node:os';import path from 'node:path';
import {ROSTER} from '../public/engine.js';
import {KING_OUTFITS} from '../public/outfits.js';
const tmp=await mkdtemp(path.join(os.tmpdir(),'crownfront-icons-'));
const edge=spawn(process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
 ['--headless=new','--use-angle=swiftshader','--enable-unsafe-swiftshader','--remote-debugging-port=9231','--user-data-dir='+tmp,'about:blank'],
 {stdio:'ignore',windowsHide:true});
let ws;
try{
 let pages;for(let i=0;i<100;i++){try{pages=await(await fetch('http://127.0.0.1:9231/json/list')).json();break;}catch{}await new Promise(r=>setTimeout(r,150));}
 ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 let seq=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}};
 const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 const evalJS=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 await send('Page.enable');await send('Runtime.enable');await send('Page.navigate',{url:'http://127.0.0.1:8080/icon-baker.html'});
 for(let i=0;i<100&&!await evalJS('!!window.ready').catch(()=>false);i++)await new Promise(r=>setTimeout(r,150));
 const out='public/piece-icons';await mkdir(out,{recursive:true});
 const requested=process.argv.slice(2);
 for(const type of requested.length?['king',...ROSTER].filter(t=>requested.includes(t)):['king',...ROSTER]){
  const data=await evalJS('window.renderUnit('+JSON.stringify(type)+')');
  await writeFile(path.join(out,type+'.png'),Buffer.from(data.split(',')[1],'base64'));console.log(type);
 }
 for(const outfit of requested.length?KING_OUTFITS.filter(v=>requested.includes('outfit:'+v.id)):KING_OUTFITS){
  const data=await evalJS('window.renderUnit("king",'+JSON.stringify(outfit.id)+')');
  await writeFile(path.join(out,'outfit-'+outfit.id+'.png'),Buffer.from(data.split(',')[1],'base64'));
 }
}finally{ws?.close();edge.kill();await rm(tmp,{recursive:true,force:true,maxRetries:4,retryDelay:200}).catch(()=>{});}
