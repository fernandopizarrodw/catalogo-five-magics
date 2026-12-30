'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
if (path.dirname(output) !== root || path.basename(output) !== 'dist') throw new Error('Invalid output path');
if (fs.existsSync(output)) {
    if (!fs.existsSync(path.join(output, '.fmd-public-build'))) throw new Error('Existing dist is not an FMD build');
    fs.rmSync(output, {recursive:true});
}
fs.mkdirSync(output);
fs.writeFileSync(path.join(output, '.fmd-public-build'), 'Public catalog artifact. No private source material.\n');
const tracked=execFileSync('git',['ls-files','-z'],{cwd:root,maxBuffer:16*1024*1024}).toString('utf8').split('\0').filter(Boolean);
function read(relative) {
    const source=path.resolve(root,relative);
    if (!source.startsWith(root+path.sep)) throw new Error('Invalid source path');
    // A local deletion unrelated to this deployment must not remove a committed product.
    return fs.existsSync(source)?fs.readFileSync(source):execFileSync('git',['show','HEAD:'+relative],{cwd:root,maxBuffer:64*1024*1024});
}
const pages=tracked.filter(file=>file==='index.html'||file==='404.html'||/^[^/.][^/]*\/index\.html$/.test(file));
const publicFiles=[...new Set([...pages,'robots.txt','sitemap.xml','site.webmanifest','CNAME','.nojekyll','data/products.json','data/slayer-thumbnails.json',
    ...tracked.filter(file=>/^(assets|styles|js)\//.test(file))])];
const texts=new Map(publicFiles.filter(file=>/\.(html|js|css|json|svg|webmanifest)$/.test(file)).map(file=>[file,read(file).toString('utf8')]));
let references=[...texts.values()].join('\n').replace(/\\\//g,'/');
for(const file of tracked.filter(file=>/^images\/.+\.json$/.test(file))){
    if(references.includes(file)||references.includes(encodeURI(file))){
        const text=read(file).toString('utf8');
        publicFiles.push(file);texts.set(file,text);references+='\n'+text;
    }
}
const dynamic=new Set();
for(const [module,folder] of [['home-combinations','images/doble más vendidos/'],['home-sleeveless','images/remeras sin mangas/']]) {
    for(const card of require('../js/'+module+'.js')) dynamic.add(card.image||folder+card.file);
}
const images=tracked.filter(file=>/^images\//.test(file)&&/\.(jpe?g|jfif|png|webp|svg|ico)$/i.test(file)).filter(file=>
    references.includes(file)||references.includes(encodeURI(file))||references.includes(encodeURIComponent(file))||dynamic.has(file));
const plan=images.map(source=>({source,target:/\.(jpe?g|jfif|png)$/i.test(source)?source+'.webp':source}));
const manifestPath=path.join(output,'.fmd-image-plan.json');
fs.writeFileSync(manifestPath,JSON.stringify(plan));
const python=process.env.FMD_PYTHON || (process.platform==='win32'?path.join(root,'.venv','Scripts','python.exe'):'python3');
execFileSync(python,[path.join(root,'scripts','optimize-public-images.py'),manifestPath],{cwd:root,stdio:'inherit'});
fs.unlinkSync(manifestPath);
const mapping=Object.fromEntries(plan.filter(item=>item.source!==item.target).map(item=>[item.source,item.target]));
const tokens=new Map(Object.entries(mapping).flatMap(([from,to])=>[[from,to],[encodeURI(from),encodeURI(to)],[encodeURIComponent(from),encodeURIComponent(to)]]).sort((a,b)=>b[0].length-a[0].length));
const regex=new RegExp([...tokens.keys()].map(value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
function rewrite(text,file) {
    // Full paths only, in one pass: no basename matches or repeated substitutions.
    text=text.replace(regex,value=>tokens.get(value));
    if(file.endsWith('.json'))text=JSON.stringify(JSON.parse(text));
    if(file==='site.webmanifest'){
        const manifest=JSON.parse(text);
        for(const icon of manifest.icons||[])if(icon.src.endsWith('.webp'))icon.type='image/webp';
        text=JSON.stringify(manifest,null,2)+'\n';
    }
    if(/^js\/home-(combinations|sleeveless)\.js$/.test(file)){
        const folder=file.includes('combinations')?'images/doble más vendidos/':'images/remeras sin mangas/';
        text=text.replace(/(["'])file\1\s*:\s*(["'])(.*?)\2|\bfile\s*:\s*(["'])(.*?)\4/g,(match,_key,q,name,q2,name2)=>{
            const filename=name??name2, target=mapping[folder+filename];
            return target?match.replace(filename,path.posix.basename(target)):match;
        });
    }
    if(file.endsWith('.html')){
        text=text.replace(/((?:src|href)=["'][^"']+\.(?:js|css))(\?[^"']*)?(["'])/g,(_m,asset,query,end)=>asset+(query?query+'&':'?')+'public=web-20261211'+end);
        text=text.replace(/<head([^>]*)>/i,'<head$1>\n<script src="/js/public-image-paths.js?v='+crypto.createHash('sha256').update(JSON.stringify(mapping)).digest('hex').slice(0,12)+'"></script>');
    }
    return text;
}
for(const file of publicFiles){
    const target=path.resolve(output,file);
    if(!target.startsWith(output+path.sep))throw new Error('Invalid output path');
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.writeFileSync(target,texts.has(file)?rewrite(texts.get(file),file):read(file));
}
const runtime=fs.readFileSync(path.join(root,'scripts','public-image-paths-runtime.js'),'utf8');
fs.writeFileSync(path.join(output,'js/public-image-paths.js'),'window.FMD_PUBLIC_IMAGE_PATHS=Object.fromEntries('+JSON.stringify(Object.keys(mapping))+'.map(source=>[source,source+".webp"]));\n'+runtime);
let artifactBytes=0;
function measure(directory){for(const entry of fs.readdirSync(directory,{withFileTypes:true})){const target=path.join(directory,entry.name);if(entry.isDirectory())measure(target);else artifactBytes+=fs.statSync(target).size;}}
measure(output);
// Allow a 270 MB ceiling for the optimized catalog and new collection assets.
if(artifactBytes>=270000000)throw new Error('Public catalog exceeds the 270 MB deployment ceiling: '+artifactBytes+' bytes');
console.log(JSON.stringify({output,privateDirectoriesExcluded:true,publishedImages:images.length,omittedImages:tracked.filter(file=>file.startsWith('images/')).length-images.length,artifactBytes}));
