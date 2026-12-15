// Use an isolated browser profile against the local preview.
import {chromium} from 'playwright'
import {fresh} from './game.js'
import assert from 'node:assert/strict'
const url='http://127.0.0.1:'+(Number(process.env.PORT)||4173)+'/'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--disable-webgl','--autoplay-policy=no-user-gesture-required']})
const p=await browser.newPage({viewport:{width:390,height:844}}),errors=[]
p.setDefaultTimeout(12000)
p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url().slice(0,110))})
const click=async a=>p.locator((await p.locator('dialog[open]').count()?'dialog[open] ':'')+'[data-act="'+a+'"]:visible').first().click()
const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('nightshift-save-v1')))
const select=async (id,v)=>p.selectOption('#'+id,v)
const random=async()=>{
 for(const key of ['policy','delivery'])assert.equal(await p.inputValue('#'+key),'random')
 assert(!await p.locator('#method').isVisible()&&!await p.locator('.fw-picks').isVisible())
}
const begin=async()=>{await click('continue');await click('path:soc');await click('start');await random()}
const move=async k=>{await click('career');await click('transfer');await click('move:'+k)}
try{
 await p.goto(url,{timeout:60000})
 await begin();await click('start')
 let s=await save()
 for(const k of ['policy','delivery'])assert.equal(s.frameworks[k],'random')
 await p.reload();await p.waitForSelector('.fw-line')
 assert.deepEqual((await save()).frameworks,s.frameworks)
 await move('arch')
 assert.equal(await p.inputValue('#employer-kind'),'internal')
 assert(!await p.locator('#policy').isVisible())
 await click('moveNow')
 assert.deepEqual((await save()).frameworks,s.frameworks)
 await move('strategy');await random()
 await select('policy','manual');await select('delivery','manual')
 await p.check('[name=standard][value=iso]');await select('method','togaf')
 await p.fill('#employer-name','Fictional Advisory')
 await click('moveNow')
 s=await save()
 assert.equal(s.profile.company,'Fictional Advisory')
 assert.deepEqual(s.frameworks,{policy:'manual',delivery:'manual',method:'togaf',standards:['iso']})
 await p.reload();await p.waitForSelector('.fw-line');assert.match(await p.locator('.fw-line').innerText(),/27001.*TOGAF/)
 await click('settings');await click('frameworks');assert.equal(await p.locator('#policy,#delivery').count(),0);await click('close')
 await move('mssp');await random()
 await click('close');assert.deepEqual((await save()).frameworks,s.frameworks)
 await move('mssp');await click('moveNow')
 s=await save()
 assert.equal(s.path,'mssp');assert.equal(s.frameworks.policy,'random')
 await move('mssp');await random()
 await select('policy','manual');await p.check('[name=standard][value=ism]');await click('moveNow')
 assert.deepEqual((await save()).frameworks.standards,['ism'])
 await move('soc');await random();await click('moveNow')
 await move('ciso');await select('employer-kind','new');await random()
 await select('delivery','manual');await select('method','safe');await click('moveNow')
 assert.equal((await save()).frameworks.method,'safe')
 await click('settings');await click('new');await click('erase');await begin();await click('close')
 for(const event of [10,11]){
  const state={...fresh('soc',4),phase:'event',event}
  await p.evaluate(x=>localStorage.setItem('nightshift-save-v1',JSON.stringify(x)),state)
  await p.reload();await click('respond:0');await click('proceed');await random()
  await select('policy','manual');await p.check('[name=standard][value=rmf]');await click('joinNow')
  const after=await save()
  assert.deepEqual(after.frameworks.standards,['rmf']);assert.equal(after.employerNumber,2)
 }
 assert.deepEqual(errors,[])
 console.log('PASS · random onboarding, internal, consulting, MSSP, cancel, same role, new company, new game, offer and redundancy')
}catch(e){console.error(e,errors);process.exitCode=1}finally{await browser.close()}
