const SETTINGS_KEY='crownfront.hub.v1';

function readSettings(){
  try{return JSON.parse(localStorage.getItem(SETTINGS_KEY))?.settings||{};}catch{return {};}
}

// Supplied local audio is preferred; the small synthesized cues remain as a
// fallback when a media file is unavailable. Music attempts autoplay on load;
// browser autoplay restrictions are handled by retrying on the first gesture.
export class CrownfrontAudio{
  constructor(){
    this.context=null;this.musicGain=null;this.sfxGain=null;this.timer=null;this.step=0;this.settings=readSettings();
    const files={music:'background-music.mp3',shop:'kaching.mp3',purchase:'purchase.mp3'};
    this.media=Object.fromEntries(Object.entries(files).map(([key,file])=>{
      const track=new Audio(new URL(`./audio/${file}`,import.meta.url));track.preload=key==='music'?'metadata':'auto';
      if(key==='music'||key==='battle')track.loop=true;
      return [key,track];
    }));
    this.battleStartPending=false;this.battleRequest=0;
  }
  unlock(){
    const AudioContext=window.AudioContext||window.webkitAudioContext;
    if(!AudioContext){this.startMusic();return true;}
    if(!this.context){
      this.context=new AudioContext();
      this.musicGain=this.context.createGain();this.musicGain.connect(this.context.destination);
      this.sfxGain=this.context.createGain();this.sfxGain.connect(this.context.destination);
      this.applySettings(this.settings);
    }
    if(this.context.state==='suspended')this.context.resume().catch(()=>{});
    this.startMusic();if(this.battleWanted)this.startBattle();return true;
  }
  setVisible(visible){
    this.hidden=!visible;
    if(this.ambienceGain)this.ambienceGain.gain.setValueAtTime(this.hidden?0:Number(this.settings.sfxVolume??65)/100*.32,this.context.currentTime);
    if(this.sfxGain)this.sfxGain.gain.setValueAtTime(this.hidden?0:Number(this.settings.sfxVolume??65)/100*.26,this.context.currentTime);
    if(this.hidden){
      this.media.music.pause();
      if(this.context?.state==='running')this.context.suspend().catch(()=>{});
    }else if(this.started){
      if(this.context?.state==='suspended')this.context.resume().catch(()=>{});
      this.startMusic();
    }
  }
  begin(){
    this.started=true;this.hidden=document.hidden;
    this.unlock();
  }
  applySettings(settings={}){
    this.settings=settings;
    if(!this.context)return;
    const now=this.context.currentTime;
    const music=Math.max(0,Math.min(100,Number(settings.musicVolume??30)))/100;
    const sfx=Math.max(0,Math.min(100,Number(settings.sfxVolume??65)))/100;
    if(this.ambienceGain)this.ambienceGain.gain.setTargetAtTime(this.hidden?0:sfx*.32,now,.08);
    this.musicGain.gain.setTargetAtTime(music*.12,now,.08);
    this.sfxGain.gain.setTargetAtTime(this.hidden?0:sfx*.26,now,.04);
    if(this.media.music){this.media.music.volume=this.battleWanted?0:music*.18;if(music===0||this.hidden||!this.started)this.media.music.pause();else if(this.context.state==='running')this.media.music.play().catch(()=>{});}
    if(this.media.battle)this.media.battle.volume=sfx;
    if(music===0&&this.timer){clearInterval(this.timer);this.timer=null;}
    else if(music>0)this.startMusic();
  }
  startMusic(){
    if(!this.started||this.hidden)return;
    if(this.media?.music){
      if(Number(this.settings.musicVolume??30)>0){this.media.music.volume=this.battleWanted?0:Math.max(0,Math.min(100,Number(this.settings.musicVolume??30)))/100*.18;this.media.music.play().catch(()=>{});}
      return;
    }
    if(!this.context||this.timer||Number(this.settings.musicVolume??30)===0)return;
    const notes=[261.63,329.63,392,329.63,293.66,349.23,440,349.23,261.63,329.63,392,523.25,293.66,349.23,440,392];
    this.timer=setInterval(()=>{
      if(!this.context||this.context.state!=='running')return;
      const i=this.step++%notes.length,now=this.context.currentTime;
      this.tone(notes[i],now,.48,'triangle',.15,this.musicGain);
      if(i%4===0){this.tone(notes[i]/2,now,.92,'sine',.08,this.musicGain);this.tone(notes[(i+4)%notes.length]*1.5,now,.34,'sine',.045,this.musicGain);}
    },620);
  }
  startBattle(){
    this.battleWanted=true;
    if(this.media?.music)this.media.music.volume=0;
    this.startAmbience();
    const track=this.media?.battle;
    if(!track||Number(this.settings.sfxVolume??65)===0||!track.paused||this.battleStartPending)return;
    track.volume=Math.max(0,Math.min(100,Number(this.settings.sfxVolume??65)))/100;
    const request=++this.battleRequest;this.battleStartPending=true;
    track.play().catch(()=>{}).finally(()=>{
      if(request===this.battleRequest)this.battleStartPending=false;
    });
  }
  stopBattle(){
    this.battleWanted=false;
    if(this.ambience){this.ambience.stop();this.ambience.disconnect();this.ambience=null;}
    if(this.ambienceGain){this.ambienceGain.disconnect();this.ambienceGain=null;}
    if(this.media?.music&&Number(this.settings.musicVolume??30)>0)this.media.music.volume=Math.max(0,Math.min(100,Number(this.settings.musicVolume??30)))/100*.18;
    this.battleRequest++;this.battleStartPending=false;
    const track=this.media?.battle;
    if(track){track.pause();track.currentTime=0;}
  }
  tone(frequency,when,duration,wave='sine',level=.4,destination=this.sfxGain){
    if(!this.context||!destination)return;
    const osc=this.context.createOscillator(),gain=this.context.createGain();
    osc.type=wave;osc.frequency.setValueAtTime(frequency,when);
    gain.gain.setValueAtTime(.0001,when);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,level),when+.018);
    gain.gain.exponentialRampToValueAtTime(.0001,when+duration);
    osc.connect(gain);gain.connect(destination);osc.start(when);osc.stop(when+duration+.03);
  }
  play(kind='click'){
    if(kind==='battle'){this.startBattle();return;}
    if(kind==='shop'||kind==='purchase'){
      const voice=this.media[kind].cloneNode();
      voice.volume=Math.max(0,Math.min(100,Number(this.settings.sfxVolume??65)))/100;
      if(voice.volume>0)voice.play().catch(()=>{});
      return;
    }
    if(kind!=='music'){this.playDesigned(kind);return;}
    const media=this.media?.[kind];
    if(media&&Number(this.settings.sfxVolume??65)>0){
      const voice=media.cloneNode();voice.volume=Math.max(0,Math.min(100,Number(this.settings.sfxVolume??65)))/100;
      voice.play().catch(()=>this.playTone(kind));return;
    }
    this.playTone(kind);
  }
  startAmbience(){
    if(!this.context||this.ambience)return;
    const c=this.context, length=c.sampleRate*4, buffer=c.createBuffer(1,length,c.sampleRate);
    const data=buffer.getChannelData(0);
    let low=0;
    for(let i=0;i<length;i++){
      low=(low+.025*(Math.random()*2-1))/1.025;
      data[i]=low*Math.min(1,i/800,(length-1-i)/800);
    }
    const source=c.createBufferSource(), filter=c.createBiquadFilter(), gain=c.createGain();
    source.buffer=buffer;source.loop=true;filter.type='lowpass';filter.frequency.value=520;
    gain.gain.value=this.hidden?0:Number(this.settings.sfxVolume??65)/100*.32;
    source.connect(filter);filter.connect(gain);gain.connect(c.destination);source.start();
    this.ambience=source;this.ambienceGain=gain;
  }
  playDesigned(kind){
    if(!this.context||Number(this.settings.sfxVolume??65)<=0)return;
    const c=this.context, now=c.currentTime;
    // Each layer is a short pitched transient or a filtered noise sweep.
    const presets={
      click:[[920,660,.055,.16],[1350,1100,.035,.05]],
      select:[[680,940,.09,.18]],move:[[260,390,.12,.12]],
      attack:[[145,48,.19,.35],['noise',1600,.12,.2]],
      skill:[[320,760,.25,.2],['noise',2200,.24,.13]],
      guard:[[220,165,.22,.24],[440,330,.16,.12]],
      shop:[[520,780,.12,.16],[1040,1040,.22,.08]],
      victory:[[392,523,.22,.18],[659,784,.35,.13]],
      roundWin:[[480,640,.14,.16],[800,960,.22,.1]],
      defeat:[[240,120,.32,.22],['noise',400,.25,.12]],
      mirage:[[460,1050,.28,.16],['noise',3000,.2,.09]],
      duskstep:[[1100,180,.12,.18],['noise',2400,.14,.12]],
      solsticeBeam:[[180,900,.22,.23],['noise',1800,.2,.17]],
      solsticeBarrage:[[140,700,.4,.26],['noise',2600,.36,.2]],
      blocked:[[150,115,.09,.12]]
    };
    (presets[kind]||presets.click).forEach(([from,to,duration,level],index)=>{
      const start=now+(kind==='victory'||kind==='roundWin'||kind==='shop'?index*.12:0);
      const env=c.createGain();env.gain.setValueAtTime(.0001,start);
      env.gain.exponentialRampToValueAtTime(level,start+.008);
      env.gain.exponentialRampToValueAtTime(.0001,start+duration);
      env.connect(this.sfxGain);
      let voice;
      if(from==='noise'){
        const buffer=c.createBuffer(1,Math.ceil(c.sampleRate*duration),c.sampleRate);
        const data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
        voice=c.createBufferSource();voice.buffer=buffer;
        const filter=c.createBiquadFilter();filter.type='bandpass';filter.frequency.setValueAtTime(to,start);
        filter.frequency.exponentialRampToValueAtTime(to*.4,start+duration);voice.connect(filter);filter.connect(env);
      }else{
        voice=c.createOscillator();voice.type=kind==='attack'?'triangle':'sine';
        voice.frequency.setValueAtTime(from,start);voice.frequency.exponentialRampToValueAtTime(to,start+duration);voice.connect(env);
      }
      voice.onended=()=>{voice.disconnect();env.disconnect();};voice.start(start);voice.stop(start+duration);
    });
  }
  playTone(kind='click'){
    if(!this.context)return;
    const now=this.context.currentTime;
    const patterns={
      click:[[620,.055,.22]],select:[[760,.07,.24],[980,.08,.12]],move:[[330,.11,.22],[440,.1,.12]],
      attack:[[180,.12,.34],[105,.2,.2]],skill:[[392,.12,.2],[587,.18,.24],[784,.24,.15]],
      guard:[[220,.12,.25],[330,.2,.15]],victory:[[523,.16,.18],[659,.18,.16],[784,.32,.15]],
      defeat:[[330,.18,.18],[247,.26,.18],[196,.4,.14]],blocked:[[145,.1,.16]]
    };
    for(const [f,d,l] of patterns[kind]||patterns.click)this.tone(f,now,d,kind==='attack'?'sawtooth':'triangle',l);
  }
}

export const audio=new CrownfrontAudio();
