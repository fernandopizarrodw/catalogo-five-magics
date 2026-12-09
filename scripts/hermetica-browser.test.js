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
        for(const width of [360,390,430,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<769});
            await navigate('/hermetica/');
            assert.equal(await evaluate('cart.generateCode(7377,0)'),"CAOLB-7377.V1");
            await waitFor('document.querySelectorAll("#productsGrid [data-hermetica-enhanced]").length===41');
            assert.deepEqual(await evaluate('[...new Set([...document.querySelectorAll("#productsGrid > [data-design-id]")].map(c=>c.dataset.designId))]'),config.designOrder);
            assert.equal(await evaluate('document.querySelectorAll(".hermetica-group").length'),0);
            assert(await evaluate('[...document.getElementById("productsGrid").children].every(c=>c.classList.contains("catalog-design-card"))'));
            assert.equal(await evaluate('document.querySelectorAll("#productsGrid .catalog-design-card").length'),41);
            assert.equal(await evaluate('document.getElementById("catalogLoadMore")'),null);
            assert(await evaluate('document.getElementById("bandCustomTitle").textContent.includes("OTRO DISEÑO")'));
            assert(await evaluate('[...document.querySelectorAll("#productsGrid [data-garment]")].every(c=>!["hoodie","buzo_cuello_redondo"].includes(c.dataset.garment))'));
            assert.equal(await evaluate('document.getElementById("catalogBandSleeveless")'),null);
            assert.equal(await evaluate('document.querySelectorAll(".hermetica-variants").length'),0);
            assert(await evaluate('[...document.querySelectorAll("#productsGrid .catalog-design-card")].every(c=>c.querySelectorAll("img").length===1 && c.querySelectorAll("button").length===1)'));
            if(width<769)assert(await evaluate('document.querySelector("#productsGrid .catalog-design-card").getBoundingClientRect().top<900'));
            assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
            assert(await evaluate('[...document.querySelectorAll("#productsGrid img")].every(i=>i.loading==="lazy")'));
            assert(await evaluate(`!!document.querySelector('.band-landing-hero a[href="/ricardo-iorio/"]')`));
            for(const id of config.designOrder){
                await evaluate(`document.querySelector(${JSON.stringify('#productsGrid [data-design-id="'+id+'"] .catalog-design-card-main')}).click();selectColor("negro");selectSize("M")`);
                assert(await evaluate('modal.classList.contains("active")'));
                assert(await evaluate('addToCartFromModal()'),id);
                await evaluate('closeModal(false,false);cart.clearCart()');
            }
            const previews=await evaluate('catalogDesigns.filter(isCatalogDesignInScope).flatMap(design=>{const seen=new Set();return getCatalogDesignFrontRefs(design).filter(r=>r.role==="front").sort((a,b)=>Number(b.preferredPreview)-Number(a.preferredPreview)||(a.modalOrder??1e6)-(b.modalOrder??1e6)).flatMap(ref=>{const garment=ref.garmentStyle==="sin_mangas"?"sin_mangas":ref.garment;const mode=/double|doble/.test(ref.defaultPrintMode||"")?"double":"simple";const key=garment+":"+(ref.color||"negro")+":"+mode;if(seen.has(key))return [];seen.add(key);return [{image:ref.image,id:design.designId,garment,mode}]})})');
            const newImages=fs.readdirSync(path.join(root,'images/banda_sugeridas/hermetica')).filter(name=>/^(hermetica [a-z]|v8 hermetica)/.test(name)||name==='victimas banda doble.jpg');
            for(const name of newImages)assert(previews.some(ref=>decodeURIComponent(ref.image).endsWith('/'+name)),name+' is directly available');
            for(const preview of previews){
                await evaluate('openCatalogDesignPreview('+JSON.stringify(preview.id)+','+JSON.stringify(preview.garment==='buzo_cuello_redondo'?'buzo':preview.garment)+','+JSON.stringify(preview.mode)+','+JSON.stringify(preview.image)+');selectSize("L")');
                assert.equal(await evaluate('selectedCatalogFrontRef.image'),preview.image,preview.image+' must select its pictured front');
                const color=await evaluate('selectedColor');
                if(!color)await evaluate('selectColor("negro")');
                assert(await evaluate('selectedPrintMode!=="double" || usesBandLandingShownComposition() || !!selectedCatalogBackRef'),preview.image+' selects its pictured back');
                if(['hoodie','buzo_cuello_redondo'].includes(preview.garment))assert(await evaluate('usesBandLandingShownComposition() && selectedPrintMode==="double"'),preview.image+' keeps its shown composition');
                assert(await evaluate('addToCartFromModal()'),preview.image);
                assert(await evaluate('cart.generateConsultationSummary().includes("* Código: "+cart.getCart()[0].frontCode)'));
                const prices=await evaluate('resolveModalPriceConfig()');
                const white=await evaluate('selectedColor==="blanco"');
                const expected=preview.garment==='sin_mangas'?(white?[35000,42000]:[38000,46000]):preview.garment==='hoodie'?(white?[53000,59000]:[56000,62000]):preview.garment==='buzo_cuello_redondo'?(white?[51000,57000]:[54000,60000]):white?[36000,44000]:[39000,47000];
                assert.equal(prices.simple,expected[0]);assert.equal(prices.doble,expected[1]);
                assert.equal(await evaluate('calculateCartSubtotal(cart.getCart())'),expected[await evaluate('selectedPrintMode==="double"')?1:0]);
                await evaluate('closeModal(false,false);cart.clearCart()');
            }
            for(const [mode,count] of [['black',21],['sleeveless',12],['white',8],['double',9],['all',41],['hoodie',3],['buzo',3]]){
                await evaluate(`document.querySelector('[data-hermetica-filter="${mode}"]').click()`);
                await waitFor('document.querySelectorAll("#productsGrid [data-hermetica-enhanced]").length==='+count);
                assert.equal(await evaluate('document.querySelectorAll("#productsGrid .catalog-design-card").length'),count);
                const cards=await evaluate('[...document.querySelectorAll("#productsGrid [data-design-id]")].map(c=>({id:c.dataset.designId,image:c.dataset.preview,garment:c.dataset.garment}))');
                assert.equal(new Set(cards.map(c=>c.id+":"+c.image)).size,count);
                for(const card of cards){
                    await evaluate(`document.querySelector('[data-design-id="${card.id}"][data-preview="${card.image}"] .catalog-design-card-main').click();selectSize("M")`);
                    assert.equal(await evaluate('selectedCatalogFrontRef.image'),card.image);
                    if(mode==='white')assert.equal(await evaluate('selectedColor'),'blanco');
                    if(mode==='sleeveless'){
                        assert.equal(await evaluate('selectedModalGarment'),'sin_mangas');
                        assert.equal(await evaluate('selectedColor'),'negro');
                    }
                    if(mode==='double')assert.equal(await evaluate('selectedPrintMode'),'double');
                    if(!await evaluate('selectedColor'))await evaluate('selectColor("negro")');
                    assert(await evaluate('addToCartFromModal()'),mode+' '+card.id);
                    await evaluate('closeModal(false,false);cart.clearCart()');
                }
                if(['white','sleeveless'].includes(mode) && [390,1440].includes(width)){
                    await evaluate('document.querySelectorAll("#productsGrid img").forEach(i=>i.loading="eager");Promise.all([...document.querySelectorAll("#productsGrid img")].map(i=>i.decode()))');
                    await evaluate('window.scrollTo(0,0)');
                    await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true}).then(shot=>fs.writeFileSync(path.join(reportDir,'hermetica-'+mode+'-'+width+'.png'),Buffer.from(shot.data,'base64')));
                }
            }
            await evaluate(`document.querySelector('[data-hermetica-filter="all"]').click()`);
            await evaluate('window.FMDYearEnd?.setPreview?.("2026-12-06T12:00:00-03:00");cart.addToCart(5010,3,false,{age:"adulto",size:"M",cut:"clasica",color:"negro",category:"Bandas Sugeridas"});cart.addToCart(7373,0,false,{age:"adulto",size:"L",cut:"clasica",color:"negro",category:"Bandas Sugeridas"})');
            assert.equal(await evaluate('calculateVolumePromotion(cart.getCart(),"retiro_andreani").envioGratisPuntoAndreani'),true);
            await evaluate('cart.addToCart(7043,0,false,{age:"adulto",size:"S",cut:"clasica",color:"negro",category:"Bandas Sugeridas"})');
            assert.equal(await evaluate('calculateVolumePromotion(cart.getCart(),"retiro_andreani").descuento'),11700);
            await evaluate('cart.clearCart()');
            await evaluate('selectBandLandingCollection("interpretes")');assert.equal(await evaluate('getCatalogDesignResults().length'),1);
            await evaluate(`document.querySelector('[data-hermetica-filter="all"]').click();currentSearch="1989";filterProducts()`);assert(await evaluate('getCatalogDesignResults().some(d=>d.designId==="hermetica-1989")'));
            await evaluate(`document.querySelector('[data-hermetica-filter=all]').click();cart.addToCart(5010,3,false,{age:"adulto",size:"M",cut:"clasica",color:"negro",category:"Bandas Sugeridas"})`);
            await navigate('/tarja/');
            for(const id of ['tarja-the-spirit-of-christmas','tarja-the-spirit-of-christmas-setlist']){
                assert(await evaluate(`!!document.querySelector('[data-design-id="${id}"]')`));
                await evaluate('openCatalogDesign('+JSON.stringify(id)+',"remera_clasica");selectColor("negro");selectPrintMode("double");selectSize("M")');
                assert(await evaluate('usesBandLandingShownComposition()'));
                assert(await evaluate('addToCartFromModal()'));
                await evaluate('closeModal(false,false)');
            }
            assert.equal(await evaluate('cart.getCart().length'),3);
            await evaluate('cart.removeFromCart(2);cart.removeFromCart(1)');
            await navigate('/ricardo-iorio/');assert.equal(await evaluate('cart.getCart().length'),1);
            assert(await evaluate(`!!document.querySelector('.band-landing-hero a[href="/hermetica/"]')`));
            await evaluate('cart.clearCart()');await navigate('/hermetica/#diseno-hermetica-1989');await waitFor('modal.classList.contains("active")');await evaluate('closeModal(false,false)');
            await evaluate('document.querySelectorAll("main img").forEach(i=>i.loading="eager");window.scrollTo(0,0)');
            await pause(2200);
            await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true}).then(shot=>fs.writeFileSync(path.join(reportDir,'hermetica-'+width+'.png'),Buffer.from(shot.data,'base64')));
            results.push({width,designs:14,newImages:newImages.length,modalVariants:previews.length,cleanCards:true,singleGrid:true,shirtOptions:41,groups:0,allVisible:true,chronology:true,prices:true,promotions:true,filters:true,crossBandCart:true});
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
