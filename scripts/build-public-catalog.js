const fs = require('node:fs');
const path = require('node:path');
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
function copy(relative) {
    const source=path.resolve(root,relative), target=path.resolve(output,relative);
    if (!source.startsWith(root+path.sep)||!target.startsWith(output+path.sep)) throw new Error('Invalid copy path');
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.cpSync(source,target,{recursive:true,filter:file=>!fs.lstatSync(file).isSymbolicLink()});
}
for(const file of ['index.html','404.html','robots.txt','sitemap.xml','site.webmanifest','CNAME','.nojekyll','data/products.json','data/slayer-thumbnails.json']) copy(file);
// Only publish referenced images. Preserve all source originals in the repository.
// Filenames cover the two home galleries that construct paths dynamically.
const tracked=execFileSync('git',['ls-files','-z'],{cwd:root,maxBuffer:16*1024*1024}).toString('utf8').split('\0').filter(Boolean);
const referenceFiles=tracked.filter(file=>((/^(js|styles|data|assets)\//.test(file)&&/\.(js|css|json|svg)$/.test(file))||file.endsWith('/index.html')||['index.html','404.html','site.webmanifest'].includes(file))&&fs.existsSync(path.join(root,file)));
const references=referenceFiles.map(file=>fs.readFileSync(path.join(root,file),'utf8')).join('\n');
let publishedImages=0,omittedImages=0;
for(const file of tracked.filter(file=>file.startsWith('images/'))){
    const source=path.join(root,file);
    if(!fs.existsSync(source)||!fs.statSync(source).isFile())continue;
    const name=path.basename(file);
    const used=references.includes(file)||references.includes(encodeURI(file))||references.includes(name)||references.includes(encodeURIComponent(name))||file.includes('/thumbnails/');
    if(used){copy(file);publishedImages++;}else omittedImages++;
}
for(const folder of ['assets','styles','js'])copy(folder);
for(const entry of fs.readdirSync(root,{withFileTypes:true})) {
    if(entry.isDirectory()&&!['dist','reports','backups','CATALOGO FIVE MAGICS','node_modules','.git','.venv'].includes(entry.name)
        &&fs.existsSync(path.join(root,entry.name,'index.html')))copy(entry.name+'/index.html');
}
let artifactBytes=0;
function measure(directory){for(const entry of fs.readdirSync(directory,{withFileTypes:true})){const target=path.join(directory,entry.name);if(entry.isDirectory())measure(target);else artifactBytes+=fs.statSync(target).size;}}
measure(output);
if(artifactBytes>=950000000)throw new Error('Public catalog exceeds the safe GitHub Pages size limit: '+artifactBytes+' bytes');
console.log(JSON.stringify({output,privateDirectoriesExcluded:true,publishedImages,omittedImages,artifactBytes}));
