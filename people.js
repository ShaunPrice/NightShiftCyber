/*! fflate v0.8.3 · https://github.com/101arrowz/fflate
MIT License

Copyright (c) 2026 Arjun Barrett

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.*/
import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { gunzipSync } from 'three/examples/jsm/libs/fflate.module.js'
import { visemes, lips } from './articulation.js'
import { cast, gestures } from './characters/actors.js'

// All cast data is embedded locally. The original glTF copyright notices
// and full MIT licence are retained in both the data and the JS bundle.
const loader=new GLTFLoader()
async function decode(data){
  const bytes=typeof Uint8Array.fromBase64==='function'?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),s=>s.charCodeAt(0))
  const packet=gunzipSync(bytes)
  return loader.parseAsync(packet.buffer.slice(packet.byteOffset,packet.byteOffset+packet.byteLength),'')
}
const names=[
  'Grace Olivia Fatima Aisha Priya Priyanka Ruby Neha Ana Lina',
  'Mia Amy Mel Rachel Ella Jo Nina Eva Dani Sam',
  'Lea Zoe Marla Hana Chloe Nadia',
  'Helen Margaret',
  'Raj Ben Marcus Jordan Ravi Arjun David Kwame',
  'Leo Daniel Cal Felix Wei Matt',
  'Lou Owen',
  'Tom Noah'
]
export function getActor(speaker,board,gender){
  const key=speaker.trim().split(/[\s·]/)[0].toLowerCase()
  const i=names.findIndex(row=>row.toLowerCase().split(' ').includes(key))
  // Role-only briefings use a stable casting choice for each department.
  if(i<0&&speaker){
    const senior=/director|partner|principal|executive|founder/i.test(speaker)
    const choices=gender==='m'?(senior?[4,5,6]:[4,5,7]):(senior?[0,1,3]:[0,1,2])
    const code=Array.from(speaker).reduce((n,c)=>(Math.imul(n,31)+c.codePointAt(0))>>>0,0)
    return choices[code%choices.length]
  }
  if(gender==='m'&&i<4)return board?6:5
  if(gender==='f'&&i>=4)return board?3:1
  return i<0?(board?3:0):i
}
function releaseObject(object){
  const disposed=new Set()
  const drop=r=>{if(r&&!disposed.has(r)){r.dispose();disposed.add(r)}}
  object.traverse(o=>{
    if(o.isSkinnedMesh)drop(o.skeleton)
    if(!o.isMesh)return
    drop(o.geometry)
    for(const map of [o.material.map,o.material.normalMap]){map?.image?.close?.();drop(map)}
    drop(o.material)
  })
}
const sin=Math.sin,pi=Math.PI,tau=pi*2
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
function makeActor(id,source,clips){
  const actor=source.scene, mixer=new T.AnimationMixer(actor)
  const nodes={}
  actor.traverse(o=>{
    if(o.name.startsWith('Bip01_'))nodes[o.name.slice(6)]=o
    if(!o.isSkinnedMesh)return
    o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true
    const face=o.material.name.endsWith('head')
    o.material.roughness=face?.62:.86
    if(o.material.normalMap)o.material.normalScale.setScalar(face?.46:.7)
    if(o.material.name.endsWith('opacity')){
      o.material.transparent=true
      o.material.depthWrite=false
      o.material.alphaTest=.025
      o.material.side=T.DoubleSide
      o.material.forceSinglePass=false
      o.material.roughness=.71
      o.material.emissive.setHex(0x0d0804)
      o.castShadow=false
    }else if(o.material.name.endsWith('glasses')){
      o.material.transparent=true;o.material.alphaTest=.16
    }
  })
  const actions=clips.map((c,i)=>{
    c.tracks=c.tracks.filter(track=>actor.getObjectByName(track.name.split('.')[0]))
    const action=mixer.clipAction(c)
    action.time=[2.3,4.4,3.2,0,.5][i]+id*.17
    action.setEffectiveWeight(0).play()
    return action
  })
  const rest={}
  for(const [key,node] of Object.entries(nodes))rest[key]={p:node.position.clone(),q:node.quaternion.clone()}
  let current=-1, mouth=0, blinkClock=id*.81, lastRole=-1
  const turn=new T.Quaternion(), axis=new T.Vector3()
  const pose=[...visemes.X]
  const motionHead=nodes.Head?.quaternion.clone()
  // Biped face bones have head-local up on X and lateral on Z.
  function move(name,vertical=0,lateral=0,depth=0){
    const n=nodes[name];if(!n)return
    n.position.copy(rest[name].p)
    n.position.x+=vertical;n.position.z+=lateral;n.position.y+=depth
  }
  function update(role,t,dt,still,event){
    const {talking,mode,viseme}=event
    const voice=role===0&&talking, phase=t+id*4.321
    const family=/family|life|personal|care|loss|rest/i.test(mode)
    const anxious=/alert|attack|urgent|crisis/i.test(mode)
    const thinking=role===1?(phase%19<7.5):!voice&&(family||phase%22>15)
    const next=role===2?3:voice?1:thinking?2:role===1&&phase%26<3.8?4:0
    const reset=role!==lastRole||still
    if(reset||current!==next){
      if(next===1)actions[1].time=3.2+(phase*.3)%8
      if(next===2)actions[2].time=reset?3:0
      if(next===4)actions[4].time=0
      lastRole=role;current=next
    }
    // Normalised cross-fades from one motion to the next also handle a
    // line being interrupted before an earlier transition has completed.
    const factor=reset?1:1-Math.exp(-dt*(voice?6:4))
    for(let i=0;i<actions.length;i++){
      const a=actions[i], w=a.getEffectiveWeight()
      a.setEffectiveWeight(T.MathUtils.lerp(w,i===next?1:0,factor))
      a.timeScale=i===3?1:anxious?1.08:family?.79:.94
    }
    if(motionHead)nodes.Head.quaternion.copy(motionHead)
    mixer.update(still?0:dt)
    if(motionHead)motionHead.copy(nodes.Head.quaternion)
    // Coarticulate neighbouring phone shapes at the actual playback time.
    const key=voice&&!still&&viseme?viseme():'X'
    const shape=visemes[key]||visemes.X
    const blend=still||!voice?1:1-Math.exp(-dt*(key==='A'||key==='X'?55:34))
    for(let j=0;j<pose.length;j++)pose[j]+=(shape[j]-pose[j])*blend
    lips(pose,nodes,rest,move)
    mouth=clamp(pose[0]/.17)
    blinkClock+=still?0:dt
    const blink=still?0:Math.pow(Math.max(0,1-Math.abs((blinkClock%(3.26+id*.245))-.14)/.126),1.65)
    const expression=(anxious?.0018:0)+mouth*.0016
    for(const [s,d] of [['L',1],['R',-1]]){
      move(s+'EyeBlinkTop',-.010*blink,0,.0015*blink)
      move(s+'EyeBlinkBottom',.0024*blink)
      move(s+'InnerEyebrow',expression+.0006*sin(phase*1.9))
      move(s+'OuterEyebrow',expression*.48)
      const eye=nodes[s+'Eye']
      if(eye)eye.quaternion.copy(rest[s+'Eye'].q).multiply(turn.setFromAxisAngle(axis.set(0,1,0),.016*sin(phase*3)+.018*Math.tanh(6*sin(phase*1.8))))
    }
    if(nodes.Head){
      nodes.Head.rotateX(.029*sin(phase*.9)+(role===1?.07:0))
      nodes.Head.rotateZ((family?.055:.012)+.023*sin(phase*1.38)+(voice?.029*sin(phase*5.3):0))
    }
  }
  return {actor,update,dispose(){mixer.stopAllAction();mixer.uncacheRoot(actor);releaseObject(actor)}}
}

