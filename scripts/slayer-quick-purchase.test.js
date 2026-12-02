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
    const reportDir = path.join(root, 'reports/slayer-quick-purchase');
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
        const selection='JSON.stringify({front:[selectedCatalogFrontRef?.productId,selectedCatalogFrontRef?.variantIndex],back:[selectedCatalogBackRef?.productId,selectedCatalogBackRef?.variantIndex],mode:selectedPrintMode,color:selectedColor})';
        for(const width of [390,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<769});
            await navigate('/slayer/');
            assert.deepEqual(errors,[]);
            const config = configs.find(config=>config.slug==='slayer');
            assert.deepEqual(await evaluate('[...document.querySelectorAll(".slayer-quick-grid [data-slayer-access]")].map(link=>link.dataset.slayerAccess)'),['reign-in-blood','south-of-heaven','hell-awaits','seasons','aguila','argentina-2026']);
            assert.deepEqual(await evaluate('[...document.querySelectorAll(".slayer-quick-grid a span")].map(label=>label.textContent)'),['REIGN IN BLOOD · 1986','SOUTH OF HEAVEN · 1988','HELL AWAITS · 1985','SEASONS IN THE ABYSS · 1990','ÁGUILA SLAYER · EDICIONES 2026','SLAYER EN ARGENTINA · EDICIONES 2026']);
            assert(await evaluate('[...document.querySelectorAll(".slayer-quick-grid a")].every(link=>getComputedStyle(link).display!=="none")'));
            for(const access of ['reign-in-blood','south-of-heaven','hell-awaits','seasons','aguila','argentina-2026','sin_mangas','']){
                await evaluate('currentSearch="no-match";document.getElementById("searchInput").value=currentSearch;selectBandLandingCollection("3d-fmd");selectBandLandingGarment("hoodie")');
                await evaluate('document.querySelector('+JSON.stringify('[data-slayer-access="'+access+'"]').toString()+').click()');
                const state=await evaluate('({search:currentSearch,collection:bandLandingCollection,garment:bandLandingGarment,ids:getCatalogDesignResults().map(design=>design.designId),top:document.getElementById("productsGrid").getBoundingClientRect().top})');
                assert.equal(state.search,'');
                assert.equal(state.collection,access==='sin_mangas'?'':access);
                assert.equal(state.garment,access==='sin_mangas'?'sin_mangas':'');
                assert(state.ids.length>0);
                if(access && access!=='sin_mangas')assert.deepEqual([...state.ids].sort(),[...config.collections.find(collection=>collection.id===access).match.designIds].sort());
                if(!access)assert.equal(state.ids.length,config.designOrder.length);
                assert(state.top>=0&&state.top<180,'Direct scroll to products: '+access+' '+state.top);
            }
            await evaluate('document.getElementById("coleccionesSlayer").scrollIntoView({block:"start",behavior:"instant"});document.fonts.ready');
            await pause(250);
            await send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,'access-'+width+'.png'),Buffer.from(shot.data,'base64')));
            await evaluate('showBandLandingFullArchive()');
            const inventory = await evaluate('catalogDesigns.filter(isCatalogDesignInScope).map(design=>design.designId)');
            assert.deepEqual([...inventory].sort(),[...config.designOrder].sort(),'All Slayer designs remain ordered');
            assert.equal(new Set(config.designOrder).size,config.designOrder.length);
            assert.deepEqual(await evaluate('getCatalogDesignResults().map(design=>design.designId)'),config.designOrder);
            assert.deepEqual(await evaluate('window.FMD_BAND_LANDING.designOrder'),config.designOrder);
            for(const collection of config.collections.slice(0,6)){
                await evaluate('document.querySelector('+JSON.stringify('[data-band-landing-collection="'+collection.id+'"]').toString()+').click()');
                const found=await evaluate('getCatalogDesignResults().map(design=>design.designId)');
                assert(found.length>0,collection.id);
                assert(found.every(id=>collection.match.designIds.includes(id)),collection.id);
            }
            await evaluate('showBandLandingFullArchive()');
            assert(await evaluate('document.getElementById("catalogoPrincipal").compareDocumentPosition(document.getElementById("argentina-2026")) & Node.DOCUMENT_POSITION_FOLLOWING'));
            assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
            const count=await evaluate('document.querySelectorAll("[data-slayer-show-design]").length');
            assert.equal(count,5);
            assert(await evaluate('[...document.querySelectorAll(".slayer-combination-price")].every(el=>el.textContent.includes("$45.000"))'));
            for(let index=0;index<count;index++){
                await evaluate('document.querySelectorAll("[data-slayer-show-design]")['+index+'].click()');
                assert.deepEqual(errors,[]);
                assert(await evaluate('document.querySelector("#modalPurchaseFlow").dataset.quickPurchase==="true"'),JSON.stringify(await evaluate('({index:'+index+',mode:selectedPrintMode,back:selectedCatalogBackRef,refs:currentModalSourceRefs,flow:document.querySelector("#modalPurchaseFlow").dataset})')));
                assert.deepEqual(await evaluate('[...document.querySelectorAll(".purchase-flow-panel")].filter(panel=>!panel.hidden).map(panel=>Number(panel.dataset.step))'),[1,2,4]);
                assert(await evaluate('getComputedStyle(document.getElementById("btnBuyNow")).display!=="none"'));
                const initial=await evaluate(selection);
                assert(await evaluate('selectedPrintMode==="double" && !!selectedCatalogBackRef'));
                const views=await evaluate('currentModalSourceRefs.length');
                for(let slide=0;slide<views;slide++)await evaluate('goToSlide('+slide+',false)');
                assert.equal(await evaluate(selection),initial,'Gallery must not change order');
                // Missing size stays on the same single-screen form.
                assert.equal(await evaluate('addToCartFromModal()'),false);
                assert(await evaluate('!document.querySelector(".purchase-flow-error").hidden'));
                assert(await evaluate('document.querySelector("#modalPurchaseFlow").dataset.combination==="true"'));
                await evaluate('selectSize("M")');
                assert(await evaluate('document.querySelector(".purchase-flow-error").hidden'));
                const expectedBack=await evaluate('selectedCatalogBackRef.image');
                const purchase=await evaluate('({added:addToCartFromModal(),summary:cart.generateSummary(),item:cart.getCart()[0]})');
                assert(purchase.added&&purchase.summary.includes('$45.000'),JSON.stringify(purchase));
                assert(purchase.summary.includes('Dorso:')&&!purchase.summary.includes('a definir'),purchase.summary);
                results.push({width,index,back:expectedBack,price:45000});
                await evaluate('cart.clearCart();closeModal(false,false)');
            }
            // Change the proposed back without changing the front; then order only the front.
            await evaluate('document.querySelector("[data-slayer-show-design]").click();selectSize("L")');
            const front=await evaluate('JSON.stringify([selectedCatalogFrontRef.productId,selectedCatalogFrontRef.variantIndex])');
            await evaluate('document.querySelector("[data-quick-back]").click()');
            assert(await evaluate('[...document.querySelectorAll(".purchase-flow-panel")].find(panel=>panel.dataset.step==="3").hidden===false'));
            const alternative=await evaluate('getCatalogDesignBackChoices().find(ref=>ref.productId!==selectedCatalogBackRef.productId || ref.variantIndex!==selectedCatalogBackRef.variantIndex)');
            assert(alternative);
            await evaluate('selectCatalogDesignBack('+alternative.productId+','+alternative.variantIndex+')');
            assert.equal(await evaluate('JSON.stringify([selectedCatalogFrontRef.productId,selectedCatalogFrontRef.variantIndex])'),front);
            assert(await evaluate('addToCartFromModal() && cart.generateSummary().includes("$45.000")'));
            await evaluate('cart.clearCart();document.querySelector("[data-quick-simple]").click()');
            assert(await evaluate('selectedPrintMode==="simple" && document.getElementById("modalPrice").textContent.includes("$38.000")'));
            assert(await evaluate('addToCartFromModal() && cart.generateSummary().includes("Solo frente") && !cart.generateSummary().includes("Dorso:")'));
            await evaluate('cart.clearCart();document.querySelector("[data-quick-back]").click();selectModalGarment("sin_mangas");selectColor("blanco");selectSize("M")');
            assert(await evaluate('selectedPrintMode==="double" && document.getElementById("modalPrice").textContent.includes("$42.000")'));
            assert(await evaluate('addToCartFromModal() && cart.generateSummary().includes("$42.000")'));
            await evaluate('cart.clearCart();selectModalGarment("oversize");selectColor("negro");selectSize("M")');
            assert(await evaluate('document.getElementById("modalPrice").textContent.includes("$48.000")'));
            // Save the single-screen view for visual inspection.
            await evaluate('closeModal(false,false);document.querySelector("[data-slayer-show-design]").click();selectSize("M");document.querySelector("#modalPurchaseFlow").scrollIntoView({block:"start",behavior:"instant"})');
            assert(await evaluate('document.querySelector(".modal-body").scrollWidth<=document.querySelector(".modal-body").clientWidth+1'));
            await pause(250);
            await send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,'quick-'+width+'.png'),Buffer.from(shot.data,'base64')));
            await evaluate('document.getElementById("btnBuyNow").scrollIntoView({block:"center",behavior:"instant"})');
            assert(await evaluate('(()=>{const box=document.getElementById("btnBuyNow").getBoundingClientRect();return box.top>=0&&box.bottom<=innerHeight;})()'));
            await evaluate('document.getElementById("btnBuyNow").click()');
            assert(await evaluate('cart.getCart().length===1 && cart.generateSummary().includes("$45.000")'));
            await evaluate('closeCartPreview();cart.clearCart()');
            await evaluate('closeModal(false,false);openCatalogDesign("cd-slayer-reign-in-blood--p7101")');
            assert(await evaluate('!document.querySelector("#modalPurchaseFlow").dataset.quickPurchase'));
            const before=await evaluate(selection);
            const backIndex=await evaluate('currentModalSourceRefs.findIndex(ref=>ref.role==="back")');
            assert(backIndex>=0);
            await evaluate('goToSlide('+backIndex+',false)');
            assert.equal(await evaluate(selection),before);
            assert(await evaluate('!document.getElementById("slayerGalleryChoice").hidden'));
            await evaluate('document.getElementById("slayerGalleryChoice").click()');
            assert(await evaluate('selectedPrintMode==="double" && !!selectedCatalogBackRef'));
            await evaluate('selectColor("negro");selectSize("M")');
            assert(await evaluate('addToCartFromModal() && cart.generateSummary().includes("$45.000")'));
            await evaluate('cart.clearCart();closeModal(false,false);document.querySelector("[data-slayer-view=double]").click();document.getElementById("slayerLaunchChoose").click()');
            assert(await evaluate('document.querySelector("#modalPurchaseFlow").dataset.quickPurchase==="true" && selectedCatalogBackRef.variantIndex===2'));
            await evaluate('closeModal(false,false)');
            // Other bands keep their existing flow and gallery behavior.
            await navigate('/iron-maiden/');
            await evaluate('openCatalogDesign("iron-maiden-eddie-argentina-estadio-huracan-fmd")');
            assert(await evaluate('!document.querySelector("#modalPurchaseFlow").dataset.quickPurchase'));
            assert.equal(await evaluate('[...document.querySelectorAll(".purchase-flow-panel")].filter(panel=>!panel.hidden).length'),1);
            await evaluate('closeModal(false,false)');
        }
        assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
        console.log(JSON.stringify({status:'PASS',results,singleScreen:true,galleryReadOnly:true,changeBack:true,simple:true,whiteSleeveless:true,oversize:true,maidenUnchanged:true,errors,failedAssets}));
    }finally{
        if(send)await send('Browser.close').catch(()=>{});
        socket?.close();for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
