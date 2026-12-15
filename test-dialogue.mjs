// Run against the local preview. Compare actual controls and played files with
// the active career, without depending on heading text or response order.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {standards,methods,baseline} from './frameworks.js'
import {fresh,current} from './game.js'
const url='http://127.0.0.1:'+(Number(process.env.PORT)||4173)+'/'
const browser=await chromium.launch({
 executablePath:process.env.CHROME_PATH||undefined,
 headless:true,args:['--disable-webgl','--autoplay-policy=no-user-gesture-required']
})
try{
 for(const [i,key] of standards.entries()){
  const p=await browser.newPage({viewport:{width:390,height:844}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  const click=async action=>p.locator('[data-act="'+action+'"]:visible').first().click()
  const s=fresh('arch',1)
  s.frameworks={...baseline(),standards:[key],method:methods[i%methods.length]}
  await p.addInitScript(state=>{
   localStorage.setItem('nightshift-save-v1',JSON.stringify(state))
   window.played=[]
   document.addEventListener('briefing',e=>{
    if(e.detail.phase==='playing')window.played.push(e.detail.file)
   })
  },s)
  await p.goto(url)
  const verify=async()=>{
   const c=current(s)
   assert.equal(await p.locator('article .brief').innerText(),c.brief)
   const content=await p.locator('article').innerText()
   for(const [label] of c.options)assert(content.includes(label),label)
  }
  await verify()
  async function practice(level,step){
   await click('override')
   await p.selectOption('#pickLevel',String(level))
   await p.selectOption('#pickStep',String(step))
   await click('practice')
   s.level=level;s.step=step
  }
  await practice(3,0)
  await verify()
  for(let level=1;level<=6;level++){
   await practice(level,3)
   const c=current(s)
   assert.equal(await p.locator('article .brief').innerText(),c.brief)
   const lab=await p.locator('#lab').innerText()
   for(const item of c.items){
    const label=level===1?item[0]:item
    assert(lab.includes(label),label)
   }
   await p.waitForFunction(file=>window.played.includes(file),c.context.speech[0])
   if(level===1){
    await click('record:0')
    await p.waitForFunction(file=>window.played.includes(file),c.callerFile)
    assert((await p.locator('#lab').innerText()).includes(c.caller))
   }
  }
  assert.deepEqual(errors,[])
  console.log('PASS',key,s.frameworks.method,'incident, design, six practicals and payroll recording')
  await p.close()
 }
}finally{await browser.close()}
