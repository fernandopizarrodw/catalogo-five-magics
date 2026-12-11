'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const configs = require('../js/band-archives-config.js');
const root = process.cwd();
const publicRoot = path.join(root, 'dist');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
    const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
    const stagedFiles = new Map();
    const server = http.createServer((req, res) => {
        try {
            let file = path.resolve(publicRoot, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
            if (!file.startsWith(publicRoot + path.sep) && file !== publicRoot) { res.writeHead(403).end(); return; }
            if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
            res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
            const relative=path.relative(root,file).replace(/\\/g,'/');
            if(process.env.FMD_TEST_GIT_INDEX==='1' && /\.(html|js|json|css)$/.test(file)){
                if(!stagedFiles.has(relative))stagedFiles.set(relative,execFileSync('git',['show',':'+relative],{cwd:root,maxBuffer:16*1024*1024}));
                res.end(stagedFiles.get(relative));
            }else fs.createReadStream(file).pipe(res);
        } catch { res.writeHead(404).end(); }
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const origin = process.env.FMD_CHECK_ORIGIN || `http://127.0.0.1:${server.address().port}`;
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'fmd-hermetica-'));
    const chrome = spawn(process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', ['--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
    let socket, send, launchError;
    chrome.on('error', error => { launchError = error; });
    const errors = [], failedAssets = [], results = [];
    const reportDir = path.join(root, 'reports/public-web-images');
    fs.mkdirSync(reportDir, { recursive: true });
    try {
        const portFile = path.join(profile, 'DevToolsActivePort');
        for (let i = 0; i < 100 && !fs.existsSync(portFile); i++) { if (launchError) throw launchError; await pause(100); }
        const port = fs.readFileSync(portFile, 'utf8').split('\n')[0];
        const targets = await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json());
        socket = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
        await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
        let sequence = 0;
        const pending = new Map();
        socket.addEventListener('message', event => {
            const data = JSON.parse(event.data);
            if (data.method === 'Runtime.exceptionThrown') errors.push(data.params.exceptionDetails.exception?.description || data.params.exceptionDetails.text);
            if (data.method === 'Network.responseReceived' && data.params.response.url.startsWith(origin) && data.params.response.status >= 400) failedAssets.push(data.params.response.url);
            const request = pending.get(data.id);
            if (!request) return;
            pending.delete(data.id); clearTimeout(request.timeout);
            data.error ? request.reject(new Error(data.error.message)) : request.resolve(data.result);
        });
        send = (method, params = {}) => new Promise((resolve, reject) => {
            const id = ++sequence;
            const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`Timeout: ${method}`)); }, 45000);
            pending.set(id, { resolve, reject, timeout }); socket.send(JSON.stringify({ id, method, params }));
        });
        const evaluate = async expression => {
            const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
            if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
            return result.result.value;
        };
        const waitFor = async expression => {
            for (let i = 0; i < 150; i++) { if (await evaluate(expression).catch(() => false)) return; await pause(100); }
            throw new Error(`Not ready: ${expression}; ${JSON.stringify({errors,failedAssets,state:await evaluate('({url:location.href,ready:document.readyState,search:typeof currentSearch!=="undefined"?currentSearch:null,category:typeof currentCategory!=="undefined"?currentCategory:null,db:typeof db!=="undefined"?db.length:-1})')})}`);
        };
        const navigate = async pathname => {
            await send('Page.navigate', { url: origin + pathname });
            await waitFor(pathname.startsWith('/comercial/') ? 'document.readyState==="complete" && document.querySelectorAll(".design").length>0' : 'document.readyState==="complete" && catalogDesigns.length>0');
        };







        await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
        await send('Network.setBlockedURLs',{urls:['*googletagmanager.com*','*google-analytics.com*','*facebook.com/tr*','*connect.facebook.net*']});

        const pages=['/',...configs.map(entry=>'/'+entry.output.replace(/index\.html$/,''))];
        let decoded=0,opened=0;
        await navigate('/');
        const manifest=await fetch(origin+'/data/public-images.json').then(response=>{assert(response.ok);return response.json()});
        for(let i=0;i<manifest.images.length;i+=8){
            const batch=manifest.images.slice(i,i+8).filter(item=>item.dimensions);
            const failures=await evaluate(`Promise.all(${JSON.stringify(batch)}.map(async item=>{const img=new Image();img.src='/'+item.target;try{await img.decode();if(img.naturalWidth!==item.dimensions[0]||img.naturalHeight!==item.dimensions[1])return item.target+': dimensions';return null}catch(error){return item.target+': '+error.message}finally{img.src=''}}))`);
            assert.deepEqual(failures.filter(Boolean),[]);decoded+=batch.length;
        }
        console.log(JSON.stringify({allImagesDecoded:decoded}));
        for(const width of [390,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:width<769});
            for(const page of pages){
                await navigate(page);
                assert(await evaluate('!!window.FMDPublicImages'),page);
                assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),page+' overflow');
                const failures=await evaluate(`Promise.all([...document.images].filter(img=>{const r=img.getBoundingClientRect();return r.width&&r.height&&r.top<innerHeight&&r.bottom>0}).map(async img=>{try{img.loading='eager';await Promise.race([img.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('decode timeout')),8000))]);return null}catch(_){return img.src}}))`);
                assert.deepEqual(failures.filter(Boolean),[],page);
                results.push({width,page,visibleImagesLoaded:true});
                console.log(JSON.stringify({width,page,visibleImagesLoaded:true}));
                if(['/', '/hermetica/', '/slayer/'].includes(page)){
                    const shot=await send('Page.captureScreenshot',{format:'png'});
                    fs.writeFileSync(path.join(reportDir,(process.env.FMD_CHECK_ORIGIN?'public-':'local-')+(page.replaceAll('/','')||'home')+'-'+width+'.png'),Buffer.from(shot.data,'base64'));
                }
            }
        }
        await navigate('/');
        const ids=await evaluate('catalogDesigns.map(design=>design.designId)');
        for(let i=0;i<ids.length;i+=20){
            const failures=await evaluate(`(()=>{const failures=[];for(const id of ${JSON.stringify(ids.slice(i,i+20))}){try{openCatalogDesign(id);if(currentCatalogDesign?.designId!==id||!currentProduct||!getModalImages().length)failures.push(id);closeModal(true,false)}catch(error){failures.push(id+': '+error.message)}}return failures})()`);
            assert.deepEqual(failures,[]);opened+=Math.min(20,ids.length-i);
        }
        assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
        const report={status:'PASS',production:!!process.env.FMD_CHECK_ORIGIN,imagesDecoded:decoded,designConfiguratorsOpened:opened,pages:results,errors,failedAssets};
        fs.writeFileSync(path.join(reportDir,(process.env.FMD_CHECK_ORIGIN?'public':'local')+'-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
    }finally{
        if(send)await send('Browser.close').catch(()=>{});
        socket?.close();for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
