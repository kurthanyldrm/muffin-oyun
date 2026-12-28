import {build} from 'esbuild';import {readFileSync as rd,writeFileSync as wr,mkdirSync} from 'node:fs';
const o=new URL('../docs/3d/',import.meta.url).pathname;mkdirSync(o,{recursive:true});
const r=await build({entryPoints:[process.argv[2]||'src/main.js'],bundle:true,minify:true,write:false,format:'esm',target:'es2020',legalComments:'none'});
const f=n=>rd(`src/assets/${n}.woff2`).toString('base64');
const html=rd('src/index.html','utf8').replace('F_SLAT',f('shrikhand-latin')).replace('F_SEXT',f('shrikhand-ext')).replace('F_ALAT',f('archivo-latin')).replace('F_AEXT',f('archivo-ext')).replace('/*BUNDLE*/',()=>r.outputFiles[0].text.replace('PHOTO','data:image/jpeg;base64,'+rd('src/assets/muffin.jpg').toString('base64')).replaceAll('</script','<\\/script'));
wr(process.argv[3]||o+'index.html',html);console.log('3d',Math.round(html.length/1024)+' KB');

// installable, and playable without a connection; the cache name follows the content
const v=(await import('node:crypto')).createHash('sha1').update(html).digest('hex').slice(0,10);
if(!process.argv[3]){wr(o+'sw.js',rd('src/sw.js','utf8').replace('__VERSION__',v));wr(o+'manifest.webmanifest',rd('src/manifest.webmanifest'));}
