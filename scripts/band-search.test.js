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
    const reportDir = path.join(root, 'reports/band-search');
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
            await navigate('/');
            await evaluate('showFullCatalog();window.scrollTo({top:0,behavior:"instant"})');
            assert(await evaluate('document.getElementById("heroSection").nextElementSibling.classList.contains("home-band-search")'));
            const placement=await evaluate('({bottom:homeBandSearchInput.getBoundingClientRect().bottom,height:innerHeight,hero:document.getElementById("heroSection").getBoundingClientRect().height})');
            assert(placement.bottom<(width<769?placement.height:placement.hero+300),JSON.stringify({width,placement}));
            for(const [query,band]of [
                ['Pantera','Pantera'],['Slayer','Slayer'],['Hermetica','Hermetica'],
                ['ACDC','AC/DC'],['AC DC','AC/DC'],['AC/DC','AC/DC'],
                ['Guns and Roses',"Guns N' Roses"],['GNR',"Guns N' Roses"],['Maiden','Iron Maiden']
            ]){
                for(const [inputId,resultsId]of [['homeBandSearchInput','homeBandSearchResults'],['searchModalInput','searchModalResults']]){
                    if(inputId==='searchModalInput')await evaluate('document.getElementById("headerSearchBtn").click()');
                    await evaluate(`(()=>{
                        const input=document.getElementById('${inputId}');
                        input.value=${JSON.stringify(query)};
                        input.dispatchEvent(new Event('input',{bubbles:true}));
                    })()`);
                    const found=await evaluate(`(()=>{
                        const first=document.getElementById('${resultsId}').firstElementChild;
                        return {band:first?.dataset.searchBand,text:first?.textContent,designBands:getCatalogSearchMatches(${JSON.stringify(query)}).designs.map(design=>design.band)};
                    })()`);
                    assert.equal(found.band,band,JSON.stringify({query,found}));
                    assert(found.text.includes('VER COLECCIÓN COMPLETA'),JSON.stringify(found));
                    assert(found.designBands.length && found.designBands.every(value=>value===band),JSON.stringify(found));
                    if(inputId==='searchModalInput')await evaluate('document.getElementById("searchModalClose").click()');
                }
                await evaluate(`showFullCatalog();searchInput.value=${JSON.stringify(query)};searchInput.dispatchEvent(new Event('input',{bubbles:true}))`);
                assert(await evaluate('getCatalogDesignResults().every(design=>design.band==='+JSON.stringify(band)+')'),query);
            }
            await evaluate('showFullCatalog(); homeBandSearchInput.value="Pantera";homeBandSearchInput.dispatchEvent(new Event("input",{bubbles:true}));');
            const screenshot=await send('Page.captureScreenshot',{format:'png'});
            fs.writeFileSync(path.join(reportDir,'home-'+width+'.png'),Buffer.from(screenshot.data,'base64'));
            await evaluate('document.querySelector("#homeBandSearchResults [data-search-band]").click()');
            await waitFor('isBandLandingMode() && BAND_LANDING_BAND==="Pantera" && getCatalogDesignResults().length>8');
            await send('Page.reload');
            await waitFor('isBandLandingMode() && BAND_LANDING_BAND==="Pantera" && catalogDesigns.length>0');
            await navigate('/');
            await evaluate('showFullCatalog();homeBandSearchInput.value="Dimebag";homeBandSearchInput.dispatchEvent(new Event("input",{bubbles:true}))');
            await evaluate(`[...document.querySelectorAll('#homeBandSearchResults button')].find(button=>button.textContent.startsWith('VER TODOS LOS RESULTADOS')).click()`);
            assert(await evaluate('getCatalogDesignResults().length>8 && currentSearch==="dimebag"'));
            await evaluate('clearCatalogSearch()');
            assert(await evaluate('document.querySelector(".catalog-band-card")!==null'));
            await evaluate('homeBandSearchInput.value="DDB-046";homeBandSearchInput.dispatchEvent(new Event("input",{bubbles:true}));homeBandSearchForm.requestSubmit()');
            await waitFor('currentCatalogDesign?.designId==="cd-pantera-dimebag-darrell-bn--p46"');
            await evaluate('selectColor("negro");selectPrintMode("simple");selectSize("M")');
            assert(await evaluate('addToCartFromModal() && cart.generateSummary().includes("$38.000")'));
            await evaluate('cart.clearCart();closeModal(false,false)');
            assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'No horizontal overflow');
        }
        await navigate('/?buscar=ACDC#catalogoPrincipal');
        assert(await evaluate('getCatalogDesignResults().length>8 && getCatalogDesignResults().every(design=>design.band==="AC/DC")'));
        await send('Page.reload');
        await waitFor('typeof catalogDesigns!=="undefined" && catalogDesigns.length>0 && currentSearch==="acdc"');
        assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
        console.log(JSON.stringify({status:'PASS',widths:[390,1440],earlySearch:true,aliases:true,
            bandPriority:true,fullCollection:true,allResults:true,returnToBands:true,codes:true,cart:true,errors,failedAssets}));
    }finally{
        if(send)await send('Browser.close').catch(()=>{});
        socket?.close();for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
