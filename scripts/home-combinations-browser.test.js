'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const configs = require('../js/band-archives-config.js');
const root = process.cwd();
const publicRoot = process.env.FMD_PUBLIC_BUILD === '1' ? path.join(root, 'dist') : root;
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
    const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
    const stagedFiles = new Map();
    const server = http.createServer((req, res) => {
        try {
            let file = path.resolve(publicRoot, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
            if (!file.startsWith(publicRoot + path.sep) && file !== publicRoot) { res.writeHead(403).end(); return; }
            if (!fs.existsSync(file) && path.relative(root, file).replace(/\\/g, '/').startsWith('images/')) {
                // Use the committed image when an unrelated user deletion is pending locally.
                const committed = execFileSync('git', ['show', 'HEAD:' + path.relative(root, file).replace(/\\/g, '/')], { cwd: root, maxBuffer: 16 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
                res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' }); res.end(committed); return;
            }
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
    const reportDir = path.join(root, 'reports/conversion-stage3');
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
            const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`Timeout: ${method}`)); }, 15000);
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






        const cards=require('../js/home-combinations.js');
        for(const width of [390,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:width<769});await navigate('/');
            assert.equal(await evaluate('!!document.querySelector("#doble-estampa")'),false);
            for(const card of cards){
                assert(await evaluate(`catalogDesignById.has(${JSON.stringify(card.designId)})`),card.designId);
                assert(await evaluate(`getCatalogDesignFrontRefs(catalogDesignById.get(${JSON.stringify(card.designId)})).some(ref=>ref.productId===${card.product}&&ref.variantIndex===${card.preview})`),card.designId+' preview');
            }
            for(const index of [0,2,7]){
                const c=cards[index];await evaluate(`cart.clearCart();openCatalogDesignPreview(${JSON.stringify(c.designId)},'remera_clasica','double',db.find(p=>p.id===${c.product}).variants[${c.preview}].img);selectColor('negro');selectSize('L')`);
                await evaluate(`(()=>{if(selectedCatalogBackRef?.productId!==${c.backProduct}||selectedCatalogBackRef?.variantIndex!==${c.back})selectCatalogDesignBack(${c.backProduct},${c.back})})()`);
                assert(await evaluate('!!document.querySelector(".purchase-flow-preset")'));
                await evaluate('addToCartFromModal()');const item=await evaluate('cart.getCart()[0]');assert(item);assert.equal(item.backCode,await evaluate(`cart.generateCode(${c.backProduct},${c.back})`));assert.equal(item.lockedUnitPrice,47000);
                await evaluate('window.qaMessage="";window.openWhatsapp=m=>qaMessage=m;sendViaWhatsapp("2000",{nombre:"Prueba",localidad:"Rosario"})');await waitFor('qaMessage.length>0');assert((await evaluate('qaMessage')).includes(item.frontCode));assert((await evaluate('qaMessage')).includes(item.backCode));
                await evaluate('closeModal(true,false)');await pause(100);
            }
            assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));results.push({width,removedShowcase:true,preservedMockups:cards.length,quickPurchase:true,whatsapp:true});
        }
        assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);console.log(JSON.stringify({status:'PASS',results}));
    }finally{
        if(send)await send('Browser.close').catch(()=>{});
        socket?.close();for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
