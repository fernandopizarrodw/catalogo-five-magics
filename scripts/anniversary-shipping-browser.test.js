'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const configs = require('../js/band-archives-config.js');
const root = process.cwd();
const publicRoot = process.env.FMD_PUBLIC_BUILD === '1' ? path.join(root, 'dist') : root;
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
    const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
    const stagedFiles = new Map();
    const server = http.createServer((req, res) => {
        try {
            let file = path.resolve(publicRoot, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
            if (!file.startsWith(publicRoot + path.sep) && file !== publicRoot) { res.writeHead(403).end(); return; }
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
    const reportDir = path.join(root, 'reports/anniversary-shipping');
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







        await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
        await send('Network.setBlockedURLs',{urls:['*googletagmanager.com*','*google-analytics.com*','*facebook.com/tr*','*connect.facebook.net*']});

        const during='2026-12-12T12:00:00-03:00';
        const places=[
            {name:'CABA',provincia:'CABA',localidad:'CABA',cp:'1414',zone:'amba',selection:'centro',home:5000},
            {name:'GBA',provincia:'Buenos Aires',localidad:'San Martín',cp:'1650',zone:'amba',home:5000},
            {name:'Interior Buenos Aires',provincia:'Buenos Aires',localidad:'Campana',cp:'2804',zone:'centro',home:7000},
            {name:'Interior costero',provincia:'Buenos Aires',localidad:'Mar del Plata',cp:'7600',zone:'centro',home:7000},
            {name:'Santa Fe',provincia:'Santa Fe',localidad:'Rosario',cp:'2000',zone:'centro',home:7000},
            {name:'Mendoza',provincia:'Mendoza',localidad:'Mendoza',cp:'5500',zone:'resto',home:7000}
        ];
        const money=value=>'$'+value.toLocaleString('es-AR');
        const fill=async n=>{
            await evaluate('closeCartPreview();cart.clearCart()');
            for(const id of [7043,7101,7305,1061].slice(0,n))assert(await evaluate(`cart.addToCart(${id},0,false,{age:'adulto',cut:'clasica',garment:'remera_clasica',color:'negro',size:'M',category:'Bandas Sugeridas'})`));
        };
        const destination=async place=>{
            const data={nombre:'Prueba',apellido:'FMD',telefono:'1112345678',direccion:'Calle de prueba 123',cp:place.cp,localidad:place.localidad,provincia:place.provincia};
            await evaluate(`selectDeliveryMethod('domicilio');openCartPreview();clearShippingCustomerData();for(const [key,value] of Object.entries(${JSON.stringify(data)})){const field=document.getElementById(SHIPPING_FORM_FIELD_MAP[key]);if(field)field.value=value}shippingZoneWasInferred=false;selectShippingZone(${JSON.stringify(place.selection||place.zone)})`);
        };
        const whatsapp=async()=>{
            await evaluate('window.qaMessages=[];window.openWhatsapp=(message)=>qaMessages.push(message);sendViaWhatsapp(document.getElementById("inputCP").value,getShippingCustomerData())');
            await waitFor('qaMessages.length===1');return evaluate('qaMessages[0]');
        };
        for(const width of [390,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:width<769});
            await navigate('/slayer/?fmd_preview_at='+during);
            await waitFor('FMDYearEnd.active()&&!document.getElementById("yearEndBanner").hidden');
            assert(await evaluate('document.getElementById("yearEndBanner").textContent.includes("CABA y GBA $5.000")&&document.getElementById("yearEndBanner").textContent.includes("Resto de Argentina $7.000")'));
            assert.equal(await evaluate('inferShippingZone({provincia:"Buenos Aires",localidad:"Campana",cp:"2804"})'),'');
            for(let n=1;n<=4;n++){
                await fill(n);
                for(const place of places){
                    await destination(place);
                    const totals=await evaluate('calculateCartTotal()');
                    assert.equal(await evaluate('selectedShippingZone'),place.zone,place.name);
                    assert.equal(totals.envio,place.home,place.name);
                    assert.equal(totals.descuento,Math.round(totals.subtotal*(n>=3?.15:n===2?.1:0)));
                    assert.equal(totals.total,totals.subtotal-totals.descuento+place.home);
                    assert((await evaluate('document.querySelector("[data-order-delivery][data-delivery=domicilio]").textContent')).includes(money(place.home)));
                    assert(await evaluate('document.getElementById("cartPreviewModal").classList.contains("active")'));
                    assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
                    if(n===1&&place.name==='CABA'){
                        await evaluate('document.getElementById("cartPreviewFooter").scrollIntoView({block:"start"});document.fonts.ready');
                        const shot=await send('Page.captureScreenshot',{format:'png'});
                        fs.writeFileSync(path.join(reportDir,(process.env.FMD_CHECK_ORIGIN?'public':'local')+'-rates-'+width+'.png'),Buffer.from(shot.data,'base64'));
                    }

                    let message=await whatsapp();
                    assert(message.includes('Envío a domicilio: '+money(place.home))&&message.includes(money(totals.total)),place.name);
                    assert(message.includes(place.localidad)&&message.includes(await evaluate('SHIPPING_ZONES[selectedShippingZone].label')),place.name+' destination changed');
                    await evaluate('selectDeliveryMethod("retiro_andreani")');
                    assert.equal(await evaluate('calculateCartTotal().envio'),0);
                    message=await whatsapp();assert(message.includes('GRATIS'));
                }
            }
            await evaluate('cart.clearCart();cart.addToCart(6016,0,false,{age:"adulto",garment:"hoodie",size:"M",color:"negro",category:"Hoodies Otras Bandas"})');
            for(const place of [places[1],places[2]]){
                await destination(place);const totals=await evaluate('calculateCartTotal()');
                assert.equal(totals.envio,place.home);assert.equal(totals.descuento,0);assert.equal(totals.promotion.eligiblePaid,0);
                await evaluate('selectDeliveryMethod("retiro_andreani")');assert.equal(await evaluate('calculateCartTotal().envio'),0);
            }
            await evaluate('openCustomOrderBuilder()');
            for(const [zone,cost]of Object.entries({amba:5000,centro:7000,resto:7000})){
                await evaluate(`document.getElementById('customOrderDelivery').value='domicilio';document.getElementById('customOrderZone').value='${zone}';updateCustomOrderQuote()`);
                assert.equal(await evaluate('getCustomOrderDetails().shipping'),cost);
            }
            assert((await evaluate('document.querySelector("#customOrderDelivery [value=domicilio]").textContent')).includes('$5.000'));
            await evaluate('closeCustomOrderBuilder()');
            results.push({width,quantities:[1,2,3,4],places:places.map(p=>({name:p.name,home:p.home,point:0})),whatsapp:true,excludedGarmentsShipping:true,customOrder:true});
        }
        if(!process.env.FMD_CHECK_ORIGIN){
            await fill(1);await destination(places[0]);
            await evaluate('FMDYearEnd.setPreview("2026-12-19T23:59:57-03:00");FMDYearEndUI.refresh();document.getElementById("inputNombre").value="Conservar datos";document.getElementById("inputNombre").dispatchEvent(new Event("input",{bubbles:true}))');
            assert.equal(await evaluate('calculateCartTotal().envio'),5000);
            await waitFor('!FMDYearEnd.active()&&calculateCartTotal().envio===10000');
            assert.equal(await evaluate('document.getElementById("inputNombre").value'),'Conservar datos');
            assert.equal(await evaluate('getStandardShippingCost("domicilio",1,"centro")'),11000);
            assert.equal(await evaluate('getStandardShippingCost("domicilio",1,"resto")'),12000);
            assert.equal(await evaluate('getStandardShippingCost("retiro_andreani",1,"centro")'),9000);
            assert(!(await evaluate('document.querySelector("#cartDeliveryGroup .shipping-rate-table").textContent')).includes('$5.000'));
            await evaluate('openCustomOrderBuilder();document.getElementById("customOrderDelivery").value="domicilio";document.getElementById("customOrderZone").value="centro";updateCustomOrderQuote()');
            assert.equal(await evaluate('getCustomOrderDetails().shipping'),11000);
            await evaluate('closeCustomOrderBuilder()');
        }
        assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
        const report={status:'PASS',production:!!process.env.FMD_CHECK_ORIGIN,results,automaticShippingExpiry:!process.env.FMD_CHECK_ORIGIN,errors,failedAssets};
        fs.writeFileSync(path.join(reportDir,(process.env.FMD_CHECK_ORIGIN?'public':'local')+'-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
    }finally{
        if(send)await send('Browser.close').catch(()=>{});
        socket?.close();for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
