const fs = require('node:fs');
const path = require('node:path');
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
for(const folder of ['images','assets','styles','js'])copy(folder);
for(const entry of fs.readdirSync(root,{withFileTypes:true})) {
    if(entry.isDirectory()&&!['dist','reports','backups','CATALOGO FIVE MAGICS','node_modules','.git','.venv'].includes(entry.name)
        &&fs.existsSync(path.join(root,entry.name,'index.html')))copy(entry.name+'/index.html');
}
console.log(JSON.stringify({output,privateDirectoriesExcluded:true}));
