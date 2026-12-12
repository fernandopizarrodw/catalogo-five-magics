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
    const reportDir = path.join(root, 'reports/anniversary-2026');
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
        const fixtures=[
            {id:7043,age:'adulto',cut:'clasica',garment:'remera_clasica',color:'negro',double:false,price:39000},
            {id:7101,age:'adulto',cut:'sin_mangas',garment:'sin_mangas',color:'negro',double:true,price:47000},
            {id:7305,age:'adulto',cut:'oversize',garment:'oversize',color:'blanco',double:false,price:39000},
            {id:1061,age:'adulto',cut:'clasica',garment:'remera_clasica',color:'blanco',double:true,price:44000}
        ];
        const excluded=[
            {id:6016,age:'adulto',cut:'clasica',garment:'hoodie',category:'Hoodies Otras Bandas',color:'negro',double:false,price:56000},
            {id:7045,age:'adulto',cut:'clasica',garment:'buzo',category:'Buzo Cuello Redondo',color:'negro',double:false,price:54000},
            {id:7043,age:'chico',cut:'clasica',garment:'remera_clasica',color:'negro',double:false,price:33000}
        ];
        const fill=async rows=>{
            await evaluate('closeCartPreview();cart.clearCart()');
            for(const row of rows){
                const options={...row,size:'M',category:row.category||'Bandas Sugeridas'};delete options.id;delete options.price;delete options.double;
                assert(await evaluate('cart.addToCart('+row.id+',0,'+row.double+','+JSON.stringify(options)+')'));
            }
        };
        const stage=async date=>{await evaluate('FMDYearEnd.setPreview('+JSON.stringify(date)+');FMDYearEndUI.refresh()');};
        const mockWhatsapp=async()=>evaluate('window.qaMessages=[];window.openWhatsapp=(message,source)=>{if(source!=="custom_order_builder"){if(!message.startsWith("Hola! Quiero hacer este pedido:")||!message.endsWith("Quiero confirmar el pedido y coordinar el pago")||/No acumulable|Hasta el|RESUMEN|DATOS/.test(message))throw Error("Invalid compact message");for(const item of cart.getCart()){for(const code of [item.frontCode||item.code,item.isDouble?item.backCode:null].filter(Boolean))if(!message.includes(code))throw Error("Missing production code: "+code)}}qaMessages.push({message,source})}');
        const money=n=>'$'+n.toLocaleString('es-AR');
        const screenshot=async name=>{
            await evaluate('closeCartPreview();window.scrollTo(0,0);document.fonts.ready');await pause(50);
            await send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,name+'.png'),Buffer.from(shot.data,'base64')));
        };
        const addTrilogy=async()=>{
            await evaluate('document.querySelector("[data-trilogy-open]").click();[...document.querySelectorAll("#hermeticaTrilogyForm select")].forEach((s,i)=>s.value=["S","XL","2XL"][i]);document.getElementById("hermeticaTrilogyForm").requestSubmit()');
            await waitFor('cart.getCart().length===3 && document.getElementById("cartPreviewModal").classList.contains("active")');
        };
        for(const width of [390,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:width<769});
            await navigate('/?fmd_preview_at='+during);
            await waitFor('FMDYearEnd.trusted&&!document.getElementById("yearEndBanner").hidden');
            assert(await evaluate('document.getElementById("yearEndBanner").textContent.includes("UN AÑO DE FIVE MAGICS.")&&document.getElementById("yearEndBanner").textContent.includes("UNA SEMANA DE PROMOCIONES.")'));
            assert.equal(await evaluate('document.querySelectorAll(".year-end-offers > div").length'),3);
            assert(await evaluate('document.getElementById("yearEndBanner").textContent.includes("Envío gratis a sucursal o punto Andreani en todo el país")'));
            assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
            await screenshot('home-'+width);
            const matrix=[];
            for(let n=1;n<=4;n++){
                const rows=fixtures.slice(0,n);await fill(rows);
                await evaluate('selectDeliveryMethod("retiro_andreani");selectShippingZone("centro")');
                const base=rows.reduce((sum,r)=>sum+r.price,0),discount=Math.round(base*(n>=3?.15:n===2?.1:0));
                let totals=await evaluate('calculateCartTotal()');
                assert.equal(totals.subtotal,base);assert.equal(totals.descuento,discount);assert.equal(totals.envio,0);assert.equal(totals.total,base-discount);
                assert.equal(totals.promotion.eligiblePaid,n);assert(!totals.promotion.bundleApplied);assert(!totals.promotion.giftAllowed);
                assert.deepEqual(await evaluate('cart.getCart().map(i=>i.lockedUnitPrice)'),rows.map(r=>r.price));
                assert(await evaluate('!/(25%|3\\+1|remera de regalo)/i.test(document.getElementById("cartPreviewFooter").textContent)'));
                await mockWhatsapp();await evaluate('sendViaWhatsapp("2000",{nombre:"Prueba",localidad:"Rosario"})');await waitFor('qaMessages.length===1');
                let message=await evaluate('qaMessages[0].message');assert(message.includes(money(base-discount))&&/envío gratis/i.test(message)&&!message.includes('No acumulable')&&!message.includes('19/12/2026'));
                if(n>=2)assert(message.includes((n>=3?'15%':'10%')+' OFF'));
                await mockWhatsapp();await evaluate('consultFirstViaWhatsapp()');await waitFor('qaMessages.length===1');assert((await evaluate('qaMessages[0].message')).includes(money(base-discount)));
                for(const [zone,rate] of Object.entries({amba:5000,centro:7000,resto:7000})){
                    await evaluate('selectDeliveryMethod("domicilio");selectShippingZone('+JSON.stringify(zone)+')');
                    totals=await evaluate('calculateCartTotal()');assert.equal(totals.envio,rate);assert.equal(totals.total,base-discount+rate);assert(!totals.envioGratisPuntoAndreani);
                    if(n>=3)assert(await evaluate('!document.querySelector("#cartCustomerData .cart-customer-hint").textContent.includes("10% OFF")'));
                }
                await mockWhatsapp();await evaluate('sendViaWhatsapp("2000",{nombre:"Prueba",apellido:"FMD",telefono:"1112345678",direccion:"Calle 123",localidad:"Rosario",provincia:"Santa Fe"})');await waitFor('qaMessages.length===1');
                message=await evaluate('qaMessages[0].message');assert(message.includes(money(base-discount+7000))&&message.includes('Envío a domicilio: $7.000'));
                matrix.push({quantity:n,subtotal:base,discount,totalPoint:base-discount});
            }
            for(let n=0;n<=4;n++){
                const rows=[...fixtures.slice(0,n),...excluded];await fill(rows);
                await evaluate('selectDeliveryMethod("retiro_andreani");selectShippingZone("centro")');
                const total=rows.reduce((sum,r)=>sum+r.price,0),eligibleBase=fixtures.slice(0,n).reduce((sum,r)=>sum+r.price,0);
                const discount=Math.round(eligibleBase*(n>=3?.15:n===2?.1:0));
                const totals=await evaluate('calculateCartTotal()');
                assert.equal(totals.subtotal,total);assert.equal(totals.promotion.eligiblePaid,n);assert.equal(totals.descuento,discount);assert.equal(totals.envio,0);assert.equal(totals.total,total-discount);
            }
            await fill([]);
            await navigate('/hermetica/?fmd_preview_at='+during);await waitFor('document.getElementById("hermeticaTrilogyPrice").textContent.includes("119.850")');
            await evaluate('selectDeliveryMethod("retiro_andreani")');
            assert(await evaluate('document.getElementById("hermeticaTrilogyBenefit").textContent.includes("15% OFF")'));
            assert(await evaluate('document.getElementById("hermeticaTrilogyTerms").hidden'));
            assert(await evaluate('![...document.querySelectorAll("[data-trilogy-print]")].some(b=>/99.000|120.000/.test(b.textContent))'));
            await screenshot('hermetica-'+width);await addTrilogy();
            assert.equal(await evaluate('calculateCartTotal().total'),119850);assert.equal(await evaluate('calculateCartTotal().descuento'),21150);assert.equal(await evaluate('calculateCartTotal().envio'),0);
            assert.deepEqual(await evaluate('cart.getCart().map(i=>i.size)'),['S','XL','2XL']);assert(await evaluate('cart.getCart().every(i=>i.lockedUnitPrice===47000)'));
            await mockWhatsapp();await evaluate('sendViaWhatsapp("2000",{nombre:"Prueba",localidad:"Rosario"})');await waitFor('qaMessages.length===1');assert((await evaluate('qaMessages[0].message')).includes('$119.850'));
            await fill([]);await evaluate('selectDeliveryMethod("taller");document.querySelector("[data-trilogy-print=simple]").click()');
            assert.equal(await evaluate('document.getElementById("hermeticaTrilogyPrice").textContent'),'$99.450');
            // Even an accidentally overlapping old bundle cannot override the anniversary.
            await evaluate('FMDBundleCampaigns.rules[0].endsAt="2026-12-30T00:00:00-03:00";document.querySelector("[data-trilogy-print=simple]").click()');
            assert.equal(await evaluate('document.getElementById("hermeticaTrilogyPrice").textContent'),'$99.450');
            await evaluate('FMDBundleCampaigns.rules[0].endsAt="2026-12-12T00:00:00-03:00";document.querySelector("[data-hermetica-filter=hoodie]").click()');
            await waitFor('document.querySelectorAll("#productsGrid [data-hermetica-enhanced]").length===3');
            assert.equal(await evaluate('document.querySelectorAll("#productsGrid .year-end-badge").length'),0);
            await evaluate('openCustomOrderBuilder();document.getElementById("customOrderDelivery").value="andreani";document.getElementById("customOrderZone").value="";updateCustomOrderQuote()');
            assert.equal(await evaluate('getCustomOrderDetails().shipping'),0);assert.equal(await evaluate('document.getElementById("customOrderZone").required'),false);
            await mockWhatsapp();await evaluate('submitCustomOrder({preventDefault(){}})');await waitFor('qaMessages.length===1');assert((await evaluate('qaMessages[0].message')).toLowerCase().includes('gratis'));
            await evaluate('closeCustomOrderBuilder()');
            await stage('2026-12-20T00:00:00-03:00');
            assert(await evaluate('document.getElementById("yearEndBanner").hidden'));
            assert.equal(await evaluate('document.getElementById("hermeticaTrilogyPrice").textContent'),'$105.300');
            await evaluate('document.querySelector("[data-trilogy-print=double]").click()');assert.equal(await evaluate('document.getElementById("hermeticaTrilogyPrice").textContent'),'$126.900');
            for(let n=1;n<=4;n++){
                const rows=fixtures.slice(0,n);await fill(rows);await evaluate('selectDeliveryMethod("retiro_andreani");selectShippingZone("centro")');
                const base=rows.reduce((sum,r)=>sum+r.price,0),totals=await evaluate('calculateCartTotal()');
                assert.equal(totals.descuento,n>=3?base*.1:0);assert.equal(totals.envio,n>=2?0:9000);
            }
            results.push({width,matrix,mixedCounts:[0,1,2,3,4],excludedProducts:true,allZones:true,promotionalHomeShipping:true,whatsapp:true,trilogy:119850,trilogySimple:99450,noStacking:true,restoredAfter20:true});
        }
        // Every dedicated public collection loads the anniversary communication.
        let pages=0;
        for(const pathname of ['/',...configs.map(c=>'/'+c.slug+'/')]){
            await navigate(pathname+'?fmd_preview_at='+during);await waitFor('!document.getElementById("yearEndBanner").hidden');
            assert(await evaluate('document.getElementById("yearEndBanner").textContent.includes("UNA SEMANA DE PROMOCIONES.")'));
            assert(await evaluate('document.getElementById("yearEndBanner").textContent.includes(FMDYearEnd.campaign.homeShippingText)'));
            assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),pathname);pages++;
        }
        // Real timer transitions: no reload or focus event, customer data stays in place.
        await send('Emulation.setDeviceMetricsOverride',{width:390,height:950,deviceScaleFactor:1,mobile:true});
        await navigate('/?fmd_preview_at=2026-12-11T23:59:57-03:00');await fill([fixtures[0]]);await evaluate('selectDeliveryMethod("retiro_andreani");selectShippingZone("centro");document.getElementById("inputNombre").value="Conservar nombre";document.getElementById("inputNombre").dispatchEvent(new Event("input",{bubbles:true}))');
        const originalPromo=await evaluate('document.querySelector(".modal-shipping-promo").innerHTML');
        assert(await evaluate('document.getElementById("yearEndBanner").hidden'));assert.equal(await evaluate('calculateCartTotal().envio'),9000);
        await waitFor('!document.getElementById("yearEndBanner").hidden&&calculateCartTotal().envio===0');
        assert.equal(await evaluate('document.getElementById("inputNombre").value'),'Conservar nombre');
        await navigate('/?fmd_preview_at=2026-12-19T23:59:57-03:00');await fill([fixtures[0]]);await evaluate('selectDeliveryMethod("retiro_andreani");selectShippingZone("centro")');assert.equal(await evaluate('calculateCartTotal().envio'),0);
        await waitFor('document.getElementById("yearEndBanner").hidden&&calculateCartTotal().envio===9000');
        assert.equal(await evaluate('document.querySelector(".modal-shipping-promo").innerHTML'),originalPromo);
        // A checkout opened before expiry cannot send a stale free-shipping total.
        await stage('2026-12-19T23:59:00-03:00');await evaluate('openCartPreview()');await mockWhatsapp();
        await evaluate('FMDYearEnd.setPreview("2026-12-20T00:00:00-03:00");sendViaWhatsapp("2000",{nombre:"Prueba",localidad:"Rosario"})');await pause(100);assert.equal(await evaluate('qaMessages.length'),0);
        // Wrong device year and timezone; the HTTP Date remains authoritative, with no preview.
        let serverDate='Sat, 12 Dec 2026 15:00:00 GMT';
        socket.addEventListener('message',event=>{
            const data=JSON.parse(event.data);
            if(data.method==='Fetch.requestPaused')send('Fetch.fulfillRequest',{requestId:data.params.requestId,responseCode:200,responseHeaders:[{name:'Date',value:serverDate},{name:'Age',value:'0'},{name:'Content-Type',value:'application/manifest+json'}],body:''}).catch(error=>errors.push(error.message));
        });
        await send('Fetch.enable',{patterns:[{urlPattern:'*site.webmanifest?fmd_clock=*',requestStage:'Request'}]});
        await send('Emulation.setTimezoneOverride',{timezoneId:'Pacific/Honolulu'});
        await send('Page.addScriptToEvaluateOnNewDocument',{source:'(()=>{const NativeDate=Date;class WrongDate extends NativeDate{constructor(...args){super(...(args.length?args:[Date.UTC(2050,0,1)]));}static now(){return NativeDate.UTC(2050,0,1)}}window.Date=WrongDate})()'});
        await navigate('/');await waitFor('FMDYearEnd.trusted&&!document.getElementById("yearEndBanner").hidden');
        assert.equal(await evaluate('new Date().getUTCFullYear()'),2050);assert.equal(await evaluate('FMDYearEnd.preview'),false);
        assert(Math.abs((await evaluate('FMDYearEnd.now()'))-Date.parse(serverDate))<2000);
        serverDate='Sun, 20 Dec 2026 03:00:00 GMT';await evaluate('FMDYearEnd.sync().then(()=>FMDYearEndUI.refresh())');assert(await evaluate('document.getElementById("yearEndBanner").hidden'));
        serverDate='Fri, 11 Dec 2026 15:00:00 GMT';await evaluate('FMDYearEnd.sync().then(()=>FMDYearEndUI.refresh())');assert(await evaluate('document.getElementById("yearEndBanner").hidden'));
        assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
        const report={status:'PASS',results,publicPages:pages,automaticStart:true,automaticEnd:true,expiryCheckoutGuard:true,deviceClockAndTimezoneIndependent:true,errors,failedAssets};
        fs.writeFileSync(path.join(reportDir,'results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
    }finally{
        if(send)await send('Browser.close').catch(()=>{});
        socket?.close();for(let i=0;i<20&&chrome.exitCode===null;i++)await pause(100);
        if(chrome.exitCode===null)chrome.kill();
        server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
