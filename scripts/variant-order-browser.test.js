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
    const reportDir = path.join(root, 'reports/conversion-stage3');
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



        const expectedRef='(ref.orderVariantIndex ?? ref.variantIndex)';
        const chooseBack=async()=>evaluate('(()=>{if(selectedPrintMode!=="double"||selectedCatalogBackRef)return;const back=getCatalogDesignBackChoices()[0];if(back)selectCatalogDesignBack(back.productId,back.variantIndex)})()');
        const configure=async()=>{await evaluate('if(!selectedColor)selectColor("negro");selectSize("L")');await chooseBack();};
        for(const width of [390,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:width<769});await navigate('/');await waitFor('FMDYearEnd.trusted');
            const audit=await evaluate('(()=>{let checked=0;const failures=[];const previous={design:currentCatalogDesign,ref:selectedCatalogFrontRef};for(const design of catalogDesigns)for(const ref of getCatalogDesignFrontRefs(design).filter(ref=>ref.role==="front")){currentCatalogDesign=design;selectedCatalogFrontRef=ref;const expected=cart.generateCode(ref.productId,ref.orderVariantIndex??ref.variantIndex);if(getCurrentCatalogOrderCode()!==expected)failures.push({id:design.designId,expected});checked++;}currentCatalogDesign=previous.design;selectedCatalogFrontRef=previous.ref;return {checked,failures}})()');assert(audit.checked>1000);assert.deepEqual(audit.failures,[]);
            const cases=await evaluate('(()=>{const cases=[],bands=new Set();for(const design of catalogDesigns){const refs=getCatalogDesignFrontRefs(design).filter(ref=>ref.role==="front");const multi=new Set(refs.map(ref=>ref.productId)).size>1;const ref=multi?refs.find(ref=>ref.productId!==design.front.productId):refs.find(ref=>ref.garment==="remera"&&!ref.garmentStyle&&cart.generateCode(ref.productId,ref.orderVariantIndex??ref.variantIndex)!==design.orderCodeBase);if(!ref||(!multi&&bands.has(design.band)))continue;bands.add(design.band);cases.push({id:design.designId,ref,garment:ref.garmentStyle==="sin_mangas"?"sin_mangas":ref.garment==="hoodie"?"hoodie":ref.garment==="buzo_cuello_redondo"?"buzo":"remera_clasica"});}return cases})()');
            for(const scenario of cases){
                await evaluate('cart.clearCart();openCatalogDesignPreview('+JSON.stringify(scenario.id)+','+JSON.stringify(scenario.garment)+','+JSON.stringify(/double|doble/.test(scenario.ref.defaultPrintMode)?'double':'simple')+','+JSON.stringify(scenario.ref.image)+')');
                await configure();
                const selected=await evaluate('({id:selectedCatalogFrontRef.productId,index:selectedCatalogFrontRef.orderVariantIndex??selectedCatalogFrontRef.variantIndex,code:getCurrentCatalogOrderCode(),image:(selectedCatalogFrontRef.color==="blanco"?selectedCatalogFrontRef.image:getSelectedOrderVisuals()?.frontImage||selectedCatalogFrontRef.image),price:resolveModalPriceConfig()[selectedPrintMode==="double"?"doble":"simple"]+getPersonalizationExtra(isPersonalizedSelection(currentProduct),selectedPrintMode==="double",selectedPrintMode==="double"?2:1)})');
                assert.equal(selected.code,await evaluate('cart.generateCode('+selected.id+','+selected.index+')'));
                assert.equal(await evaluate('document.getElementById("displayCode").textContent'),selected.code,'Visible code '+scenario.id);
                await evaluate('document.getElementById("btnBuyNow").click()');if(await evaluate('cart.getCart().length')!==1)throw new Error(scenario.id+': '+JSON.stringify(await evaluate('({problem:getModalPurchaseProblem(3),color:selectedColor,size:selectedSize,garment:selectedModalGarment,error:document.querySelector(".purchase-flow-error")?.textContent})')));
                const item=await evaluate('cart.getCart()[0]');assert.equal(item.id,selected.id,scenario.id);assert.equal(item.variantIndex,selected.index,scenario.id);assert.equal(item.frontCode,selected.code,scenario.id);assert.equal(item.frontImage,selected.image,scenario.id);assert.equal(item.lockedUnitPrice,selected.price,scenario.id);
                await evaluate('window.qaMessage="";window.openWhatsapp=message=>qaMessage=message;sendViaWhatsapp("2000",{nombre:"Prueba sin enviar",localidad:"Rosario"})');await waitFor('qaMessage.length>0');assert((await evaluate('qaMessage')).includes(selected.code));
                await evaluate('closeCartPreview()');await pause(120);
            }
            await evaluate('cart.clearCart();openExactCodeMatch("HCA-5010.V4");selectColor("negro");selectSize("2XL");selectPrintMode("simple")');
            assert.equal(await evaluate('document.getElementById("displayCode").textContent'),'HCA-5010.V4');
            assert(await evaluate('selectedCatalogFrontRef.image.includes("hermetica acido argentino.jpg")'));
            await evaluate('document.getElementById("btnBuyNow").click()');await waitFor('cart.getCart().length===1');
            assert.equal(await evaluate('cart.getCart()[0].frontCode'),'HCA-5010.V4');assert.equal(await evaluate('cart.getCart()[0].lockedUnitPrice'),39000);
            const original=await evaluate('JSON.stringify(cart.getCart()[0])');
            await evaluate('editCartItem(0)');await pause(250);await evaluate('requestModalClose()');await pause(250);assert.equal(await evaluate('JSON.stringify(cart.getCart()[0])'),original,'Cancel edit preserves original');
            await evaluate('editCartItem(0)');await pause(250);await evaluate('selectSize("L");document.getElementById("btnBuyNow").click()');await waitFor('cart.getCart()[0].size==="L"');await evaluate('duplicateCartItem(0)');assert.equal(await evaluate('cart.getCart().length'),2);
            await evaluate('cart.getCart()[0].frontCode=cart.getCart()[0].code="HCA-5010.V1";cart.saveCart()');
            await navigate('/hermetica/');await waitFor('FMDYearEnd.trusted');assert.equal(await evaluate('cart.getCart().length'),2);assert(await evaluate('cart.getCart().every(item=>item.frontCode==="HCA-5010.V4"&&item.lockedUnitPrice===39000)'));
            await evaluate('cart.clearCart();selectDeliveryMethod("retiro_andreani");selectedShippingZone="resto"');
            for(let quantity=1;quantity<=3;quantity++){
                await evaluate('cart.addToCart(7377,0,false,{age:"adulto",size:"L",cut:"clasica",color:"negro",category:"Bandas Sugeridas",garment:"remera_clasica",designId:"hermetica-acido-argentino-original-logo-blanco"})');
                const total=await evaluate('calculateCartTotal()');assert.equal(total.descuento,quantity>=3?11700:0);assert.equal(total.envio,quantity>=2?0:10000);
            }
            const rates=await evaluate('Object.fromEntries(Object.keys(SHIPPING_ZONES).map(zone=>[zone,getStandardShippingCost("domicilio",1,zone)]))');assert.deepEqual(rates,{amba:10000,centro:11000,resto:12000});
            await evaluate('selectDeliveryMethod("taller")');assert.equal(await evaluate('calculateCartTotal().envio'),0);
            await evaluate('cart.clearCart();openCatalogDesign("hermetica-acido-argentino-original-logo-blanco","remera_clasica");selectColor("negro");selectSize("L");document.getElementById("btnBuyNow").click()');await waitFor('cart.getCart().length===1');
            await navigate('/');await evaluate('openCatalogDesignPreview("iron-maiden-live-after-death-fmd","hoodie","simple")');await configure();await evaluate('document.getElementById("btnBuyNow").click()');await waitFor('cart.getCart().length===2');assert(await evaluate('/hoodie/i.test(cart.getCart()[1].garment)'));
            await navigate('/');assert.equal(await evaluate('cart.getCart().length'),2);
            results.push({width,references:audit.checked,variantPurchaseCases:cases.length,hcaV4:true,imagesAndWhatsAppMatch:true,editCancelAndDuplicate:true,savedCartRepaired:true,usualDiscountsAndShipping:true,mixedCartPersists:true});
        }
        assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);console.log(JSON.stringify({status:'PASS',results}));
    }finally{
        if(send)await send('Browser.close').catch(()=>{});
        socket?.close();for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
