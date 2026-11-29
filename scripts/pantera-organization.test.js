'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const configs = require('../js/band-archives-config.js');
const root = path.resolve(__dirname, '..');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
    const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
    const server = http.createServer((req, res) => {
        try {
            let file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
            if (!file.startsWith(root + path.sep) && file !== root) { res.writeHead(403).end(); return; }
            if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
            res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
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
    const reportDir = path.join(root, 'reports/band-sleeveless');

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
            throw new Error(`Not ready: ${expression}`);
        };
        const navigate = async pathname => {
            await send('Page.navigate', { url: origin + pathname });
            await waitFor('document.readyState === "complete" && catalogDesigns.length > 0 && document.querySelector("#productsGrid [data-design-id]")');
        };

        await send('Runtime.enable');await send('Network.enable');
        await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
        await navigate('/pantera/');
        const inventory=await evaluate('catalogDesigns.filter(design=>isCatalogDesignInScope(design)).map(design=>({id:design.designId,front:design.front?.image,backs:design.backOptions.map(ref=>ref.image)}))');
        const config=configs.find(config=>config.slug==='pantera');
        assert(inventory.every(design=>config.designOrder.includes(design.id)),'Every active design needs editorial order');
        const primary=['albums','members','bonus'].map(id=>config.collections.find(collection=>collection.id===id).match.designIds);
        const all=primary.flat();
        assert.equal(new Set(all).size,all.length);
        assert(inventory.every(design=>all.includes(design.id)));
        for(const width of [360,768,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<769});
            await evaluate('showBandLandingFullArchive()');
            assert.deepEqual(await evaluate('getCatalogDesignResults().map(design=>design.designId)'),config.designOrder);
            for(const collection of config.collections){
                await evaluate('selectBandLandingCollection('+JSON.stringify(collection.id)+')');
                const filtered=await evaluate('getCatalogDesignResults().map(design=>design.designId)');
                assert(filtered.length>0,collection.id);
                assert(filtered.every(id=>collection.match.designIds.includes(id)),collection.id);
            }
            await evaluate('document.querySelector(".pantera-refine").open=true');
            assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'No horizontal overflow');
            await evaluate('document.querySelector("[data-pantera-collection=albums]").click()');
            assert.equal(await evaluate('bandLandingCollection'),'albums');
            await evaluate('showBandLandingFullArchive()');
        }
        const assets=await evaluate(`[...new Set(catalogDesigns.filter(isCatalogDesignInScope).flatMap(design=>[
            ...getCatalogDesignFrontRefs(design).map(ref=>ref.image),...design.backOptions.map(ref=>ref.image)
        ]))]`);
        for(const asset of assets){
            assert.equal((await fetch(new URL(asset, origin + '/'))).status,200,asset);
        }
        for(const id of ['pantera-reinventing-the-steel','pantera-dimebag-live-v2','pantera-serpiente-v3','cd-pantera-pantera--p6008']){
            await evaluate('openCatalogDesign('+JSON.stringify(id)+'); selectColor("negro"); selectPrintMode("simple"); selectSize("M")');
            const item=await evaluate('({id:currentCatalogDesign?.designId,added:addToCartFromModal(),order:cart.generateSummary()})');
            assert(item.id===id&&item.added&&item.order.includes('$38.000'),JSON.stringify(item));
            await evaluate('cart.clearCart();closeModal(false,false)');
        }
        await send('Page.navigate',{url:origin+'/pantera/#diseno-pantera-reinventing-the-steel'});
        await waitFor('currentCatalogDesign?.designId==="pantera-reinventing-the-steel"');
        await send('Page.reload');
        await waitFor('currentCatalogDesign?.designId==="pantera-reinventing-the-steel"');
        assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
        console.log(JSON.stringify({status:'PASS',designs:inventory.length,primaryCounts:primary.map(x=>x.length),
            widths:[360,768,1440],assets:assets.length,collections:true,cart:true,directLink:true,errors,failedAssets}));
    }finally{
        if(send)await send('Browser.close').catch(()=>{});
        socket?.close();for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
