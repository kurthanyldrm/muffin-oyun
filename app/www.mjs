// puts the published game into the app: node www.mjs. The page stays as it is, only its script waits for native.js
import {build} from 'esbuild';import {readFileSync as rd,writeFileSync as wr,mkdirSync,rmSync,copyFileSync,existsSync} from 'node:fs';
const here=new URL('.',import.meta.url).pathname,web=here+'../docs/3d/',out=here+'www/';rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});
const r=await build({entryPoints:[here+'native.js'],bundle:true,minify:true,write:false,format:'iife',target:'safari15',legalComments:'none'});
let html=rd(web+'index.html','utf8');const n=html.split('<script type="module">').length-1;if(n!==1)throw new Error('expected one script in the page, found '+n);
html=html.replace('<script type="module">','<script type="text/plain" id="game">').replace(/<link rel="manifest"[^>]*>/,'');
const end=html.lastIndexOf('</script>')+9;html=html.slice(0,end)+'<script>'+r.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>'+html.slice(end);
wr(out+'index.html',html);copyFileSync(here+'miyav.wav',out+'miyav.wav');for(const f of['icon-180.png','icon-192.png'])if(existsSync(web+f))copyFileSync(web+f,out+f);
console.log('www',Math.round(html.length/1024)+' KB');
