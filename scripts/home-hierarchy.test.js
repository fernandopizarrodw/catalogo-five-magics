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
    const reportDir = path.join(root, 'reports/home-hierarchy');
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
        await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
        await send('Network.setBlockedURLs',{urls:['*googletagmanager.com*','*google-analytics.com*','*facebook.com/tr*','*connect.facebook.net*']});
        for(const width of [390,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<769});
            await navigate('/ricardo-iorio/');await navigate('/');await pause(200);
            const layout=await evaluate(`(()=>{const dir=document.querySelector('[data-directory-section="more"]');const cards=[...dir.querySelectorAll('.catalog-band-card')];return {hidden:dir.hidden,count:cards.length,requestedImages:dir.querySelectorAll('img[src]').length,visible:cards.filter(c=>{const r=c.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}).length,top:dir.getBoundingClientRect().top,counter:document.getElementById('homeLibraryCount').textContent,overflow:document.documentElement.scrollWidth>innerWidth+1,zero:cards.filter(c=>/^0 /.test(c.querySelector('em').textContent)).map(c=>c.textContent),directoryFirst:!!(dir.compareDocumentPosition(document.querySelector('[data-directory-section="featured"]'))&Node.DOCUMENT_POSITION_FOLLOWING),helpAfter:!!(document.getElementById('productsGrid').compareDocumentPosition(document.getElementById('catalogAssistance'))&Node.DOCUMENT_POSITION_FOLLOWING)}})()`);
            assert(!layout.hidden&&!layout.overflow&&layout.directoryFirst&&layout.helpAfter,JSON.stringify(layout));assert(layout.count>=80);assert(layout.requestedImages<layout.count);assert(layout.top<600);assert(layout.visible>=4);assert(layout.counter.includes('DISE\u00d1OS')&&layout.counter.includes('COLECCIONES'));assert.deepEqual(layout.zero,[]);
            await evaluate(`sessionStorage.setItem('fmd-more-bands-expanded','false');showFullCatalog()`);assert(await evaluate(`!document.querySelector('[data-directory-section="more"]').hidden`));
            const aliases=await evaluate(`[...document.querySelectorAll('#catalogMoreBandsGrid a')].filter(a=>a.textContent.includes('Almafuerte')||a.textContent.trim().startsWith('V8')).map(a=>a.getAttribute('href'))`);assert.deepEqual(aliases.sort(),['/ricardo-iorio/?coleccion=almafuerte','/ricardo-iorio/?coleccion=v8'].sort());
            for(const url of aliases){await navigate(url);assert(await evaluate('getCatalogDesignResults().length>0'));assert(await evaluate('getCatalogDesignResults().every(d=>getIorioDesignStage(d)===bandLandingCollection)'));}
            await navigate('/');await evaluate(`openBandAccess('Rammstein')`);assert(await evaluate('getCatalogDesignResults().length>0'));await evaluate('showFullCatalog()');
            await evaluate(`homeBandSearchInput.value='VHEMNM-7375.V1';homeBandSearchInput.dispatchEvent(new Event('input',{bubbles:true}));homeBandSearchForm.requestSubmit()`);await waitFor('currentCatalogDesign?.designId==="hermetica-v8-el-metal-nunca-muere"');
            await evaluate(`cart.clearCart();selectColor('negro');selectPrintMode('simple');selectSize('M');document.getElementById('btnBuyNow').click()`);await waitFor('cart.getCart().length===1');assert.equal(await evaluate('cart.getCart()[0].lockedUnitPrice'),39000);await evaluate('closeCartPreview()');
            await navigate('/?prenda=sin_mangas');await waitFor('!!document.getElementById("summerBandFilter")');assert(await evaluate('getCatalogDesignResults().length>=186'));
            await navigate('/');await evaluate('scrollTo(0,0)');await pause(200);const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(reportDir,'home-'+width+'.png'),Buffer.from(shot.data,'base64'));
            results.push({width,...layout});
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
