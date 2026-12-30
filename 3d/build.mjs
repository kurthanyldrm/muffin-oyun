import {build} from 'esbuild';import {readFileSync as rd,writeFileSync as wr,mkdirSync} from 'node:fs';
const o=new URL('../docs/3d/',import.meta.url).pathname;mkdirSync(o,{recursive:true});
// three.js works out the whole text of a shader again whenever a material goes from a single thing to a row of things and back, ten to fifty
// times in every picture. Here it remembers the answer for each kind of use
const quick={name:'quick',setup(b){b.onLoad({filter:/three[\\/]build[\\/]three\.module\.js$/},a=>{let s=rd(a.path,'utf8');const put=(x,y)=>{if(s.split(x).length!==2)throw new Error('three.js has changed: '+x);s=s.replace(x,()=>y);};
  put('const parameters = programCache.getParameters( material, lights.state, shadowsArray, scene, object );',`const useKey = object.isBatchedMesh || Object.keys( object.geometry.morphAttributes ).length || scene.fog || scene.environment ? - 1 : ( object.isInstancedMesh ? 1 : 0 ) + ( object.isInstancedMesh && object.instanceColor !== null ? 2 : 0 ) + ( object.isSkinnedMesh ? 4 : 0 ) + ( object.geometry.attributes.color && object.geometry.attributes.color.itemSize === 4 ? 8 : 0 ) + ( _currentRenderTarget === null ? 0 : _currentRenderTarget.isXRRenderTarget ? 16 : 32 ) + 64 * _this.toneMapping;
			let known = materialProperties.known;if ( known === undefined || known.version !== material.version || known.lights !== lightsStateVersion ) known = materialProperties.known = { version: material.version, lights: lightsStateVersion, of: new Map() };
			const was = known.of.get( useKey );if ( was !== undefined && materialProperties.programs !== undefined && materialProperties.programs.get( was.key ) === was.program ) { if ( materialProperties.currentProgram !== was.program ) { materialProperties.currentProgram = was.program;materialProperties.uniformsList = null; } updateCommonMaterialProperties( material, was.parameters );return was.program; }
			const parameters = programCache.getParameters( material, lights.state, shadowsArray, scene, object );`);
  put('materialProperties.lightsStateVersion = lightsStateVersion;','materialProperties.lightsStateVersion = lightsStateVersion;if ( useKey >= 0 ) known.of.set( useKey, { program, parameters, key: programCacheKey } );');
  return{contents:s,loader:'js'};});}};
const r=await build({plugins:[quick],entryPoints:[process.argv[2]||'src/main.js'],bundle:true,minify:true,write:false,format:'esm',target:'es2020',legalComments:'none'});
const f=n=>rd(`src/assets/${n}.woff2`).toString('base64');
const html=rd('src/index.html','utf8').replace('F_SLAT',f('shrikhand-latin')).replace('F_SEXT',f('shrikhand-ext')).replace('F_ALAT',f('archivo-latin')).replace('F_AEXT',f('archivo-ext')).replace('/*BUNDLE*/',()=>r.outputFiles[0].text.replace('PHOTO','data:image/jpeg;base64,'+rd('src/assets/muffin.jpg').toString('base64')).replaceAll('</script','<\\/script'));
wr(process.argv[3]||o+'index.html',html);console.log('3d',Math.round(html.length/1024)+' KB');

// installable, and playable without a connection; the cache name follows the content
const v=(await import('node:crypto')).createHash('sha1').update(html).digest('hex').slice(0,10);
if(!process.argv[3]){wr(o+'sw.js',rd('src/sw.js','utf8').replace('__VERSION__',v));wr(o+'manifest.webmanifest',rd('src/manifest.webmanifest'));}
