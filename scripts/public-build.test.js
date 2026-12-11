'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..'),output=path.join(root,'dist');
let imageReferences=0,bytes=0;
function check(value){
 if(Array.isArray(value))return value.forEach(check);
 if(value&&typeof value==='object')return Object.values(value).forEach(check);
 if(typeof value==='string'&&value.startsWith('images/')&&fs.existsSync(path.join(root,value))){
  assert(fs.existsSync(path.join(output,value)),value);
  assert.equal(fs.statSync(path.join(output,value)).size,fs.statSync(path.join(root,value)).size,value);imageReferences++;
 }
}
for(const file of ['data/products.json','data/slayer-thumbnails.json']){
 assert(fs.readFileSync(path.join(output,file)).equals(fs.readFileSync(path.join(root,file))));
 check(JSON.parse(fs.readFileSync(path.join(root,file),'utf8')));
}
const sleeve=require('../js/home-sleeveless.js');
for(const card of sleeve)assert(fs.existsSync(path.join(output,card.image||'images/remeras sin mangas/'+card.file)));
for(const entry of require('../js/band-archives-config.js'))assert(fs.readFileSync(path.join(root,entry.output)).equals(fs.readFileSync(path.join(output,entry.output))));
for(const file of ['CNAME','.nojekyll','index.html','404.html'])assert(fs.readFileSync(path.join(root,file)).equals(fs.readFileSync(path.join(output,file))));
for(const folder of ['scripts','reports','backups','.git','.github','CATALOGO FIVE MAGICS'])assert(!fs.existsSync(path.join(output,folder)),folder);
assert(fs.existsSync(path.join(root,'images/albums/Megadeth/je.psd')));
assert(!fs.existsSync(path.join(output,'images/albums/Megadeth/je.psd')));
function measure(directory){for(const entry of fs.readdirSync(directory,{withFileTypes:true})){const target=path.join(directory,entry.name);if(entry.isDirectory())measure(target);else bytes+=fs.statSync(target).size;}}
measure(output);assert(bytes<950000000);
console.log(JSON.stringify({status:'PASS',artifactBytes:bytes,imageReferences,metadataAndIndividualPricesUnchanged:true,sourceOriginalsPreserved:true,privateSourcesExcluded:true}));
