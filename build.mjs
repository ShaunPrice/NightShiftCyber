import {build} from 'esbuild'
import {mkdirSync,copyFileSync,cpSync,readFileSync,writeFileSync} from 'node:fs'
mkdirSync('dist',{recursive:true})
writeFileSync('dist/.nojekyll','')
cpSync('assets','dist',{recursive:true})
for(const f of ['index.html','game.css'])copyFileSync(f,'dist/'+f)
for(const [type,weights] of Object.entries({'barlow':[400,500,600,700,800,900],'barlow-condensed':[600,700,800],'ibm-plex-mono':[500]})){
 for(const w of weights)copyFileSync('node_modules/@fontsource/'+type+'/files/'+type+'-latin-'+w+'-normal.woff2','dist/'+type+w+'.woff2')
}
const packages=['three','lucide','@fontsource/barlow','@fontsource/barlow-condensed','@fontsource/ibm-plex-mono','pdf-lib','pako','@pdf-lib/upng','@pdf-lib/standard-fonts','tslib']
const notices=packages.map(pkg=>{
 const name={'pdf-lib':'LICENSE.md','@pdf-lib/standard-fonts':'LICENSE.md',tslib:'LICENSE.txt'}[pkg]||'LICENSE'
 return pkg+'\n'+readFileSync('node_modules/'+pkg+'/'+name,'utf8')
})
notices.push('@pdf-lib/fontkit • MIT. Fork by Andrew Dillon.\n'+readFileSync('FONTKIT-LICENSE.txt','utf8'))
notices.push(readFileSync('characters/actors.js','utf8').split('*/')[0].slice(3))
writeFileSync('dist/credits.txt','NightShiftCyber · Original cyber defence simulation. Synthetic speech generated using Kokoro-82M.\n\n'+notices.join('\n\n'))
await build({entryPoints:['main.js'],bundle:true,minify:true,format:'iife',target:['es2021'],outfile:'dist/game.js',legalComments:'inline'})
