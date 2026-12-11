'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const configs = require('../js/band-archives-config.js');
const root = path.resolve(__dirname, '..');
const publicRoot = path.join(root, 'dist');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
    const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
    const server = http.createServer((req, res) => {
        try {
            let file = path.resolve(publicRoot, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
            if (!file.startsWith(publicRoot + path.sep) && file !== publicRoot) { res.writeHead(403).end(); return; }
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
    const reportDir = path.join(root, 'reports/withdrawal-review');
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
        const privateRoot=process.env.FMD_WITHDRAWAL_BACKUP;
        assert(privateRoot,'Set FMD_WITHDRAWAL_BACKUP to the verified private backup');
        const inventory=JSON.parse(fs.readFileSync(path.join(privateRoot,'withdrawn-inventory.json'),'utf8'));
        const original=JSON.parse(fs.readFileSync(path.join(root,'data/products.json'),'utf8'));
        const active=JSON.parse(fs.readFileSync(path.join(publicRoot,'data/products.json'),'utf8'));
        const blocked=new Set(inventory.ids);
        const imageManifest=JSON.parse(fs.readFileSync(path.join(publicRoot,'data/public-images.json'),'utf8'));
        const sourcePaths=new Map(imageManifest.images.map(item=>[item.target,item.source]));
        const restore=value=>Array.isArray(value)?value.map(restore):value&&typeof value==='object'
            ?Object.fromEntries(Object.entries(value).map(([key,item])=>[key,restore(item)]))
            :typeof value==='string'?(sourcePaths.get(value)||value):value;
        assert.deepEqual(restore(active),original.filter(p=>!blocked.has(p.id)));
        const unavailable=['/pantera/','/pantera/index.html','/js/pantera-landing.js','/styles/pantera-landing.css','/data/products.json.bak','/reports/','/backups/','/.git/config','/CATALOGO_COMPACTO_GPT.json',...inventory.assets.map(p=>'/'+p)];
        for(const url of unavailable){
            const response=await fetch(origin+encodeURI(url));assert.equal(response.status,404,url);
        }
        for(const width of [390,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<769});
            await navigate('/');
            assert(await evaluate('!document.body.textContent.match(/pantera|dimebag|darrell|cowboys from hell|\\bcfh\\b/i)'));
            assert(await evaluate('db.every(p=>!isWithdrawnCatalogItem(p)) && catalogDesigns.every(d=>!isWithdrawnCatalogItem(d))'));
            for(const query of ['Pantera','Dimebag','CFH']){
                await evaluate('currentSearch='+JSON.stringify(query)+';filterProducts()');
                assert.equal(await evaluate('document.querySelectorAll("#productsGrid [data-design-id]").length'),0,query);
            }
            await navigate('/slayer/');
            await evaluate('openCatalogDesign("cd-slayer-reign-in-blood--p7101");selectColor("negro");selectSize("M");selectPrintMode("simple")');
            assert(await evaluate('addToCartFromModal()'));
            const valid=await evaluate('cart.getCart()[0]');
            const legacy=[valid,{id:46,designId:'cd-pantera-dimebag-darrell-bn--p46',productName:'Dimebag Darrell',size:'M',timestamp:123}, {...valid,backName:'CFH',backCode:'CFH-7227',timestamp:456}];
            await evaluate('localStorage.setItem("fmd_cart",'+JSON.stringify(JSON.stringify(legacy))+');closeModal(false,false)');
            await navigate('/slayer/');
            assert.equal(await evaluate('cart.getCart().length'),1);
            assert.equal(await evaluate('JSON.parse(localStorage.getItem("fmd_withdrawn_cart_private_v1")).at(-1).items.length'),2);
            assert(await evaluate('!cart.generateSummary().match(/pantera|dimebag|cfh/i)'));
            for(const id of inventory.ids){
                await evaluate('openModal('+id+')');
                assert(await evaluate('!modal.classList.contains("active")'),'Old product '+id);
            }
            const oldDesigns=[...new Set(inventory.products.flatMap(p=>[p.designId,...(p.variants||[]).map(v=>v.designId)]).filter(Boolean))];
            for(const hash of [...inventory.ids.map(id=>'#producto-'+id),...oldDesigns.map(id=>'#diseno-'+id)]){
                await evaluate('history.replaceState({},"",'+JSON.stringify(hash)+');loadProductFromHash()');
                assert(await evaluate('!modal.classList.contains("active")'),hash);
            }
            await navigate('/#producto-46');
            assert(await evaluate('!modal.classList.contains("active")'));
            await navigate('/#diseno-cd-pantera-dimebag-darrell-bn--p46');
            assert(await evaluate('!modal.classList.contains("active")'));
            await evaluate('db.push({id:46,name:"Dimebag Darrell",category:"Pantera",visibilityTier:"catalog"})');
            assert(await evaluate('cart.addToCart(46)===false'));
            assert(await evaluate('cart.addToCart(7101,0,true,{backName:"CFH"})===false'));
            assert(await evaluate('openWhatsapp("Quiero una remera Pantera","test")===false'));
            await navigate('/kreator/');assert.equal(await evaluate('cart.getCart().length'),1);
            await evaluate('cart.clearCart()');
            await navigate('/');
            await pause(2300);
            await send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,'home-'+width+'.png'),Buffer.from(shot.data,'base64')));
            results.push({width,retiredProducts:inventory.ids.length,unavailableUrls:unavailable.length,searchBlocked:true,oldCartArchived:true,otherBandsUnchanged:true});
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


