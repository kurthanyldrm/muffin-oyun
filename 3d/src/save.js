// Muffin moves house: everything there is to know about him as one line of text, for another phone or for the app.
// M1 packed, M0 plain, then a checksum, so that a line that was cut off on the way is noticed.
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');},un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const sum=u=>{let h=2166136261;for(const c of u)h=Math.imul(h^c,16777619);return(h>>>0).toString(36).padStart(7,'0');},through=async(u,S)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
export async function packSave(o){const raw=new TextEncoder().encode(JSON.stringify(o));let z=null;try{z=await through(raw,new CompressionStream('deflate-raw'));}catch{}return(z?'M1':'M0')+sum(raw)+b64(z||raw);}
// null when it is not a save, or not all of it
export async function unpackSave(s){try{const m=/M([01])([0-9a-z]{7})([\w-]{40,60000})/.exec(String(s).replace(/\s+/g,''));if(!m)return null;let u=un64(m[3]);if(m[1]==='1')u=await through(u,new DecompressionStream('deflate-raw'));if(sum(u)!==m[2])return null;const o=JSON.parse(new TextDecoder().decode(u));return o&&typeof o==='object'&&o.pet&&typeof o.pet==='object'&&!Array.isArray(o.pet)?o:null;}catch{return null;}}
