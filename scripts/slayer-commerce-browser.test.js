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
    const reportDir = path.join(root, 'reports/slayer-simplified');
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
        await send('Network.setBlockedURLs',{urls:['*googletagmanager.com*','*google-analytics.com*']});
        const config=configs.find(c=>c.slug==='slayer');
        const metrics=[];
        for(const width of [360,390,430,1440]) {
            await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<769});
            await navigate('/slayer/?utm_source=instagram&utm_medium=paid_social&utm_campaign=slayer_2026&utm_content=test&utm_term=metal');
            await waitFor('document.querySelectorAll("[data-slayer-editorial] button").length === 8');
            assert.equal(await evaluate('getCatalogDesignResults().length'),70);
            assert.equal(await evaluate('document.querySelectorAll("#productsGrid [data-design-id]").length'),70);
            assert.equal(await evaluate('getCatalogDesignResults()[0].designId'),config.designOrder[0]);
            assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
            assert.equal(await evaluate('window.FMD_BAND_LANDING === window.FMD_BAND_ARCHIVES.find(c=>c.slug==="slayer")'),true);
            assert(await evaluate('document.getElementById("catalogLoadMore").hidden'));
            assert.equal(await evaluate('document.querySelectorAll(".slayer-family-card").length'),6);
            const familyKeys=['hell-awaits','reign-in-blood','angel-of-death','south-of-heaven','seasons','argentina-2026'];
            assert.deepEqual(await evaluate('[...document.querySelectorAll(".slayer-family-card")].map(a=>a.dataset.slayerAccess)'),familyKeys);
            for(const key of familyKeys) {
                await evaluate('document.querySelector(".slayer-family-card[data-slayer-access='+key+']").click()');
                assert.equal(await evaluate('bandLandingCollection'),key);
                assert.equal(await evaluate('getCatalogDesignResults().length'),config.collections.find(c=>c.id===key).match.designIds.length);
            }
            assert(await evaluate('!document.getElementById("argentina-2026").hidden'));
            await evaluate('showBandLandingFullArchive()');
            assert(await evaluate('document.getElementById("argentina-2026").hidden'));
            await evaluate('selectBandLandingCollection("originals-only")');
            assert.equal(await evaluate('getCatalogDesignResults().length'),16);
            await evaluate('showBandLandingFullArchive();currentSearch="Orange Skull Devil";filterProducts()');
            assert.equal(await evaluate('getCatalogDesignResults()[0].designId'),'slayer-orange-skull-devil');
            await evaluate('showBandLandingFullArchive()');
            while(await evaluate('!document.getElementById("catalogLoadMore").hidden')) await evaluate('loadMoreCatalogDesigns()');
            assert.equal(await evaluate('document.querySelectorAll("#productsGrid [data-design-id]").length'),70);
            await evaluate('showBandLandingFullArchive()');

            await evaluate('selectBandLandingCollection("argentina-2026");document.getElementById("argentina-2026").open=true');
            for(let index=0;index<5;index++) {
                await evaluate('document.querySelectorAll("[data-slayer-show-design]")['+index+'].click();selectSize("M")');
                assert(await evaluate('selectedPrintMode==="double" && !!selectedCatalogBackRef'));
                assert(await evaluate('addToCartFromModal()'));
                assert(await evaluate('cart.generateSummary().includes("$47.000")'));
                await evaluate('cart.clearCart();closeModal(false,false)');
            }
            await evaluate('showBandLandingFullArchive();document.querySelector("[data-slayer-editorial=sleeveless] button").click()');
            assert.equal(await evaluate('selectedModalGarment'),'sin_mangas');
            await evaluate('selectColor("blanco");selectSize("L");selectPrintMode("simple")');
            assert.equal(await evaluate('resolveModalPriceConfig().simple'),35000);
            assert(await evaluate('addToCartFromModal()'));
            await evaluate('closeModal(false,false)');
            await navigate('/kreator/');
            assert.equal(await evaluate('cart.getCart().length'),1);
            assert.equal(await evaluate('getCampaignAttribution().utm_content'),'test');
            await navigate('/slayer/#diseno-slayer-orange-skull-devil');
            await waitFor('modal.classList.contains("active")');
            assert.equal(await evaluate('currentCatalogDesign.designId'),'slayer-orange-skull-devil');
            await evaluate('closeModal(false,false);cart.clearCart();openCatalogDesign("cd-slayer-reign-in-blood--p7101");selectColor("negro");selectSize("M");selectPrintMode("double")');
            const back=await evaluate('getCatalogDesignBackChoices()[0]');
            await evaluate('selectCatalogDesignBack('+back.productId+','+back.variantIndex+')');
            assert(await evaluate('addToCartFromModal()'));
            await evaluate('closeModal(false,false);openCartPreview()');
            assert(await evaluate('document.querySelector(".slayer-cart-benefit").textContent.includes("Sumá una más")'));
            await evaluate('window.open=(...args)=>{window.__wa=args;return null};selectDeliveryMethod("taller")');
            await evaluate('document.getElementById("inputNombre").value="Prueba local";document.getElementById("inputNombre").dispatchEvent(new Event("input",{bubbles:true}))');
            await evaluate('window.__outgoing=null;openWhatsapp=(message,source)=>{window.__outgoing={message,source}};confirmAndSendWhatsapp()');
            assert.equal(await evaluate('window.__outgoing.source'),'cart_confirmar_pedido');
            assert(await evaluate('window.__outgoing.message.includes("Prueba local")'));
            // Inspect the generated summary without navigating to the external service.
            assert(await evaluate('cart.generateSummary().includes("Dorso:")'));
            await evaluate('closeCartPreview();cart.clearCart();showBandLandingFullArchive();window.scrollTo(0,0)');
            await evaluate('document.querySelectorAll("main img").forEach(i=>i.loading="eager")');
            await evaluate('(async()=>{for(let y=0;y<document.body.scrollHeight;y+=650){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0);await new Promise(r=>setTimeout(r,700))})()');
            await waitFor('[...document.querySelectorAll("main img")].filter(i=>!i.closest("[hidden]")).every(i=>i.complete && i.naturalWidth>0)');
            await pause(2200);
            metrics.push(await evaluate('({width:innerWidth,domNodes:document.querySelectorAll("*").length,resources:performance.getEntriesByType("resource").length,domContentLoaded:performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd})'));
            await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true}).then(shot=>fs.writeFileSync(path.join(reportDir,'slayer-'+width+'.png'),Buffer.from(shot.data,'base64')));
            results.push({width,all70Visible:true,families:true,combinations:5,sleeveless:true,crossBandCart:true,directLink:true,originals:16});
        }
        await navigate('/slayer/#argentina-2026');
        assert(await evaluate('bandLandingCollection==="argentina-2026" && !document.getElementById("argentina-2026").hidden && document.getElementById("argentina-2026").open'));
        await navigate('/iron-maiden/');
        assert(await evaluate('document.querySelectorAll("#productsGrid [data-design-id]").length>0'));
        assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
        fs.writeFileSync(path.join(reportDir,'results.json'),JSON.stringify({results,metrics,errors,failedAssets},null,2));
        console.log(JSON.stringify({status:'PASS',results,metrics,errors,failedAssets}));
    }finally{
        if(send)await send('Browser.close').catch(()=>{});
        socket?.close();for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});


