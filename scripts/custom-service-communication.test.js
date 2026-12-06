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
    const reportDir = path.join(root, 'reports/custom-service');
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
        for(const width of [360,390,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<769});
            await navigate('/');
            assert(await evaluate('document.querySelector(".hero-description").textContent.includes("fotos") && document.querySelector(".hero-description").textContent.includes("no están en el catálogo")'));
            assert.equal(await evaluate('document.querySelectorAll("#homeCustomTitle").length'),1);
            assert(await evaluate('document.querySelector(".home-custom-section").compareDocumentPosition(document.getElementById("catalogoPrincipal")) & Node.DOCUMENT_POSITION_FOLLOWING'));
            assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
            await evaluate('document.getElementById("heroCtaWhatsapp").click()');
            assert(await evaluate('!document.getElementById("customOrderModal").hidden'));
            await evaluate('globalThis.openWhatsapp=(message)=>{globalThis.qaMessage=message;};document.getElementById("customOrderReference").value="Foto familiar en el frente";document.getElementById("customOrderBand").value="";document.getElementById("customOrderGarment").value="clasica";document.getElementById("customOrderPrint").value="simple-front";document.getElementById("customOrderColor").value="Negra";document.getElementById("customOrderSize").value="L";document.getElementById("customOrderDelivery").value="retiro";updateCustomOrderQuote()');
            assert.equal(await evaluate('getCustomOrderDetails().productPrice'),44000);
            await evaluate('document.querySelector("#customOrderModal form").requestSubmit()');
            assert(await evaluate('qaMessage.includes("Foto familiar") && qaMessage.includes("$44.000") && !qaMessage.includes("Banda:") && !qaMessage.includes("Banda o temática:")'));
            await evaluate('document.getElementById("homeCustomCta").click()');
            assert(await evaluate('!document.getElementById("customOrderModal").hidden'));
            await evaluate('closeCustomOrderBuilder();homeBandSearchInput.value="zzzinexistenteqa";homeBandSearchInput.dispatchEvent(new Event("input",{bubbles:true}))');
            assert(await evaluate('document.getElementById("homeBandSearchResults").textContent.includes("PEDIR DISEÑO PERSONALIZADO")'));
            await evaluate('document.querySelector("#homeBandSearchResults button").click()');
            assert(await evaluate('!document.getElementById("customOrderModal").hidden'));
            await evaluate('closeCustomOrderBuilder();homeBandSearchForm.requestSubmit()');
            assert(await evaluate('!!document.querySelector("#productsGrid [data-custom-order]")'));
            await evaluate('document.querySelector("#productsGrid [data-custom-order]").click()');
            assert(await evaluate('!document.getElementById("customOrderModal").hidden'));
            await evaluate('closeCustomOrderBuilder();showFullCatalog();window.scrollTo(0,0)');
            await send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,'home-'+width+'.png'),Buffer.from(shot.data,'base64')));
            await evaluate('document.querySelector(".home-custom-section").scrollIntoView({block:"center",behavior:"instant"})');
            await send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,'custom-'+width+'.png'),Buffer.from(shot.data,'base64')));
            await navigate('/slayer/');
            await evaluate('openCustomOrderBuilder()');
            assert(await evaluate('document.getElementById("customOrderTitle").textContent==="TU DISEÑO PERSONALIZADO"'));
            await evaluate('globalThis.openWhatsapp=(message)=>{globalThis.qaMessage=message;};document.getElementById("customOrderReference").value="Ilustración propia, frente y dorso";document.getElementById("customOrderBand").value="Arte personal";document.getElementById("customOrderGarment").value="clasica";document.getElementById("customOrderPrint").value="double";document.getElementById("customOrderColor").value="Negra";document.getElementById("customOrderSize").value="M";document.getElementById("customOrderDelivery").value="retiro";updateCustomOrderQuote()');
            assert.equal(await evaluate('getCustomOrderDetails().productPrice'),54000);
            await evaluate('document.querySelector("#customOrderModal form").requestSubmit()');
            assert(await evaluate('qaMessage.includes("Banda o temática: Arte personal") && qaMessage.includes("$54.000")'));
            results.push({width,hero:true,earlyCustomBlock:true,searchFallback:true,optionalBand:true,whatsapp:true,simple:44000,double:54000});
        }
        assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
        console.log(JSON.stringify({status:'PASS',results,errors,failedAssets}));
    }finally{
        if(send)await send('Browser.close').catch(()=>{});
        socket?.close();for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});


