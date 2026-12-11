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
    const origin = `http://127.0.0.1:${server.address().port}`;
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'fmd-hermetica-'));
    const chrome = spawn(process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', ['--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
    let socket, send, launchError;
    chrome.on('error', error => { launchError = error; });
    const errors = [], failedAssets = [], results = [];
    const reportDir = path.join(root, 'reports/hermetica-update');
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
        const config=configs.find(c=>c.slug==='hermetica');
        const featured=['hermetica-1989','hermetica-acido-argentino-original-logo-blanco','hermetica-victimas-del-vaciamiento'];
        const click=async selector=>{
            await evaluate('document.querySelector('+JSON.stringify(selector)+').scrollIntoView({block:"center",behavior:"instant"})');
            await pause(150);
            const point=await evaluate('(()=>{const b=document.querySelector('+JSON.stringify(selector)+');b.scrollIntoView({block:"center",behavior:"instant"});const r=b.getBoundingClientRect();if(!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))throw Error("Obstructed control by "+document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.outerHTML.slice(0,350));return {x:r.x+r.width/2,y:r.y+r.height/2}})()');
            await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});
            await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});
        };
        const sizes=async()=>evaluate('[...document.querySelectorAll("#hermeticaTrilogyForm select")].forEach((s,i)=>s.value=["M","L","2XL"][i])');
        const phase=async date=>{await evaluate('FMDYearEnd.setPreview('+JSON.stringify(date)+');FMDYearEndUI.refresh();window.dispatchEvent(new Event("focus"))');};
        const screenshot=async name=>{
            await evaluate('document.querySelectorAll("main img").forEach(i=>i.loading="eager");Promise.all([...document.querySelectorAll("main img")].map(i=>i.decode()))');
            await evaluate('window.scrollTo(0,0)');await pause(100);
            await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true}).then(shot=>fs.writeFileSync(path.join(reportDir,name+'.png'),Buffer.from(shot.data,'base64')));
        };
        for(const width of [360,390,430,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<769});
            await navigate('/hermetica/?fmd_preview_at=2026-12-09T12:00:00-03:00');
            await waitFor('document.querySelectorAll("#productsGrid [data-hermetica-enhanced]").length===8 && document.getElementById("hermeticaTrilogyPrice").textContent.includes("126.900")');
            assert.equal(await evaluate('cart.generateCode(7377,0)'),"CAOLB-7377.V1");
            assert.equal(await evaluate('document.getElementById("hermeticaTrilogyPrice").textContent'),'$126.900');
            assert.equal(await evaluate('document.getElementById("hermeticaTrilogyOriginalPrice").textContent'),'$141.000');
            assert(await evaluate('!document.getElementById("hermeticaTrilogySaving").hidden'));
            assert.equal(await evaluate('document.querySelectorAll("#productsGrid .catalog-design-band,#productsGrid .catalog-design-badge.is-new").length'),0);
            assert(await evaluate('[...document.querySelectorAll("#productsGrid .catalog-design-copy > strong")].every(n=>!/^Herm[ée]tica\\s*[·:–-]/iu.test(n.textContent))'));
            assert.equal(await evaluate('document.querySelectorAll("main > .purchase-volume-promo").length'),0);
            assert(await evaluate('getComputedStyle(document.getElementById("hermeticaTrilogyConsult")).borderTopWidth==="0px"'));

            assert.deepEqual(await evaluate('[...document.querySelectorAll("[data-trilogy-design]")].map(c=>c.dataset.trilogyDesign)'),featured);
            assert.equal(await evaluate('document.getElementById("catalogLoadMore")'),null);
            assert.equal(await evaluate('document.getElementById("catalogBandSleeveless")'),null);
            assert.equal(await evaluate('document.querySelectorAll(".hermetica-variants").length'),0);
            assert(await evaluate('[...document.querySelectorAll("#productsGrid img")].every(i=>i.loading==="lazy")'));
            assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
            assert(await evaluate('document.querySelector(".hermetica-models").textContent.includes("Oversize")'));
            if(width<769) {
                assert(await evaluate('document.querySelector("[data-trilogy-design]").getBoundingClientRect().top<500'));
                assert(await evaluate('document.querySelector("[data-trilogy-open]").getBoundingClientRect().bottom<1000'));
                assert(await evaluate('[...document.querySelectorAll("[data-trilogy-design] img")].every(i=>i.getBoundingClientRect().height<350)'));
            }
            await screenshot('trilogy-normal-'+width);
            for(const id of featured){
                await click('[data-trilogy-design="'+id+'"]');
                assert(await evaluate('modal.classList.contains("active")'));
                assert(await evaluate('selectedPrintMode==="double" && !!selectedCatalogBackRef'));
                const expectedImage=await evaluate('document.querySelector('+JSON.stringify('[data-trilogy-design="'+id+'"]')+').dataset.trilogyImage');
                assert.equal(await evaluate('selectedCatalogFrontRef.image'),expectedImage);
                const expectedBack=id==='hermetica-1989'?'/images/banda_sugeridas/hermetica/dorsos/dorso hermetica 1989.webp':id==='hermetica-acido-argentino-original-logo-blanco'?'/images/banda_sugeridas/hermetica/dorsos/dorso acido argentino.jpg':id==='hermetica-victimas-del-vaciamiento'?'/images/banda_sugeridas/hermetica/dorsos/dorso victimas del vaciamiento.jpg':expectedImage;
                assert.equal(await evaluate('selectedCatalogBackRef.image'),expectedBack);
                await evaluate('selectColor("negro");selectSize("M")');
                assert(await evaluate('addToCartFromModal()'));
                assert.equal(await evaluate('calculateCartSubtotal(cart.getCart())'),47000);
                await evaluate('closeModal(false,false);cart.clearCart()');
            }
            const previews=await evaluate('catalogDesigns.filter(isCatalogDesignInScope).flatMap(design=>{const seen=new Set();return getCatalogDesignFrontRefs(design).filter(r=>r.role==="front").sort((a,b)=>Number(b.preferredPreview)-Number(a.preferredPreview)||(a.modalOrder??1e6)-(b.modalOrder??1e6)).flatMap(ref=>{const garment=ref.garmentStyle==="sin_mangas"?"sin_mangas":ref.garment;const mode=/double|doble/.test(ref.defaultPrintMode||"")?"double":"simple";const key=garment+":"+(ref.color||"negro")+":"+mode;if(seen.has(key))return [];seen.add(key);return [{image:ref.image,id:design.designId,garment,mode}]})})');
            for(const preview of previews){
                await evaluate('openCatalogDesignPreview('+JSON.stringify(preview.id)+','+JSON.stringify(preview.garment==='buzo_cuello_redondo'?'buzo':preview.garment)+','+JSON.stringify(preview.mode)+','+JSON.stringify(preview.image)+');selectSize("L");if(!selectedColor)selectColor("negro")');
                assert.equal(await evaluate('selectedCatalogFrontRef.image'),preview.image);
                assert(await evaluate('selectedPrintMode!=="double" || usesBandLandingShownComposition() || !!selectedCatalogBackRef'),preview.image);
                assert(await evaluate('addToCartFromModal()'),preview.image);
                const expected=preview.garment==='sin_mangas'?(await evaluate('selectedColor==="blanco"')?[36000,44000]:[39000,47000]):preview.garment==='hoodie'?[56000,62000]:preview.garment==='buzo_cuello_redondo'?[54000,60000]:await evaluate('selectedColor==="blanco"')?[36000,44000]:[39000,47000];
                assert.equal(await evaluate('calculateCartSubtotal(cart.getCart())'),expected[preview.mode==='double'?1:0]);
                assert(await evaluate('cart.generateConsultationSummary().includes("* Código: "+cart.getCart()[0].frontCode)'));
                await evaluate('closeModal(false,false);cart.clearCart()');
            }
            // Every design remains reachable, including all four Acido arts inside its modal.
            for(const id of config.designOrder){
                await evaluate('openCatalogDesign('+JSON.stringify(id)+',"remera_clasica");selectColor("negro");selectSize("M");selectPrintMode("simple")');
                assert(await evaluate('addToCartFromModal()'),id);
                if(id==='hermetica-acido-argentino-original-logo-blanco')assert.equal(await evaluate('document.querySelectorAll("#hermeticaArtChoices button").length'),3);
                await evaluate('closeModal(false,false);cart.clearCart()');
            }
            await evaluate('openCatalogDesign("hermetica-acido-argentino-original-logo-blanco")');
            await waitFor('document.querySelectorAll("#hermeticaArtChoices button").length===3');
            await evaluate('selectModalGarment("oversize");selectColor("negro");selectSize("3XL");document.querySelectorAll("#hermeticaArtChoices button")[0].click()');
            assert.equal(await evaluate('currentCatalogDesign.designId'),'hermetica-acido-argentino');
            assert.equal(await evaluate('selectedModalGarment'),'oversize');assert.equal(await evaluate('selectedColor'),'negro');assert.equal(await evaluate('selectedSize'),'3XL');
            await evaluate('closeModal(false,false)');
            for(const [mode,count] of [['black',11],['sleeveless',9],['white',7],['double',6],['all',58],['hoodie',3],['buzo',3]]){
                await click('[data-hermetica-filter="'+mode+'"]');
                await waitFor('document.querySelectorAll("#productsGrid [data-hermetica-enhanced]").length==='+count);
                assert.equal(await evaluate('new Set([...document.querySelectorAll("#productsGrid [data-hermetica-family]")].map(c=>c.dataset.hermeticaFamily)).size'),mode==='all'?14:count);
                const target=await evaluate('document.querySelector("#productsGrid [data-design-id]").dataset.preview');
                await click('#productsGrid .catalog-design-card-main');
                assert.equal(await evaluate('selectedCatalogFrontRef.image'),target);
                await evaluate('selectSize("M");if(!selectedColor)selectColor("negro")');
                assert(await evaluate('addToCartFromModal()'));
                await evaluate('closeModal(false,false);cart.clearCart()');
            }
            await click('[data-hermetica-filter="all"]');
            await evaluate('searchInput.value="CAOLB-7377.V1";searchInput.dispatchEvent(new Event("input"))');
            await waitFor('document.querySelectorAll("#productsGrid [data-design-id]").length===1');
            if(!await evaluate('modal.classList.contains("active")'))await click('#productsGrid .catalog-design-card-main');
            assert.equal(await evaluate('selectedCatalogFrontRef.variantIndex'),0);
            assert.equal(await evaluate('selectedCatalogFrontRef.image'),'/images/banda_sugeridas/hermetica/simples/negras/hermetica acido argentino original.jpg');
            await evaluate('closeModal(false,false)');await click('[data-hermetica-filter="all"]');
            await click('[data-trilogy-open]');
            await evaluate('document.getElementById("hermeticaTrilogyForm").requestSubmit()');
            assert.equal(await evaluate('cart.getCart().length'),0,'Sizes required');
            await sizes();
            if(width===390){
                await evaluate('window.qaSync=FMDYearEnd.sync;FMDYearEnd.sync=async()=>false;document.getElementById("hermeticaTrilogyForm").requestSubmit()');
                await waitFor('document.getElementById("hermeticaTrilogyError").textContent.includes("No pudimos verificar")');
                assert.equal(await evaluate('cart.getCart().length'),0);
                await evaluate('FMDYearEnd.sync=qaSync;cart.addToCart(7043,0,false,{age:"adulto",size:"S",cut:"clasica",color:"negro",category:"Bandas Sugeridas"});window.qaAdd=cart.addToCart;window.qaAdds=0;cart.addToCart=function(...args){return ++qaAdds===2?false:qaAdd.apply(this,args)};document.getElementById("hermeticaTrilogyForm").requestSubmit()');
                await waitFor('document.getElementById("hermeticaTrilogyError").textContent.includes("pedido anterior se conservó")');
                assert.equal(await evaluate('cart.getCart().length'),1);assert.equal(await evaluate('cart.getCart()[0].id'),7043);
                await evaluate('cart.addToCart=qaAdd;cart.clearCart()');
            }
            await evaluate('window.qaMessages=[];window.openWhatsapp=(message,source)=>{qaMessages.push({message,source})};document.getElementById("hermeticaTrilogyConsult").click()');
            await waitFor('qaMessages.length===1');
            const consultation=await evaluate('qaMessages[0].message');
            assert(consultation.includes('Quiero la trilogía completa')&&consultation.includes('$126.900')&&consultation.includes('$14.100')&&consultation.includes('CAOLB-7377.V2'));
            await evaluate('document.getElementById("hermeticaTrilogyForm").requestSubmit();document.getElementById("hermeticaTrilogyForm").requestSubmit()');
            await waitFor('cart.getCart().length===3 && document.getElementById("cartPreviewModal").classList.contains("active")');
            const items=await evaluate('cart.getCart()');
            assert.deepEqual(items.map(i=>i.size),['M','L','2XL']);
            assert.deepEqual(items.map(i=>i.frontCode),['H1-7373.V5','CAOLB-7377.V2','HVDV-7045.V9']);
            assert.deepEqual(items.map(i=>i.backCode),['H1-7373.V6','CAOLB-7377.V3','HVDV-7045.V10']);
            assert(items.every(i=>i.isDouble && i.color==='negro' && i.cut==='clasica' && !!i.backImage && !!i.frontImage));
            assert.equal(await evaluate('calculateCartTotal().total'),126900);assert.equal(await evaluate('calculateCartTotal().descuento'),14100);
            assert.equal(await evaluate('calculateCartTotal().envio'),0);
            assert(await evaluate('cart.generateSummary().includes("10% OFF: -$14.100") && cart.generateSummary().includes("GRATIS")'));
            await evaluate('window.qaMessages=[];sendViaWhatsapp("2000",{nombre:"Prueba",localidad:"Rosario"})');
            await waitFor('qaMessages.length===1');assert((await evaluate('qaMessages[0].message')).includes('$126.900'));
            await evaluate('closeCartPreview();cart.clearCart();cart.addToCart(7043,0,false,{age:"adulto",size:"S",cut:"clasica",color:"negro",category:"Bandas Sugeridas"});document.getElementById("hermeticaTrilogyForm").requestSubmit()');
            await waitFor('cart.getCart().length===4');assert.equal(await evaluate('cart.getCart()[0].id'),7043);assert.equal(await evaluate('calculateCartTotal().total'),162000);
            await evaluate('closeCartPreview();cart.clearCart()');
            await phase('2026-12-12T12:00:00-03:00');
            await waitFor('document.getElementById("hermeticaTrilogyPrice").textContent.includes("141.000") && document.getElementById("hermeticaTrilogyBenefit").textContent.includes("regalo")');
            assert(await evaluate('!document.querySelector(".hermetica-trilogy-offer").textContent.includes("10% OFF") && !document.querySelector(".hermetica-trilogy-offer").textContent.includes("126.900")'));
            assert(await evaluate('document.getElementById("hermeticaTrilogySaving").hidden'));
            await screenshot('trilogy-anniversary-'+width);
            await evaluate('document.getElementById("hermeticaTrilogyForm").requestSubmit()');
            await waitFor('cart.getCart().length===3');
            await evaluate('selectDeliveryMethod("retiro_andreani");selectShippingZone("centro")');
            assert.equal(await evaluate('calculateCartTotal().descuento'),0);assert.equal(await evaluate('calculateCartTotal().envio'),9000);
            assert(await evaluate('calculateCartTotal().promotion.giftAllowed'));
            await evaluate('document.querySelector("#yearEndCartOffer button").click()');
            assert(await evaluate('selectingYearEndGift()'));
            await evaluate('document.getElementById("hermeticaTrilogyForm").requestSubmit()');await pause(30);
            assert.equal(await evaluate('cart.getCart().length'),3,'Bundle cannot be used as gift');
            await evaluate('openCatalogDesign("hermetica-interpretes");selectColor("negro");selectPrintMode("simple");selectSize("M")');
            assert(await evaluate('addToCartFromModal()'));assert.equal(await evaluate('cart.getCart().filter(i=>i.yearEndGift).length'),1);
            assert.equal(await evaluate('calculateCartItemPrices(cart.getCart()).at(-1)'),0);
            await evaluate('closeModal(false,false);openCartPreview();window.qaMessages=[];sendViaWhatsapp("2000",{nombre:"Prueba",localidad:"Rosario"})');
            await waitFor('qaMessages.length===1');
            const giftMessage=await evaluate('qaMessages[0].message');assert(giftMessage.includes('REGALO')&&giftMessage.includes('$150.000')&&!giftMessage.includes('$126.900'));
            await evaluate('closeCartPreview()');
            await phase('2026-12-20T00:00:00-03:00');
            await waitFor('document.getElementById("hermeticaTrilogyPrice").textContent.includes("126.900")');
            assert.equal(await evaluate('cart.getCart().length'),3);assert.equal(await evaluate('calculateCartTotal().total'),126900);
            assert(await evaluate('!document.querySelector(".hermetica-trilogy-offer").textContent.includes("regalo")'));
            await evaluate('cart.clearCart()');
            // A boundary crossed between viewing the offer and submitting requires a fresh review.
            await phase('2026-12-09T12:00:00-03:00');
            await waitFor('document.getElementById("hermeticaTrilogyPrice").textContent.includes("126.900")');
            await evaluate('FMDYearEnd.setPreview("2026-12-12T12:00:00-03:00");document.getElementById("hermeticaTrilogyForm").requestSubmit()');
            await waitFor('document.getElementById("hermeticaTrilogyError").textContent.includes("promoción cambió")');
            assert.equal(await evaluate('cart.getCart().length'),0);
            await navigate('/hermetica/?fmd_preview_at=2026-12-09T12:00:00-03:00#diseno-hermetica-acido-argentino-original-logo-blanco');
            await waitFor('modal.classList.contains("active")');assert.equal(await evaluate('currentCatalogDesign.designId'),'hermetica-acido-argentino-original-logo-blanco');
            await evaluate('closeModal(false,false);cart.addToCart(7043,0,false,{age:"adulto",size:"M",cut:"clasica",color:"negro",category:"Bandas Sugeridas"})');
            await navigate('/ricardo-iorio/');assert.equal(await evaluate('cart.getCart().length'),1);assert.equal(await evaluate('document.querySelector("#hermeticaTrilogy")'),null);await evaluate('cart.clearCart()');
            results.push({width,designs:14,defaultOtherCards:8,groupedFamilies:11,modalVariants:previews.length,trilogySizes:true,codes:true,normalTotal:126900,campaignTotal:141000,gift:true,shipping:true,promotionBoundaries:true,whatsapp:true,cartPreserved:true});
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
