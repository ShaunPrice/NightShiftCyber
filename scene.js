import {drawTerminal} from './terminal.js'
import {makeTeam} from './people.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Night shift at the Sydney operations centre. All meshes, surfaces and
// dashboards are generated locally. Units are metres, desk surface at y=0.
export function createRoom(container) {
  const sin=Math.sin, cos=Math.cos, pi=Math.PI, tau=2*pi, vec=(...p)=>new T.Vector3(...p)
  let seed=71077
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=list=>list[Math.floor(rand()*list.length)]
  let mode='work', level=1, label='Operations', clock=0, paused=false, dead=false, cameraView=0
  const tones={work:'#4ae4ff',alert:'#ff6647',clear:'#5bffc8',rest:'#ffd883'}
  const accent=new T.Color(tones.work)
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const renderer=new T.WebGLRenderer({antialias:true, alpha:false, powerPreference:'high-performance'})
  const el=renderer.domElement
  el.style.cssText='width:100%;height:100%;display:block;cursor:grab;touch-action:pan-y'
  el.setAttribute('aria-label','Interactive 3D operations centre. Drag to look around.')
  container.append(el)
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(55,1,.014,230)
  scene.background=new T.Color('#162634')
  scene.fog=new T.FogExp2(0x204462,.022)
  const group=(parent=scene,x=0,y=0,z=0)=>{let a=new T.Group();a.position.set(x,y,z);parent.add(a);return a}
  const mesh=(geo,mat,x,y,z,parent=scene)=>{
    let o=new T.Mesh(geo,mat);o.position.set(x,y,z);parent.add(o);return o
  }
  const solid=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.65,metalness:.18,...extra})
  const lit=(color,extra={})=>new T.MeshBasicMaterial({color,...extra})
  const plane=(w,h,mat,x,y,z,parent)=>mesh(new T.PlaneGeometry(w,h),mat,x,y,z,parent)
  const horizontal=(w,h,mat,x,y,z,parent)=>{
    const o=plane(w,h,mat,x,y,z,parent);o.rotation.x=-pi/2;return o
  }
  const rounded=(w,h,d,r,mat,x,y,z,parent)=>mesh(new RoundedBoxGeometry(w,h,d,2,r),mat,x,y,z,parent)
  const cylinder=(r,h,mat,x,y,z,parent,bottom=r)=>mesh(new T.CylinderGeometry(r,bottom,h,48),mat,x,y,z,parent)
  function tube(path, radius, mat, parent=scene) {
    const curve=new T.CatmullRomCurve3(path.map(v=>vec(...v)))
    return mesh(new T.TubeGeometry(curve,40,radius,8),mat,0,0,0,parent)
  }
  const batches=new Map(), dummy=new T.Object3D()
  const boxMat=new T.MeshLambertMaterial(), unlit=new T.MeshBasicMaterial()
  // Shared batches keep the workstation, servers and lights inexpensive.
  function box(x,y,z,w,h,d,color,mat=boxMat,parent=scene,rot=0){
    if(!batches.has(parent)) batches.set(parent,new Map())
    const map=batches.get(parent)
    if(!map.has(mat))map.set(mat,[])
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.y=rot;dummy.updateMatrix()
    map.get(mat).push([dummy.matrix.clone(),new T.Color(color)])
  }
  function assemble(){
    const cube=new T.BoxGeometry()
    for (const [parent,map] of batches)for(const [mat,entries] of map){
      const b=new T.InstancedMesh(cube,mat,entries.length)
      entries.forEach(([m,c],i)=>{b.setMatrixAt(i,m);b.setColorAt(i,c)})
      parent.add(b)
    }
    batches.clear()
  }
  function draw(w,h,paint){
    const canvas=document.createElement('canvas')
    canvas.width=w;canvas.height=h
    const ctx=canvas.getContext('2d')
    paint(ctx,w,h)
    return canvas
  }
  function texture(canvas,rx=1,ry=1){
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.repeat.set(rx,ry);map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
    return map
  }
  function paintRadial(kind) {
    return texture(draw(128,128,c=>{
      const g=c.createRadialGradient(64,64,0,64,64,64)
      for (const [r,t] of kind==='light'?[[0,1],[.09,.68],[.3,.23],[.66,.04],[1,0]]:[[0,1],[.6,.88],[1,0]])
        g.addColorStop(r,'rgba(255,255,255,'+t+')')
      c.fillStyle=g;c.fillRect(0,0,128,128)
    }))
  }
  const halo=paintRadial('light'), soft=paintRadial('shadow')
  const blend=(map,color,opacity=1,shining=true)=>lit(color,{map,opacity,transparent:true,blending:shining?T.AdditiveBlending:T.NormalBlending,depthWrite:false})
  function glow(x,y,z,w,h,color,opacity,parent=scene){
    const sprite=new T.Sprite(new T.SpriteMaterial({map:halo,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
    sprite.position.set(x,y,z);sprite.scale.set(w,h,1);parent.add(sprite);return sprite
  }
  const shade=(x,z,w,d,parent=scene,y=.0009)=>horizontal(w,d,blend(soft,0x010406,.9,false),x,y,z,parent)
  const spill=(x,z,w,d,color,k,parent=scene,y=.0012)=>horizontal(w,d,blend(halo,color,k),x,y,z,parent)
  const light=(x,y,z,color,intensity,range)=>{
    const obj=new T.PointLight(color,intensity,range,1.7)
    obj.position.set(x,y,z);scene.add(obj);return obj
  }
  scene.add(new T.HemisphereLight(0xbad7ff,0x607078,.52))
  const rim=new T.DirectionalLight(0xb6e6ff,.76);rim.position.set(1,3,-4);scene.add(rim)
  const deskLight=light(-.22,.19,-.025,0x46cfff,.162,1.25)
  light(.73,.42,.17,0xffa94e,.44,1.55)
  light(1.9,.87,.1,0x9ae3ff,1.38,2.4)

  // A deep city backdrop with independently lit office windows and spires.
  const sky=draw(1536,640,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    for(const [s,k] of [[0,'#030813'],[.23,'#101e39'],[.41,'#345879'],[.51,'#946e68'],[.57,'#344e5e'],[1,'#071221']])g.addColorStop(s,k)
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<300;i++){
      const x=rand()*w,y=rand()*.55*h,r=rand()*170+8
      c.save();c.translate(x,y);c.scale(1,.15)
      const f=c.createRadialGradient(0,0,0,0,0,r);f.addColorStop(0,'#05142548');f.addColorStop(1,'#05142500')
      c.fillStyle=f;c.fillRect(-r,-r,r*2,r*2);c.restore()
    }
  })
  plane(320,137,lit(0xffffff,{map:texture(sky),fog:false}),0,0,-117)
  const windows=[]
  for(let a=0;a<6;a++) {
    const map=texture(draw(288,864,(c,w,h)=>{
      c.fillStyle=pick(['#020913','#03111c','#040b14','#101e26']);c.fillRect(0,0,w,h)
      for(let j=0;j<54;j++){
        const row=rand()
        const hue=pick(['#fff3d8','#ffcc8b','#9ddfff','#8ebacb','#edffff'])
        for(let i=0;i<18;i++){
          const x=i*16,y=j*16, bright=rand()>.59&&row>.25
          c.fillStyle=bright?hue:'#355775';c.globalAlpha=bright?.18+rand()*.79:rand()*.23
          c.fillRect(x+1,y,14,9)
          c.fillStyle='#071829';c.fillRect(x+2,y+2+rand()*6,rand()*8,4)
          c.globalAlpha=1;c.fillStyle='#abcdef20';c.fillRect(x+15,y,1,16)
        }
        if (row>.95){c.fillStyle='#ff86543b';c.fillRect(0,j*16+9,w,1)}
      }
      c.globalCompositeOperation='lighter';c.globalAlpha=.36;c.filter='blur(5px)'
      c.drawImage(c.canvas,0,0)
      c.globalCompositeOperation='source-over';c.globalAlpha=.87;c.filter='blur(1.8px)'
      c.drawImage(c.canvas,0,0)
    }))
    windows.push(lit(0xffffff,{map}))
  }
  const beacon=[]
  for(let j=0;j<6;j++)for(let i=-8;i<9;i++){
    const dist=15+j*6+rand()*4
    const w=1.15+j*.41+rand()*1.55
    const x=(i+rand()*.7)*dist*.19, z=-dist
    const top=dist*(rand()*.272-.132)+.72+(i===-2||i===3?1.1:0)
    const h=top+dist*.43
    box(x,top-h/2,z,w,h,w*.8,pick([0xfffded,0xa7bfcc,0x809fbe]),pick(windows))
    box(x,top+.05,z,w*1.02,.1,w*.82,0x0b1926,unlit)
    box(x,top+w*.05,z,w*.7,w*.1,w*.54,0x111d2c,unlit)
    if(rand()>.67) {
      const hue=pick([0xfda75a,0x64c6ff,0xc4e4ff])
      box(x,top-.04,z+w*.416,w,.042,.035,hue,unlit)
      box(x+w*.49,top-h/2,z+w*.41,.04,h,.04,hue,unlit)
    }
    if(rand()>.68) {
      box(x,top+w*.21,z,.04,w*.44,.04,0x0a111b,unlit)
      box(x,top+w*.44,z,.06,.06,.06,0xff6b3e,unlit)
      if(j<3)beacon.push(glow(x,top+w*.45,z+.06,w*.28,w*.28,0xff3e18,.94))
    }
    if(j<3 && rand()>.39)glow(x,top-.32,z+w*.42,1.8,1.6,pick([0x7addff,0xff9838]),.83)
  }
  const aircraft=group(scene,0,3.8,-27)
  box(0,0,0,.143,.036,.064,0x0d1722,unlit,aircraft)
  for(let side of [-1,1]) {
    box(.07*side,0,0,.027,.026,.022,side>0?0xff7351:0xd6faff,unlit,aircraft)
    glow(.07*side,0,.06,.34,.26,side>0?0xff4422:0xfeffff,.7,aircraft)
  }
  // Mullions and rain on the outside of the insulated glass.
  for(const x of [-1.78,-.83,.64,1.24]) {
    box(x,.54,-1.4,.056,3.2,.09,0x0c141e)
    box(x-.026,.54,-1.349,.004,3.2,.004,0x598aa1,unlit)
  }
  box(0,-.04,-1.4,5,.22,.21,0x0d1925)
  box(0,.07,-1.33,5,.008,.012,0x8ce0ff,unlit)
  const droplets=texture(draw(1024,1024,(c,w,h)=>{
    for(let i=0;i<2700;i++){
      const x=rand()*w,y=rand()*h,r=.5+rand()**4*2.45
      c.beginPath();c.ellipse(x,y,r,r*(1+rand()),0,0,tau);c.fillStyle='#00071868';c.fill()
      c.fillStyle='#c6f6ff8c';c.fillRect(x-r*.75,y+r*.25,r*1.1,r*.5)
      if(rand()>.963){
        c.strokeStyle='#6d99b12f';c.lineWidth=r*.7;c.beginPath();c.moveTo(x,y)
        for(let k=1;k<15;k++)c.lineTo(x+sin(k*.5+i)*2,y-k*rand()*5)
        c.stroke()
      }
    }
  }),2.7,1.25)
  plane(4,2.5,lit(0xffffff,{map:droplets,transparent:true,opacity:.62,depthWrite:false}),-.6,.8,-1.43)
  const rainVerts=[]
  for(let i=0;i<1500;i++){
    let x=rand()*12-6,y=rand()*4,z=-1.65-rand()*4
    rainVerts.push(x,y,z,x+.01,y+.03+rand()*.16,z)
  }
  const rainGeo=new T.BufferGeometry()
  rainGeo.setAttribute('position',new T.Float32BufferAttribute(rainVerts,3))
  const rain=new T.LineSegments(rainGeo,new T.ShaderMaterial({
    uniforms:{time:{value:0}},transparent:true,depthWrite:false,
    vertexShader:'uniform float time;void main(){vec3 p=position;p.y+=2.-mod(time*(2.-p.z*.3)+p.z*.75,6.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader:'void main(){gl_FragColor=vec4(.5,.78,.92,.135);}'
  }))
  scene.add(rain)

  // Radar cartography shared by the displays and a physical projection.
  const continents=[
    [[-168,66],[-155,72],[-125,70],[-101,73],[-86,70],[-95,60],[-77,55],[-81,68],[-58,52],[-79,40],[-81,26],[-91,30],[-95,20],[-86,21],[-83,10],[-78,8],[-84,8],[-108,21],[-116,32],[-126,46],[-128,56],[-141,60],[-155,57],[-151,63]],
    [[-74,78],[-46,84],[-17,80],[-22,68],[-45,59],[-57,63]], [[-81,8],[-67,12],[-52,4],[-49,-1],[-35,-6],[-40,-21],[-53,-34],[-66,-47],[-65,-55],[-75,-51],[-72,-22],[-82,-6]],
    [[-10,36],[-16,28],[-17,14],[-10,5],[7,4],[10,-4],[12,-15],[20,-35],[30,-32],[40,-16],[39,-5],[51,12],[44,11],[34,31],[25,32],[11,37]],
    [[-9,36],[-9,44],[-3,44],[2,50],[10,55],[6,57],[5,62],[22,71],[32,70],[21,57],[30,56],[38,67],[65,71],[103,77],[121,72],[148,71],[179,66],[163,61],[159,51],[151,61],[139,57],[141,44],[128,41],[130,34],[124,36],[121,27],[112,21],[107,20],[108,10],[103,11],[100,14],[104,1],[99,6],[94,18],[90,22],[85,19],[76,8],[67,24],[57,26],[51,29],[57,21],[43,13],[36,31],[31,41],[25,39],[23,37],[17,44],[16,38],[10,44],[5,43],[1,36]],
    [[114,-22],[122,-16],[131,-12],[138,-17],[143,-10],[153,-26],[147,-38],[135,-33],[132,-31],[115,-35]],
    [[96,5],[106,-6],[117,-9],[109,-8],[100,-3]],[[108,0],[118,6],[118,-6],[112,-4]],[[131,-3],[142,-2],[150,-10],[139,-7]],[[129,31],[137,36],[143,45],[141,36]],[[166,-46],[177,-37],[176,-41]],[[43,-24],[47,-13],[50,-16],[46,-25]],[[-7,51],[-6,59],[2,52]],[[-10,52],[-8,56],[-6,52]],[[121,17],[126,9],[124,6],[121,13]]
  ]
  const land=draw(1440,720,(c,w,h)=>{
    c.fillStyle='#a0eeff'
    for(const line of continents){
      c.beginPath()
      line.forEach(([lon,lat],i)=>c[i?'lineTo':'moveTo']((lon+180)*4,(90-lat)*4))
      c.closePath();c.fill()
    }
    c.globalCompositeOperation='destination-in'
    c.beginPath()
    for(let x=0;x<w;x+=5)for(let y=0;y<h;y+=5)c.rect(x,y,3,3)
    c.fill()
  })
  const cities=[[151,-34],[139,35],[104,1],[55,25],[-.13,51],[-74,41],[-122,38],[18,-34],[-46,-24],[78,23]]
  const links=[[0,1],[1,2],[2,3],[2,4],[3,7],[4,5],[5,6],[6,0],[8,5],[3,9],[1,6],[2,0],[4,7]]
  const dashboards=[]
  let terminal=null, displayPanel, hitboxes=[], eventHandler
  const raycast=new T.Raycaster()
  function getHit(e){
    if(cameraView>=4 || !terminal || !displayPanel || !hitboxes.length)return
    const r=el.getBoundingClientRect()
    raycast.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),camera)
    const uv=raycast.intersectObject(displayPanel,false)[0]?.uv
    if(!uv)return
    const x=uv.x*1024,y=(1-uv.y)*576
    return hitboxes.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)?.act
  }
  function onRelease(e){
    if(!start||Math.hypot(start[0]-e.clientX,start[1]-e.clientY)>6)return
    const a=getHit(e)
    if(a)eventHandler?.(a)
  }
  function setTerminal(data,handler){
    if(!data&&!terminal)return
    terminal=data;eventHandler=handler;hitboxes=[]
    lastPaint=-10;invalidate()
  }
  const mono='monospace'
  function makeScreen(side){
    const bg=draw(1024,576,(c,w,h)=>{
      const bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#0d2e40');bg.addColorStop(1,'#01111d')
      c.fillStyle=bg;c.fillRect(0,0,w,h)
      c.fillStyle='#4199b230';for(let x=0;x<=w;x+=26)c.fillRect(x,0,1,h)
      for(let y=0;y<=h;y+=26)c.fillRect(0,y,w,1)
      c.fillStyle='#163c4f';c.fillRect(0,0,w,52);c.fillRect(0,548,w,28)
      c.fillStyle='#b3eaff';c.font='bold 20px '+mono
      c.fillText(side?'02    /    SIGNAL ANALYSIS':'01    /    GLOBAL OPERATIONS',24,34)
      c.font='14px '+mono;c.fillText('SYD   +11    •    MEL   /   SIN   /   LON    •    SECURE LINK',20,567)
      if(!side){
        c.globalAlpha=.83;c.drawImage(land,10,77,742,390);c.globalAlpha=1
        c.fillStyle='#092434';c.fillRect(747,63,265,476)
        c.fillStyle='#96d6e7';c.font='bold 15px '+mono
        for(const [i,title] of ['NETWORK HEALTH','IDENTITY SIGNALS','ENDPOINT STATUS','LIVE TRAFFIC'].entries()){
          const y=88+i*116
          c.fillText(title,765,y)
          c.fillStyle='#2a5060';c.fillRect(765,y+9,228,2);c.fillStyle='#96d6e7'
          for(let k=0;k<45;k++){
            const h=10+rand()*45
            c.fillStyle=k%13===0?'#fcd45d':'#4bd4f4'
            c.fillRect(766+k*5,y+88-h,3,h)
          }
        }
        for(let i=0;i<3;i++){
          const x=i*244+20
          c.fillStyle='#103345';c.fillRect(x,457,229,80)
          c.font='15px '+mono;c.fillStyle='#8cc1d3';c.fillText(['SITES ONLINE','UPTIME','AVG. RESPONSE'][i],x+14,480)
          c.font='bold 32px '+mono;c.fillStyle='#e2f9ff';c.fillText(['10 / 10','99.98%','28 ms'][i],x+14,518)
        }
      } else {
        c.fillStyle='#add7e8';c.font='bold 17px '+mono
        c.fillText('EVENT RATE     /     1 HOUR',26,90);c.fillText('REGION           LATENCY       EVENTS         CHANNEL                    HEALTH',26,297)
        c.font='16px '+mono
        for(let i=0;i<8;i++){
          c.fillStyle=i%2?'#164059':'#092032';c.fillRect(18,313+i*28,983,27)
          c.fillStyle='#a1c5d4';c.fillText(['SYD','MEL','LON','SIN','HKG','SFO','DXB','TYO'][i]+'  / '+(i+1)+'         '+Math.ceil(10+rand()*99)+' ms         '+Math.floor(1230+rand()*7523)+'           '+['IDENTITY','CLOUD','NETWORK','CLIENT'][i%4],26,331+i*28)
          c.fillStyle='#5ae9d0';c.fillRect(762,322+i*28,155+rand()*75,6)
        }
      }
      c.fillStyle='#00000017';for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1)
    })
    const render=draw(1024,576,()=>{}),ctx=render.getContext('2d'), map=texture(render)
    map.anisotropy=1
    const dot=([lon,lat])=>[10+742*(lon+180)/360,77+390*(90-lat)/180]
    dashboards.push(t=>{
      const color=tones[mode], c=ctx
      if(terminal&&!side){
        hitboxes=drawTerminal(c,t,terminal,color)
        map.needsUpdate=true
        return
      }
      c.drawImage(bg,0,0);c.fillStyle=color;c.font='bold 19px '+mono
      c.textAlign='right';c.fillText('L'+String(level).padStart(2,'0')+'   /   '+label.slice(0,33).toUpperCase()+'   •   '+mode.toUpperCase(),997,34)
      c.textAlign='left'
      if(side){
        for(let j=0;j<3;j++){
          c.beginPath();c.strokeStyle=[color,'#529beb','#fcd057'][j];c.lineWidth=2.8
          for(let i=0;i<150;i++){
            const a=i*.22+t+j*8
            const r=sin(a*.7)*sin(a*.22)*60+sin(i*41+t*3)*18
            c.lineTo(24+i*6.52,150+j*28+r)
          }
          c.stroke()
        }
      }else{
        for(const [i,[a,b]] of links.entries()){
          let [x,y]=dot(cities[a]),[u,v]=dot(cities[b])
          let k=(x+u)/2,l=Math.min(v,y)-Math.min(92,Math.abs(x-u)*.31)
          const s=(t*.19+i*.17)%1
          c.strokeStyle=i%3?'#67ddffca':'#ffcb58cc';c.lineWidth=1.6
          c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(k,l,u,v);c.stroke()
          c.fillStyle='#ffffff';c.fillRect((1-s)**2*x+2*(1-s)*s*k+s*s*u,(1-s)**2*y+2*s*(1-s)*l+s*s*v,4,4)
        }
        for(const [i,city] of cities.entries()){
          const [x,y]=dot(city);c.fillStyle=i%3?'#ffe68a':color
          c.beginPath();c.arc(x,y,4.6,0,tau);c.fill()
          c.strokeStyle=c.fillStyle;c.beginPath();c.arc(x,y,10+4*sin(i+t*3),0,tau);c.stroke()
        }
      }
      map.needsUpdate=true
    })
    return lit(0xffffff,{map})
  }

  const gunmetal=solid(0x17283b,{roughness:.36,metalness:.42})
  const black=solid(0x0f161c,{roughness:.42})
  const chrome=solid(0x73818a,{roughness:.24,metalness:.58})
  const grain=texture(draw(512,512,(c,w,h)=>{
    const im=c.createImageData(w,h)
    for(let i=0;i<im.data.length;i+=4) {
      let k=21+rand()*16+sin(i/4096)*2
      im.data.set([k,k+3,k+8,255],i)
    }
    c.putImageData(im,0,0)
  }),4,2)
  rounded(2.18,.06,1,.013,solid(0xffffff,{map:grain,roughness:.38}),-.14,-.03,.11)
  box(-.14,-.044,.61,2.11,.009,.002,0x258090,unlit)
  for(const x of [-1.08,.78])box(x,-.4,.11,.09,.71,.68,0x1e272c)
  box(-.14,.008,-.334,2.1,.014,.018,0x457185)
  box(-.14,.016,-.334,2.09,.005,.008,0x4bc9e2,unlit)
  // Twin displays with stands, rear cable channels and bounce light.
  function monitor(x,z,angle,secondary=false){
    const g=group(scene,x,0,z);g.rotation.y=angle
    const w=.648,h=.364,y=.276
    shade(0,.02,.44,.26,g)
    rounded(.27,.011,.155,.005,gunmetal,0,.006,.001,g)
    rounded(.048,.32,.034,.006,gunmetal,0,.16,-.042,g)
    box(0,.051,-.024,.006,.07,.003,0x6d8f9c,unlit,g)
    rounded(w+.027,h+.037,.042,.011,black,0,y-.005,-.012,g)
    rounded(w+.011,h+.011,.003,.001,gunmetal,0,y,.01,g)
    const screen=plane(w,h,makeScreen(secondary),0,y,.012,g)
    if(!secondary)displayPanel=screen
    box(.297,.080,.01,.016,.002,.002,0x61fff0,unlit,g)
    glow(.297,.08,.014,.06,.035,0x5affec,.76,g)
    glow(0,y,.035,1.04,.64,0x2cbbff,.21,g)
    spill(0,.14,.92,.61,0x2ebaff,.66,g)
    for(const i of [-1,1])tube([[0,.16,-.03],[.05*i,.02,-.08],[.26*i,.005,-.07],[.29*i,-.06,-.29]],.003,black,g)
  }
  monitor(-.154,-.124,-.075)
  monitor(-.784,-.007,.44,true)

  // Low-profile mechanical keyboard with individually printed caps.
  const keyboard=group(scene,-.098,0,.325)
  keyboard.rotation.y=-.07
  shade(0,0,.63,.243,keyboard)
  rounded(.464,.019,.168,.006,black,0,.011,0,keyboard)
  rounded(.455,.004,.16,.002,gunmetal,0,.022,0,keyboard)
  box(0,.016,.084,.44,.0014,.002,0x64defe,unlit,keyboard)
  const keymap=texture(draw(1320,464,(c,w,h)=>{
    c.clearRect(0,0,w,h);c.textAlign='center';c.font='bold 18px monospace'
    const rows=['ESC 1 2 3 4 5 6 7 8 9 0 - + < DEL 7 8 9 /','TAB Q W E R T Y U I O P [ ] | INS 4 5 6 *','CAP A S D F G H J K L : " ↵ ↵ HOME 1 2 3 -','↑ Z X C V B N M , . ? ↑ ↑ ↑ END 0 . + +','CTRL ⌘ ALT · · · · · · · FN ← ↓ → PG ↵ ↵ ↵ ↵']
    for(let j=0;j<5;j++)for(let k=0;k<19;k++){
      const x=67.9*k+43,y=72+j*83
      if(j===4&&k>3&&k<10)continue
      let width=j===4&&k===3?535:62
      c.fillStyle=k===0&&j===0?'#ffce44':k>14?'#15232d':'#0b1820'
      c.beginPath();c.roundRect(x-31,y-30,width,69,7);c.fill()
      c.strokeStyle='#81defc88';c.lineWidth=2;c.stroke()
      c.fillStyle=k+j===0?'#05070c':'#9ae2ff'
      c.fillText(rows[j].split(' ')[k],x,y+9)
    }
  }))
  horizontal(.45,.157,lit(0xffffff,{map:keymap,transparent:true}),0,.031,0,keyboard)
  for(let j=0;j<5;j++)for(let k=0;k<19;k++)
    box((k-9)*.02315,.026,(j-2)*.0282,.022,.008,.026,0x26394c,boxMat,keyboard)
  tube([[-.1,.014,.25],[-.11,.004,.18],[-.27,.005,.069],[-.33,.004,.02],[-.37,.004,-.15]],.003,black)
  rounded(.185,.005,.22,.002,black,.247,.003,.31)
  const mouse=mesh(new T.SphereGeometry(1,24,24),gunmetal,.247,.019,.298)
  mouse.scale.set(.036,.023,.061)
  box(.247,.039,.277,.005,.009,.016,0x0e151b)
  box(.247,.044,.277,.003,.001,.012,0x51ffff,unlit)
  shade(.247,.299,.115,.18,scene,.006)
  // Ceramic mug, hot coffee and desk stationery.
  const mug=group(scene,.451,0,.36);mug.rotation.y=-.42
  shade(0,0,.18,.14,mug)
  const ceramic=solid(0x687477,{roughness:.21})
  cylinder(.047,.11,ceramic,0,.056,0,mug,.041)
  cylinder(.044,.002,solid(0x1a0d08,{roughness:.08}),0,.111,0,mug)
  mesh(new T.TorusGeometry(.045,.00245,8,56),ceramic,0,.112,0,mug).rotation.x=pi/2
  tube([[.043,.088,0],[.073,.084,0],[.072,.046,0],[.042,.029,0]],.006,ceramic,mug)
  for(let k=0;k<3;k++)box(-.011+k*.011,.058,.046,.006,.023,.002,0xffc746,boxMat,mug)
  const book=group(scene,-.52,0,.284);book.rotation.y=.21
  shade(0,0,.29,.35,book)
  rounded(.157,.015,.226,.005,solid(0x242d38),0,.009,0,book)
  box(.052,.017,0,.008,.002,.227,0xb69d67,boxMat,book)
  cylinder(.005,.147,chrome,-.042,.023,-.014,book).rotation.x=pi/2
  const note=texture(draw(192,180,c=>{
    c.fillStyle='#ffdc78';c.fillRect(0,0,192,180)
    c.translate(17,55);c.rotate(-.092);c.fillStyle='#2c2831';c.font='italic 24px sans-serif'
    c.fillText('handover',0,0);c.fillText('07:00',18,47);c.fillRect(9,55,101,2)
  }))
  shade(.019,-.006,.105,.099,book,.0178)
  const post=horizontal(.082,.086,lit(0xffffff,{map:note}),.019,.018,-.006,book);post.rotation.z=-.13
  // Warm vertical task light in a perforated housing.
  cylinder(.068,.022,black,.732,.013,-.06)
  cylinder(.026,.52,lit(0xffc374),.732,.286,-.06)
  cylinder(.032,.024,gunmetal,.732,.555,-.06)
  for(let i=0;i<16;i++)cylinder(.028,.004,black,.732,.03+i*.033,-.06)
  glow(.732,.28,-.038,.6,1.18,0xff9031,.84)
  spill(.732,.02,.56,.94,0xff9538,.8)

  // Volumetric-looking rotating Earth. Longitudes use Three's UV seam at
  // -X, so every connection is anchored to its real lat/lon on the sphere.
  const origin=vec(.357,.258,.022), radius=.168
  const pedestal=group(scene,origin.x,0,origin.z)
  shade(0,0,.54,.48,pedestal)
  cylinder(.175,.019,black,0,.011,0,pedestal,.182)
  cylinder(.158,.009,gunmetal,0,.026,0,pedestal)
  const neon=lit(0xffffff);neon.color.copy(accent)
  for(let i=1;i<=4;i++)mesh(new T.TorusGeometry(.033*i,.0013,6,90),i===4?neon:chrome,0,.031,0,pedestal).rotation.x=pi/2
  for(let i=0;i<96;i++)box(.148*sin(i*tau/96),.031,.148*cos(i*tau/96),.0016,.002,.005, i%4===0?0xa8f6ff:0x387e91,unlit,pedestal,i*tau/96)
  cylinder(.038,.002,neon,0,.031,0,pedestal)
  const proj=glow(0,.042,0,.38,.14,0x48f2ff,.94,pedestal)
  const pool=spill(0,.167,.57,.413,0x19b0e3,.64,pedestal)
  const earth=group(scene,...origin.toArray())
  mesh(new T.SphereGeometry(radius,96,60),lit(0xffffff,{map:texture(draw(1440,720,(c,w,h)=>{
    c.fillStyle='#032835';c.fillRect(0,0,w,h)
    c.fillStyle='#327393';for(let x=0;x<w;x+=60)c.fillRect(x,0,1,h)
    for(let y=0;y<h;y+=60)c.fillRect(0,y,w,1)
    c.drawImage(land,0,0)
  }))}),0,0,0,earth)
  mesh(new T.SphereGeometry(radius*1.002,72,44),new T.ShaderMaterial({
    uniforms:{tint:{value:accent}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'varying float rim; void main(){ vec4 p = modelViewMatrix * vec4(position,1.); rim = 1. - max(0.,dot(normalize(normalMatrix*normal),normalize(-p.xyz))); gl_Position = projectionMatrix * p;}',
    fragmentShader:'uniform vec3 tint; varying float rim; void main(){gl_FragColor = vec4(tint,.1+1.7*pow(rim,2.5));}'
  }),0,0,0,earth)
  const aura=glow(origin.x,origin.y,origin.z,1.05,1.05,0x16cdfa,.67)
  function geo([lon,lat],k=1.004){
    const a=lon*pi/180,p=lat*pi/180
    return vec(radius*k*cos(p)*cos(a),radius*k*sin(p),-radius*k*cos(p)*sin(a))
  }
  const gold=lit(0xffde78)
  for(const [i,city] of cities.entries()) {
    const p=geo(city)
    mesh(new T.SphereGeometry(.0045,10,6),i%2?neon:gold,...p.toArray(),earth)
    glow(...p.toArray(),.043,.043,i%2?0x4affff:0xffbf32,1,earth)
  }
  const pulses=[]
  const trail=new T.LineBasicMaterial({color:0xffce71,transparent:true,opacity:.85})
  for (const [i,[a,b]] of links.entries()){
    const p=geo(cities[a]),q=geo(cities[b])
    const pts=Array.from({length:57},(_,j)=>p.clone().lerp(q,j/56).normalize().multiplyScalar(radius*(1.005+sin(pi*j/56)*(.15+i%4*.048))))
    const arc=new T.Line(new T.BufferGeometry().setFromPoints(pts),i%2?trail:new T.LineBasicMaterial({color:accent}))
    earth.add(arc)
    pulses.push({pts,ball:mesh(new T.SphereGeometry(.0027,8,6),lit(0xfff4de),0,0,0,earth)})
  }
  const girdle=group(scene,...origin.toArray())
  girdle.rotation.z=-.24
  for(const i of [-1,1]){
    const r=.196+i*.003
    const ring=mesh(new T.TorusGeometry(r,.0006,6,100),i>0?neon:gold,0,0,0,girdle)
    ring.rotation.x=pi/2
  }
  for(let i=0;i<90;i++){
    const a=tau*i/90
    box(.206*sin(a),0,.206*cos(a),.0013,.0007,i%5===0?.01:.003,0xd6faff,unlit,girdle,a)
  }
  // Mirrored rack rows with brushed metal bays, patch leads and blink banks.
  const ledBank=[0,1,2].map(()=>lit(0xffffff))
  const rackLights=[]
  const rackFace=draw(512,1536,(c,w,h)=>{
    c.fillStyle='#080e13';c.fillRect(0,0,w,h)
    for(let j=0;j<22;j++){
      const y=5+j*69
      const bar=c.createLinearGradient(0,y,0,y+61)
      bar.addColorStop(0,'#486070');bar.addColorStop(.1,'#21323e');bar.addColorStop(1,'#0c171f')
      c.fillStyle=bar;c.fillRect(4,y,504,61)
      if(j%5===0){
        c.fillStyle='#050d12'
        for(let k=0;k<17;k++){
          c.fillRect(16+27*k,y+11,22,17);c.fillRect(16+27*k,y+33,22,17)
          c.fillStyle='#c6c99d';c.fillRect(22+27*k,y+21,10,3);c.fillStyle='#070b0d'
        }
      } else {
        for(let k=0;k<8;k++){
          c.fillStyle='#142431';c.fillRect(87+k*48,y+5,42,49)
          c.fillStyle='#05090e'
          for(let n=0;n<6;n++)c.fillRect(90+k*48,y+9+n*7,34,4)
          c.fillStyle='#475f70';c.fillRect(123+k*48,y+6,4,47)
        }
        c.fillStyle='#95b2bb';c.fillRect(14,y+11,48,4)
        c.fillStyle='#051120';c.fillRect(12,y+20,65,24)
        c.fillStyle='#0b1820';c.fillRect(478,y+3,22,55)
      }
    }
  })
  const face=lit(0xffffff,{map:texture(rackFace)})
  const lead=[solid(0x3898b2),solid(0xdaa136),solid(0x1c3946)]
  box(3.5,-.83,0,12,.14,6,0x253948)
  box(4,1.48,0,13,.14,5,0x19232f)
  for (let i=0;i<12;i++){
    const px=1.38+i*.626
    box(px,-.758,.165,.004,.002,1.56,0x060908)
    box(px,1.39,.165,.026,.054,1.61,0x263842)
    if(i%2===0) {
      box(px,1.355,.165,.38,.045,.73,0x273c47)
      box(px,1.329,.165,.34,.01,.69,0xadf5ff,unlit)
      glow(px,1.31,.165,1.47,.77,0x80e6ff,.59)
      spill(px,.165,1.5,.97,0x87c9e1,.45,scene,-.753)
    }
    for (let s of [1,-1]){
      const rack=group(scene,px,0,.165-s*.75)
      if(s===-1)rack.rotation.y=pi
      const side=(...p)=>box(...p,boxMat,rack)
      side(0,.274,-.35,.61,2.058,.686,0x1a2731)
      for(const sign of [-1,1]){
        side(.286*sign,.274,.008,.032,2.04,.042,0x324352)
        box(.28*sign,.274,.03,.003,1.93,.002,0x446d85,unlit,rack)
      }
      side(0,1.206,.001,.549,.14,.045,0x101b24)
      if(i<7){
        const plate=texture(draw(320,64,c=>{
          c.fillStyle='#101d27';c.fillRect(0,0,320,64)
          c.fillStyle='#e9fcff';c.font='bold 36px monospace';c.fillText('SYD '+(s===1?'A':'B')+'-'+String(i+1).padStart(2,'0'),19,46)
          c.fillStyle=s===1?'#ffbe49':'#84ffff';c.fillRect(240,14,60,34)
        }))
        plane(.426,.085,lit(0xffffff,{map:plate}),0,1.204,.025,rack)
      }
      plane(.54,1.808,face,0,.22,.003,rack)
      for (let j=0;j<22;j++){
        const y=1.082-j*.08125
        if(j%5!==0) {
          if(i<5)side(.254,y,.015,.021,.058,.028,0x273541)
          for(let n=0;n<(i<6?4:1);n++)
            box(-.246+n*.015,y-.002,.007,.008,.005,.004,pick([0x4efcb9,0x76cfff,0xfec86c]),pick(ledBank),rack)
          if(j%4===0&&i<6)rackLights.push(glow(-.223,y,.017,.18,.08,0x2cedff,.48,rack))
        }else if(i<5){
          for(let k=0;k<5;k++){
            const x=-.227+k*.057
            box(x,y,.006,.022,.008,.003,0xffba39,pick(ledBank),rack)
            const start=y-.018,end=y-.41
            if(j<20&&i<3&&k<4) {
              tube([[x,start,.005],[x,start,.06],[x+.08,start-.06,.091+k*.012],[.18-k*.037,end+.08,.1+k*.014],[.18-k*.037,end,.005]],.004,lead[(j+k)%3],rack)
            }
          }
        }
      }
      box(0,-.704,.017,.515,.011,.013,s===1?0x76dffa:0xffac40,unlit,rack)
      spill(px,.165-s*.67,.87,.7,s===1?0x119bcc:0xff8a2c,.42,scene,-.751)
    }
  }
  for(const s of [-1,1]){
    box(4.67,-.754,.165+s*.49,7.16,.002,.02,0xbb8931)
    box(4.67,1.35,.165+s*.64,7.16,.055,.032,0x64727b)
    box(4.67,1.312,.165+s*.64,7.16,.014,.019,s===1?0xffb243:0x78e5ff,unlit)
  }
  box(8.61,.32,.165,.34,2.19,1.74,0x183849)
  box(8.43,.25,.165,.08,1.89,.97,0x405660)
  box(8.38,.25,.165,.01,1.89,.014,0x07111b)
  box(8.38,1.24,.165,.01,.06,.38,0x75ffe0,unlit)
  // Neutral-density lens falloff and a fine sensor grain, in screen space.
  const finish=mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:false,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 v;
      void main(){
        vec2 q=v-.5;float t=smoothstep(.018,.62,dot(q,q));
        float dust=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        gl_FragColor=vec4(.002,.011,.022,.51*t+.046*dust);
      }`
  }),0,0,0)
  finish.frustumCulled=false;finish.renderOrder=99
  assemble()

  const team=makeTeam({scene,box,unlit,boxMat,solid,lit,plane,horizontal,rounded,cylinder,texture,draw,group,glow,shade,spill,assemble,rand,land,invalidate})
  const poses=[
    [vec(.117,.506,1.031),vec(.005,.235,-.061),55],
    [vec(.409,.367,.552),vec(.354,.24,.02),57],
    [vec(.997,.279,.61),vec(2.97,.314,-.109),65],
    [vec(-.189,.30,.459),vec(-.154,.276,-.112),49],
    ...team.poses
  ]
  const initialPos=poses[0][0].clone(),initialTarget=poses[0][1].clone()
  const target=initialTarget.clone()
  camera.position.copy(initialPos)
  let moving=1, prevView=0,oldFov=55,frame=0,lastFrame=0,lastPaint=-10,dirty=true
  let yaw=0,pitch=0,dx=0,dy=0,start=null
  // Motion off freezes the simulation clock. Manual view changes and new
  // incident states still get one fresh frame, as do viewport changes.
  function invalidate(){
    dirty=true
    if(!frame&&!dead)frame=requestAnimationFrame(render)
  }
  function pointerDown(e){
    if(e.pointerType==='mouse'&&e.button!==0)return
    start=[e.clientX,e.clientY,dx,dy];el.style.cursor='grabbing'
    el.setPointerCapture(e.pointerId)
  }
  function pointerMove(e){
    if(!start){el.style.cursor=getHit(e)?'pointer':'grab';return}
    dx=T.MathUtils.clamp(start[2]+(e.clientX-start[0])/el.clientWidth,-.48,.48)
    dy=T.MathUtils.clamp(start[3]+(e.clientY-start[1])/el.clientHeight,-.36,.36);invalidate()
  }
  function release(){
    start=null;el.style.cursor='grab';dx=0;dy=0;invalidate()
  }
  function resize(){
    const w=container.clientWidth,h=container.clientHeight
    if(!w||!h)return
    renderer.setPixelRatio(Math.min(1.7,devicePixelRatio||1,Math.sqrt(2000000/(w*h))))
    renderer.setSize(w,h,false);camera.aspect=w/h;invalidate()
  }
  const ro=new ResizeObserver(resize);ro.observe(container)
  reduce.addEventListener('change',invalidate)
  document.addEventListener('visibilitychange',invalidate)
  el.addEventListener('pointerdown',pointerDown)
  el.addEventListener('pointerup',onRelease)
  el.addEventListener('pointermove',pointerMove)
  el.addEventListener('lostpointercapture',release)
  function view(index) {
    if(!poses[index]||index===cameraView)return
    prevView=cameraView;cameraView=index;moving=0
    // Cut across rooms. Dolly between cameras within a single room.
    if(prevView>=4||index>=4) moving=1
    team.show(index)
    renderer.shadowMap.enabled=index>=4
    rain.position.z=index>=4?-7:0
    oldFov=camera.fov
    initialPos.copy(camera.position);initialTarget.copy(target);release()
  }
  function setMode(next='work',n=level,header=label){
    mode=Object.hasOwn(tones,next)?next:'work';level=n;label=String(header||'Operations')
    accent.set(tones[mode]);neon.color.copy(accent)
    for(let o of [aura,proj,pool])o.material.color.copy(accent)
    deskLight.color.copy(accent)
    for(let o of rackLights)o.material.color.copy(accent)
    lastPaint=-10;invalidate()
  }
  function render(now) {
    frame=0
    if(dead||!container.clientWidth||!container.clientHeight||document.hidden)return
    const still=paused
    if(!still)frame=requestAnimationFrame(render)
    if(!dirty&&now-lastFrame<1000/50)return
    const step=lastFrame?Math.min((now-lastFrame)/1000,.08):.016
    lastFrame=now;dirty=false
    if(!still)clock+=step
    const t=clock
    team.update(t,step,still)
    if(t-lastPaint>.14){for(let draw of dashboards)draw(t);lastPaint=t}
    rain.material.uniforms.time.value=t
    aircraft.position.x=-11+(t*.65)%25;aircraft.position.y=3.4+t*.002%1
    earth.rotation.y=t*.116-3.52;earth.rotation.z=.16
    girdle.rotation.y=t*.22
    for(const [i,p] of pulses.entries()){
      const progress=(i*.473+t*(.27+i%5*.038))%1
      const j=progress*(p.pts.length-1),k=Math.floor(j)
      p.ball.position.copy(p.pts[k]).lerp(p.pts[k+1],j-k)
    }
    for(const [i,b] of beacon.entries())b.material.opacity=.06+.9*Math.max(0,sin(t*3.2+i))**8
    for(const [i,m] of ledBank.entries())m.color.setScalar(.08+Math.max(0,sin(i*5.7+t*(5+i*1.7)))*1.1)
    for(const [i,o] of rackLights.entries())o.material.opacity=.14+.59*Math.max(0,sin(i*1.37+t*4.2))
    proj.material.opacity=.89+.11*sin(t*3.8)
    deskLight.intensity=mode==='alert'?.22+.05*sin(t*3):.16+.017*sin(t*1.9)
    moving=still?1:Math.min(1,moving+step/1.31)
    const tween=moving*moving*(3-2*moving)
    const [position,look,fov]=poses[cameraView]
    const path=Math.sin(tween*pi)
    const pastDesk=cameraView===2||prevView===2
    camera.position.copy(initialPos).lerp(position,tween)
    camera.position.y+=path*(pastDesk?.22:.07)+.003*sin(t*.75)
    camera.position.z+=path*(pastDesk?.18:.025)
    camera.position.x+=.007*sin(t*.32)
    target.copy(initialTarget).lerp(look,tween)
    const zoom=cameraView>=4?Math.max(1,Math.min(1.4,.93/camera.aspect)):cameraView===3 ? Math.max(.99,1.39/camera.aspect) : Math.max(1,Math.min(1.55,1.06/camera.aspect))
    camera.fov=T.MathUtils.lerp(oldFov,2*Math.atan(Math.tan(fov*pi/360)*zoom)*180/pi,tween)
    camera.updateProjectionMatrix()
    camera.lookAt(target)
    const relax=still?1:1-Math.exp(-step*9)
    yaw+=(dx-yaw)*relax;pitch+=(dy-pitch)*relax
    camera.rotateY(yaw*(cameraView>=4?.64:1));camera.rotateX(pitch*(cameraView>=4?.66:1))
    renderer.render(scene,camera)
  }
  function pause(value){
    if(paused===!!value||dead)return
    paused=!!value
    lastFrame=0;invalidate()
  }
  function dispose(){
    if(dead)return
    dead=true;cancelAnimationFrame(frame);ro.disconnect()
    team.dispose()
    reduce.removeEventListener('change',invalidate)
    document.removeEventListener('visibilitychange',invalidate)
    el.removeEventListener('pointerdown',pointerDown)
    el.removeEventListener('pointerup',onRelease)
    el.removeEventListener('pointermove',pointerMove)
    el.removeEventListener('lostpointercapture',release)
    const resources=new Set()
    scene.traverse(o=>{
      if(o.isInstancedMesh)resources.add(o)
      for(const resource of [o.geometry,o.material,o.material?.map])if(resource)resources.add(resource)
    })
    for(const resource of resources)resource.dispose()
    renderer.dispose();el.remove()
  }
  setMode('work');resize()
  return {setMode,view,pause,dispose,setTerminal,setPeople:team.setPeople}
}
