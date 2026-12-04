import {cp,mkdir,rm,readdir,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,URL} from 'node:url';
const root=path.resolve(fileURLToPath(new URL('..',import.meta.url)));
const target=path.resolve(root,'dist');
if(path.dirname(target)!==root||path.basename(target)!=='dist')throw Error('Unsafe build target');
await rm(target,{recursive:true,force:true});await mkdir(target,{recursive:true});
const files=['index.html','brand-studies.html','style.css','refinements.css','entrance.css','bakery.css','entrance.js','shop.mjs','cart-model.mjs','products.mjs','favicon.svg'];
for(const f of files)await cp(path.join(root,'concept',f),path.join(target,f));
await mkdir(path.join(target,'assets'),{recursive:true});
for(const f of ['hero-real-hq.webp','process-real.webp','croissant-table.webp','breakfast-real.webp','interior-real.webp','logo.svg','logo-light.svg','logo-mark.svg','logo-light-mark.svg','logo-word.svg'])await cp(path.join(root,'concept/assets',f),path.join(target,'assets',f));
for(const [folder,count] of [['intro',72],['tear-hq',48],['tear-mobile-hq',36]]){await mkdir(path.join(target,'assets',folder),{recursive:true});for(let i=1;i<=count;i++){const f=`frame-${String(i).padStart(3,'0')}.webp`;await cp(path.join(root,'concept/assets',folder,f),path.join(target,'assets',folder,f));}}
await cp(path.join(root,'concept/assets/catalog'),path.join(target,'assets/catalog'),{recursive:true});
await cp(path.join(root,'concept/assets/brand'),path.join(target,'assets/brand'),{recursive:true});
await mkdir(path.join(target,'fonts'),{recursive:true});
for(const f of await readdir(path.join(root,'concept/fonts')))if(f.endsWith('.woff2')||f.endsWith('-OFL.txt'))await cp(path.join(root,'concept/fonts',f),path.join(target,'fonts',f));
async function measure(dir){let bytes=0,count=0;for(const e of await readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory()){const m=await measure(p);bytes+=m.bytes;count+=m.count;}else{bytes+=(await stat(p)).size;count++;}}return{bytes,count};}
console.log('Production files:',await measure(target));
