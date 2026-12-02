'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const configs = require('../js/band-archives-config.js');
const root = path.resolve(__dirname, '..');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
    // Compare the current UI against the original shared script without touching the worktree.
    const baseline = process.env.AUDIT_PHASE === 'performance-before'
        ? execFileSync('git', ['show', 'HEAD:js/app.js'], { cwd: root, maxBuffer: 2000000 }) : null;
    const baselineCss = baseline ? execFileSync('git', ['show', 'HEAD:styles/band-landing.css'], { cwd: root }) : null;
    const finalBaseline = process.env.AUDIT_PHASE === 'final-before' ? path.join(root, 'reports/audit-final-dec02/baseline') : null;
    const mime = { '.html': 'text/html; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
    const server = http.createServer((req, res) => {
        try {
            let file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
            if (!file.startsWith(root + path.sep) && file !== root) { res.writeHead(403).end(); return; }
            if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
            if (finalBaseline) {
                const saved = path.join(finalBaseline, path.relative(root, file));
                if (fs.existsSync(saved)) file = saved;
            }
            if (baseline && file === path.join(root, 'js/app.js')) {
                res.writeHead(200, { 'Content-Type': mime['.js'] }); res.end(baseline); return;
            }
            if (baselineCss && file === path.join(root, 'styles/band-landing.css')) {
                res.writeHead(200, { 'Content-Type': mime['.css'] }); res.end(baselineCss); return;
            }
            const etag='"'+fs.statSync(file).size+'-'+fs.statSync(file).mtimeMs+'"';
            if(req.headers['if-none-match']===etag){res.writeHead(304).end();return;}
            res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', ETag:etag, 'Cache-Control':'public, max-age=600' });
            fs.createReadStream(file).pipe(res);
        } catch { res.writeHead(404).end(); }
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const origin = `http://127.0.0.1:${server.address().port}`;
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'fmd-band-sleeveless-'));
    const chrome = spawn(process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', ['--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
    let socket, send, launchError;
    chrome.on('error', error => { launchError = error; });
    const errors = [], failedAssets = [], results = [];
    const reportDir = path.join(root, 'reports/audit-dec02');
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
            const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`Timeout: ${method}`)); }, 120000);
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
            await waitFor('document.readyState === "complete" && catalogDesigns.length > 0 && document.querySelector("#productsGrid [data-design-id], #productsGrid .catalog-band-card")');
        };





        await send('Runtime.enable');await send('Network.enable');
        await send('Network.setBlockedURLs', {urls:['*googletagmanager.com*','*google-analytics.com*','*analytics.google.com*']});
        if (process.env.AUDIT_PHASE?.startsWith('final-')) {
            const samples=[];
            for (const width of [390,1440]) {
                await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:width===390?2:1,mobile:width===390});
                for (const cache of ['cold','warm']) {
                    if(cache==='warm') await send('Network.clearBrowserCache');
                    for (const slug of ['', 'iron-maiden','slayer','megadeth','pantera']) {
                        if(cache==='cold') await send('Network.clearBrowserCache');
                        await send('Page.navigate',{url:'about:blank'});
                        await navigate(slug?'/'+slug+'/':'/');
                        await pause(1000);
                        const data=await evaluate(`(()=>{
                            const resources=performance.getEntriesByType('resource').filter(r=>r.name.startsWith(location.origin));
                            const images=resources.filter(r=>/\\.(jpg|png|webp)(\\?|$)/i.test(r.name));
                            return {scrollY,modalOpen:document.getElementById('modal').classList.contains('active'),
                                totalBytes:resources.reduce((n,r)=>n+r.transferSize,0)+performance.getEntriesByType('navigation')[0].transferSize,
                                imageBytes:images.reduce((n,r)=>n+r.transferSize,0),imageCount:images.length,
                                images:images.map(r=>({path:decodeURI(new URL(r.name).pathname),bytes:r.transferSize})).sort((a,b)=>b.bytes-a.bytes),
                                products:resources.filter(r=>r.name.includes('products.json')).map(r=>({bytes:r.transferSize,ms:r.duration})),
                                loadMs:performance.getEntriesByType('navigation')[0].loadEventEnd,
                                overflow:document.documentElement.scrollWidth>innerWidth+1};
                        })()`);
                        assert.equal(data.scrollY,0);assert.equal(data.modalOpen,false);assert.equal(data.overflow,false);
                        samples.push({width,cache,slug:slug||'home',...data});
                    }
                }
            }
            const report={samples,errors,failedAssets};
            const dir=path.join(root,'reports/audit-final-dec02');fs.mkdirSync(dir,{recursive:true});
            fs.writeFileSync(path.join(dir,process.env.AUDIT_PHASE+'.json'),JSON.stringify(report,null,2));
            assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
            console.log(JSON.stringify(samples.map(({width,cache,slug,totalBytes,imageBytes,imageCount,loadMs,images})=>({width,cache,slug,totalBytes,imageBytes,imageCount,loadMs,largest:images.slice(0,3)}))));
            return;
        }
        if (process.env.AUDIT_PHASE === 'network-sample') {
            await send('Page.navigate', {url:origin+'/robots.txt'});
            await waitFor('location.pathname === "/robots.txt" && document.readyState === "complete"');
            await send('Network.clearBrowserCache');
            await send('Network.emulateNetworkConditions', {offline:false,latency:120,downloadThroughput:500000,uploadThroughput:125000,connectionType:'cellular4g'});
            const samples=[];
            for (const name of ['4_5 MAIDEN ANIVERSARIO FMD.png','aniversario-hero-mobile-v1.jpg']) {
                const result=await evaluate(`(async()=>{const start=performance.now();const r=await fetch(${JSON.stringify('/images/iron_maiden/background/')}+${JSON.stringify(name)},{cache:'reload'});const data=await r.arrayBuffer();return {bytes:data.byteLength,ms:performance.now()-start,status:r.status};})()`);
                assert.equal(result.status,200);
                samples.push({name,...result});
            }
            fs.writeFileSync(path.join(reportDir,'network-sample.json'),JSON.stringify({latency:120,bytesPerSecond:500000,samples},null,2));
            console.log(JSON.stringify({status:'PASS',latency:120,bytesPerSecond:500000,samples}));
            return;
        }
        for(const width of [390,1440]){
            await send('Network.clearBrowserCache');
            await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<769});
            for(const slug of ['slayer','iron-maiden']){
                await navigate('/'+slug+'/');
                const data=await evaluate('performance.getEntriesByType("resource").filter(r=>r.name.includes("products.json")).map(r=>({url:r.name.split("?")[1],bytes:r.transferSize,decoded:r.decodedBodySize,ms:r.duration}))');
                results.push({width,slug,data});
            }
        }
        if (process.env.AUDIT_PHASE?.startsWith('performance-')) {
            const samples = [];
            for (const width of [390, 1440]) {
                await send('Emulation.setDeviceMetricsOverride', { width, height:844, deviceScaleFactor:1, mobile:width<769 });
                await send('Network.clearBrowserCache');
                await navigate('/iron-maiden/');
                await pause(1500);
                const initial = await evaluate(`({
                    images: performance.getEntriesByType('resource').filter(r=>/\\.(jpg|png|webp)(\\?|$)/i.test(r.name)).map(r=>({path:decodeURI(new URL(r.name).pathname),bytes:r.transferSize,ms:r.duration})),
                    oversized:[...document.images].filter(i=>i.complete&&i.naturalWidth>i.width*2&&i.width>0).slice(0,8).map(i=>({path:decodeURI(new URL(i.src).pathname),width:i.width,natural:i.naturalWidth}))
                })`);
                if (!baseline) await send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,'maiden-'+width+'.png'),Buffer.from(shot.data,'base64')));
                const open = await evaluate(`(async()=>{
                    const start=performance.now();
                    openCatalogDesign('iron-maiden-eddie-argentina-estadio-huracan-fmd');
                    const syncMs=performance.now()-start;
                    const image=document.querySelector('#carousel img');
                    if(image) await image.decode();
                    return {syncMs,firstImageMs:performance.now()-start,views:document.querySelectorAll('#carousel img').length};
                })()`);
                if (!baseline) await send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,'modal-'+width+'.png'),Buffer.from(shot.data,'base64')));
                await pause(1500);
                const resources = await evaluate(`performance.getEntriesByType('resource').filter(r=>/\\.(jpg|png|webp)(\\?|$)/i.test(r.name)).map(r=>({path:decodeURI(new URL(r.name).pathname),bytes:r.transferSize,ms:r.duration}))`);
                samples.push({width,initial,open,resources});
            }
            const report={samples,errors,failedAssets};
            fs.writeFileSync(path.join(reportDir,process.env.AUDIT_PHASE+'.json'),JSON.stringify(report,null,2));
            assert.deepEqual(errors, []);
            assert.deepEqual(failedAssets, []);
            console.log(JSON.stringify({status:'PASS',samples:samples.map(s=>({width:s.width,initialBytes:s.initial.images.reduce((n,r)=>n+r.bytes,0),totalImageBytes:s.resources.reduce((n,r)=>n+r.bytes,0),open:s.open,largest:s.resources.sort((a,b)=>b.bytes-a.bytes).slice(0,5)})),errors,failedAssets}));
            return;
        }
        const functional = [];
        for (const width of [390, 1440]) {
        await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<769});
        await navigate('/');
        const holy=await evaluate('catalogDesigns.find(d=>/holy land/i.test(d.publicName))?.designId');
        assert(holy);
        await evaluate('openCatalogDesign('+JSON.stringify(holy)+');selectModalGarment("oversize");selectColor("negro");selectSize("XL");selectPrintMode("double");toggleChip([...document.querySelectorAll("#chipsRow .chip")].find(el=>el.dataset.val==="Logo blanco"))');
        const bug=await evaluate('({review:document.getElementById("modalOrderSummaryText").textContent,added:addToCartFromModal(),summary:cart.generateSummary(),consultation:cart.generateConsultationSummary()})');
        if(process.env.AUDIT_PHASE==='after'){
            assert(bug.added&&bug.review.includes('Logo blanco')&&bug.summary.includes('Idea de dorso: Logo blanco')&&bug.consultation.includes('Idea de dorso: Logo blanco'));
            assert(bug.summary.includes('$50.000'));
            await send('Page.reload');
            await waitFor('typeof cart!=="undefined" && cart.getCart().length===1');
            assert(await evaluate('cart.getCart()[0].backIdeas.includes("Logo blanco") && cart.generateSummary().includes("Idea de dorso: Logo blanco")'));
            await evaluate('cart.clearCart()');
            await navigate('/slayer/');
            const codedBack = await evaluate(`(()=>{
                document.querySelector('[data-slayer-show-design]').click();
                selectSize('M');
                const ref={...selectedCatalogBackRef};
                const added=addToCartFromModal();
                return {ref,added,item:cart.getCart()[0],summary:cart.generateSummary()};
            })()`);
            assert(codedBack.added && codedBack.item.backCode && codedBack.item.backImage === codedBack.ref.image);
            assert(codedBack.summary.includes(codedBack.item.backCode) && !codedBack.summary.includes('Idea de dorso:'));
            assert.deepEqual(codedBack.item.backIdeas, []);
            await evaluate('cart.clearCart()');
            const designId='iron-maiden-eddie-argentina-estadio-huracan-fmd';
            await navigate('/iron-maiden/#diseno-'+designId);
            await waitFor('currentCatalogDesign?.designId === '+JSON.stringify(designId)+' && modal.classList.contains("active")');
            await send('Page.reload');
            await waitFor('currentCatalogDesign?.designId === '+JSON.stringify(designId)+' && modal.classList.contains("active")');
        }
        functional.push({width,holy,bug});
        }
        assert.deepEqual(errors, []);
        assert.deepEqual(failedAssets, []);
        const report={results,functional,errors,failedAssets};
        fs.writeFileSync(path.join(reportDir,process.env.AUDIT_PHASE||'before')+'.json',JSON.stringify(report,null,2));
        console.log(JSON.stringify(report));
    }finally{
        if(send)await send('Browser.close').catch(()=>{});socket?.close();
        for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
