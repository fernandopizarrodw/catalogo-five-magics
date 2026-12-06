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
    const reportDir = path.join(root, 'reports/year-end-2026');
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
        const engine=require('../js/year-end-campaign.js');
        assert(!engine.active(Date.parse('2026-12-11T23:59:59-03:00')));
        assert(engine.active(Date.parse('2026-12-12T00:00:00-03:00')));
        assert(engine.active(Date.parse('2026-12-19T23:59:59-03:00')));
        assert(!engine.active(Date.parse('2026-12-20T00:00:00-03:00')));
        const shirt={category:'Slayer',age:'adulto',garment:'sin_mangas'};
        for(let n=1;n<=6;n++)for(const method of ['retiro_andreani','domicilio','taller']){
            const items=Array.from({length:n},()=>({...shirt}));
            const quote=engine.quote(items,items.map(()=>46000),items.map(()=>0),method);
            assert.equal(quote.descuento,n===2?23000:0);
            assert.equal(quote.giftAllowed,n>=3);
            assert.equal(quote.envioGratisPuntoAndreani,n>=5&&method==='retiro_andreani');
            if(n>=3){const gift={...shirt,yearEndGift:true};const q=engine.quote([...items,gift],[...items.map(()=>46000),35000],[...items.map(()=>0),0],method);assert(q.giftSelected);assert.equal(q.subtotal,n*46000);assert.equal(q.giftSaving,35000);}
        }
        const mix=engine.quote([shirt,shirt,{category:'Hoodies FMD'},{age:'chico'}],[44000,54000,56000,33000],[5000,7000,0,0],'retiro_andreani');
        assert.equal(mix.descuento,21500);assert.equal(mix.envioGratisPuntoAndreani,false);
        for(const width of [360,390,430,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<769});
            await navigate('/slayer/?fmd_preview_at=2026-12-11T12:00:00-03:00');
            await waitFor('window.FMDYearEndUI && window.FMDYearEnd.trusted');
            await evaluate('FMDYearEndUI.refresh()');
            assert(await evaluate('document.getElementById("yearEndBanner").hidden'));
            await evaluate('FMDYearEnd.setPreview("2026-12-12T00:00:00-03:00");FMDYearEndUI.refresh();cart.clearCart()');
            assert(await evaluate('!document.getElementById("yearEndBanner").hidden'));
            await evaluate('FMDYearEnd.setPreview("2026-12-11T23:59:59.800-03:00");FMDYearEndUI.refresh()');
            await waitFor('!document.getElementById("yearEndBanner").hidden');
            assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
            const add='cart.addToCart(7101,0,false,{age:"adulto",size:"M",cut:"clasica",color:"negro",garment:"remera",category:"Slayer",designId:"cd-slayer-reign-in-blood--p7101"})';
            for(let n=1;n<=6;n++){
                await evaluate('cart.clearCart();'+Array(n).fill(add).join(';'));
                await evaluate('selectDeliveryMethod("retiro_andreani")');
                for(const zone of ['amba','centro','resto']){
                    await evaluate('selectShippingZone("'+zone+'")');
                    const totals=await evaluate('calculateCartTotal()');
                    assert.equal(totals.descuento,n===2?19500:0);
                    assert.equal(totals.envio,n>=5?0:({amba:7000,centro:9000,resto:10000})[zone]);
                    await evaluate('openCartPreview()');
                    assert.equal(await evaluate('document.querySelector("[data-order-delivery][data-delivery=retiro_andreani]").textContent.includes("GRATIS")'),n>=5);
                    await evaluate('closeCartPreview()');
                }
            }
            await evaluate('cart.clearCart();'+Array(3).fill(add).join(';')+';openCartPreview()');
            await evaluate('document.querySelector("#yearEndCartOffer button").click()');
            assert(await evaluate('selectingYearEndGift()'));
            await evaluate('openCatalogDesign("cd-slayer-reign-in-blood--p7101");selectModalGarment("sin_mangas");selectColor("blanco");selectSize("XL");selectPrintMode("simple")');
            assert(await evaluate('getComputedStyle(document.querySelector("[data-print-mode=double]")).display==="none"'));
            await evaluate('document.getElementById("btnBuyNow").click()');
            assert.equal(await evaluate('cart.getCart().filter(i=>i.yearEndGift).length'),1);
            assert.equal(await evaluate('calculateCartItemPrices(cart.getCart()).at(-1)'),0);
            assert.equal(await evaluate('calculateCartTotal().promotion.eligiblePaid'),3);
            assert(await evaluate('cart.addToCart(7101,0,false,{yearEndGift:true,category:"Slayer"})===false'));
            await navigate('/slayer/?fmd_preview_at=2026-12-19T10:00:00-03:00');
            await waitFor('FMDYearEndUI && FMDYearEnd.active()');
            assert.equal(await evaluate('cart.getCart().filter(i=>i.yearEndGift).length'),1);
            await evaluate('selectDeliveryMethod("retiro_andreani");selectShippingZone("centro");openCartPreview()');
            await evaluate('window.__message=null;openWhatsapp=(message)=>{window.__message=message};renderCartPreview()');
            await evaluate('sendViaWhatsapp("2000",{nombre:"Prueba",localidad:"Rosario"})');
            assert(await evaluate('__message && __message.includes("REGALO") && __message.includes("$0") && __message.includes("Fin de año")'));
            await pause(2400);
            await evaluate('document.querySelector("#cartPreviewBody .cart-preview-item:last-child").scrollIntoView({block:"start",behavior:"instant"})');
            await send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,'gift-'+width+'.png'),Buffer.from(shot.data,'base64')));
            await evaluate('document.getElementById("yearEndCartOffer").scrollIntoView({block:"start",behavior:"instant"})');
            await send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,'cart-'+width+'.png'),Buffer.from(shot.data,'base64')));
            await evaluate('FMDYearEnd.setPreview("2026-12-19T23:59:59.800-03:00");FMDYearEndUI.refresh()');
            await waitFor('document.getElementById("yearEndBanner").hidden');
            assert(await evaluate('document.getElementById("yearEndBanner").hidden'));
            assert.equal(await evaluate('cart.getCart().filter(i=>i.yearEndGift).length'),0);
            assert.equal(await evaluate('calculateCartTotal().descuento'),11700);
            assert.equal(await evaluate('calculateCartTotal().envio'),0);
            assert(await evaluate('!document.body.classList.contains("year-end-active") && document.querySelectorAll(".year-end-badge").length===0'));
            await evaluate('FMDYearEnd.setPreview("2026-12-19T23:59:59-03:00");FMDYearEndUI.refresh();renderCartPreview();window.__message=null;FMDYearEnd.setPreview("2026-12-20T00:00:00-03:00")');
            await evaluate('sendViaWhatsapp("2000",{nombre:"Prueba"})');
            assert.equal(await evaluate('__message'),null,'Changed promotion must be reviewed before WhatsApp');
            await evaluate('closeCartPreview();cart.clearCart()');
            await navigate('/?fmd_preview_at=2026-12-12T10:00:00-03:00');
            await waitFor('window.FMDYearEndUI && !document.getElementById("yearEndBanner").hidden');
            await evaluate('document.getElementById("yearEndBanner").scrollIntoView({block:"center",behavior:"instant"})');
            await pause(300);
            await send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,'home-'+width+'.png'),Buffer.from(shot.data,'base64')));
            results.push({width,quantities:'1-6',zones:3,giftChosen:true,dates:'11,12,19,20',whatsapp:true,normalRestored:true});
        }
        assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
        fs.writeFileSync(path.join(reportDir,'results.json'),JSON.stringify({results,errors,failedAssets},null,2));
        console.log(JSON.stringify({status:'PASS',results,errors,failedAssets}));
    }finally{
        if(send)await send('Browser.close').catch(()=>{});
        socket?.close();for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});


