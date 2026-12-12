// Run against the local dist preview in a fresh Chromium profile.
// The analyser samples only the game's speech element. No device input is used.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const url='http://127.0.0.1:'+(Number(process.env.PORT)||4173)+'/'
async function exercise(autoplay){
 const policy=autoplay?'no-user-gesture-required':'user-gesture-required'
 const browser=await chromium.launch({
  executablePath:process.env.CHROME_PATH||undefined,
  headless:true,args:['--autoplay-policy='+policy]
 })
 try{
  const p=await browser.newPage({viewport:{width:390,height:844}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(12000)
  await p.addInitScript(allowed=>{
   const monitor=window.testAudio={state:'',shapes:new Set(),peak:0}
   const Media=window.Audio
   window.Audio=class extends Media{
    constructor(...args){
     super(...args)
     monitor.media=this
     if(!allowed)return
     const ctx=new AudioContext(),meter=ctx.createAnalyser()
     ctx.createMediaElementSource(this).connect(meter);meter.connect(ctx.destination)
     const data=new Float32Array(meter.fftSize)
     setInterval(()=>{
      meter.getFloatTimeDomainData(data)
      monitor.peak=Math.max(monitor.peak,...data)
     },25)
    }
   }
   document.addEventListener('briefing',e=>{
    monitor.state=e.detail.phase
    clearInterval(monitor.handle)
    if(monitor.state==='playing')
     monitor.handle=setInterval(()=>monitor.shapes.add(e.detail.viseme()),25)
   })
  },autoplay)
  await p.goto(url)
  const until=phase=>p.waitForFunction(s=>window.testAudio.state===s,phase)
  const button=p.locator('[data-voice]')
  if(!autoplay){
   await until('blocked')
   assert.equal(await button.innerText(),'Start audio')
   await button.click()
  }
  await until('playing')
  await p.waitForFunction(()=>window.testAudio.shapes.size>=3)
  assert(await p.evaluate(()=>!testAudio.media.paused&&!testAudio.media.muted))
  if(autoplay)await p.waitForFunction(()=>window.testAudio.peak>.01)
  await until('done')
  assert.equal(await button.innerText(),'Replay')
  await button.click()
  await until('playing')
  await button.click()
  assert(await p.evaluate(()=>testAudio.media.paused))
  await p.click('[data-act="settings"]')
  await p.click('[data-act="toggle:speech"]')
  await p.click('[data-act="close"]')
  await p.reload()
  await p.waitForSelector('[data-voice]')
  assert(await p.evaluate(()=>testAudio.media.paused))
  await button.click()
  await until('playing')
  await p.click('[data-act="sound"]')
  assert(await p.evaluate(()=>testAudio.media.paused))
  assert.deepEqual(errors,[])
  console.log('PASS',policy,'play, facial cues, replay and persistent controls')
 }finally{await browser.close()}
}
await exercise(true)
await exercise(false)
