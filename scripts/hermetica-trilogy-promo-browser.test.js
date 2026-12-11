'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const configs = require('../js/band-archives-config.js');
const root = path.resolve(__dirname, '..');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
    const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
    const stagedFiles = new Map();
    const server = http.createServer((req, res) => {
        try {
            let file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
            if (!file.startsWith(root + path.sep) && file !== root) { res.writeHead(403).end(); return; }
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
    const reportDir = path.join(root, 'reports/hermetica-trilogy-promo');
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
        const date='2026-12-10T12:00:00-03:00';
        const stage=async value=>evaluate('FMDYearEnd.setPreview('+JSON.stringify(value)+');FMDYearEndUI.refresh();window.dispatchEvent(new Event("focus"))');
        const reset=async()=>evaluate('closeCartPreview();cart.clearCart();selectDeliveryMethod("")');
        const add=async mode=>{
            const count=await evaluate('cart.getCart().length');
            await evaluate('document.querySelector("[data-trilogy-print='+mode+']").click();document.querySelector("[data-trilogy-open]").click()');
            await waitFor('!document.querySelector("#hermeticaTrilogyForm [type=submit]").disabled');
            await evaluate('[...document.querySelectorAll("#hermeticaTrilogyForm select")].forEach((s,i)=>s.value=["S","XL","2XL"][i]);document.getElementById("hermeticaTrilogyForm").requestSubmit()');
            await waitFor('cart.getCart().length==='+ (count+3)+' && document.getElementById("cartPreviewModal").classList.contains("active")');
        };
        const screenshot=async name=>{
            await evaluate('window.scrollTo(0,0);document.querySelectorAll("main img").forEach(i=>i.loading="eager");Promise.all([...document.querySelectorAll("main img")].map(i=>i.decode()))');
            await pause(50);await send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,name+'.png'),Buffer.from(shot.data,'base64')));
        };
        const mockWhatsapp=async()=>evaluate('window.qaMessages=[];window.openWhatsapp=(message,source)=>qaMessages.push({message,source})');
        for(const width of [390,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<769});
            await navigate('/hermetica/?fmd_preview_at='+date);
            await evaluate('cart.clearCart();clearShippingCustomerData();selectDeliveryMethod("");selectedShippingZone="";saveOrderCheckoutState();renderCartPreview();closeCartPreview()');
            await waitFor('document.getElementById("hermeticaTrilogyPrice").textContent.includes("120.000")');
            assert(await evaluate('document.querySelector("[data-trilogy-print=simple]").textContent.includes("99.000")'));
            assert(await evaluate('document.querySelector("[data-trilogy-print=double]").textContent.includes("120.000")'));
            assert(await evaluate('document.getElementById("hermeticaTrilogyTerms").textContent.includes("11/12/2026")'));
            assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
            await screenshot('offer-'+width);
            // Front-only package: destination is required for paid delivery.
            await reset();await add('simple');
            assert.equal(await evaluate('calculateCartSubtotal(cart.getCart())'),117000);
            assert.equal(await evaluate('calculateCartTotal().total'),99000);
            assert(await evaluate('calculateCartTotal().shippingPending && !calculateCartTotal().envioGratis'));
            assert.deepEqual(await evaluate('cart.getCart().map(i=>i.size)'),['S','XL','2XL']);
            assert.deepEqual(await evaluate('cart.getCart().map(i=>i.frontCode)'),['H1-7373.V1','CAOLB-7377.V1','HVDV-7045.V6']);
            assert(await evaluate('cart.getCart().every(i=>!i.isDouble&&!i.backCode&&i.lockedUnitPrice===39000)'));
            await evaluate('selectDeliveryMethod("domicilio")');
            assert(await evaluate('calculateCartTotal().shippingPending'));
            assert(await evaluate('getMissingShippingFields({nombre:"Prueba",apellido:"FMD",telefono:"1112345678",direccion:"Calle 123",cp:"1425",localidad:"Prueba",provincia:"Buenos Aires"}).includes("zona")'));
            await evaluate('selectShippingZone("centro")');
            assert.equal(await evaluate('calculateCartTotal().total'),110000);assert.equal(await evaluate('calculateCartTotal().envio'),11000);
            assert.equal(await evaluate('calculateCartTotal().descuento'),18000);
            assert(await evaluate('!document.getElementById("cartPreviewFooter").textContent.includes("10%")'));
            await mockWhatsapp();await evaluate('sendViaWhatsapp("2000",{nombre:"Prueba",apellido:"FMD",telefono:"1112345678",direccion:"Calle 123",localidad:"Rosario",provincia:"Santa Fe"})');
            await waitFor('qaMessages.length===1');
            let message=await evaluate('qaMessages[0].message');
            assert(message.includes('$110.000')&&message.includes('$18.000')&&message.includes('$11.000')&&message.includes('11/12/2026')&&!message.includes('10% OFF'));
            // Three frontals with Andreani: the normal 10% + free shipping wins.
            await evaluate('selectDeliveryMethod("retiro_andreani");selectShippingZone("centro")');
            assert.equal(await evaluate('calculateCartTotal().total'),105300);assert.equal(await evaluate('calculateCartTotal().envio'),0);
            assert.equal(await evaluate('calculateCartTotal().promotion.id'),'general_3_plus');assert(await evaluate('!!calculateCartTotal().promotion.comparisonNote'));
            await mockWhatsapp();await evaluate('sendViaWhatsapp("2000",{nombre:"Prueba",localidad:"Rosario"})');await waitFor('qaMessages.length===1');
            message=await evaluate('qaMessages[0].message');assert(message.includes('$105.300')&&message.includes('10% OFF')&&message.includes('GRATIS'));
            await evaluate('selectDeliveryMethod("taller")');assert.equal(await evaluate('calculateCartTotal().total'),99000);
            // Double-print package, exact references, no discount stacking.
            await reset();await add('double');
            assert.equal(await evaluate('calculateCartTotal().total'),120000);assert.equal(await evaluate('calculateCartTotal().descuento'),21000);assert.equal(await evaluate('calculateCartTotal().envio'),0);
            assert(await evaluate('cart.getCart().every(i=>i.isDouble&&i.lockedUnitPrice===47000&&i.bundleOfferId&&i.entrySource==="hermetica_trilogy")'));
            assert.equal(await evaluate('new Set(cart.getCart().map(i=>i.bundleGroupId)).size'),1);
            assert.deepEqual(await evaluate('cart.getCart().map(i=>i.frontCode)'),['H1-7373.V5','CAOLB-7377.V2','HVDV-7045.V9']);
            assert.deepEqual(await evaluate('cart.getCart().map(i=>i.backCode)'),['H1-7373.V6','CAOLB-7377.V3','HVDV-7045.V10']);
            assert(await evaluate('!document.getElementById("cartPreviewFooter").textContent.includes("10%")'));
            await mockWhatsapp();await evaluate('sendViaWhatsapp("2000",{nombre:"Prueba",localidad:"Rosario"})');await waitFor('qaMessages.length===1');
            message=await evaluate('qaMessages[0].message');assert(message.includes('$120.000')&&message.includes('$21.000')&&message.includes('No acumulable')&&message.includes('GRATIS')&&!message.includes('10% OFF'));
            await mockWhatsapp();await evaluate('consultFirstViaWhatsapp()');await waitFor('qaMessages.length===1');assert((await evaluate('qaMessages[0].message')).includes('$120.000'));
            await evaluate('selectDeliveryMethod("domicilio");selectShippingZone("centro")');assert.equal(await evaluate('calculateCartTotal().total'),131000);
            // Persist in another band, without advertising the offer there.
            await navigate('/slayer/?fmd_preview_at='+date);
            assert.equal(await evaluate('cart.getCart().length'),3);assert.equal(await evaluate('calculateCartTotal().total'),131000);
            assert(await evaluate('!document.querySelector("main").textContent.includes("Trilogía Hermética")'));
            await navigate('/hermetica/?fmd_preview_at='+date);await waitFor('document.getElementById("hermeticaTrilogyPrice").textContent.includes("120.000")');
            await evaluate('selectDeliveryMethod("retiro_andreani");cart.addToCart(7043,0,false,{age:"adulto",size:"M",cut:"clasica",color:"negro",garment:"remera_clasica",category:"Bandas Sugeridas"})');
            assert.equal(await evaluate('calculateCartTotal().total'),159000);assert.equal(await evaluate('calculateCartTotal().descuento'),21000);
            await evaluate('for(let i=0;i<9;i++)cart.addToCart(7043,0,false,{age:"adulto",size:"M",cut:"clasica",color:"negro",garment:"remera_clasica",category:"Bandas Sugeridas"})');
            assert.equal(await evaluate('calculateCartTotal().total'),477900);assert.equal(await evaluate('calculateCartTotal().promotion.id'),'general_3_plus');
            await reset();await add('double');await evaluate('cart.removeFromCart(0);renderCartPreview()');
            assert.equal(await evaluate('calculateCartTotal().total'),94000);assert.equal(await evaluate('calculateCartTotal().descuento'),0);
            // Same three albums bought separately must retain ordinary promotions.
            await reset();await evaluate('document.querySelector("[data-trilogy-print=double]").click()');
            for(const id of ['hermetica-1989','hermetica-acido-argentino-original-logo-blanco','hermetica-victimas-del-vaciamiento']){
                await evaluate('document.querySelector('+JSON.stringify('[data-trilogy-design="'+id+'"]')+').click();selectSize("M");if(!selectedColor)selectColor("negro")');assert(await evaluate('addToCartFromModal()'));await evaluate('closeModal(false,false)');
            }
            await evaluate('selectDeliveryMethod("retiro_andreani")');assert.equal(await evaluate('calculateCartTotal().total'),126900);assert(await evaluate('cart.getCart().every(i=>!i.bundleOfferId)'));
            // A stale cart may not send its expired fixed price after midnight.
            await reset();await stage('2026-12-11T23:58:00-03:00');await add('double');await evaluate('selectShippingZone("centro")');await mockWhatsapp();
            await evaluate('FMDYearEnd.setPreview("2026-12-12T00:00:00-03:00");sendViaWhatsapp("2000",{nombre:"Prueba",localidad:"Rosario"})');await pause(100);
            assert.equal(await evaluate('qaMessages.length'),0);assert.equal(await evaluate('calculateCartTotal().promotion.id'),'anniversary_3_plus');assert.equal(await evaluate('calculateCartTotal().total'),119850);
            // Actual timer transition, no reload or focus required, and no lost customer fields.
            await reset();await navigate('/hermetica/?fmd_preview_at=2026-12-11T23:59:57-03:00');
            await waitFor('document.getElementById("hermeticaTrilogyPrice").textContent.includes("120.000")');await add('double');
            await evaluate('selectShippingZone("centro");document.getElementById("inputNombre").value="Conservar nombre";document.getElementById("inputNombre").dispatchEvent(new Event("input",{bubbles:true}))');
            await waitFor('FMDYearEnd.active() && document.getElementById("hermeticaTrilogyPrice").textContent.includes("119.850")');
            assert.equal(await evaluate('calculateCartTotal().promotion.id'),'anniversary_3_plus');assert.equal(await evaluate('document.getElementById("inputNombre").value'),'Conservar nombre');
            assert(await evaluate('document.getElementById("hermeticaTrilogyTerms").hidden'));
            assert(await evaluate('![...document.querySelectorAll("[data-trilogy-print]")].some(b=>/99.000|120.000/.test(b.textContent))'));
            await reset();
            results.push({width,simple:99000,double:120000,paidHomeShipping:true,pointFreeDouble:true,ordinaryWhenBetter:105300,noStacking:true,sourceOnly:true,partialPack:true,otherBandPersistence:true,whatsapp:true,expiryGuard:true,automaticMidnight:true,customerFieldsPreserved:true});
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