// Two practical sets share the same skyline and rain as the player desk.
// Their local origins are on the studio floor.
export function makeTeam({scene,box,unlit,boxMat,solid,lit,plane,horizontal,rounded,cylinder,texture,draw,group,glow,shade,spill,assemble,rand,land,invalidate}){
  const rooms=[group(scene,-4.2,-.79,-5.3),group(scene,4.2,-.79,-5.3)]
  const anchors=[]
  const charcoal=solid(0x141c25),steel=solid(0x677481,{metalness:.6,roughness:.31})
  const cream=solid(0xd4dbdf,{roughness:.34})
  const clipCache=[], actorCache=[], actors=[], anchorsByRoom=[]
  let state={speaker:'',mode:'work',talking:false,level:1},active=-1,dead=false,selection='',activeIds=[]
  const lightTexture=texture(draw(512,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#172430');g.addColorStop(.09,'#31414a');g.addColorStop(.39,'#1d2a32');g.addColorStop(1,'#081017')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<20000;i++){
      c.fillStyle=rand()<.5?'#ffffff08':'#00000020'
      c.fillRect(rand()*w,rand()*h,1,rand()*36)
    }
  }))
  const timber=texture(draw(1024,512,(c,w,h)=>{
    c.fillStyle='#8d593c';c.fillRect(0,0,w,h)
    for(let i=0;i<11000;i++){
      c.fillStyle=rand()<.55?'#ffd88814':'#12090233'
      c.fillRect(rand()*w,rand()*h,rand()*358,rand()*2)
    }
  }))
  const walnut=solid(0xfbd8b0,{map:timber,roughness:.35})
  const wall=lit(0x8293a6,{map:lightTexture})
  function display(board){
    return texture(draw(1280,720,(c,w,h)=>{
      const hex=board?'#faa663':'#5adedf'
      const gradient=c.createLinearGradient(0,0,w,h);gradient.addColorStop(0,'#142d41');gradient.addColorStop(1,'#081326')
      c.fillStyle=gradient;c.fillRect(0,0,w,h)
      c.fillStyle='#79d3ec14'
      for(let i=0;i<w;i+=40)c.fillRect(i,0,1,h)
      for(let i=0;i<h;i+=40)c.fillRect(0,i,w,1)
      c.fillStyle=hex
      for(let i=0;i<3;i++)c.fillRect(38+i*13,42-i*6,8,16+i*6)
      c.font='bold 22px sans-serif';c.fillStyle='#ebf3ff';c.fillText('M E R I D I A N',98,56)
      c.fillStyle=hex;c.font='19px monospace';c.fillText(board?'BOARD   /   SYD':'OPERATIONS   /   SYD',945,57)
      c.fillStyle='#d5eeff';c.font='bold 49px sans-serif'
      c.fillText(board?'Cyber resilience':'Network activity',37,144)
      if(!board){
        c.globalAlpha=.62;c.drawImage(land,10,169,963,507);c.globalAlpha=1
        for(const [x,y] of [[824,502],[750,421],[760,331],[520,285],[274,306],[240,307],[529,490],[640,375]]){
          c.strokeStyle=hex;c.lineWidth=2;c.beginPath();c.moveTo(873,516);c.quadraticCurveTo((873+x)/2,y-144,x,y);c.stroke()
          c.fillStyle='#ffbe54';c.beginPath();c.arc(x,y,9,0,tau);c.fill()
        }
        for(let i=0;i<5;i++){
          c.fillStyle='#235064';c.fillRect(970,169+i*97,274,87)
          c.fillStyle='#88cdde';for(let j=0;j<27;j++)c.fillRect(980+j*9.4,245+i*97,5,-rand()*60)
        }
      }else{
        for(let i=0;i<3;i++){
          const x=41+i*400
          c.fillStyle='#183448';c.fillRect(x,197,374,380)
          c.fillStyle='#92aaba';c.font='bold 22px sans-serif';c.fillText(['GOVERNANCE','OPERATIONS','RECOVERY'][i],x+20,244)
          for(let j=0;j<13;j++){
            c.fillStyle=j>9?hex:'#47b2c7';c.fillRect(x+28+j*25,541,18,-(48+rand()*92+j*9))
          }
        }
        c.fillStyle='#91afc1';c.font='19px monospace';c.fillText('STRATEGY     /     RISK     /     PEOPLE',42,654)
      }
      c.fillStyle='#000b182d';for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1)
    }))
  }
  const panelMaps=[display(false),display(true)]
  for(const [index,r] of rooms.entries()){
    r.visible=false
    const board=index===1
    const amber=board?0xffbe78:0x64ddff
    const block=(x,y,z,w,h,d,c,lit=false)=>box(x,y,z,w,h,d,c,lit?unlit:boxMat,r)
    const strip=(x,y,z,w,h,d,c=amber)=>{block(x,y,z,w,h,d,c,true);glow(x,y,z+.016,w+.72,h+.6,c,.3,r)}
    const lamp=(x,y,z,c,intensity)=>{
      const q=new T.PointLight(c,intensity,5.4,1.6);q.position.set(x,y,z);r.add(q);return q
    }
    const key=new T.DirectionalLight(board?0xffdfc0:0xffe5ce,board?2.08:1.95)
    key.position.set(-2.1,3.31,2.93);key.target.position.set(0,1.2,0)
    key.castShadow=true
    Object.assign(key.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.5,far:10})
    key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00036;key.shadow.normalBias=.009
    key.shadow.intensity=.75;key.shadow.radius=2.4
    r.add(key,key.target)
    lamp(1.2,2.3,-1.2,board?0xffa565:0x49dfff,8.2)
    lamp(-1.9,1.7,-.7,board?0xffae65:0x239dff,2.4)
    const practical=lamp(.72,1.26,.88,board?0x76beff:0x72ceff,.77)
    const floor=horizontal(8,7,solid(board?0x473429:0x172638),0,0,0,r);floor.receiveShadow=true
    block(0,3.17,-.3,8,.12,6.4,0x15252e)
    for(let i=-4;i<=4;i++){
      const x=i*.91
      block(x,3.03,-.2,.112,.16,6.3,board?0x492c1e:0x2b353d)
      if(i%2===0)strip(x,2.942,-.45,.041,.008,4.5,board?0xffce8f:0xc2f3ff)
    }
    for(let i=-3;i<=3;i++){
      const x=i*1.33+.28
      block(x,1.5,-3.11,.048,3.11,.088,0x223342)
      block(x-.02,1.5,-3.055,.004,3.11,.004,0x587486,true)
    }
    block(0,.24,-3.09,8,.48,.2,0x1c2d37)
    strip(0,.493,-2.99,8,.01,.01)
    plane(8,3,lit(0x65bfdb,{transparent:true,opacity:.059,depthWrite:false}),0,1.54,-3.07,r)
    for(const x of [-3.5,3.5]){
      block(x,1.5,0,.14,3.1,6.3,0x192530)
      for(let j=-3;j<=3;j++)block(x*.97,1.5,j,.052,3.12,.056,0x455861)
    }
    plane(3.95,3.08,wall,board?-1.99:-1.89,1.53,-2.957,r)
    for(let i=0;i<35;i++){
      const x=-3.88+i*.11
      block(x,1.5,-2.916,.078,3.1,.069,board?0x75432b:0x213443)
      if(i%14===0)strip(x+.049,1.53,-2.866,.02,2.92,.015)
    }
    const scale=board?1.05:1
    const px=board?-1.49:-1.57,py=1.713
    rounded(2.59*scale,1.48*scale,.09,.028,charcoal,px,py,-2.756,r)
    plane(2.52*scale,1.42*scale,lit(0xffffff,{map:panelMaps[index]}),px,py,-2.702,r)
    glow(px,py,-2.675,4.25,2.8,0x45cffc,.12,r)
    strip(.07,1.53,-2.84,.022,3.02,.02,board?0xffba66:0x75f4ff)
    for(const x of [-2.64,-1.31,-.03,1.29,2.57]){
      spill(x,-2.74,1.27,1.86,amber,.35,r,.006)
      block(x,.005,-1.4,.004,.003,4.17,0x07121a)
    }
    if(board){
      // Polished walnut table, laptop, speaker puck and glasses.
      const table=rounded(2.63,.075,1.93,.028,walnut,.29,.701,1.473,r)
      table.receiveShadow=true
      for(let i=0;i<3;i++){
        const x=[-.68,.28,.94][i],z=[.913,.94,.716][i]
        shade(x,z,.142,.14,r,.739)
        cylinder(.039,.113,solid(0x93b8c6,{roughness:.1,transparent:true,opacity:.46}),x,.797,z,r,.032)
        cylinder(.036,.071,solid(0x98bac1,{roughness:.18,transparent:true,opacity:.58}),x,.775,z,r,.031)
        cylinder(.039,.002,steel,x,.854,z,r)
      }
      const pc=group(r,-.36,.739,.853);pc.rotation.y=.21
      rounded(.351,.011,.242,.005,steel,0,.006,0,pc)
      const lid=group(pc,0,.016,.117);lid.rotation.x=.23
      rounded(.351,.228,.008,.004,steel,0,.105,0,lid)
      for(let i=-1;i<=1;i++)box(i*.012,.105,0.005,.007,.03+i*.011,.002,0xe3efff,unlit,lid)
      shade(0,.9,.54,.43,r,.739)
      rounded(.271,.017,.174,.007,charcoal,.563,.751,.87,r).rotation.y=-.16
      cylinder(.005,.148,steel,.584,.765,.865,r).rotation.z=1.44
      cylinder(.11,.03,charcoal,.01,.758,1.05,r)
      cylinder(.094,.004,lit(0x3ddbe7),.01,.775,1.05,r)
      cylinder(.092,.007,charcoal,.01,.778,1.05,r)
      for(const x of [-1.16,1.27]){
        rounded(.49,.59,.102,.049,charcoal,x,1.036,.136,r)
        rounded(.493,.087,.465,.04,charcoal,x,.526,.313,r)
        cylinder(.053,.48,steel,x,.24,.313,r)
      }
      for(const x of [1.66,2.63]){
        cylinder(.007,1.15,steel,x,2.51,-2.44,r)
        cylinder(.111,.249,solid(0x996339),x,2.12,-2.44,r,.195)
        cylinder(.18,.01,lit(0xffd6a1),x,1.995,-2.44,r)
        glow(x,1.995,-2.44,1.2,.83,0xffa552,.57,r)
      }
    }else{
      for(let i=0;i<5;i++){
        const x=-2.52+i*1.19
        block(x,.731,-2.31,1.177,.065,.66,0x3f5361)
        block(x,.357,-2.47,.15,.716,.185,0x273b48)
        for(const sign of [-1,1]){
          const px=x+sign*.272
          block(px,.919,-2.44,.048,.304,.039,0x333f49)
          block(px,1.076,-2.43,.539,.326,.034,0x0d171c)
          plane(.513,.296,lit(0xffffff,{map:panelMaps[sign===1?1:0]}),px,1.08,-2.405,r)
        }
        rounded(.459,.575,.078,.039,charcoal,x,.855,-1.95,r)
        rounded(.477,.076,.384,.03,charcoal,x,.501,-2.02,r)
        cylinder(.047,.452,steel,x,.232,-2.02,r)
        strip(x,.703,-1.98,1.13,.012,.009)
      }
      for(const x of [-1.4,1.63]){
        block(x,1.49,-.924,.043,3,.043,0x354d5a)
        strip(x-.021,1.52,-.887,.004,2.96,.007,0xffb554)
      }
      plane(5.5,3,lit(0x88bbd5,{transparent:true,opacity:.051,depthWrite:false}),0,1.5,-.951,r)
      for(const y of [.9,.923])block(0,y,-.935,5.5,.006,.008,0x577b8a,true)
      const pc=group(r,-.591,.875,.51);pc.rotation.y=.37
      rounded(.703,.406,.042,.017,charcoal,0,0,0,pc)
      rounded(.23,.131,.049,.015,steel,0,0,.037,pc)
      cylinder(.028,.315,charcoal,0,-.145,.041,pc)
      for(let i=0;i<39;i++)box((i-19)*.014,.126,.021,.007,.036,.003,0x283942,boxMat,pc)
      strip(.98,.055,-1.04,3.9,.024,.03,0xffb85a)
    }
    anchorsByRoom.push({practical,key})
  }
  assemble()
  const positions=rooms.map(r=>r.position.clone())
  const poses=positions.map((p,k)=>{
    const offset=(x,y,z)=>p.clone().add(new T.Vector3(x,y,z))
    return k===0?[offset(-.035,1.56,1.74),offset(-.04,1.462,-.06),30]:
      [offset(.085,1.42,2.12),offset(-.06,1.432,-.11),26]
  })
  const host=group(scene)
  for(let i=0;i<3;i++)anchors.push(group(host))
  host.visible=false
  function loadActor(id){
    if(actorCache[id])return actorCache[id]
    const sex=id<4?0:1
    if(!clipCache[sex])clipCache[sex]=Promise.all(gestures.slice(5*sex,5*sex+5).map(async bytes=>(await decode(bytes)).animations[0]))
    return actorCache[id]=Promise.all([decode(cast[id]),clipCache[sex]]).then(([model,clips])=>{
      const a=makeActor(id,model,clips)
      if(dead)a.dispose()
      else actors[id]=a
      return a
    })
  }
  function choose(){
    if(active<0||dead)return
    const speaker=state.actor??getActor(state.speaker,active===1,state.gender)
    const listener=speaker<4?(active===1?6:4):(active===1?3:1)
    const extra=speaker===7?2:7
    const ids=[speaker,listener,extra], tag=ids.join('/')
    if(selection===tag)return
    selection=tag;host.visible=false;state.ready?.(false)
    Promise.all(ids.map(loadActor)).then(items=>{
      if(dead||selection!==tag)return
      for(const anchor of anchors)anchor.clear()
      items.forEach(({actor},i)=>anchors[i].add(actor))
      activeIds=ids;host.visible=active>=0;state.ready?.(true);invalidate()
    }).catch(e=>console.warn('Character loading failed',e))
  }
  function setPeople(info={}){
    Object.assign(state,info)
    state.speaker=String(state.speaker||'')
    choose();invalidate()
  }
  function show(view){
    active=view>=4?view-4:-1
    rooms.forEach((r,i)=>{r.visible=active===i})
    host.visible=active>=0&&!!activeIds.length
    if(active>=0){host.position.copy(positions[active]);choose()}
  }
  function update(t,dt,still){
    if(active<0)return
    const board=active===1
    const {practical}=anchorsByRoom[active]
    practical.color.set(/alert|attack/i.test(state.mode)?0xff6e3c:board?0x85c5ff:0x6cd9ff)
    practical.intensity=.73+.036*sin(t*2)
    const [main,other,walker]=anchors
    main.position.set(board?-.173:-.141,0,board?-.145:0)
    main.rotation.y=board?.144:.077
    other.position.set(board?.48:.435,0,board?-.61:-.734)
    other.rotation.y=board?-.93:-.74
    const progress=(t*.98+1.55)%13
    walker.visible=!board&&progress<6.5
    walker.position.set(progress-3.18,0,-1.467)
    walker.rotation.y=pi/2
    for(let i=0;i<activeIds.length;i++)actors[activeIds[i]].update(i,t,dt,still,state)
  }
  function dispose(){
    dead=true
    scene.remove(host)
    for(const a of actors)if(a)a.dispose()
    for(const {key} of anchorsByRoom)key.shadow.dispose()
  }
  return {poses,show,update,setPeople,dispose}
}
