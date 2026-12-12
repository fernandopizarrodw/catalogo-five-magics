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
            if (!fs.existsSync(file) && path.relative(root, file).replace(/\\/g, '/').startsWith('images/')) {
                // Use the committed image when an unrelated user deletion is pending locally.
                const committed = execFileSync('git', ['show', 'HEAD:' + path.relative(root, file).replace(/\\/g, '/')], { cwd: root, maxBuffer: 16 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
                res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' }); res.end(committed); return;
            }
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
    const reportDir = path.join(root, 'reports/cart-stage2');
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
        const waitCart=()=>waitFor('document.getElementById("cartPreviewModal").classList.contains("active")');
        const fillFields=async fields=>{
            for(const [id,value] of Object.entries(fields))await evaluate('(()=>{const el=document.getElementById('+JSON.stringify(id)+');el.value='+JSON.stringify(value)+';el.dispatchEvent(new Event("input",{bubbles:true}))})()');
        };
        for(const width of [390,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:width<769});
            await navigate('/hermetica/?fmd_preview_at='+during);await waitFor('FMDYearEnd.trusted&&window.FMDYearEndUI');
            await evaluate('cart.clearCart();document.querySelector("[data-hermetica-filter=all]").click();document.getElementById("searchInput").value="Hermética";document.getElementById("searchInput").dispatchEvent(new Event("input",{bubbles:true}))');await pause(450);
            await evaluate('document.getElementById("productsGrid").scrollIntoView({block:"start"});window.scrollBy(0,150)');await pause(80);
            const navigation=await evaluate('({y:window.scrollY,search:currentSearch,collection:bandLandingCollection,garment:bandLandingGarment,url:location.href})');
            await evaluate('openCatalogDesign("hermetica-1989","remera_clasica");selectColor("negro");selectSize("L");selectPrintMode("double");(()=>{const back=getCatalogDesignBackChoices().find(r=>/Tracklist/.test(r.label)&&r.color!=="blanco");selectCatalogDesignBack(back.productId,back.variantIndex)})();addToOrderAndOpenCart()');await waitCart();
            assert.equal(await evaluate('cart.getCart().length'),1);
            const codesBefore = await evaluate('({front:cart.getCart()[0].frontCode,back:cart.getCart()[0].backCode})');
            await evaluate('editCartItem(0)');await pause(80);await evaluate('addToOrderAndOpenCart()');await waitCart();await pause(80);
            assert.deepEqual(await evaluate('({front:cart.getCart()[0].frontCode,back:cart.getCart()[0].backCode})'),codesBefore,'Saving unchanged must preserve both exact codes');
            const original=await evaluate('JSON.stringify(cart.getCart()[0])');
            await evaluate('openCartItemVisual(0);history.back()');await waitFor('zoomOverlay.style.display!=="flex"');assert(await evaluate('document.getElementById("cartPreviewModal").classList.contains("active")'));

            await evaluate('editCartItem(0)');await waitFor('!!cartEditSession&&modal.classList.contains("active")');await pause(100);
            assert.equal(await evaluate('selectedSize'),'L');assert.equal(await evaluate('selectedColor'),'negro');assert.equal(await evaluate('selectedPrintMode'),'double');
            assert.equal(await evaluate('cart.generateCode(selectedCatalogBackRef.productId,selectedCatalogBackRef.variantIndex)'),JSON.parse(original).backCode);
            await evaluate('selectColor("blanco");selectSize("2XL");requestModalClose()');await waitCart();assert.equal(await evaluate('JSON.stringify(cart.getCart()[0])'),original,'Cancel must preserve the original');
            await evaluate('editCartItem(0)');await pause(100);
            await evaluate('selectModalGarment("sin_mangas");selectColor("blanco");selectPrintMode("simple");selectSize("XL")');
            const newCode=await evaluate('getCurrentCatalogOrderCode(getActiveVariantIndex())');
            await evaluate('addToOrderAndOpenCart()');await waitCart();await pause(80);
            let items=await evaluate('cart.getCart()');assert.equal(items.length,1);assert.equal(items[0].garment,'sin_mangas');assert.equal(items[0].color,'blanco');assert.equal(items[0].size,'XL');assert.equal(items[0].isDouble,false);assert.equal(items[0].lockedUnitPrice,36000);assert.equal(items[0].frontCode,newCode);
            await evaluate('duplicateCartItem(0);setCartItemQuantity(0,3)');assert.equal(await evaluate('cart.getCart().length'),3);assert.equal(await evaluate('document.querySelectorAll(".cart-preview-item").length'),1);assert.equal(await evaluate('document.querySelector(".cart-item-quantity input").value'),'3');
            await evaluate('selectDeliveryMethod("retiro_andreani")');assert.equal(await evaluate('calculateCartTotal().total'),91800);assert.equal(await evaluate('document.querySelector("[data-anniversary-incentive]").textContent'),'Ya aprovechaste el máximo descuento de aniversario.');
            await evaluate('editCartItem(0)');await pause(80);await evaluate('selectSize("M");addToOrderAndOpenCart()');await waitCart();await pause(80);
            assert.equal(await evaluate('cart.getCart().length'),3);assert.equal(await evaluate('getCartItemGroups().length'),2);assert.equal(await evaluate('cart.getCart().filter(item=>item.size==="XL").length'),2);
            await evaluate('selectDeliveryMethod("retiro_andreani")');assert(await evaluate('!document.getElementById("inputDireccion")&&!document.getElementById("inputTelefono")&&!document.getElementById("shippingZone")&&!document.getElementById("shippingRegion")'));
            await fillFields({inputNombre:'Prueba FMD',inputCP:'2000',inputLocalidad:'Rosario'});
            await evaluate('window.qaMessage="";window.openWhatsapp=message=>window.qaMessage=message;sendViaWhatsapp()');await waitFor('qaMessage.length>0');
            let message=await evaluate('qaMessage');assert.equal((message.match(/^\d+\./gm)||[]).length,3);assert(message.includes('TOTAL: $91.800'));assert(message.includes('Punto Andreani a coordinar'));assert(message.includes('15% OFF: -$16.200'));
            items=await evaluate('cart.getCart()');for(const item of items)assert(message.includes(item.frontCode));
            await evaluate('setCartItemQuantity(1,1)');assert.equal(await evaluate('cart.getCart().length'),2);assert.equal(await evaluate('calculateCartTotal().descuento'),7200);
            await evaluate('selectDeliveryMethod("domicilio");clearShippingCustomerData();selectedShippingZone="";shippingZoneWasInferred=false;selectPromotionalShippingRegion("national")');assert.equal(await evaluate('calculateCartTotal().envio'),7000);assert.equal(await evaluate('selectedShippingZone'),'');
            assert.equal(await evaluate('document.getElementById("shippingRegion").options.length'),3);
            await fillFields({inputNombre:'Prueba',inputApellido:'FMD',inputTelefono:'1112345678',inputDireccion:'El Ceibo 152 Piso 2 B',inputCP:'2804',inputLocalidad:'Campana',inputProvincia:'Buenos Aires'});
            assert.equal(await evaluate('selectedShippingZone'),'centro');assert.equal(await evaluate('calculateCartTotal().envio'),7000);
            await evaluate('selectPromotionalShippingRegion("amba")');assert.equal(await evaluate('calculateCartTotal().envio'),5000);
            await fillFields({inputProvincia:'Mendoza',inputLocalidad:'Mendoza',inputCP:'5500'});assert.equal(await evaluate('selectedShippingZone'),'resto');assert.equal(await evaluate('calculateCartTotal().envio'),7000);
            await evaluate('qaMessage="";sendViaWhatsapp()');await waitFor('qaMessage.length>0');message=await evaluate('qaMessage');assert(message.includes('El Ceibo 152 Piso 2 B'));assert(message.includes('Envío a domicilio: $7.000'));assert(message.includes('TOTAL: $71.800'));
            await evaluate('selectDeliveryMethod("taller")');assert.deepEqual(await evaluate('getRequiredShippingFields()'),['nombre']);assert.equal(await evaluate('calculateCartTotal().envio'),0);
            await evaluate('closeCartPreview()');await pause(150);
            const returned=await evaluate('({y:window.scrollY,search:currentSearch,collection:bandLandingCollection,garment:bandLandingGarment,url:location.href})');assert.equal(returned.search,navigation.search);assert.equal(returned.collection,navigation.collection);assert.equal(returned.garment,navigation.garment);assert(Math.abs(returned.y-navigation.y)<3,'Exact catalog scroll: '+JSON.stringify({navigation,returned}));
            await evaluate('openCartPreview()');await waitCart();await evaluate('history.back()');await waitFor('!document.getElementById("cartPreviewModal").classList.contains("active")');assert.equal(await evaluate('cart.getCart().length'),2);
            await evaluate('openCartPreview();FMDYearEnd.setPreview("2026-12-20T00:00:00-03:00");FMDYearEndUI.refresh();selectDeliveryMethod("domicilio")');assert(await evaluate('!!document.getElementById("shippingZone")&&!document.getElementById("shippingRegion")'));assert.equal(await evaluate('selectedShippingZone'),'resto');assert.equal(await evaluate('calculateCartTotal().envio'),12000);assert.equal(await evaluate('calculateCartTotal().descuento'),0);
            await evaluate('selectDeliveryMethod("retiro_andreani")');assert.equal(await evaluate('calculateCartTotal().envio'),0);assert(await evaluate('!document.querySelector("[data-anniversary-incentive]")'));
            assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
            assert(await evaluate('[...document.querySelectorAll(".cart-item-controls button")].filter(button=>button.getClientRects().length).every(button=>button.getBoundingClientRect().height>=43)'));
            assert(await evaluate('getComputedStyle(document.getElementById("cartBtn")).visibility==="hidden"'));
            const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(reportDir,'stage2-'+width+'.png'),Buffer.from(shot.data,'base64'));
            results.push({width,editAndCancel:true,modelColorSizePrint:true,quantityAndDuplicate:true,totalsAndIncentives:true,whatsappExact:true,returnScrollAndFilters:true,backNavigation:true,minimalFields:true,realGeographicZones:true,usualRatesAfter20:true});
            await evaluate('closeCartPreview()');await pause(80);
        }
        await navigate('/hermetica/?fmd_preview_at='+during);await waitFor('FMDYearEnd.trusted');
        await evaluate('cart.clearCart();cart.addToCart(7101,0,false,{designId:catalogDesigns.find(d=>d.band==="Slayer"&&d.front.productId===7101).designId,garment:"sin_mangas",cut:"sin_mangas",size:"L",color:"negro"});openCartPreview();editCartItem(0)');await pause(100);
        assert.equal(await evaluate('currentCatalogDesign.band'),'Slayer');await evaluate('selectSize("XL");addToOrderAndOpenCart()');await waitCart();await pause(80);assert.equal(await evaluate('cart.getCart()[0].size'),'XL');assert.equal(await evaluate('cart.getCart()[0].lockedUnitPrice'),39000);
        await evaluate('editCartItem(0)');await pause(80);await evaluate('selectRemeraVariant("oversize_unisex");selectSize("3XL");selectModalGarment("sin_mangas")');assert.equal(await evaluate('selectedSize'),'','Incompatible size must be cleared');await evaluate('selectSize("L");selectModalGarment("remera_clasica")');assert.equal(await evaluate('selectedSize'),'L','Compatible size must survive');await evaluate('requestModalClose()');await waitCart();assert.equal(await evaluate('cart.getCart()[0].size'),'XL');
        await evaluate('closeCartPreview()');await pause(80);
        await navigate('/?fmd_preview_at='+during);await waitFor('FMDYearEnd.trusted');
        for(const fixture of [{id:6016,category:'Hoodies Otras Bandas',garment:'hoodie',cut:'oversize',age:'adulto',size:'L',price:56000},{id:7043,category:'Bandas Sugeridas',garment:'remera_clasica',cut:'clasica',age:'chico',size:'12',price:33000}]){
            await evaluate('cart.clearCart();cart.addToCart('+fixture.id+',0,false,'+JSON.stringify({...fixture,color:'negro'})+');openCartPreview()');const code=await evaluate('cart.getCart()[0].frontCode');
            await evaluate('editCartItem(0)');await pause(100);assert.equal(await evaluate('selectedSize'),fixture.size);await evaluate('addToOrderAndOpenCart()');await waitCart();await pause(80);assert.equal(await evaluate('cart.getCart().length'),1);assert.equal(await evaluate('cart.getCart()[0].lockedUnitPrice'),fixture.price);assert.equal(await evaluate('cart.getCart()[0].frontCode'),code);
            await evaluate('closeCartPreview()');await pause(80);
        }
        assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);console.log(JSON.stringify({status:'PASS',localOnly:true,results,errors,failedAssets}));
    }finally{
        if(send)await send('Browser.close').catch(()=>{});
        socket?.close();for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
