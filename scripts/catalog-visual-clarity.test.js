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
    const reportDir = path.join(root, 'reports/catalog-visual-clarity');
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
            throw new Error(`Not ready: ${expression}`);
        };
        const navigate = async pathname => {
            await send('Page.navigate', { url: origin + pathname });
            await waitFor('document.readyState === "complete" && catalogDesigns.length > 0 && document.querySelector("#productsGrid [data-design-id]")');
        };

        await send('Runtime.enable');await send('Network.enable');
        await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
        for(const width of [360,768,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:820,deviceScaleFactor:1,mobile:width<801});
            await navigate('/?banda=Pantera#catalogoPrincipal');
            await evaluate('showMoreBandsDirectory()');
            await waitFor('[...document.querySelectorAll(".catalog-band-card")].some(card=>card.getClientRects().length)');
            const card=await evaluate(`(()=>{
                const card=[...document.querySelectorAll('[data-directory-section="more"] .catalog-band-card')].find(card=>card.getClientRects().length);
                card.scrollIntoView({block:'center',behavior:'instant'});
                const image=card.querySelector('img'),copy=card.querySelector('.catalog-band-card-copy');
                return {shade:getComputedStyle(card.querySelector('.catalog-band-card-shade')).display,
                    fit:getComputedStyle(image).objectFit, imageBottom:image.getBoundingClientRect().bottom,
                    copyTop:copy.getBoundingClientRect().top,
                    overflow:document.documentElement.scrollWidth>innerWidth+1};
            })()`);
            assert.equal(card.shade,'none');assert.equal(card.fit,'contain');
            assert(card.copyTop>=card.imageBottom-1 && !card.overflow,JSON.stringify(card));
            await waitFor('[...document.querySelectorAll(".catalog-band-card img")].filter(img=>{const rect=img.getBoundingClientRect();return rect.width && rect.bottom>0 && rect.top<innerHeight;}).every(img=>img.complete && img.naturalWidth>0)');
            await evaluate('Promise.all([...document.querySelectorAll(".catalog-band-card img")].filter(img=>{const rect=img.getBoundingClientRect();return rect.width && rect.bottom>0 && rect.top<innerHeight;}).map(img=>img.decode()))');
            await evaluate(`document.querySelector('[data-directory-section="more"]').scrollIntoView({block:"start",behavior:"instant"})`);
            await waitFor('[...document.querySelectorAll(".catalog-band-card img")].filter(img=>{const rect=img.getBoundingClientRect();return rect.width && rect.bottom>0 && rect.top<innerHeight;}).every(img=>img.complete && img.naturalWidth>0)');
            await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
            const directoryShot=await send('Page.captureScreenshot',{format:'png'});
            fs.writeFileSync(path.join(reportDir,'bands-'+width+'.png'),Buffer.from(directoryShot.data,'base64'));
            for(const [page,id]of [
                ['/pantera/','cd-pantera-dimebag-darrell-bn--p46'],
                ['/iron-maiden/','iron-maiden-run-for-your-lives-japan-edition'],
                ['/slayer/','slayer-hell-awaits']
            ]){
                await navigate(page);
                await evaluate('openCatalogDesign('+JSON.stringify(id)+')');
                await waitFor('document.querySelector("#modal .carousel-slide img").complete && document.querySelector("#modal .carousel-slide img").naturalWidth>0');
                const state=await evaluate(`(()=>{
                    const image=document.querySelector('#modal .carousel-slide img');
                    return {height:image.getBoundingClientRect().height,fit:getComputedStyle(image).objectFit,
                        touch:getComputedStyle(image).touchAction,
                        body:document.querySelector('#modal .modal-body').scrollHeight,
                        overflow:document.documentElement.scrollWidth>innerWidth+1};
                })()`);
                assert.equal(state.fit,'contain');
                assert(!state.overflow,JSON.stringify({width,page,state}));
                if(width<601)assert(state.height>820*.36,JSON.stringify({width,page,state}));
                if(width<801)assert(state.touch.includes('pan-y') || state.touch==='manipulation',JSON.stringify(state));
                const shot=await send('Page.captureScreenshot',{format:'png'});
                fs.writeFileSync(path.join(reportDir,page.replaceAll('/','')+'-'+width+'.png'),Buffer.from(shot.data,'base64'));
                await evaluate('selectModalGarment("remera_clasica");selectColor("negro");selectPrintMode("simple");selectSize("M")');
                assert(await evaluate('addToCartFromModal()'));
                assert(await evaluate('cart.generateSummary().includes("$38.000")'));
                await evaluate('cart.clearCart();closeModal(false,false)');
            }
        }
        assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
        console.log(JSON.stringify({status:'PASS',widths:[360,768,1440],noShade:true,labelsBelowImages:true,
            largerMobileMocks:true,cart:true,errors,failedAssets,reportDir}));
    }finally{
        if(send)await send('Browser.close').catch(()=>{});
        socket?.close();for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
