// Dialogue and effects have separate signal paths. No continuously running sound.
import tracks from './visemes.json' with {type:'json'}
export const options={sound:true,speech:true,effects:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches}
try{
 const old=JSON.parse(localStorage.getItem('ns-options'))
 for(const k of Object.keys(options))if(typeof old?.[k]==='boolean')options[k]=old[k]
}catch{}

let ctx, master
export function wake(){
 if(!options.sound)return
 try{
  if(!ctx){
   ctx=new AudioContext()
   master=ctx.createGain()
   master.gain.value=.43
   master.connect(ctx.destination)
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }catch{}
}
export function volume(){
 if(master)master.gain.setTargetAtTime(options.sound&&options.effects&&!document.hidden ? .43 : 0,ctx.currentTime,.02)
 if(!options.sound||!options.speech)stopVoice()
 try{localStorage.setItem('ns-options',JSON.stringify(options))}catch{}
}
function tone(freq,end,duration,volume,start=0,type='sine'){
 if(!ctx||!master)return
 const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+start
 osc.type=type;osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration)
 gain.gain.setValueAtTime(.00001,t);gain.gain.exponentialRampToValueAtTime(volume,t+Math.min(.05,duration*.25));gain.gain.exponentialRampToValueAtTime(.00001,t+duration)
 osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+duration+.02)
}
export function fx(id){
 if(!options.sound||!options.effects||!ctx||document.hidden)return
 if(id==='select')tone(590,445,.07,.08,0,'triangle')
 if(id==='next')[330,495].forEach((f,i)=>tone(f,f,.21,.07,i*.065))
 if(id==='bad')tone(234,175,.28,.075,0,'triangle')
 if(id==='good'||id==='win')[392,493.88,587.33,...(id==='win'?[784,987.77,1174.66]:[])].forEach((f,i)=>tone(f,f,.53,.072,i*.09))
}

// A single reusable media element preserves the browser's user activation.
// Its clock drives all facial motion, including when the network stalls.
const player=new Audio()
player.preload='auto'
player.volume=1
let remainder=[]
let current='',phase='idle',token=0,frame=0,controller,source,started=0,held='',timer=0
const viseme=()=>phase==='playing'?tracks[current]?.[Math.floor((seconds()+.026)*25)]||'X':'X'
const seconds=()=>source?Math.max(0,ctx.currentTime-started):player.currentTime
const duration=()=>source?source.buffer.duration:player.duration
const getURL=file=>window.nightShiftCyberSpeech?.[file]||'audio/'+file+'.mp3'+(file==='welcome'?'':file==='events-8'||file==='events-19'?'?v=2.6.0':'?v=2.4.0')
export const awaitingGesture=()=>phase==='blocked'
const playing=()=>phase==='playing'||phase==='loading'
export function syncVoice(){
 const text=!options.sound||!options.speech?'Enable voice':({playing:'Stop',loading:'Loading…',blocked:'Start audio',failed:'Retry audio',done:'Replay',idle:'Play voice'})[phase]
 const target=document.querySelector('dialog[open]')||document
 target.querySelectorAll('[data-voice]').forEach(el=>{
  el.classList.toggle('speaking',phase==='playing')
  el.classList.toggle('blocked',phase==='blocked'||phase==='failed')
  el.setAttribute('aria-label',phase==='playing'||phase==='loading'?'Stop narration':text)
  el.setAttribute('title',phase==='failed'?'Audio unavailable. Try again.':el.getAttribute('aria-label'))
  const title=el.querySelector('span')
  if(title)title.textContent=text
 })
}
function report(next){
 phase=next
 cancelAnimationFrame(frame)
 syncVoice()
 document.dispatchEvent(new CustomEvent('briefing',{detail:{talking:phase==='playing',viseme,file:current,phase}}))
 const target=document.querySelector('dialog[open]')||document
 const faces=[...target.querySelectorAll('[data-portrait]')]
 const buttons=[...target.querySelectorAll('[data-voice]')]
 let previous=-1
 function drive(){
  const t=seconds(),running=phase==='playing',d=duration()
  const progress=running&&d>0?Math.min(1,t/d):0
  for(const b of buttons)b.style.setProperty('--spoken',(100*progress).toFixed(1)+'%')
  if(faces.length){
   let shape=0
   if(running&&options.motion){
    shape=Math.max(0,'XABCDEFGHI'.indexOf(viseme()))
    const blink=(t+1.66)%3.41
    if(blink<.12&&shape===0)shape=blink<.033||blink>.09?11:10
   }
   if(shape!==previous){
    for(const face of faces)face.style.backgroundPosition=(shape%4)*100/3+'% '+Math.floor(shape/4)*50+'%'
    previous=shape
   }
  }
  if(running)frame=requestAnimationFrame(drive)
 }
 drive()
}
function detach(){
 token++
 clearTimeout(timer)
 controller?.abort();controller=null
 player.onended=player.onplaying=player.onwaiting=player.onerror=null
 player.pause()
 if(source){source.onended=null;try{source.stop()}catch{}source.disconnect();source=null}
}
export function stopVoice(){
 detach();held='';remainder=[];current='';report('idle')
}
export function voice(file,manual=false){
 if(manual&&playing()){stopVoice();return}
 stopVoice()
 if(!file||!options.sound||!options.speech)return
 if(document.hidden){held=file;return}
 if(Array.isArray(file)){
  remainder=file.slice(1)
  file=file[0]
 }
 const id=token,url=getURL(file)
 current=file
 report('loading')
 function complete(state){
  if(id!==token)return
  if(remainder.length&&(state==='done'||state==='failed')){voice(remainder);return}
  detach();report(state)
 }
 const start=()=>{if(id===token){clearTimeout(timer);report('playing')}}
 const finish=()=>complete('done')
 // Some hosts and embedded browsers refuse ranged media reads. Retry as
 // an ordinary same-origin file and decode it locally, without a remote TTS API.
 async function recover(error){
  if(id!==token||controller)return
  if(error?.name==='NotAllowedError'){complete('blocked');return}
  if(!ctx||ctx.state!=='running'){complete('failed');return}
  player.onended=player.onplaying=player.onwaiting=player.onerror=null
  player.pause()
  controller=new AbortController()
  try{
   const res=await fetch(url,{signal:controller.signal})
   if(!res.ok)throw Error('Missing audio')
   const buf=await ctx.decodeAudioData(await res.arrayBuffer())
   if(id!==token)return
   source=ctx.createBufferSource();source.buffer=buf;source.connect(ctx.destination)
   source.onended=finish;started=ctx.currentTime;source.start();start()
  }catch{complete('failed')}
 }
 player.onplaying=start
 player.onended=finish
 player.onerror=()=>recover()
 player.onwaiting=()=>{if(id===token&&phase==='playing'){report('loading');timer=setTimeout(()=>complete('failed'),12000)}}
 timer=setTimeout(()=>complete('failed'),12000)
 player.src=url
 player.play().catch(recover)
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  const resume=playing()?[current,...remainder]:held
  stopVoice();held=resume
 }else if(held)voice(held)
 volume()
})
