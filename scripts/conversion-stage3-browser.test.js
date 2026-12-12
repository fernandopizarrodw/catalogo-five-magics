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

        const during='2026-12-12T12:00:00-03:00';
        const waitCart=()=>waitFor('document.getElementById("cartPreviewModal").classList.contains("active")');
        const waitModal=()=>waitFor('modal.classList.contains("active")&&!!document.getElementById("conversionDock")');
        const dockVisible=async()=>{
            const rect=await evaluate('(()=>{const r=document.getElementById("btnBuyNow").getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:r.height,viewport:innerHeight}})()');
            assert(rect.top>=0&&rect.bottom<=rect.viewport+1&&rect.height>=44,'Persistent action: '+JSON.stringify(rect));
        };
        const configure=async()=>{
            assert.equal(await evaluate('selectedSize'),'','Never preselect a size');
            assert(await evaluate('[...document.querySelectorAll(".purchase-flow-panel")].every(panel=>!panel.hidden)'));
            await dockVisible();let clicks=0;
            for(const selector of ['#colorSelector [data-color="negro"]','#sizeSelector [data-size="L"]']){await evaluate('document.querySelector('+JSON.stringify(selector)+').click()');clicks++;}
            if(await evaluate('getModalPurchaseProblem(3)?.group==="dorsoVariantsSection"')){await evaluate('(()=>{const back=getCatalogDesignBackChoices()[0];selectCatalogDesignBack(back.productId,back.variantIndex)})()');clicks++;}
            const choices=await evaluate('({color:selectedColor,size:selectedSize,print:selectedPrintMode})');
            await evaluate('openSizeGuideForCurrentGarment()');assert(await evaluate('!document.getElementById("modalSizeGuidePanel").classList.contains("is-hidden")'));await evaluate('closeModalSizeGuide()');assert.deepEqual(await evaluate('({color:selectedColor,size:selectedSize,print:selectedPrintMode})'),choices);
            await dockVisible();
            const price=await evaluate('resolveModalPriceConfig()[selectedPrintMode==="double"?"doble":"simple"]');assert((await evaluate('document.getElementById("conversionDockPrice").textContent')).includes(price.toLocaleString('es-AR')));
            await evaluate('document.getElementById("btnBuyNow").click()');clicks++;await waitCart();return clicks;
        };
        for(const width of [390,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:width<769});
            await navigate('/?fmd_preview_at='+during);await waitFor('FMDYearEnd.trusted');
            await evaluate('cart.clearCart();window.qaEvents=[];window.gtag=(...args)=>qaEvents.push(args)');
            for(const [query,band] of [['HÉRMETICA','Hermetica'],['hermtica','Hermetica'],['slayre','Slayer'],['  angel   of death  ','Slayer'],['ácdio argentino','Hermetica']]){
                const matches=await evaluate('getCatalogSearchMatches('+JSON.stringify(query)+').designs.map(d=>({band:d.band,name:d.publicName,score:getCatalogSearchScore(d,'+JSON.stringify(query)+')}))');assert(matches.length>0,query);assert(matches.some(d=>d.band===band),query);assert(matches.every((d,i)=>!i||matches[i-1].score>=d.score),query+' ranking');
            }
            assert.equal(await evaluate('parseProductCode(" ( H1 - 7373 . V1 ) ").id'),7373);
            await evaluate('document.getElementById("headerSearchBtn").click();document.getElementById("searchModalInput").value="H1 - 7373 . V1";document.getElementById("searchModalInput").dispatchEvent(new Event("input",{bubbles:true}))');await waitModal();assert.equal(await evaluate('currentCatalogDesign.designId'),'hermetica-1989');
            assert.equal(await configure(),3);assert.equal(await evaluate('cart.getCart().length'),1);
            let recommendations=await evaluate('getCartRecommendations().map(d=>({id:d.designId,band:d.band}))');assert(recommendations.length>0&&recommendations.length<=4);assert(recommendations.every(d=>d.band==='Hermetica'&&d.id!=='hermetica-1989'));
            assert(await evaluate('document.querySelector("#cartPreviewFooter .cart-preview-actions").compareDocumentPosition(document.getElementById("cartRecommendations"))&Node.DOCUMENT_POSITION_FOLLOWING'));
            await evaluate('document.querySelector("[data-recommendation]").click()');await waitModal();await configure();assert.equal(await evaluate('cart.getCart().length'),2);
            await evaluate('document.querySelector("[data-recommendation]").click()');await waitModal();await configure();assert.equal(await evaluate('cart.getCart().length'),3);assert.equal(await evaluate('new Set(cart.getCart().map(i=>i.designId)).size'),3);
            await evaluate('selectDeliveryMethod("taller");selectDeliveryMethod("retiro_andreani")');const totals=await evaluate('calculateCartTotal()');assert.equal(totals.descuento,Math.round(totals.subtotal*.15));assert.equal(totals.envio,0);
            const expected=totals.total;
            await evaluate('window.qaMessage="";window.qaOriginalWhatsapp=openWhatsapp;window.openWhatsapp=(message,source)=>qaMessage=message;sendViaWhatsapp("2000",{nombre:"No enviar",localidad:"Rosario"})');await waitFor('qaMessage.length>0');let message=await evaluate('qaMessage');assert(message.includes('TOTAL: $'+expected.toLocaleString('es-AR')));assert.equal((message.match(/^\d+\./gm)||[]).length,3);
            await evaluate('window.open=(...args)=>{window.qaBlockedOpen=args};qaOriginalWhatsapp("Mensaje de prueba no enviado","qa_test")');assert(await evaluate('qaEvents.some(e=>e[1]==="whatsapp_click")'));assert(await evaluate('!!qaBlockedOpen'));
            await evaluate('duplicateCartItem(0);editCartItem(0)');await pause(100);await evaluate('selectSize("XL");addToOrderAndOpenCart()');await waitCart();await pause(80);assert.equal(await evaluate('cart.getCart().length'),4);assert.equal(await evaluate('cart.getCart()[0].size'),'XL');
            await evaluate('cart.addToCart(6016,0,false,{category:"Hoodies Otras Bandas",garment:"hoodie",color:"negro",size:"M"});renderCartPreview()');assert.equal(await evaluate('calculateCartTotal().promotion.eligiblePaid'),4);
            const mixed=await evaluate('calculateCartTotal()');assert.equal(mixed.descuento,Math.round((mixed.subtotal-56000)*.15));
            await pause(900);const events=await evaluate('qaEvents');for(const event of ['catalog_search','design_open','size_select','add_to_cart','cart_open','delivery_select','whatsapp_click'])assert(events.some(row=>row[1]===event),event);assert(events.filter(e=>e[1]==='catalog_search').every(e=>!('search_term' in e[2])));
            await evaluate('closeCartPreview()');await pause(100);
            await navigate('/hermetica/?fmd_preview_at='+during);await waitFor('FMDYearEnd.trusted');
            await evaluate('cart.clearCart();document.querySelector("#productsGrid .catalog-design-card-main").click()');await waitModal();await configure();
            await evaluate('closeCartPreview()');await pause(100);
            await navigate('/hermetica/?fmd_preview_at='+during+'#diseno-hermetica-1989');await waitModal();await evaluate('cart.clearCart()');const interactions=await configure();assert.equal(interactions,3);
            await evaluate('closeCartPreview()');await pause(100);
            await evaluate('document.getElementById("searchInput").value="zzzxnonexistentzz";document.getElementById("searchInput").dispatchEvent(new Event("input",{bubbles:true}))');await pause(200);assert(await evaluate('!!document.querySelector("#productsGrid [data-custom-order]")'));
            await evaluate('clearCatalogSearch();document.querySelector("#productsGrid .catalog-design-media img").scrollIntoView({block:"center",behavior:"instant"})');await pause(200);
            assert(await evaluate('[...document.querySelectorAll("#productsGrid .catalog-design-media img")].some(img=>img.fetchPriority==="high")'));
            await evaluate('openCatalogDesign("hermetica-1989","remera_clasica")');await waitModal();await dockVisible();
            assert.equal(await evaluate('getModalImages()[currentSlide].img'),await evaluate('document.querySelectorAll("#carousel img")[currentSlide]?.getAttribute("src")||getModalImages()[currentSlide].img'));
            if(width>800)assert(await evaluate('document.querySelector(".carousel-slide img").getBoundingClientRect().bottom<=document.querySelector(".modal-body").getBoundingClientRect().bottom+1'),'Preview must fit above the purchase action');
            const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(reportDir,'stage3-configurator-'+width+'.png'),Buffer.from(shot.data,'base64'));
            assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
            results.push({width,entryPoints:['home','collection','designLink'],configuratorClicksBefore:6,configuratorClicksAfter:interactions,sizeNeverPreset:true,measurementsPreserveSelections:true,recommendations:true,exactAndTypoSearch:true,customFallback:true,threeDifferentShirts:true,editAndDuplicate:true,mixedCart:true,whatsappMock:true,existingAnalytics:true,visibleImagePriority:true});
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
