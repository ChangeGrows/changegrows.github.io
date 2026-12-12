#!/usr/bin/env node
/**
 * Install the completed, approved Liquid Chrome render and migrate six existing
 * portfolio identity images to local assets. Run inside GitHub Actions only.
 * Fails closed rather than publishing broken video or broken brand logos.
 */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,statSync,existsSync} from 'node:fs';
import path from 'node:path';

for (const ext of ['webm','mp4']) {
  const file='assets/leaf-gallery/renders/01-liquid-chrome.'+ext;
  assert.ok(existsSync(file) && statSync(file).size>100_000,'Missing completed chrome master: '+file);
}
const companyFile='companies/index.html';
let html=readFileSync(companyFile,'utf8');
const links=[...new Set(html.match(/https:\/\/media\.base44\.com\/images\/public\/[^"'\s<>]+/g)||[])];
assert.equal(links.length,6,'Expected precisely six historic company portfolio images');
mkdirSync('assets/portfolio',{recursive:true});
const updates=[];
for (let i=0;i<links.length;i++) {
 const original=links[i];
 const type=(new URL(original)).pathname.split('.').pop().toLowerCase();
 assert.ok(['png','jpg','jpeg','webp'].includes(type),'Unsupported portfolio image: '+original);
 const response=await fetch(original,{headers:{'user-agent':'ChangeGrows-Asset-Migration/1.0'},signal:AbortSignal.timeout(30000)});
 assert.ok(response.ok,'Cannot self-host existing portfolio logo '+(i+1)+': HTTP '+response.status);
 assert.ok((response.headers.get('content-type')||'').includes('image/'),'Unexpected logo content type '+response.headers.get('content-type'));
 const bytes=Buffer.from(await response.arrayBuffer());
 assert.ok(bytes.length>1000 && bytes.length<8_000_000,'Unexpected logo size: '+bytes.length);
 const target='assets/portfolio/brand-'+String(i+1).padStart(2,'0')+'.'+type;
 writeFileSync(target,bytes);
 updates.push([original,'/'+target]);
}
for (const [oldUrl,newUrl] of updates) html=html.replaceAll(oldUrl,newUrl);
assert.ok(!/https?:\/\/[^"')\s]*base44\./i.test(html),'Legacy brand URLs remain');
writeFileSync(companyFile,html);
const manifestFile='assets/leaf-gallery/manifest.json';
const manifest=JSON.parse(readFileSync(manifestFile,'utf8'));
assert.equal(manifest.films.length,12,'Gallery films unexpectedly changed');
assert.equal(manifest.films[0].id,'01-liquid-chrome','Unexpected first film');
manifest.films[0].rendered=true;
manifest.films[0].seconds=5.5;
manifest.version='gallery-2-chrome-live';
writeFileSync(manifestFile,JSON.stringify(manifest,null,2)+'\n');
console.log('Installed completed 3D chrome WebM/MP4, enabled 3 portal film players, and self-hosted',updates.length,'portfolio logos.');
