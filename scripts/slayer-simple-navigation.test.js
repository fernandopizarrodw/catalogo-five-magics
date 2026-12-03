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
    const reportDir = path.join(root, 'reports/slayer-simple');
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
        for(const width of [360,390,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<769});
            await navigate('/slayer/');
            assert.equal(await evaluate('document.getElementById("slayerQuickTitle").textContent'),'LOS MÁS PEDIDOS');
            assert(await evaluate('!document.querySelector(".slayer-launch, .slayer-simple-hero .band-landing-hero-art")'));
            const total=await evaluate('getCatalogDesignResults().length');
            assert(total>50);
            assert.equal(await evaluate('document.querySelectorAll("#productsGrid [data-design-id]").length'),total);
            assert(await evaluate('document.getElementById("catalogLoadMore").hidden'));
            assert(await evaluate('[...document.querySelectorAll("#productsGrid img")].every(i=>i.loading==="lazy")'));
            assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
            assert(await evaluate('[...document.querySelectorAll(".slayer-optional-collection")].every(d=>!d.open)'));
            assert.equal(await evaluate('document.querySelectorAll(".slayer-quick-grid [data-slayer-access]").length'),7);
            assert.deepEqual(await evaluate('[...document.querySelectorAll(".slayer-quick-grid [data-slayer-access]")].map(a=>a.dataset.slayerAccess)'),['hell-awaits','reign-in-blood','angel-of-death','south-of-heaven','seasons','aguila','argentina-2026']);
            assert.equal(await evaluate('getComputedStyle(document.querySelector(".slayer-quick-grid .slayer-3d-card span"),"::after").color'),'rgb(255, 255, 255)');
            assert(await evaluate('[...document.querySelectorAll(".slayer-quick-grid [data-slayer-access]")].every(a=>getComputedStyle(a).display!=="none")'));
            for(const key of ['reign-in-blood','south-of-heaven','hell-awaits','seasons','angel-of-death','aguila']){
                await evaluate('document.querySelector("[data-slayer-access='+key+']").click()');
                const actual=await evaluate('getCatalogDesignResults().map(d=>d.designId)');
                const expected=config.collections.find(c=>c.id===key).match.designIds;
                assert.deepEqual([...actual].sort(),[...expected].sort());
                if(key==='angel-of-death') {
                    const codes=await evaluate('getCatalogDesignResults().map(d=>cart.generateCode(d.front.productId,d.front.variantIndex))');
                    assert.deepEqual(codes.sort(),['SAOD-7102.V1','SFO-7123.V1','S3F-7316.V4'].sort());
                }
            }
            assert(!config.collections.find(c=>c.id==='reign-in-blood').match.designIds.some(id=>/angel-of-death/.test(id)));
            await evaluate('document.querySelector(".slayer-quick-grid [data-slayer-access=argentina-2026]").click()');
            assert(await evaluate('document.getElementById("argentina-2026").open'));
            const previews=await evaluate('[...document.querySelectorAll("#argentina-2026 .slayer-show-card img")].map(i=>decodeURIComponent(i.getAttribute("src").split("/").pop()))');
            const combinations=fs.readdirSync(path.join(root,'images/slayer/dobles argentina 2026')).filter(name=>/\.jpg$/i.test(name)&&!name.includes('frente'));
            assert.deepEqual(previews.sort(),combinations.sort());
            await evaluate('document.querySelector("[data-slayer-browse=sin_mangas]").click()');
            assert.equal(await evaluate('bandLandingGarment'),'sin_mangas');
            assert(await evaluate('getCatalogDesignResults().length>0'));
            await evaluate('currentSearch="no-match";document.getElementById("searchInput").value=currentSearch;document.querySelector("[data-slayer-browse=all]").click()');
            assert.equal(await evaluate('currentSearch'),'');
            assert.equal(await evaluate('bandLandingCollection'),'');
            assert.equal(await evaluate('document.querySelectorAll("#productsGrid [data-design-id]").length'),await evaluate('getCatalogDesignResults().length'));
            const top=await evaluate('document.getElementById("productsGrid").getBoundingClientRect().top');
            assert(top>=60&&top<180,'Grid under header: '+top);
            await evaluate('cart.clearCart();document.querySelector("#productsGrid .catalog-design-card-main").click();selectModalGarment("remera_clasica");selectColor("negro");selectSize("M");selectPrintMode("simple")');
            assert(await evaluate('modal.classList.contains("active")'));
            assert.equal(await evaluate('resolveModalPriceConfig().simple'),39000);
            const back=await evaluate('getCatalogDesignBackChoices()[0]');
            assert(back);
            await evaluate('selectPrintMode("double");selectCatalogDesignBack('+back.productId+','+back.variantIndex+')');
            assert.equal(await evaluate('resolveModalPriceConfig().doble'),47000);
            assert(await evaluate('addToCartFromModal() && cart.generateSummary().includes("$47.000") && !!cart.getCart()[0].backCode'));
            await evaluate('cart.clearCart();closeModal(false,false);document.querySelector(".slayer-quick-grid [data-slayer-access=argentina-2026]").click();document.querySelector("[data-slayer-show-design]").click();selectSize("L")');
            assert(await evaluate('selectedPrintMode==="double" && !!selectedCatalogBackRef'));
            assert(await evaluate('addToCartFromModal() && cart.generateSummary().includes("$47.000")'));
            await evaluate('cart.clearCart();closeModal(false,false)');
            await navigate('/slayer/#argentina-2026');
            assert(await evaluate('document.getElementById("argentina-2026").open'));
            await navigate('/slayer/');
            await evaluate('window.scrollTo(0,0)');
            await send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,'slayer-'+width+'.png'),Buffer.from(shot.data,'base64')));
            results.push({width,total,allVisible:true,filters:true,sleeveless:true,purchase:true,combinations:true,directAnchor:true});
        }
        assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
        console.log(JSON.stringify({status:'PASS',results,errors,failedAssets}));
    }finally{
        if(send)await send('Browser.close').catch(()=>{});
        socket?.close();for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});


