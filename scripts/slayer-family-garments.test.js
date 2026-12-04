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
    const reportDir = path.join(root, 'reports/slayer-family-garments');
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
        const checks=[], failures=[];
        for(const width of [390,1440]) {
            await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<769});
            await navigate('/slayer/');
            await waitFor('document.querySelectorAll("[data-slayer-editorial] button").length===4');
            const exercise=async(selector,label)=>{
                const result=await evaluate(`(()=>{
                    cart.clearCart();
                    const target=document.querySelector(${JSON.stringify(selector)});
                    if(!target)return {error:'Card missing'};
                    target.click();
                    if(!modal.classList.contains('active'))return {error:'Modal did not open'};
                    const id=currentCatalogDesign?.designId;
                    const visible=el=>!!el && el.getClientRects().length>0 && getComputedStyle(el).visibility!=='hidden';
                    if(!document.querySelector('#modal .carousel-slide img'))return {error:'No product image',id};
                    const flow=document.getElementById('modalPurchaseFlow');
                    if(flow && !flow.dataset.quickPurchase)setModalPurchaseStep(2,false);
                    const color=[...document.querySelectorAll('#colorSelector button')].find(b=>visible(b)&&!b.disabled);
                    if(!color)return {error:'No visible color options',id};
                    color.click();
                    const size=[...document.querySelectorAll('#sizeSelector button')].find(b=>visible(b)&&!b.disabled);
                    if(!size)return {error:'No visible size options',id};
                    size.click();
                    if(flow && !flow.dataset.quickPurchase)setModalPurchaseStep(3,false);
                    const mode=[...document.querySelectorAll('#printModeSelector button')].find(b=>visible(b)&&!b.disabled);
                    if(mode)mode.click();
                    if(selectedPrintMode==='double' && getCatalogDesignBackChoices().length && !selectedCatalogBackRef && !usesBandLandingShownComposition()){
                        const back=getCatalogDesignBackChoices()[0];selectCatalogDesignBack(back.productId,back.variantIndex);
                    }
                    if(flow && !flow.dataset.quickPurchase)setModalPurchaseStep(4,false);
                    const buy=document.getElementById('btnBuyNow');
                    if(!visible(buy))return {error:'Purchase button hidden',id};
                    buy.click();
                    const items=cart.getCart();
                    const result={id,added:items.length===1,garment:items[0]?.garmentType,size:items[0]?.size,color:items[0]?.color,cartOpen:document.getElementById('cartPreviewModal').classList.contains('active')};
                    if(!result.added)result.error='Not added to cart';
                    closeCartPreview();closeModal(false,false);cart.clearCart();
                    return result;
                })()`);
                checks.push({width,label,...result});
                if(result.error){failures.push({width,label,...result});await evaluate('closeCartPreview();closeModal(false,false);cart.clearCart()');}
            };
            const familyKeys=await evaluate('[...document.querySelectorAll(".slayer-family-card")].map(a=>a.dataset.slayerAccess)');
            for(const key of familyKeys){
                await evaluate('document.querySelector(".slayer-family-card[data-slayer-access='+key+']").click()');
                assert.equal(await evaluate('bandLandingCollection'),key);
                const options=await evaluate('getCatalogDesignResults().map(d=>({id:d.designId,garment:d.displayGarment}))');
                assert(options.length>0);
                if(key==='angel-of-death') {
                    assert(options.some(o=>o.garment==='sin_mangas'));
                    assert(options.some(o=>o.garment==='hoodie'));
                    assert(options.some(o=>o.garment==='buzo_cuello_redondo'));
                    await evaluate('document.querySelectorAll("#productsGrid img").forEach(i=>i.loading="eager")');
                    await pause(500);
                    await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true}).then(shot=>fs.writeFileSync(path.join(reportDir,'angel-'+width+'.png'),Buffer.from(shot.data,'base64')));
                }
                if(key==='argentina-2026')assert(await evaluate('!document.getElementById("argentina-2026").hidden && document.getElementById("argentina-2026").open'));
                for(const option of options) await exercise('#productsGrid [data-design-id="'+option.id+'"][data-display-garment="'+option.garment+'"] button',key+':'+option.id+':'+option.garment);
            }
            const pointerClick=async selector=>{
                const point=await evaluate('(()=>{const el=document.querySelector('+JSON.stringify(selector)+');el.scrollIntoView({block:"center",behavior:"instant"});const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()');
                await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});
                await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});
            };
            for(const key of familyKeys){
                await pointerClick('.slayer-family-card[data-slayer-access='+key+']');
                assert.equal(await evaluate('bandLandingCollection'),key);
                await pointerClick('#productsGrid .catalog-design-card-main');
                assert(await evaluate('modal.classList.contains("active")'));
                assert(await evaluate('document.getElementById("modalGarmentGroup").getClientRects().length>0'));
                if(key==='hell-awaits') { await waitFor('document.querySelector("#modal .carousel-slide img").naturalWidth>0'); await pause(2200); await evaluate('document.getElementById("modalPurchaseFlow").scrollIntoView({block:"start",behavior:"instant"})'); }
                if(key==='hell-awaits') await send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,'modal-'+width+'.png'),Buffer.from(shot.data,'base64')));
                await evaluate('closeModal(false,false)');
            }
            await evaluate('showBandLandingFullArchive()');
            const ids=await evaluate('getCatalogDesignResults().map(d=>d.designId)');
            assert.equal(ids.length,71);
            for(const id of ids)await exercise('#productsGrid [data-design-id="'+id+'"] button','catalog:'+id);
            const newFiles=["slayer_aguila_sin_mangas_v2.jpg", "slayer_goat_throne_sin_mangas_v2.jpg", "slayer_goat_throne_sin_mangas_v3.jpg", "slayer_goat_throne_v3_sin_mangas.jpg", "slayer_logo.jpg", "slayer_reign_in_blood_frente._sin_mangas_v2.jpg", "slayer_seasons_v2_sin_mangas.jpg", "slayer_show_no_mercy_sin_mangas.jpg", "slayer_show_no_mercy_sin_mangas_v2.jpg", "slayer_skull.jpg", "slayer_south_3D.jpg", "slayer_south_original.jpg", "slayer_haunting.jpg"];
            for(const file of newFiles) {
                const result=await evaluate(`(()=>{
                    const pair=catalogDesigns.flatMap(d=>getCatalogDesignFrontRefs(d).map(ref=>({d,ref}))).find(x=>x.ref.image.endsWith(${JSON.stringify(file)}));
                    if(!pair)return {error:'New image not linked'};
                    openCatalogDesignForGarment(pair.d.designId,'sin_mangas');
                    applyCatalogPreviewSelection(pair.ref);
                    selectColor('negro');selectSize('M');selectPrintMode('simple');
                    const selected=selectedCatalogFrontRef?.image;
                    const added=addToCartFromModal();
                    closeModal(false,false);cart.clearCart();
                    return {selected,added};
                })()`);
                assert(result.added,file+': cannot add to cart');
                assert(result.selected.endsWith(file),file+': wrong front selected '+result.selected);
            }
            for(const key of ['specials'])for(let i=0;i<4;i++)await exercise('[data-slayer-editorial='+key+'] button:nth-child('+(i+1)+')',key+':'+i);
            await evaluate('selectBandLandingCollection("argentina-2026");document.getElementById("argentina-2026").open=true');
            for(let i=0;i<5;i++)await exercise('[data-slayer-show-design]:nth-child('+(i+1)+')','combination:'+i);
        }
        fs.writeFileSync(path.join(reportDir,'card-results.json'),JSON.stringify({checks,failures,errors,failedAssets},null,2));
        console.log(JSON.stringify({checks:checks.length,failures,errors,failedAssets}));
        assert.deepEqual(failures,[]);assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
    }finally{
        if(send)await send('Browser.close').catch(()=>{});
        socket?.close();for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});


