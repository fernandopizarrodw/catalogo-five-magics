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
    const reportDir = path.join(root, 'reports/acdc-metallica-order');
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
            await waitFor('document.readyState === "complete" && catalogDesigns.length > 0 && document.querySelector("#productsGrid [data-design-id], #productsGrid .catalog-band-card")');
        };


        await send('Runtime.enable');await send('Network.enable');
        await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
        for(const width of [390,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<769});
            for(const slug of ['acdc','metallica']){
                await navigate('/'+slug+'/');
                const cfg=configs.find(cfg=>cfg.slug===slug);
                const inventory=await evaluate('catalogDesigns.filter(isCatalogDesignInScope).map(design=>design.designId)');
                assert.equal(inventory.length,cfg.designOrder.length);
                assert.deepEqual([...inventory].sort(),[...cfg.designOrder].sort());
                assert.deepEqual(await evaluate('getCatalogDesignResults().map(design=>design.designId)'),cfg.designOrder);
                const groups=cfg.collections.slice(0,3).flatMap(collection=>collection.match.designIds);
                assert.equal(groups.length,new Set(groups).size);
                assert.deepEqual([...groups].sort(),[...inventory].sort());
                for(const collection of cfg.collections){
                    await evaluate('selectBandLandingCollection('+JSON.stringify(collection.id)+')');
                    const found=await evaluate('getCatalogDesignResults().map(design=>design.designId)');
                    assert(found.length>0,collection.id);
                    assert(found.every(id=>collection.match.designIds.includes(id)),collection.id);
                }
                await evaluate('showBandLandingFullArchive();document.querySelector(".band-landing-refine").open=true');
                assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'No overflow '+slug);
                const id=slug==='acdc'?'cd-ac-dc-pwr-up--p5103':'cd-metallica-master-classic--p1061';
                await evaluate('openCatalogDesign('+JSON.stringify(id)+');selectModalGarment("remera_clasica");selectColor("negro");selectPrintMode("simple");selectSize("M")');
                const simple=await evaluate('({added:addToCartFromModal(),summary:cart.generateSummary()})');
                assert(simple.added&&simple.summary.includes('$38.000'),JSON.stringify(simple));
                await evaluate('cart.clearCart();selectPrintMode("double")');
                const double=await evaluate('({added:addToCartFromModal(),summary:cart.generateSummary(),back:selectedCatalogBackRef?.image})');
                assert(double.added&&double.back&&double.summary.includes('$45.000')&&!double.summary.includes('a definir'),JSON.stringify(double));
                await evaluate('cart.clearCart();closeModal(false,false)');
                const assets=await evaluate('[...new Set(catalogDesigns.filter(isCatalogDesignInScope).flatMap(design=>[...getCatalogDesignFrontRefs(design).map(ref=>ref.image),...design.backOptions.map(ref=>ref.image)]))]');
                for(const asset of assets)assert.equal((await fetch(new URL(asset,origin+'/'))).status,200,asset);
            }
            await navigate('/megadeth/');
            const rip='cd-megadeth-rust-in-peace--alternate';
            await evaluate('openCatalogDesign('+JSON.stringify(rip)+');selectModalGarment("remera_clasica");selectColor("blanco");selectPrintMode("simple");selectSize("M")');
            assert(await evaluate('selectedCatalogFrontRef?.image.endsWith("rust in peace white circular.jpg")'));
            await evaluate('selectPrintMode("double")');
            const lp=await evaluate('({image:selectedCatalogFrontRef?.image,back:selectedCatalogBackRef?.image,added:addToCartFromModal(),summary:cart.generateSummary()})');
            assert(lp.image?.endsWith('rust in peace circular + dorso LP white.jpg')&&lp.back?.endsWith('rust_in_peace_tracklist_dorso.jpg')&&lp.added&&lp.summary.includes('$45.000'),JSON.stringify(lp));
            await evaluate('cart.clearCart();selectModalGarment("sin_mangas");selectColor("negro");selectPrintMode("simple")');
            assert(await evaluate('selectedCatalogFrontRef?.image.endsWith("alternate-rip_sin_mangas.jpg")'));
            await evaluate('closeModal(false,false);openCatalogDesign("cd-megadeth-rust-in-peace--rust-in-peace");selectModalGarment("remera_clasica");selectColor("negro");selectPrintMode("double");selectSize("M")');
            // Pick the LP combination through its actual carousel entry.
            await evaluate('goToSlide(currentModalSourceRefs.findIndex(ref=>ref.image.endsWith("rust in peace  classic + dorso LP.jpg")),false)');
            assert(await evaluate('selectedCatalogBackRef?.image.endsWith("rust_in_peace_tracklist_dorso.jpg") && addToCartFromModal() && cart.generateSummary().includes("$45.000")'));
            await evaluate('cart.clearCart();closeModal(false,false)');
            await navigate('/?banda=Primal%20Fear#catalogoPrincipal');
            await evaluate('openCatalogDesign("primal-fear-im-alive");selectColor("negro");selectPrintMode("simple");selectSize("M")');
            assert(await evaluate('addToCartFromModal()&&cart.generateSummary().includes("Alive")&&cart.generateSummary().includes("$38.000")'));
            await evaluate('cart.clearCart();closeModal(false,false)');
        }
        assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
        console.log(JSON.stringify({status:'PASS',widths:[390,1440],allDesignsOrdered:true,filters:true,assets:true,
            prices:true,cart:true,rustInPeace:true,primalFear:true,errors,failedAssets}));
    }finally{
        if(send)await send('Browser.close').catch(()=>{});
        socket?.close();for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
