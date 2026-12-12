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
    const reportDir = path.join(root, 'reports/anniversary-visual');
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

        const during='2026-12-12T12:00:00-03:00';
        const pages=['/','/slayer/','/hermetica/'];
        const visible='el=>!!el.getClientRects().length&&getComputedStyle(el).display!=="none"';
        for(const width of [320,390,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:width<769});
            for(const page of pages){
                await navigate(page+'?fmd_preview_at='+during);
                await waitFor('FMDYearEnd.active()&&!document.getElementById("yearEndBanner").hidden');
                await evaluate('document.fonts.ready');
                const state=await evaluate(`(()=>{const b=document.getElementById('yearEndBanner'),r=b.getBoundingClientRect(),visible=${visible};return {height:r.height,top:r.top,oneBanner:document.querySelectorAll('#yearEndBanner').length,offers:b.querySelectorAll('.year-end-offers>div').length,conditionsClosed:!b.querySelector('details').open,labels:[...b.querySelectorAll('.year-end-offers strong')].map(el=>({text:el.textContent,width:el.clientWidth,scroll:el.scrollWidth,font:getComputedStyle(el).font})),overflow:document.documentElement.scrollWidth>innerWidth+1,labelsFit:[...b.querySelectorAll('.year-end-offers strong')].every(el=>el.scrollWidth<=el.clientWidth+1),duplicates:[...document.querySelectorAll('.purchase-volume-promo,.promo-mini-banner,.slayer-benefits,.year-end-badge')].filter(visible).length,bar:document.getElementById('yearEndHeader').textContent}})()`);
                assert.equal(state.oneBanner,1);assert.equal(state.offers,3);assert(state.conditionsClosed);assert(!state.overflow,page+' '+width+' overflow');assert(state.labelsFit,page+' '+width+' clipped offer '+JSON.stringify(state.labels));assert.equal(state.duplicates,0);assert(!/10%|15%/.test(state.bar));
                assert(state.height<420,JSON.stringify({page,width,state}));
                await evaluate('document.querySelector("#yearEndConditions summary").click()');
                assert(await evaluate('document.querySelector("#yearEndConditions details").open&&document.querySelector("#yearEndConditions").textContent.includes("infantiles")'));
                await evaluate('document.querySelector("#yearEndConditions summary").click()');
                if(page==='/slayer/'){
                    assert(await evaluate('document.querySelector(".slayer-simple-hero").compareDocumentPosition(document.getElementById("yearEndBanner"))&Node.DOCUMENT_POSITION_FOLLOWING'));
                    assert(await evaluate('document.getElementById("yearEndBanner").compareDocumentPosition(document.querySelector(".slayer-catalog-actions"))&Node.DOCUMENT_POSITION_FOLLOWING'));
                    assert(await evaluate('document.querySelector(".slayer-catalog-actions").compareDocumentPosition(document.getElementById("coleccionesSlayer"))&Node.DOCUMENT_POSITION_FOLLOWING'));
                    assert.equal(await evaluate('document.querySelectorAll(".slayer-family-card").length'),6);
                    assert(await evaluate('!document.body.textContent.includes("PEDIDOS PARA EL SHOW FINALIZADOS")'));
                    assert(await evaluate('document.getElementById("coleccionesSlayer").getBoundingClientRect().top<1100'));
                }
                if(page==='/hermetica/'){
                    assert(await evaluate('document.getElementById("hermeticaTrilogy").compareDocumentPosition(document.getElementById("yearEndBanner"))&Node.DOCUMENT_POSITION_FOLLOWING'));
                    assert.equal(await evaluate('document.querySelectorAll("[data-trilogy-design]").length'),3);
                    assert(await evaluate('document.getElementById("hermeticaTrilogyPrice").textContent.includes("119.850")&&document.getElementById("hermeticaTrilogySavingText").textContent.includes("21.150")'));
                    assert(await evaluate('document.getElementById("hermeticaTrilogy").getBoundingClientRect().top<450'));
                }
                const name=(process.env.FMD_CHECK_ORIGIN?'public-':'local-')+(page.replaceAll('/','')||'home')+'-'+width;
                await send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,name+'.png'),Buffer.from(shot.data,'base64')));
                const rect=await evaluate('(()=>{const r=document.getElementById("yearEndBanner").getBoundingClientRect();return {x:r.x,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()');
                await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:rect}).then(shot=>fs.writeFileSync(path.join(reportDir,name+'-campaign.png'),Buffer.from(shot.data,'base64')));
                results.push({page,width,...state});
                console.log(JSON.stringify({page,width,height:state.height}));
                if(page==='/hermetica/'){
                    await evaluate('document.querySelector("[data-trilogy-back-preview]").click()');
                    await waitFor('document.getElementById("zoomOverlay").classList.contains("active")');
                    await evaluate('closeZoom(true);selectedDeliveryMethod="domicilio";selectedShippingZone="amba";window.dispatchEvent(new Event("fmd:campaign-change"));document.querySelector("[data-trilogy-open]").click()');
                    assert(await evaluate('!document.getElementById("hermeticaTrilogyForm").hidden&&document.getElementById("hermeticaTrilogyFormQuote").textContent.includes("5.000")'));
                    assert.equal(await evaluate('document.querySelectorAll("#hermeticaTrilogyForm select").length'),3);
                }

            }
        }
        for(const page of ['/',...configs.map(config=>'/'+config.slug+'/')]){
            await navigate(page+'?fmd_preview_at='+during);await waitFor('!document.getElementById("yearEndBanner").hidden');
            assert.equal(await evaluate(`(()=>{const visible=${visible};return [...document.querySelectorAll('.purchase-volume-promo,.promo-mini-banner,.slayer-benefits,.year-end-badge')].filter(visible).length})()`),0,page);
        }
        await send('Emulation.setDeviceMetricsOverride',{width:390,height:950,deviceScaleFactor:1,mobile:true});
        await navigate('/slayer/?fmd_preview_at='+during);
        await evaluate('cart.clearCart();openCatalogDesign("cd-slayer-reign-in-blood--p7101");selectColor("negro");selectSize("M");selectPrintMode("simple")');
        assert(await evaluate('addToCartFromModal()'));
        await evaluate('openCartPreview();selectDeliveryMethod("retiro_andreani")');
        assert.equal(await evaluate('document.querySelectorAll("#yearEndCartOffer").length'),1);
        assert.equal(await evaluate('getComputedStyle(document.querySelector(".cart-preview-info>div:first-child")).display'),'none');
        assert.equal(await evaluate('calculateCartTotal().total'),39000);
        assert(await evaluate('!document.querySelector("#yearEndCartOffer details").open'));
        await evaluate('document.getElementById("cartPreviewFooter").scrollIntoView({block:"start"})');
        await send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,(process.env.FMD_CHECK_ORIGIN?'public':'local')+'-cart-390.png'),Buffer.from(shot.data,'base64')));
        await evaluate('closeCartPreview();cart.clearCart()');
        if(!process.env.FMD_CHECK_ORIGIN){
            await navigate('/slayer/?fmd_preview_at=2026-12-14T23:59:57-03:00');
            assert(await evaluate('document.querySelectorAll("[data-slayer-show-note]").length===2&&[...document.querySelectorAll("[data-slayer-show-note]")].every(el=>!el.hidden)'));
            await waitFor('document.querySelectorAll("[data-slayer-show-note]").length===0');
            assert(await evaluate('FMDYearEnd.active()&&!document.getElementById("yearEndBanner").hidden'));
            await evaluate('openCatalogDesign("cd-slayer-reign-in-blood--p7101");selectColor("negro");selectSize("M");selectPrintMode("simple")');
            assert(await evaluate('addToCartFromModal()'));await evaluate('closeModal(true,false)');
            await evaluate('FMDYearEnd.setPreview("2026-12-20T00:00:00-03:00");FMDYearEndUI.refresh()');
            assert(await evaluate('document.getElementById("yearEndBanner").hidden&&document.getElementById("yearEndHeader").hidden'));
            assert(await evaluate('getComputedStyle(document.querySelector(".slayer-benefits")).display!=="none"'));
            assert.equal(await evaluate('document.querySelectorAll("[data-slayer-show-note]").length'),0);
        }
        assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
        const report={status:'PASS',production:!!process.env.FMD_CHECK_ORIGIN,results,oneCampaignPerPage:true,showNoticeAutoRemoved:!process.env.FMD_CHECK_ORIGIN,regularPromotionsRestored:!process.env.FMD_CHECK_ORIGIN,errors,failedAssets};
        fs.writeFileSync(path.join(reportDir,(process.env.FMD_CHECK_ORIGIN?'public':'local')+'-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
    }finally{
        if(send)await send('Browser.close').catch(()=>{});
        socket?.close();for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
