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
    const reportDir = path.join(root, 'reports/shipping-zone-destination');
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
        for(const width of [390,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<769});
            await navigate('/slayer/');
            await evaluate('localStorage.removeItem(SHIPPING_FORM_STORAGE_KEY);shippingZoneWasInferred=false;cart.clearCart();selectedDeliveryMethod="retiro_andreani";selectedShippingZone="resto";openCatalogDesign("slayer-aguila","sin_mangas");selectColor("negro");selectSize("2XL");selectPrintMode("double");if(selectedCatalogBackRef?.productId!==7106||selectedCatalogBackRef?.variantIndex!==5)selectCatalogDesignBack(7106,5);addToCartFromModal();openCartPreview()');
            assert.equal(await evaluate('calculateCartTotal().envio'),10000,JSON.stringify(await evaluate('({items:cart.getCart(),method:selectedDeliveryMethod,zone:selectedShippingZone,problem:getModalPurchaseProblem(4),totals:calculateCartTotal()})')));
            await evaluate('globalThis.fillShipping=(id,value)=>{const e=document.getElementById(id);e.focus();e.value=value;e.setSelectionRange(value.length,value.length);e.dispatchEvent(new Event("input",{bubbles:true}));};fillShipping("inputNombre","Cliente QA");fillShipping("inputCP","2000");fillShipping("inputLocalidad","Rosario")');
            assert.equal(await evaluate('selectedShippingZone'),'centro');
            assert.equal(await evaluate('calculateCartTotal().envio'),9000);
            assert.equal(await evaluate('calculateCartTotal().total'),55000);
            assert(await evaluate('document.activeElement.id==="inputLocalidad" && document.activeElement.value==="Rosario" && document.activeElement.selectionStart===7'));
            await evaluate('document.getElementById("shippingZone").value="resto";document.getElementById("shippingZone").dispatchEvent(new Event("change",{bubbles:true}))');
            assert.equal(await evaluate('selectedShippingZone'),'centro');
            await evaluate('localStorage.setItem(ORDER_CHECKOUT_STORAGE_KEY,JSON.stringify({deliveryMethod:"retiro_andreani",shippingZone:"resto"}))');
            await send('Page.reload');await waitFor('typeof cart!=="undefined" && cart.getCart().length===1 && catalogDesigns.length>0');
            await evaluate('openCartPreview();globalThis.openWhatsapp=(message)=>{globalThis.qaMessage=message;};confirmAndSendWhatsapp()');
            assert.equal(await evaluate('selectedShippingZone'),'centro');
            assert(await evaluate('qaMessage.includes("$46.000") && qaMessage.includes("$9.000") && qaMessage.includes("$55.000") && qaMessage.includes("Región Centro")'));
            await evaluate('cart.cart.push({...cart.getCart()[0]});cart.saveCart();renderCartPreview()');
            assert.equal(await evaluate('calculateCartTotal().envio'),0);
            await evaluate('selectDeliveryMethod("domicilio")');
            assert.equal(await evaluate('calculateCartTotal().envio'),12000);
            await evaluate('cart.cart.push({...cart.getCart()[0]});cart.saveCart();renderCartPreview()');
            assert.equal(await evaluate('calculateCartTotal().descuento'),13800);
            assert.equal(await evaluate('calculateCartTotal().envio'),12000);
            await evaluate('document.getElementById("inputProvincia").value="Mendoza";document.getElementById("inputProvincia").dispatchEvent(new Event("input",{bubbles:true}))');
            assert.equal(await evaluate('selectedShippingZone'),'resto');
            assert.equal(await evaluate('calculateCartTotal().envio'),13000);
            await evaluate('document.getElementById("inputProvincia").value="Córdoba";document.getElementById("inputProvincia").dispatchEvent(new Event("change",{bubbles:true}))');
            assert.equal(await evaluate('selectedShippingZone'),'centro');
            assert.equal(await evaluate('calculateCartTotal().envio'),12000);
            await evaluate('document.getElementById("inputProvincia").value="CABA";document.getElementById("inputProvincia").dispatchEvent(new Event("input",{bubbles:true}))');
            assert.equal(await evaluate('selectedShippingZone'),'amba');
            assert.equal(await evaluate('calculateCartTotal().envio'),10000);
            await evaluate('document.getElementById("inputProvincia").value="Buenos Aires";document.getElementById("inputProvincia").dispatchEvent(new Event("input",{bubbles:true}))');
            assert.equal(await evaluate('selectedShippingZone'),'');
            assert(await evaluate('calculateCartTotal().shippingPending'));
            await evaluate('selectShippingZone("amba")');
            assert.equal(await evaluate('selectedShippingZone'),'amba');
            await evaluate('selectDeliveryMethod("retiro_andreani")');
            assert.equal(await evaluate('calculateCartTotal().envio'),0);
            await evaluate('selectDeliveryMethod("taller")');
            assert.equal(await evaluate('calculateCartTotal().envio'),0);
            assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
            await evaluate('cart.clearCart();closeCartPreview();localStorage.removeItem(SHIPPING_FORM_STORAGE_KEY)');
            results.push({width,rosarioPoint:9000,rosarioTotal:55000,overrideProtection:true,reload:true,focus:true,whatsapp:true,promotions:true,provinces:true,ambiguousBA:true});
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


