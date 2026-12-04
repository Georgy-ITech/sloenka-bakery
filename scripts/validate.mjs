import {readFile,access} from 'node:fs/promises';
import {products} from '../concept/products.mjs';
const html=await readFile('concept/index.html','utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
if(new Set(ids).size!==ids.length)throw Error('Duplicate HTML id');
for(const m of html.matchAll(/href="#([^"]*)"/g))if(!m[1]||!ids.includes(m[1]))throw Error(`Broken anchor ${m[0]}`);
for(const m of html.matchAll(/(?:src|href)="([^"#]+)"/g)){const f=m[1].split('?')[0];if(!f.startsWith('http'))await access(`concept/${f}`);}
for(const p of products){await access(`concept/${p.image}`);for(const field of ['name','description','ingredients','allergens','weight'])if(!p[field])throw Error(`${p.id} missing ${field}`);}
if(/replay-intro|hero__prompt|Заказ и оплата в этой версии недоступны|следующий этап/.test(html))throw Error('Obsolete interface copy');
if(new Set(products.map(p=>p.id)).size!==16)throw Error('Expected 16 unique products');
console.log('HTML anchors, local assets, 16 complete products: OK');
