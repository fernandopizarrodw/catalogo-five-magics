'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const configs = require('../js/band-archives-config.js');
const root = process.cwd();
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
    const reportDir = path.join(root, 'reports/design-update');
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







        const paths=["images/banda_sugeridas/avatar/avatar_hail_argentina frente.jpg", "images/banda_sugeridas/avatar/avatar_hail_blanca_frente.jpg", "images/banda_sugeridas/avatar/avatar_hail_frente.jpg", "images/banda_sugeridas/hermetica/dorsos/dorso victimas logo blanco tracklist.jpg", "images/banda_sugeridas/hermetica/dorsos/dorso acido argentino.jpg", "images/banda_sugeridas/hermetica/dorsos/dorso victimas del vaciamiento.jpg", "images/banda_sugeridas/hermetica/dobles/negras/hermetica victimas con lista de temas.jpg", "images/banda_sugeridas/hermetica/dobles/negras/victimas logo blanco doble estampa.jpg", "images/slayer/dobles/Sslayer doble frente aguila dorso arg.jpg", "images/slayer/dobles/aguila argentina dorso banda.jpg", "images/slayer/dobles/aguila argentina obelisco.jpg", "images/slayer/dobles/aguila argentina sin mangas obelisco.jpg", "images/slayer/dobles/dorso slayer argentina obelisco.jpg", "images/slayer/dobles/slayer goat argentina doble.jpg", "images/slayer/dobles/slayer soldiers death.jpg", "images/slayer/dobles/slayer_reign_argentina_aguila.jpg", "images/slayer/dorso/slayer_aguila_fmd_dorso_V2.jpg", "images/slayer/frente/Reign In Blood 40 Anniversary Tour.jpg", "images/banda_sugeridas/blind_guardian/remera_blind_guardian_imaginations_.jpg", "images/metallica/metallica_and_justice-classic.jpg", "images/slayer/dorso/dorso_aguila_40th_anniversary.jpg", "images/slayer/dorso/dorso_banda_40th_anniversary.jpg", "images/slayer/dorso/dorso_slayer_reign_argentina_goat.jpg", "images/banda_sugeridas/avatar/avatar_hail_v2.jpg", "images/banda_sugeridas/avatar/avatar_hail_argentina.jpg"];

        await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
        await send('Network.setBlockedURLs',{urls:['*googletagmanager.com*','*google-analytics.com*','*facebook.com/tr*','*connect.facebook.net*']});
        const assetPath=value=>String(value||'').replace(/^\/+/, '');
        const screenshot=async name=>{await evaluate('Promise.all([...document.querySelectorAll("#carousel img")].map(i=>{i.loading="eager";return i.decode()}))');await pause(80);return send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,(process.env.FMD_CHECK_ORIGIN?'public-':'local-')+name+'.png'),Buffer.from(shot.data,'base64')))};
        for(const width of [390,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<769});
            await navigate('/');
            const cases=await evaluate('('+JSON.stringify(paths)+').map(image=>{const key=image.replace(/^\\/+/,"");for(const d of catalogDesigns){const r=getCatalogDesignFrontRefs(d).find(r=>r.role==="front" && r.image.replace(/^\\/+/ ,"")===key);if(r)return {id:d.designId,url:FMDCatalogCommerce.getDesignUrl(d,FMD_BAND_ARCHIVES,location.origin),image:r.image,garment:r.garmentStyle==="sin_mangas"?"sin_mangas":r.garment,mode:/double|doble/.test(r.defaultPrintMode||"")?"double":"simple",color:r.color||"negro",role:"front"};}for(const d of catalogDesigns){const r=d.backOptions.find(r=>r.image.replace(/^\\/+/ ,"")===key);if(r)return {id:d.designId,url:FMDCatalogCommerce.getDesignUrl(d,FMD_BAND_ARCHIVES,location.origin),image:r.image,garment:"remera",mode:"double",color:"negro",role:"back",productId:r.productId,variantIndex:r.variantIndex};}throw Error("Unreachable asset "+image)})');
            assert.equal(cases.length,25);
            assert.equal(await evaluate('cart.generateCode(7370,0)'),'DGITFA-7370');assert.equal(await evaluate('cart.generateCode(7371,0)'),'HTA-7371');
            let currentRoute='';const flows=[];
            for(const row of cases){
                const target=new URL(row.url),route=target.pathname+target.search;
                if(route!==currentRoute){await navigate(route);currentRoute=route;}
                const modalGarment=row.garment==='remera'?'remera_clasica':row.garment;
                if(row.role==='front'){
                    await evaluate('openCatalogDesignPreview('+JSON.stringify(row.id)+','+JSON.stringify(modalGarment)+','+JSON.stringify(row.mode)+','+JSON.stringify(row.image)+')');
                    assert.equal(assetPath(await evaluate('selectedCatalogFrontRef.image')),assetPath(row.image));
                    if(row.mode==='double'){
                        assert(await evaluate('!!selectedCatalogBackRef'),JSON.stringify(row));
                        assert(await evaluate('FMDCatalogDesign.normalizeText(selectedCatalogBackRef.selectionLabel||selectedCatalogBackRef.label)===FMDCatalogDesign.normalizeText(selectedCatalogFrontRef.autoSelectBack)'),JSON.stringify(row));
                    }
                }else{
                    await evaluate('openCatalogDesign('+JSON.stringify(row.id)+',"remera_clasica")');
                    await pause(30);
                    await evaluate('selectPrintMode("double");if(!selectedCatalogBackRef || selectedCatalogBackRef.productId!=='+row.productId+' || selectedCatalogBackRef.variantIndex!=='+row.variantIndex+')selectCatalogDesignBack('+row.productId+','+row.variantIndex+')');
                    assert(await evaluate('!!selectedCatalogBackRef'),JSON.stringify(row)+' available='+JSON.stringify(await evaluate('getCatalogDesignBackChoices().map(r=>({p:r.productId,i:r.variantIndex,img:r.image}))')));
                    assert.equal(assetPath(await evaluate('selectedCatalogBackRef.image')),assetPath(row.image));
                }
                await evaluate('selectColor('+JSON.stringify(row.color)+');selectSize("M")');
                assert.equal(await evaluate('selectedModalGarment'),modalGarment);assert.equal(await evaluate('selectedPrintMode'),row.mode);
                assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
                if(/sin mangas obelisco|40 Anniversary Tour|hail_blanca/.test(row.image))await screenshot('asset-'+width+'-'+(row.image.includes('obelisco')?'obelisco-sin-mangas':row.image.includes('Anniversary')?'anniversary-tour':'avatar-blanca'));
                if(row.image.includes('sin mangas obelisco')){
                    const selection=await evaluate('JSON.stringify({front:selectedCatalogFrontRef.image,back:selectedCatalogBackRef.image,mode:selectedPrintMode})');
                    await evaluate('window.qaSlide=currentSlide;goToSlide((currentSlide+1)%getModalImages().length,false)');
                    assert.equal(await evaluate('JSON.stringify({front:selectedCatalogFrontRef.image,back:selectedCatalogBackRef.image,mode:selectedPrintMode})'),selection);
                    await evaluate('goToSlide(qaSlide,false)');
                }
                const expectedPrice=await evaluate('resolveModalPriceConfig()['+JSON.stringify(row.mode==='double'?'doble':'simple')+']');
                assert(await evaluate('addToCartFromModal()'),JSON.stringify(row));
                const item=await evaluate('cart.getCart()[0]');assert.equal(item.designId,row.id);assert(item.frontCode);
                assert.equal(await evaluate('calculateCartSubtotal(cart.getCart())'),expectedPrice);
                if(row.role==='front'){
                    const storedImage=item.frontImage || await evaluate('(()=>{const p=db.find(p=>p.id===cart.getCart()[0].id);return p.variants?.[cart.getCart()[0].variantIndex]?.img||p.img})()');
                    const expectedImage=row.image==='images/banda_sugeridas/avatar/avatar_hail_v2.jpg'?'images/banda_sugeridas/avatar/avatar_hail_frente.jpg':row.image;
                    assert.equal(assetPath(storedImage),assetPath(expectedImage));
                }else assert.equal(assetPath(item.backImage),assetPath(row.image));
                if(row.mode==='double')assert(item.backCode);
                flows.push({id:row.id,role:row.role,garment:modalGarment,mode:row.mode,price:expectedPrice,image:row.image,frontCode:item.frontCode,backCode:item.backCode});
                await evaluate('closeModal(false,false);cart.clearCart()');
            }
            await navigate('/slayer/');assert.equal(await evaluate('catalogDesigns.filter(d=>d.band==="Slayer").length'),73);
            await evaluate('document.querySelector("[data-slayer-access=argentina-2026]").click()');assert(await evaluate('getCatalogDesignResults().some(d=>d.designId==="slayer-goat-argentina-2026")'));
            await evaluate('document.querySelector("[data-slayer-access=reign-in-blood]").click()');assert(await evaluate('getCatalogDesignResults().some(d=>d.designId==="slayer-reign-in-blood-40th-anniversary-tour")'));
            assert(await evaluate('document.body.textContent.includes("PEDIDOS PARA EL SHOW FINALIZADOS") && !document.body.textContent.includes("11/12")'));
            for(let index=0;index<5;index++){
                const source=await evaluate('(()=>{const b=document.querySelectorAll("[data-slayer-show-design]")['+index+'];return {p:Number(b.dataset.showProduct),v:Number(b.dataset.showVariant),bp:Number(b.dataset.showBackProduct),bv:Number(b.dataset.showBack)}})()');
                await evaluate('document.querySelectorAll("[data-slayer-show-design]")['+index+'].click();selectSize("M")');
                assert(await evaluate('document.getElementById("modalPurchaseFlow").dataset.quickPurchase==="true"'));
                assert(await evaluate('addToCartFromModal()'));
                assert.equal(await evaluate('cart.getCart()[0].frontCode'),await evaluate('cart.generateCode('+source.p+','+source.v+')'));
                assert.equal(await evaluate('cart.getCart()[0].backCode'),await evaluate('cart.generateCode('+source.bp+','+source.bv+')'));
                assert.equal(await evaluate('calculateCartSubtotal(cart.getCart())'),47000);
                await evaluate('closeModal(false,false);cart.clearCart()');
            }
            results.push({width,assets:cases.length,slayerDesigns:73,flows});
        }
        assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
        fs.writeFileSync(path.join(reportDir,(process.env.FMD_CHECK_ORIGIN?'public':'local')+'-results.json'),JSON.stringify({results,errors,failedAssets},null,2));
        console.log(JSON.stringify({status:'PASS',widths:[390,1440],assets:25,purchaseFlows:results.reduce((n,r)=>n+r.flows.length,0),slayerDesigns:73,oldCodes:true,filters:true,errors,failedAssets}));
    }finally{
        if(send)await send('Browser.close').catch(()=>{});
        socket?.close();for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
