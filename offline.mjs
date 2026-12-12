import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {build} from 'esbuild'
const read=f=>readFileSync('dist/'+f,'utf8')
function data(f,mime){return 'data:'+mime+';base64,'+readFileSync('dist/'+f).toString('base64')}
const css=read('game.css').replace(/url\(([^)]+)\)/g,(_,f)=>'url('+data(f,f.endsWith('.jpg')?'image/jpeg':'font/woff2')+')')
const audio=Object.fromEntries(readdirSync('dist/audio').filter(f=>f.endsWith('.mp3')).map(f=>[f.slice(0,-4),data('audio/'+f,'audio/mpeg')]))
const portraits=Array.from({length:8},(_,i)=>data('presenters/'+i+'.webp','image/webp'))
const {outputFiles}=await build({entryPoints:['main.js'],bundle:true,write:false,format:'iife',target:'es2021',minify:true,legalComments:'inline'})
const script='window.nightShiftCyberSpeech='+JSON.stringify(audio)+';window.nightShiftCyberFaces='+JSON.stringify(portraits)+';'+outputFiles[0].text.replaceAll('mark.svg',data('mark.svg','image/svg+xml'))
let html=read('index.html').replace(/<link rel="preload".*?>/,'').replace(/<link rel="stylesheet".*?>/,()=>'<style>'+css+'</style>').replace('href="mark.svg"','href="'+data('mark.svg','image/svg+xml')+'"').replace(/<script src=.*?<\/script>/,()=>'<script>'+script.replace(/<\/script/gi,'<\\/script')+'</script>').replace('</body>',()=>'<template id="credits">'+read('credits.txt').replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template></body>')
const inline=html.split('<script>')[1].split('</script>')[0]
const sha=createHash('sha256').update(inline.replace(/\r\n?/g,'\n')).digest('base64')
html=html.replace("script-src 'self'","script-src 'sha256-"+sha+"'")
writeFileSync(process.argv[2]||'NightShiftCyber.html',html)
