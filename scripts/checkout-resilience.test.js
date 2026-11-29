'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const vm = require('node:vm');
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
    const reportDir = path.join(root, 'reports/band-sleeveless');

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

        const appSource = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
        const classStart = appSource.indexOf('class CartSystem');
        const classEnd = appSource.indexOf('\nlet cart =', classStart);
        assert(classStart >= 0 && classEnd > classStart);
        const memory = {
            console:{warn(){}},
            localStorage:{getItem(){return null;},setItem(){throw new Error('Storage blocked');}},
            db:[{id:46,name:'Dimebag',category:'Pantera'}],
            getVariantGarmentCategory(){return 'Pantera';},
            getSlayerPreferredGarmentLabel(){return '';},
            getOrderCodeVariantIndex(product,index){return index;}
        };
        vm.createContext(memory);
        vm.runInContext(appSource.slice(classStart,classEnd) + '\nglobalThis.CartForTest=CartSystem;',memory);
        const memoryCart = new memory.CartForTest();
        let updates=0;
        memoryCart.updateCartUI=()=>{updates++;};
        assert(memoryCart.addToCart(46,0,false,{size:'M'}));
        assert.equal(memoryCart.getCart().length,1);
        assert.equal(updates,1);
        assert(memoryCart.removeFromCart(0));
        memoryCart.clearCart();
        assert.equal(updates,3);

        const waStart=appSource.indexOf('function openWhatsapp(');
        const waEnd=appSource.indexOf('\nfunction ',waStart+1);
        let fallback='',opened=0;
        const navigation = {
            WHATSAPP:'541169667685', currentCatalogDesign:null,currentProduct:null,
            cart:{getCart(){return[];}}, getSlayerPurchaseContext(){return{};},trackCatalogEvent(){},
            showCartWhatsappFallback(message){fallback=message;},
            window:{location:{href:''},open(){opened++;}}
        };
        vm.createContext(navigation);
        vm.runInContext(appSource.slice(waStart,waEnd),navigation);
        vm.runInContext('openWhatsapp("Pedido completo", "cart_confirmar_pedido")',navigation);
        assert.equal(fallback,'Pedido completo');
        assert.equal(navigation.window.location.href,'https://wa.me/541169667685?text=Pedido%20completo');
        assert.equal(opened,0);

        await send('Runtime.enable'); await send('Network.enable');
        await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
        for(const pathname of ['/?banda=Pantera#catalogoPrincipal', '/slayer/']) {
            await navigate(pathname);
            await evaluate(`globalThis.sentOrder='';
                openWhatsapp=(message,source)=>{globalThis.sentOrder=message;showCartWhatsappFallback(message,'https://wa.me/'+WHATSAPP+'?text='+encodeURIComponent(message));};
                cart.clearCart(); cart.addToCart(46,0,false,{size:'M',cut:'clasica',color:'negro'});
                openCartPreview(); selectDeliveryMethod('taller');
                document.getElementById('inputNombre').value='Cliente QA';
                document.getElementById('inputNombre').dispatchEvent(new Event('input',{bubbles:true}));
                confirmAndSendWhatsapp();`);
            assert(await evaluate('document.getElementById("cartPreviewModal").classList.contains("active")'));
            assert(await evaluate('sentOrder.includes("Cliente QA") && sentOrder.includes("$38.000")'));
            assert.equal(await evaluate('document.querySelector("#cartWhatsappFallback a").textContent'),'Abrir WhatsApp ahora');
            assert(await evaluate('decodeURIComponent(document.querySelector("#cartWhatsappFallback a").href.split("?text=")[1])===sentOrder'));
            await evaluate(`Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{globalThis.copiedOrder=text;}}});
                document.querySelector('#cartWhatsappFallback button').click();`);
            await waitFor('globalThis.copiedOrder===globalThis.sentOrder');

            await evaluate(`navigator.clipboard.writeText=async()=>{throw Error('denied');};
                document.execCommand=()=>false;
                document.querySelector('#cartWhatsappFallback button').click();`);
            await waitFor('!document.querySelector("#cartWhatsappFallback textarea").hidden');
            assert(await evaluate('document.querySelector("#cartWhatsappFallback textarea").value===sentOrder'));

            for(const [width,height] of [[360,740],[360,300],[768,400],[1440,900]]) {
                await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<769});
                await evaluate('syncCartViewport();new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
                const layout=await evaluate(`(()=>{
                    const container=document.querySelector('.cart-preview-container');
                    const body=document.querySelector('.cart-preview-body'), footer=document.querySelector('.cart-preview-footer');
                    const button=document.querySelector('#cartWhatsappFallback button');
                    button.scrollIntoView({block:'end',behavior:'instant'});
                    return {container:getComputedStyle(container).overflowY,body:getComputedStyle(body).overflowY,
                        footer:getComputedStyle(footer).overflowY, rect:button.getBoundingClientRect().toJSON(),
                        height:visualViewport.height, maxHeight:container.getBoundingClientRect().height,
                        overflow:document.documentElement.scrollWidth>innerWidth+1};
                })()`);
                assert(!layout.overflow,JSON.stringify(layout));
                if(width<=768) {
                    assert.equal(layout.container,'auto');
                    assert.equal(layout.body,'visible'); assert.equal(layout.footer,'visible');
                    assert(layout.maxHeight<=height+1 && layout.rect.top>=-1 && layout.rect.bottom<=height+1 && layout.rect.height>=44,JSON.stringify(layout));
                } else assert.equal(layout.footer,'auto');
            }
            await evaluate('closeCartPreview();cart.clearCart()');
        }
        assert.deepEqual(errors,[]);
        console.log(JSON.stringify({status:'PASS',memoryCart:true,directNavigation:true,checkoutStaysOpen:true,
            copy:true,manualCopy:true,widths:[360,768,1440],smallViewport:true,errors}));
    } finally {
        if(send) await send('Browser.close').catch(()=>{});
        socket?.close();
        for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
