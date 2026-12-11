'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),output=path.join(root,'dist');
const manifest=JSON.parse(fs.readFileSync(path.join(output,'data/public-images.json'),'utf8'));
const reverse=new Map(manifest.images.map(item=>[item.target,item.source]));
const original=relative=>fs.existsSync(path.join(root,relative))?fs.readFileSync(path.join(root,relative)):execFileSync('git',['show','HEAD:'+relative],{cwd:root,maxBuffer:64*1024*1024});
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
let imageReferences=0,bytes=0;
function sourcePath(value){
 if(typeof value!=='string')return value;
 const leading=value.startsWith('/')?'/':'';
 const clean=value.replace(/^\//,'');
 return reverse.has(clean)?leading+reverse.get(clean):value;
}
function restore(value){
 if(Array.isArray(value))return value.map(restore);
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,item])=>[sourcePath(key),restore(item)]));
 return sourcePath(value);
}
function check(value){
 if(Array.isArray(value))return value.forEach(check);
 if(value&&typeof value==='object'){for(const [key,item]of Object.entries(value)){check(key);check(item);}return;}
 if(typeof value==='string'&&/^\/?images\/.+\.(?:jpe?g|jfif|png|webp|svg|ico)$/i.test(value)){
  assert(fs.existsSync(path.join(output,value.replace(/^\//,''))),'Missing published image: '+value);imageReferences++;
 }
}
for(const file of ['data/products.json','data/slayer-thumbnails.json']){
 const published=JSON.parse(fs.readFileSync(path.join(output,file),'utf8'));
 assert.deepEqual(restore(published),JSON.parse(original(file).toString('utf8')),'Only image paths may change: '+file);
 check(published);
}
for(const image of manifest.images){
 const publicPath=path.join(output,image.target);
 assert(fs.existsSync(publicPath),image.target);
 assert.equal(hash(fs.readFileSync(publicPath)),image.sha256,image.target);
 assert.equal(hash(original(image.source)),image.sourceSha256,'Original modified: '+image.source);
 if(image.source!==image.target){
  assert.equal(image.format,'WEBP');
  assert(Math.max(...image.dimensions)<=manifest.maxEdge);
  const [sw,sh]=image.sourceDimensions,[w,h]=image.dimensions;
  assert(w<=sw&&h<=sh,'No upscaling: '+image.target);
  assert(Math.abs(w/sw-h/sh)<=1/Math.min(sw,sh)+0.001,'Aspect ratio: '+image.target);
 }
}
for(const [module,folder]of [['home-sleeveless','images/remeras sin mangas/'],['home-combinations','images/doble más vendidos/']]){
 for(const card of require(path.join(output,'js',module+'.js')))assert(fs.existsSync(path.join(output,card.image||folder+card.file)),'Dynamic image: '+card.file);
}
const configs=require(path.join(output,'js/band-archives-config.js'));
check(configs);
for(const entry of configs){
 const html=fs.readFileSync(path.join(output,entry.output),'utf8');
 assert(html.includes('/js/public-image-paths.js?v='),entry.output);
 assert(html.includes('public=web-20261211'),entry.output);
}
const api=require('../js/catalog-commerce.js');
const sourceDesigns=api.buildCatalogDesigns(api.repairCatalogEncoding(JSON.parse(original('data/products.json').toString('utf8'))),require('../js/band-archives-config.js'));
const publicDesigns=api.buildCatalogDesigns(api.repairCatalogEncoding(require(path.join(output,'data/products.json'))),configs);
assert.deepEqual(restore(publicDesigns),sourceDesigns,'Designs, variants, prices and permanent identifiers must remain intact');
for(const file of ['CNAME','.nojekyll','robots.txt','sitemap.xml'])assert.deepEqual(fs.readFileSync(path.join(output,file)),original(file),file);
const webManifest=JSON.parse(fs.readFileSync(path.join(output,'site.webmanifest'),'utf8'));
check(webManifest);
for(const icon of webManifest.icons||[])assert.equal(icon.type,icon.src.endsWith('.webp')?'image/webp':'image/png');
const restoredManifest=restore(webManifest);
for(const icon of restoredManifest.icons||[])if(icon.src.endsWith('.png'))icon.type='image/png';
assert.deepEqual(restoredManifest,JSON.parse(original('site.webmanifest').toString('utf8')));
for(const folder of ['scripts','reports','backups','.git','.github','CATALOGO FIVE MAGICS'])assert(!fs.existsSync(path.join(output,folder)),folder);
assert(!fs.existsSync(path.join(output,'images/albums/Megadeth/je.psd')));
const sample=manifest.images.find(item=>item.source.startsWith('images/slayer/')&&item.source!==item.target);
let stored=JSON.stringify([{id:7101,qty:2,unitPrice:47000,frontImage:sample.source,backImage:'https://catalogo.fivemagicsdesigns.com/'+sample.source,custom:'https://example.com/'+sample.source}]);
const context={window:{},location:{origin:'https://catalogo.fivemagicsdesigns.com'},URL,Map,localStorage:{getItem:()=>stored,setItem:(_key,value)=>{stored=value;}}};
vm.runInNewContext(fs.readFileSync(path.join(output,'js/public-image-paths.js'),'utf8'),context);
const migrated=JSON.parse(stored)[0];
assert.equal(migrated.frontImage,'/'+sample.target);assert.equal(migrated.backImage,'https://catalogo.fivemagicsdesigns.com/'+sample.target);
assert.equal(migrated.unitPrice,47000);assert.equal(migrated.qty,2);assert.equal(migrated.custom,'https://example.com/'+sample.source);
function measure(directory){for(const entry of fs.readdirSync(directory,{withFileTypes:true})){const target=path.join(directory,entry.name);if(entry.isDirectory())measure(target);else bytes+=fs.statSync(target).size;}}
measure(output);assert(bytes<260000000);
console.log(JSON.stringify({status:'PASS',artifactBytes:bytes,images:manifest.images.length,imageReferences,designs:publicDesigns.length,metadataAndIndividualPricesUnchanged:true,sourceOriginalsPreserved:true,savedCartImagesMigrated:true,privateSourcesExcluded:true}));
