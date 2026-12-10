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
    const reportDir = path.join(root, 'reports/december-commerce');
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
        for(const page of ['index.html',...configs.map(config=>config.output)]){
            const html=fs.readFileSync(path.join(root,page),'utf8');
            assert(page==='hermetica/index.html' ? html.includes('hermeticaTrilogyBenefit') : html.includes('10% OFF + ENVÍO GRATIS A PUNTO ANDREANI'),page+' promotion');
            assert(!html.includes('domicilio desde $11.000')&&!html.includes('Domicilio desde $11.000'),page+' shipping');
            assert(html.includes('<option value="domicilio">Domicilio · desde $10.000</option>'),page+' custom delivery');
            assert(!html.includes('desde value='),page+' valid markup');
        }
        const matrix=[
            ['remera_clasica','negro',39000,47000],['remera_clasica','blanco',36000,44000],
            ['oversize','negro',42000,50000],['oversize','blanco',39000,46000],
            ['sin_mangas','negro',39000,47000],['sin_mangas','blanco',36000,44000],
            ['chico','negro',33000,36000],['buzo','negro',54000,60000],['buzo','blanco',51000,57000],
            ['hoodie','negro',56000,62000],['hoodie','blanco',53000,59000]
        ];
        for(const width of [390,1440]){
            await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<769});
            await navigate('/iron-maiden/');
            for(const [garment,color,simple,double] of matrix){
                await evaluate('openCatalogDesign("iron-maiden-buenos-aires-2026-aniversario-fmd");selectModalGarment('+JSON.stringify(garment)+');selectColor('+JSON.stringify(color)+');selectPrintMode("simple");selectSize("M")');
                if(['hoodie','buzo'].includes(garment))await evaluate('openCatalogDesign(catalogDesigns.find(d=>isCatalogDesignInScope(d)&&d.availableGarments.includes('+JSON.stringify(garment==='buzo'?'buzo_cuello_redondo':garment)+')).designId);selectModalGarment('+JSON.stringify(garment)+');selectColor('+JSON.stringify(color)+');selectPrintMode("simple")');
                if(garment==='chico')await evaluate('selectRemeraVariant("nino")');
                const prices=await evaluate('resolveModalPriceConfig()');
                assert.equal(prices.simple,simple,garment+' '+color+' simple');
                assert.equal(prices.doble,double,garment+' '+color+' double');
                await evaluate('selectPrintMode("double");if(!selectedCatalogBackRef){const back=getCatalogDesignBackChoices()[0];if(back)selectCatalogDesignBack(back.productId,back.variantIndex)};selectSize("M")');
                assert(await evaluate('addToCartFromModal()'),'add '+garment);
                assert.equal(await evaluate('calculateCartSubtotal(cart.getCart())'),double);
                assert(await evaluate('cart.generateSummary()').then(text=>text.includes('$'+double.toLocaleString('es-AR'))));
                await evaluate('cart.clearCart();closeModal(false,false)');
            }
            const calculations=await evaluate('('+function(){
                const item=(price,extra={})=>({id:7305,category:'Bandas Sugeridas',age:'adulto',cut:'clasica',color:'negro',isDouble:true,priceOverride:price?{simple:price,doble:price}:null,...extra});
                const results=[];
                for(const zone of Object.keys(SHIPPING_ZONES))for(const qty of [1,2,3,4])for(const method of ['retiro_andreani','domicilio','taller']){
                    const items=Array.from({length:qty},()=>item());
                    const promo=calculateVolumePromotion(items,method),shipping=getShippingCost(method,qty,zone);
                    results.push({zone,qty,method,subtotal:promo.subtotal,discount:promo.descuento,shipping,total:promo.total+shipping,free:promo.envioGratis});
                }
                return {
                    results,
                    mixed:calculateVolumePromotion([item(null,{isDouble:false}),item(),item(null,{cut:'oversize'})],'retiro_andreani'),
                    simple:calculateVolumePromotion([item(null,{isDouble:false}),item(null,{isDouble:false}),item(null,{isDouble:false})],'retiro_andreani'),
                    outerwear:calculateVolumePromotion([item(null,{category:'Hoodies FMD'}),item(null,{category:'Buzo Cuello Redondo'}),item(null,{isDouble:false})],'domicilio'),
                    custom:[calculateCartSubtotal([item(null,{isCustom:true,isDouble:false})]),calculateCartSubtotal([item(null,{isCustom:true,customPrintCount:1})]),calculateCartSubtotal([item(null,{isCustom:true,customPrintCount:2})]),calculateCartSubtotal([item(null,{isCustom:true,customPrintCount:2}),item(null,{isCustom:true,customPrintCount:2})])],
                    pending:getShippingCost('domicilio',3,''),
                    pickup:getShippingCost('taller',1,'')
                };
            }.toString()+')()');
            for(const row of calculations.results){
                assert.equal(row.subtotal,row.qty*47000);
                assert.equal(row.discount,row.qty>=3?row.subtotal*.1:0);
                const home={amba:10000,centro:11000,resto:12000}[row.zone],point={amba:7000,centro:9000,resto:10000}[row.zone];
                assert.equal(row.shipping,row.method==='taller'?0:row.method==='domicilio'?home:row.qty>=2?0:point);
                if(row.method==='domicilio')assert.equal(row.free,false);
            }
            assert.deepEqual(calculations.custom,[44000,52000,54000,108000]);
            assert.equal(calculations.mixed.subtotal,136000);assert.equal(calculations.mixed.total,122400);
            assert.equal(calculations.mixed.total+10000,132400);
            assert.equal(calculations.simple.descuento,11700);
            assert.equal(calculations.outerwear.descuento,16100);
            assert.equal(calculations.results.find(row=>row.qty===1&&row.zone==='amba'&&row.method==='domicilio').total,57000);
            assert.equal(calculations.results.find(row=>row.qty===2&&row.zone==='amba'&&row.method==='retiro_andreani').total,94000);
            assert.equal(calculations.results.find(row=>row.qty===3&&row.zone==='amba'&&row.method==='retiro_andreani').total,126900);
            assert.equal(calculations.pending,null);assert.equal(calculations.pickup,0);
            await evaluate('cart.cart=Array.from({length:3},()=>({id:7305,productName:"Prueba",frontName:"Frente",frontCode:"TEST",size:"M",category:"Bandas Sugeridas",color:"negro",age:"adulto",cut:"clasica",isDouble:true}));selectedDeliveryMethod="domicilio";selectedShippingZone="amba"');
            assert.equal(await evaluate('calculateCartTotal().total'),136900);
            const message=await evaluate('cart.generateSummary()');
            assert(message.includes('$141.000')&&message.includes('$14.100')&&message.includes('$10.000')&&message.includes('$136.900'),message);
            await evaluate('openCartPreview()');
            assert(await evaluate('document.querySelector("#cartPreviewModal").textContent.includes("Domicilio · $10.000")'));
            assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
            await evaluate('document.getElementById("cartPreviewFooter").scrollIntoView({block:"start",behavior:"instant"})');
            await send('Page.captureScreenshot',{format:'png'}).then(shot=>fs.writeFileSync(path.join(reportDir,'cart-'+width+'.png'),Buffer.from(shot.data,'base64')));
            await evaluate('cart.clearCart();closeCartPreview();openCustomOrderBuilder();document.getElementById("customOrderGarment").value="clasica";document.getElementById("customOrderColor").value="Negra";document.getElementById("customOrderPrint").value="double";updateCustomOrderQuote()');
            assert.equal(await evaluate('getCustomOrderDetails().productPrice'),54000);
            assert(await evaluate('document.getElementById("customOrderQuote").textContent.includes("$7.000")'));
            assert(await evaluate('!document.getElementById("customOrderDelivery").textContent.includes("desde value=")'));
            await evaluate('document.getElementById("customOrderColor").value="Blanca";document.getElementById("customOrderColor").dispatchEvent(new Event("change"))');
            assert.equal(await evaluate('getCustomOrderDetails().productPrice'),51000);
            await evaluate('closeCustomOrderBuilder();localStorage.setItem("fmd_cart",JSON.stringify([{id:7305,category:"Bandas Sugeridas",color:"negro",cut:"clasica",age:"adulto",isDouble:true,size:"M"}]))');
            await navigate('/iron-maiden/');
            assert.equal(await evaluate('calculateCartSubtotal(cart.getCart())'),45000,'Legacy cart preserved');
            await evaluate('cart.clearCart()');
            results.push({width,variants:matrix.length*2,shipping:calculations.results.length,examples:'A-E PASS',simpleAndMixedPromotions:true,custom:true,legacy:true});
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
