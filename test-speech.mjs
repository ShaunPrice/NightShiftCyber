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
  const p=await browser.newPage({hasTouch:true,viewport:{width:390,height:844}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(12000)
  await p.addInitScript(()=>{
   const monitor=window.testAudio={state:'',shapes:new Set(),peak:0}
   const Media=window.Audio
   window.Audio=class extends Media{
    constructor(...args){
     super(...args)
     monitor.media=this
     const ctx=new AudioContext(),meter=ctx.createAnalyser()
     document.addEventListener("click",()=>ctx.resume(),{once:true})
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
  })
  await p.goto(url)
  const until=phase=>p.waitForFunction(s=>window.testAudio.state===s,phase)
  const button=p.locator('[data-voice]')
  if(!autoplay){
   const start=p.getByRole('button',{name:'Start with sound'})
   await start.waitFor()
   assert(await p.evaluate(()=>testAudio.media.paused))
   await start.tap()
  }
  await until('playing')
  await p.waitForFunction(()=>window.testAudio.shapes.size>=3)
  assert(await p.evaluate(()=>!testAudio.media.paused&&!testAudio.media.muted))
  await p.waitForFunction(()=>window.testAudio.peak>.01)
  assert.equal(await p.locator('dialog[open]').count(),0)
  assert(await p.evaluate(()=>testAudio.media.src.endsWith('/welcome.mp3')))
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
  if(!autoplay){
   // New tab, new storage. Silence is an explicit, persistent choice.
   const q=await browser.newPage({viewport:{width:320,height:640}})
   q.setDefaultTimeout(12000)
   await q.goto(url)
   await q.getByRole('button',{name:'Play muted'}).click()
   await q.reload()
   await q.waitForSelector('[data-voice]')
   assert.equal(await q.locator('dialog[open]').count(),0)
   assert.equal(await q.evaluate(()=>JSON.parse(localStorage.getItem('ns-options')).sound),false)
   await q.click('[data-act="sound"]')
   await q.waitForSelector('[data-voice].speaking')
   await q.close()
  }
  assert.deepEqual(errors,[])
  console.log('PASS',policy,'play, facial cues, replay and persistent controls')
 }finally{await browser.close()}
}
await exercise(true)
await exercise(false)
