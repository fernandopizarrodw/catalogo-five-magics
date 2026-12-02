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
    const reportDir = path.join(root, 'reports/home-hierarchy');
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
            await evaluate('setMoreBandsDirectoryExpanded(false);showFullCatalog();window.scrollTo({top:0,behavior:"instant"})');
            const layout=await evaluate('('+function(){
                const before=(a,b)=>Boolean(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING);
                const search=document.querySelector('.home-band-search'),grid=document.getElementById('productsGrid'),combos=document.getElementById('doble-estampa'),sleeveless=document.getElementById('sinMangas'),promo=document.querySelector('.purchase-volume-promo');
                return {
                    order:before(search,grid)&&before(grid,combos)&&before(combos,sleeveless)&&before(sleeveless,promo),
                    search:!search.hidden&&getComputedStyle(document.querySelector('#catalogoPrincipal > .search-box')).display==='none',
                    font:parseFloat(getComputedStyle(document.querySelector('.catalog-featured-collection-name')).fontSize),
                    featured:[...document.querySelectorAll('.catalog-featured-collection-name')].map(el=>el.textContent),
                    hidden:document.querySelector('[data-directory-section="more"]').hidden,
                    gridCount:document.querySelectorAll('#productsGrid').length,
                    inputCount:document.querySelectorAll('#searchInput').length,
                    overflow:document.documentElement.scrollWidth>innerWidth+1
                };
            }.toString()+')()');
            assert(layout.order&&layout.search&&layout.hidden&&!layout.overflow,JSON.stringify(layout));
            assert.equal(layout.font,width<641?20:26);assert.equal(layout.featured.length,7);
            assert.equal(layout.gridCount,1);assert.equal(layout.inputCount,1);
            const allButton=await evaluate('(()=>{const el=document.getElementById("homeAllBandsBtn"),style=getComputedStyle(el);return {height:el.getBoundingClientRect().height,font:parseFloat(style.fontSize)};})()');
            assert(allButton.height>=68&&allButton.font>=24);
            await evaluate('document.getElementById("homeAllBandsBtn").click()');
            assert(await evaluate('!document.querySelector("[data-directory-section=more]").hidden && document.getElementById("homeAllBandsBtn").getAttribute("aria-expanded")==="true"'));
            const allNames=await evaluate('[...document.querySelectorAll("#catalogMoreBandsGrid .catalog-band-card-copy strong")].map(el=>el.textContent)');
            assert(layout.featured.every(band=>allNames.includes(band)),'Full list includes featured bands');
            assert(await evaluate('document.activeElement.textContent==="TODAS LAS BANDAS"'));
            await evaluate('setMoreBandsDirectoryExpanded(false)');
            const bandLinks=await evaluate('[...document.querySelectorAll(".catalog-featured-collection-card")].map(el=>el.getAttribute("href")).filter(Boolean)');
            for(const link of bandLinks)assert.equal((await fetch(new URL(link,origin))).status,200,link);
            await evaluate('document.querySelector("#catalogFeaturedAllBands").click()');
            await waitFor('!document.querySelector("[data-directory-section=more]").hidden');
            assert(await evaluate('document.querySelectorAll("#catalogMoreBandsGrid .catalog-band-card").length>20'));
            await evaluate('document.getElementById("catalogMoreBandsToggle").click()');
            assert(await evaluate('document.querySelector("[data-directory-section=more]").hidden'));
            await evaluate('openBandAccess("Rammstein")');
            assert(await evaluate('document.querySelector(".home-band-search").hidden && getComputedStyle(document.querySelector("#catalogoPrincipal > .search-box")).display!=="none"'));
            assert(await evaluate('getCatalogDesignResults().length===4'));
            await evaluate('showFullCatalog()');
            for(const query of ['Maiden','ACDC','Slayer']){
                await evaluate('homeBandSearchInput.value='+JSON.stringify(query)+';homeBandSearchInput.dispatchEvent(new Event("input",{bubbles:true}))');
                assert(await evaluate('document.querySelector("#homeBandSearchResults [data-search-band]")!==null'));
            }
            await evaluate('document.querySelector("#homeBandSearchResults [data-search-band]").click()');
            await waitFor('BAND_LANDING_BAND==="Slayer" && catalogDesigns.length>0');
            await navigate('/');
            await evaluate('showFullCatalog();homeBandSearchInput.value="DDB-046";homeBandSearchInput.dispatchEvent(new Event("input",{bubbles:true}));homeBandSearchForm.requestSubmit()');
            await waitFor('currentCatalogDesign?.designId==="cd-pantera-dimebag-darrell-bn--p46"');
            await evaluate('selectColor("negro");selectPrintMode("simple");selectSize("M")');
            assert(await evaluate('addToCartFromModal() && cart.generateSummary().includes("$39.000")'));
            await evaluate('cart.clearCart();closeModal(false,false);showFullCatalog();document.fonts.ready;window.scrollTo({top:0,behavior:"instant"})');
            await pause(250);
            await send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,'home-'+width+'.png'),Buffer.from(shot.data,'base64')));
            await evaluate('document.querySelector("[data-directory-section=featured]").scrollIntoView({block:"start",behavior:"instant"})');
            await pause(250);
            await send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,'bands-'+width+'.png'),Buffer.from(shot.data,'base64')));
            assert(await evaluate('document.querySelectorAll("#homeCombinationsGrid a, #homeCombinationsGrid button").length>0 && document.querySelectorAll("#homeSleevelessGrid a, #homeSleevelessGrid button").length>0'));
            results.push({width,layout,allBands:true,search:true,links:true,cart:true,combinationsAndSleeveless:true});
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
