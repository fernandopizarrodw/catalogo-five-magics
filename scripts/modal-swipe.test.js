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
    const reportDir = path.join(root, 'reports/modal-swipe');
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
        await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
        await navigate('/');
        for(const [index,route]of [[0,'/iron-maiden/'],[1,'/slayer/'],[2,'/megadeth/'],[3,'/pantera/']]){
            await evaluate('document.querySelector("[data-sleeveless-index=\\"'+index+'\\"]").click()');
            assert.equal(await evaluate('selectedModalGarment'),'sin_mangas');
            assert.equal(await evaluate('new URL(document.querySelector("#modalMeta a").href).pathname'),route);
            await evaluate('closeModal(false,false)');
        }
        await evaluate('document.querySelector("[data-sleeveless-index=\\"3\\"]").click();document.querySelector("#modalMeta a").click()');
        await waitFor('location.pathname==="/pantera/" && document.readyState==="complete" && typeof BAND_LANDING_BAND!=="undefined" && BAND_LANDING_BAND==="Pantera" && catalogDesigns.length>0');
        await evaluate('openCatalogDesign("cd-pantera-dimebag-darrell-bn--p46");document.querySelector("#modalMeta a").click()');
        assert(await evaluate('!modal.classList.contains("active") && !bandLandingCollection && getCatalogDesignResults().length>8'));
        await navigate('/megadeth/');
        await evaluate('openCatalogDesign("cd-megadeth-rust-in-peace--alternate")');
        await waitFor('[...carousel.querySelectorAll("img")].every(image=>image.complete && image.naturalWidth>0)');
        const swipe=async direction=>{
            const start=await evaluate('currentSlide');
            const box=await evaluate('(()=>{const r=carousel.getBoundingClientRect();return {left:r.left,right:r.right,y:r.top+Math.min(r.height/2,200),width:carousel.offsetWidth};})()');
            const x=direction>0?box.right-45:box.left+45;
            await evaluate('globalThis.swipeTrace=[];globalThis.swipeTimer=setInterval(()=>swipeTrace.push([currentSlide,carousel.scrollLeft]),16)');
            await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:box.y}]});
            for(let i=1;i<=8;i++){
                await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-direction*i*30,y:box.y}]});
                await pause(24);
            }
            await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
            await pause(650);
            const state=await evaluate('clearInterval(swipeTimer);({slide:currentSlide,left:carousel.scrollLeft,width:carousel.offsetWidth,trace:swipeTrace,zoom:zoomOverlay.classList.contains("active")})');
            assert.equal(state.slide,start+direction,JSON.stringify(state));
            assert(Math.abs(state.left-state.slide*state.width)<=2,JSON.stringify(state));
            const min=Math.min(start,state.slide)*state.width-30,max=Math.max(start,state.slide)*state.width+30;
            assert(state.trace.every(frame=>frame[1]>=min&&frame[1]<=max),JSON.stringify(state));
            assert(!state.zoom,JSON.stringify(state));
        };
        await swipe(1);await swipe(1);await swipe(-1);
        await evaluate('goToSlide(0,false)');
        await pause(200);
        await evaluate('document.getElementById("carouselNext").click()');
        await pause(350);
        assert.equal(await evaluate('currentSlide'),1);
        await evaluate('selectModalGarment("remera_clasica");selectColor("negro");selectPrintMode("double");selectSize("M")');
        assert(await evaluate('addToCartFromModal() && cart.generateSummary().includes("$45.000")'));
        await evaluate('cart.clearCart();closeModal(false,false)');
        await navigate('/?banda=Primal%20Fear#catalogoPrincipal');
        await evaluate('openCatalogDesign("primal-fear-im-alive");document.querySelector("#modalMeta a").click()');
        assert(await evaluate('!modal.classList.contains("active") && currentCategory==="Primal Fear" && getCatalogDesignResults().every(design=>design.band==="Primal Fear")'));
        await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
        await navigate('/megadeth/');
        await evaluate('openCatalogDesign("cd-megadeth-rust-in-peace--alternate");document.getElementById("carouselNext").click()');
        await pause(350);
        assert.equal(await evaluate('currentSlide'),1);
        await evaluate('document.getElementById("carouselPrev").click()');
        await pause(350);
        assert.equal(await evaluate('currentSlide'),0);
        assert.deepEqual(errors,[]);
        console.log(JSON.stringify({status:'PASS',bandLinks:true,sleevelessEntry:true,samePageBand:true,
            nativeSwipes:true,noOvershoot:true,desktopArrows:true,cart:true,errors}));
    }finally{
        if(send)await send('Browser.close').catch(()=>{});
        socket?.close();for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
