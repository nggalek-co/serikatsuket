// Integration fixture for the EmDash 1.8.0 version locked by pnpm.
// The REST schema/handler modules currently have private bundled names; update
// these imports when upgrading EmDash. Transport is in-process, no network and
// no Cloudflare credentials. Every API operation uses an isolated SQLite DB.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { applySeed, handleContentGet, handleContentCreate, handleContentPublish } from 'emdash';
import { t as createDatabase } from '../node_modules/emdash/dist/connection-DUg_xfMR.mjs';
import { u as runMigrations } from '../node_modules/emdash/dist/runner-BYp5a4HS.mjs';
import { a as collectionCreate, s as collectionGet, u as collectionUpdate, d as fieldCreate, p as fieldGet } from '../node_modules/emdash/dist/schema-Bo9WWJbt.mjs';
import { It as createCollectionBody, Lt as createFieldBody, qt as updateCollectionBody } from '../node_modules/emdash/dist/entry-lock-BIH1AI48.mjs';
import { d as RelationRepository } from '../node_modules/emdash/dist/staged-DkfFhTby.mjs';
const db=createDatabase({url:':memory:'});
await runMigrations(db);
// Construct the pre-change model from the current seed without portfolio additions.
const old=JSON.parse(await readFile(new URL('../seed/seed.json', import.meta.url),'utf8'));
old.collections=old.collections.filter(c=>!['karya','dokumentasi_giat'].includes(c.slug));
for(const c of old.collections) c.fields=c.fields.filter(f=>f.slug!=='portofolio');
old.relations=[];
old.content.praktik=old.content.praktik.filter(c=>c.slug!=='pertunjukan');
await applySeed(db,old,{includeContent:false,onConflict:'skip'});
const create=await handleContentCreate(db,'praktik',{slug:'rupa',locale:'id',data:{judul:'Original editor content',deskripsi:'DO NOT OVERWRITE'}});
assert.equal(create.success,true,JSON.stringify(create.error));
const published=await handleContentPublish(db,'praktik',create.data.item.id);assert.equal(published.success,true,JSON.stringify(published.error));
const before=await handleContentGet(db,'praktik','rupa','id');
let writes=0;
globalThis.fetch=async (url,opts)=>{
  const u=new URL(url);assert.equal(u.hostname,'localhost');
  const parts=u.pathname.replace('/_emdash/api/','').split('/');
  const method=opts.method; if(method!=='GET') writes++;
  const body=opts.body?JSON.parse(opts.body):null;
  let r;
  if(parts[0]==='schema' && parts[1]==='collections'){
    if(parts.length===2&&method==='POST') r=await collectionCreate(db,createCollectionBody.parse(body));
    else if(parts.length===3&&method==='GET') r=await collectionGet(db,parts[2]);
    else if(parts.length===3&&method==='PUT') r=await collectionUpdate(db,parts[2],updateCollectionBody.parse(body));
    else if(parts[3]==='fields'&&method==='GET') r=await fieldGet(db,parts[2],parts[4]);
    else if(parts[3]==='fields'&&method==='POST') r=await fieldCreate(db,parts[2],createFieldBody.parse(body));
  } else if(parts[0]==='content'){
    if(method==='GET')r=await handleContentGet(db,parts[1],parts[2],u.searchParams.get('locale')||undefined);
    else if(parts[3]==='publish')r=await handleContentPublish(db,parts[1],parts[2],body);
    else if(method==='POST')r=await handleContentCreate(db,parts[1],body);
  }
  assert.ok(r, method+' '+u.pathname);
  const status=r.success?200:r.error.code==='NOT_FOUND'?404:400;
  return Response.json(r,{status});
};
process.env.EMDASH_TOKEN='local-fixture';
process.argv=['node','script','http://localhost'];
await import('./migrate-portfolios.mjs?dry');assert.equal(writes,0);
process.argv.push('--apply');
await import('./migrate-portfolios.mjs?apply');
const first=writes;
await import('./migrate-portfolios.mjs?rerun');
assert.equal(writes,first,'rerun must not write');
const after=await handleContentGet(db,'praktik','rupa','id');assert.deepEqual(after.data.item.data,before.data.item.data);
const artwork=await handleContentCreate(db,'karya',{data:{judul:'Test artwork'},slug:'test-artwork',locale:'id',references:{bidang:[create.data.item.id]}});
assert.equal(artwork.success,true,JSON.stringify(artwork.error));
assert.equal((await handleContentPublish(db,'karya',artwork.data.item.id)).success,true);
const artworkLive=await handleContentGet(db,'karya','test-artwork','id');
const rel=new RelationRepository(db);
const linked=(await rel.getParents('karya_bidang',after.data.item.translationGroup));
assert.equal(linked.length,1);
assert.equal(linked[0].parentGroup,artworkLive.data.item.translationGroup);
const empty=await handleContentGet(db,'praktik','pertunjukan','id');
assert.deepEqual(await rel.getParents('karya_bidang',empty.data.item.translationGroup),[]);
const giat=await handleContentCreate(db,'giat',{slug:'simak-belukar',locale:'id',data:{judul:'Simak Belukar'}});
assert.equal(giat.success,true);assert.equal((await handleContentPublish(db,'giat',giat.data.item.id)).success,true);
const doc=await handleContentCreate(db,'dokumentasi_giat',{slug:'pemutaran-uji',locale:'id',data:{judul:'Pemutaran uji'},references:{program:[giat.data.item.id]}});
assert.equal(doc.success,true,JSON.stringify(doc.error));assert.equal((await handleContentPublish(db,'dokumentasi_giat',doc.data.item.id)).success,true);
const giatLive=await handleContentGet(db,'giat','simak-belukar','id');
assert.equal((await rel.getParents('dokumentasi_giat_program',giatLive.data.item.translationGroup)).length,1);
const perturb=await handleContentGet(db,'praktik','pertunjukan','id');assert.equal(perturb.data.item.status,'published');
console.log('PASS real EmDash handlers: dry run, additive schema, rerun no writes, existing content unchanged, child create/publish, Pertunjukan');
await db.destroy();
