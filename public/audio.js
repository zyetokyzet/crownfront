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
    const files={music:'background-music.mp3',battle:'gameplay.mp3',click:'select.mp3',select:'select.mp3',attack:'punch.mp3',skill:'sword-cut.mp3',guard:'punch.mp3',victory:'round-winner.mp3',roundWin:'round-winner.mp3',defeat:'game-over.mp3',shop:'shop-open.mp3',mirage:'mirage-transformation.mp3',duskstep:'duskstep-flicker.mp3',solsticeBeam:'solstice-beam.mp3',solsticeBarrage:'solstice-barrage.mp3'};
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
  applySettings(settings={}){
    this.settings=settings;
    if(!this.context)return;
    const now=this.context.currentTime;
    const music=Math.max(0,Math.min(100,Number(settings.musicVolume??30)))/100;
    const sfx=Math.max(0,Math.min(100,Number(settings.sfxVolume??65)))/100;
    this.musicGain.gain.setTargetAtTime(music*.12,now,.08);
    this.sfxGain.gain.setTargetAtTime(sfx*.26,now,.04);
    if(this.media.music){this.media.music.volume=music;if(music===0)this.media.music.pause();else if(this.context.state==='running')this.media.music.play().catch(()=>{});}
    if(this.media.battle)this.media.battle.volume=sfx;
    if(music===0&&this.timer){clearInterval(this.timer);this.timer=null;}
    else if(music>0)this.startMusic();
  }
  startMusic(){
    if(this.media?.music){
      if(Number(this.settings.musicVolume??30)>0){this.media.music.volume=this.battleWanted?0:Math.max(0,Math.min(100,Number(this.settings.musicVolume??30)))/100;this.media.music.play().catch(()=>{});}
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
    if(this.media?.music&&Number(this.settings.musicVolume??30)>0)this.media.music.volume=Math.max(0,Math.min(100,Number(this.settings.musicVolume??30)))/100;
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
    const media=this.media?.[kind];
    if(media&&Number(this.settings.sfxVolume??65)>0){
      const voice=media.cloneNode();voice.volume=Math.max(0,Math.min(100,Number(this.settings.sfxVolume??65)))/100;
      voice.play().catch(()=>this.playTone(kind));return;
    }
    this.playTone(kind);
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
