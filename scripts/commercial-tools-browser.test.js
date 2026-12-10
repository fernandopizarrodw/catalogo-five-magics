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
    const reportDir = path.join(root, 'reports/commercial-tools');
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
        await send('Page.addScriptToEvaluateOnNewDocument',{source:'window.qaCopied=[];Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async text=>{qaCopied.push(text)}}})'});
        const cases=[
            ['hermetica-acido-argentino-original-logo-blanco','Hermética'],
            ['cd-slayer-reign-in-blood--p7101','Slayer'],
            ['cd-ac-dc-holy-shit--p5101','AC/DC'],
            ['cd-ac-dc-holy-shit-fmd--p5101','AC/DC']
        ];
        const uaInstagram='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 Instagram 359.0.0.0.0 Android';
        const uaWhatsapp='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 WhatsApp/2.24.24';
        let allDesigns;
        for(const width of [390,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<769});
            await navigate('/comercial/');
            assert(await evaluate('document.querySelector("meta[name=robots]").content.includes("noindex")'));
            assert.equal(await evaluate('document.querySelectorAll(".design").length'),24);
            assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
            const search=async value=>{
                await evaluate('document.getElementById("commercialQuery").value='+JSON.stringify(value)+';document.getElementById("commercialSearch").requestSubmit()');
            };
            await search('hermetica acido');
            const acidoCount=await evaluate('document.querySelectorAll(".design").length');assert.equal(acidoCount,3);
            await search('CAOLB-7377.V1');assert.equal(await evaluate('document.querySelectorAll(".design").length'),1);
            await evaluate('document.querySelector(".actions button").click()');
            const link=await evaluate('qaCopied.at(-1)');
            assert.equal(new URL(link).pathname,'/hermetica/');assert(link.endsWith('#diseno-hermetica-acido-argentino-original-logo-blanco'));
            await search('HCA-5010.V1');
            const quoteLink=await evaluate('document.querySelector(".actions a:last-child").href');
            for(const model of ['remera_clasica','mujer','oversize','sin_mangas','hoodie','buzo_cuello_redondo']){
                for(const color of ['negro','blanco']){
                    await evaluate('commercialGarment.value='+JSON.stringify(model)+';commercialColor.value='+JSON.stringify(color)+';commercialGarment.dispatchEvent(new Event("change"));document.querySelectorAll(".actions button")[1].click()');
                    const copied=await evaluate('qaCopied.at(-1)');
                    const price=await evaluate('FMDCatalogCommerce.getCommercialPrices({garment:'+JSON.stringify(model)+',color:'+JSON.stringify(color)+'})');
                    const money=n=>'$'+n.toLocaleString('es-AR');
                    assert(copied.includes('Solo frente: '+money(price.simple)));assert(copied.includes('Frente y dorso: '+money(price.doble)));assert(copied.includes(quoteLink));
                    const share=await evaluate('document.querySelector(".actions a").href');assert.equal(new URL(share).searchParams.get('text'),copied);
                }
            }
            await search('CAOLB-7377.V1');
            // Clipboard-denied fallback remains usable in embedded browsers.
            await evaluate('Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async()=>{throw Error("denied")}}});document.querySelector(".actions button").click()');
            await waitFor('!document.getElementById("commercialManual").hidden');
            assert.equal(await evaluate('document.getElementById("commercialManualText").value'),link);
            await evaluate('document.getElementById("commercialManualClose").click();Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async text=>qaCopied.push(text)}})');
            await search('<img src=x onerror=alert(1)>');assert.equal(await evaluate('document.querySelectorAll(".design").length'),0);assert.equal(await evaluate('document.querySelectorAll("img[src=x]").length'),0);
            await search('pantera');assert.equal(await evaluate('document.querySelectorAll(".design").length'),0);
            await evaluate('document.getElementById("commercialReset").click();commercialGarment.value="remera_clasica";commercialColor.value="negro";commercialGarment.dispatchEvent(new Event("change"))');
            await send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,(process.env.FMD_CHECK_ORIGIN?'public':'local')+'-panel-'+width+'.png'),Buffer.from(shot.data,'base64')));
            const definitions=await evaluate('FMDCatalogCommerce.buildCatalogDesigns(FMDCatalogCommerce.repairCatalogEncoding('+JSON.stringify(JSON.parse(fs.readFileSync(path.join(root,'data/products.json'),'utf8')))+'),FMD_BAND_ARCHIVES).map(d=>({id:d.designId,band:d.band,url:FMDCatalogCommerce.getDesignUrl(d,FMD_BAND_ARCHIVES,location.origin),front:[d.front.productId,d.front.variantIndex]}))');
            allDesigns=definitions;
            assert.equal(new Set(definitions.map(d=>d.url)).size,definitions.length);
            // Every existing ID must be reachable through its generated route and band scope.
            for(const d of definitions){const u=new URL(d.url);assert.equal(decodeURIComponent(u.hash.slice(8)),d.id);assert(!u.pathname.startsWith('/comercial'));}
            for(const [id,bandName] of cases){
                const entry=definitions.find(d=>d.id===id);assert(entry,id);
                for(const userAgent of [uaInstagram,uaWhatsapp]){
                    await send('Network.setUserAgentOverride',{userAgent});
                    await navigate(new URL(entry.url).pathname+new URL(entry.url).search+new URL(entry.url).hash);
                    await waitFor('currentCatalogDesign?.designId==='+JSON.stringify(id)+' && modal.classList.contains("active")');
                    assert.equal(await evaluate('getProductUrl()'),entry.url);
                    if(id==='hermetica-acido-argentino-original-logo-blanco'){await evaluate('selectColor("blanco")');assert.equal(await evaluate('selectedColor'),'blanco','Quoted white color for original logo art');}
                    assert(await evaluate('buildModalConsultationWhatsappMessage().includes('+JSON.stringify(entry.url)+')'));
                    await evaluate('selectModalGarment("remera_clasica");selectColor("negro");selectPrintMode("simple");selectSize("M")');
                    assert(await evaluate('addToCartFromModal()'));assert.equal(await evaluate('calculateItemBasePrice(cart.getCart().at(-1))'),39000);
                    assert.equal(await evaluate('cart.getCart().at(-1).designId'),id);
                    await evaluate('closeModal(false,false)');
                    await send('Page.reload');await waitFor('catalogDesigns.length>0');assert(await evaluate('cart.getCart().length>0'));
                    await evaluate('cart.clearCart()');
                }
            }
            // A quoted color/model must retain that selection and price in the client configurator.
            await navigate('/hermetica/#diseno-hermetica-acido-argentino');
            await waitFor('currentCatalogDesign?.designId==="hermetica-acido-argentino"');
            for(const model of ['remera_clasica','mujer','oversize','sin_mangas','hoodie','buzo_cuello_redondo'])for(const color of ['negro','blanco']){
                await evaluate('selectModalGarment('+JSON.stringify(model==='buzo_cuello_redondo'?'buzo':model)+');selectColor('+JSON.stringify(color)+')');
                assert.equal(await evaluate('selectedColor'),color,'Quoted color retained for '+model);
                const expected=await evaluate('getCommercialPrices({garment:'+JSON.stringify(model)+',color:'+JSON.stringify(color)+'})');
                const modalPrices=await evaluate('resolveModalPriceConfig()');assert.equal(modalPrices.simple,expected.simple);assert.equal(modalPrices.doble,expected.doble);
            }
            await evaluate('closeModal(false,false)');
            // Continue adding across band collections, then prepare WhatsApp without sending.
            for(const [index,id] of ['cd-ac-dc-holy-shit--p5101','hermetica-acido-argentino-original-logo-blanco','cd-slayer-reign-in-blood--p7101'].entries()){
                const entry=definitions.find(d=>d.id===id),u=new URL(entry.url);
                await navigate(u.pathname+u.search+u.hash);await waitFor('currentCatalogDesign?.designId==='+JSON.stringify(id));
                await evaluate('selectModalGarment("remera_clasica");selectColor("negro");selectPrintMode("simple");selectSize("L");openSizeGuideForCurrentGarment()');
                assert(await evaluate('!document.getElementById("modalSizeGuidePanel").classList.contains("is-hidden") && document.querySelectorAll("#modalSizeGuideTable tr").length>1'));
                await evaluate('closeModalSizeGuide()');assert(await evaluate('addToCartFromModal()'));
                assert.equal(await evaluate('cart.getCart().length'),index+1);await evaluate('closeModal(false,false)');
            }
            await evaluate('selectDeliveryMethod("retiro_andreani");openCartPreview();window.qaMessages=[];window.openWhatsapp=(message,source)=>qaMessages.push({message,source});sendViaWhatsapp("2000",{nombre:"Prueba",localidad:"Rosario"})');
            await waitFor('qaMessages.length===1');assert((await evaluate('qaMessages[0].message')).includes('$105.300'));
            assert.equal(await evaluate('calculateCartTotal().descuento'),11700);
            await evaluate('closeCartPreview();cart.clearCart()');
            // Generic product links remain supported.
            await navigate('/?banda=AC%2FDC#producto-5101');await waitFor('modal.classList.contains("active")');assert.equal(await evaluate('currentProduct.id'),5101);
            await evaluate('closeModal(false,false)');
            // Same-document links must also open, even after a different design was open.
            await evaluate('location.hash="diseno-cd-ac-dc-holy-shit-fmd--p5101"');await waitFor('currentCatalogDesign?.designId==="cd-ac-dc-holy-shit-fmd--p5101"');
            await evaluate('closeModal(false,false)');
            await send('Page.navigate',{url:origin+'/#diseno-%E0%A4%A'});await waitFor('catalogDesigns.length>0');assert(await evaluate('!modal.classList.contains("active")'));
            assert.equal(await evaluate('document.querySelectorAll("a[href*=comercial]").length'),0);
            results.push({width,designs:definitions.length,uniqueLinks:true,search:true,quotedModels:6,colors:2,clipboard:true,clipboardFallback:true,instagramUA:true,whatsappUA:true,exactDesign:true,cart:true,oldLinks:true});
        }
        assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
        fs.writeFileSync(path.join(reportDir,(process.env.FMD_CHECK_ORIGIN?'public':'local')+'-results.json'),JSON.stringify({results,errors,failedAssets,designLinks:allDesigns},null,2));
        console.log(JSON.stringify({status:'PASS',results,errors,failedAssets}));
    }finally{
        if(send)await send('Browser.close').catch(()=>{});
        socket?.close();for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
